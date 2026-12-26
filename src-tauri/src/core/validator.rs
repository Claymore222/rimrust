use crate::tr;
use std::collections::{HashMap, HashSet};

use petgraph::algo::tarjan_scc;
use petgraph::graph::{DiGraph, NodeIndex};

use crate::core::mods_config::normalize_active_ids;
use crate::core::paths::normalize_major_minor;
use crate::models::{IssueKind, IssueSeverity, ModIssue, ModMetadata, ModSource};

const HARMONY_ID: &str = "brrainz.harmony";
const CORE_ID: &str = "ludeon.rimworld";
const OFFICIAL_DLCS: &[&str] = &[
    "ludeon.rimworld.royalty",
    "ludeon.rimworld.ideology",
    "ludeon.rimworld.biotech",
    "ludeon.rimworld.anomaly",
    "ludeon.rimworld.odyssey",
];

fn source_label(source: ModSource) -> &'static str {
    match source {
        ModSource::Official => "official",
        ModSource::Local => "local",
        ModSource::Workshop => "workshop",
    }
}

fn mod_display_name<'a>(
    pkg_id: &'a str,
    mods_by_pkg: &'a HashMap<String, Vec<&'a ModMetadata>>,
) -> &'a str {
    mods_by_pkg
        .get(pkg_id)
        .and_then(|list| list.first())
        .map(|m| m.name.as_str())
        .filter(|s| !s.is_empty())
        .unwrap_or(pkg_id)
}

/// Validates an active load order against scanned mod metadata and the active RimWorld game version.
pub fn validate_active_mods(
    active_ids: &[String],
    mods: &[ModMetadata],
    game_version: &str,
) -> Vec<ModIssue> {
    let active_ordered = normalize_active_ids(active_ids);
    let mut mods_by_pkg: HashMap<String, Vec<&ModMetadata>> = HashMap::new();
    for m in mods {
        mods_by_pkg
            .entry(m.package_id.to_lowercase())
            .or_default()
            .push(m);
    }

    // Only installed mods: a listed but missing mod satisfies nothing and conflicts with nothing
    let active_pos: HashMap<String, usize> = active_ordered
        .iter()
        .enumerate()
        .filter(|(_, id)| mods_by_pkg.contains_key(*id))
        .map(|(idx, id)| (id.clone(), idx))
        .collect();

    let target_major_minor = if game_version.trim().is_empty() {
        None
    } else {
        Some(normalize_major_minor(game_version))
    };

    let mut issues: Vec<ModIssue> = Vec::new();
    let mut seen_incompat_pairs: HashSet<(String, String)> = HashSet::new();
    let mut seen_order_pairs: HashSet<(String, String)> = HashSet::new();
    let mut seen_missing_deps: HashSet<(String, String)> = HashSet::new();

    // Built-in RimWorld ordering invariants: Harmony before Core, Core before official DLCs
    if let (Some(&harmony_pos), Some(&core_pos)) = (active_pos.get(HARMONY_ID), active_pos.get(CORE_ID)) {
        if harmony_pos > core_pos
            && seen_order_pairs.insert((HARMONY_ID.to_string(), CORE_ID.to_string()))
        {
            issues.push(ModIssue {
                kind: IssueKind::LoadOrderViolation,
                severity: IssueSeverity::Error,
                package_id: HARMONY_ID.to_string(),
                related_package_id: Some(CORE_ID.to_string()),
                message: tr!(
                    "Harmony (brrainz.harmony), Core'dan (ludeon.rimworld) önce yüklenmeli.",
                    "Harmony (brrainz.harmony) must load before Core (ludeon.rimworld).",
                ),
            });
        }
    }

    if let Some(&core_pos) = active_pos.get(CORE_ID) {
        for &dlc_id in OFFICIAL_DLCS {
            if let Some(&dlc_pos) = active_pos.get(dlc_id) {
                if dlc_pos < core_pos
                    && seen_order_pairs.insert((CORE_ID.to_string(), dlc_id.to_string()))
                {
                    let dlc_name = mod_display_name(dlc_id, &mods_by_pkg);
                    issues.push(ModIssue {
                        kind: IssueKind::LoadOrderViolation,
                        severity: IssueSeverity::Error,
                        package_id: dlc_id.to_string(),
                        related_package_id: Some(CORE_ID.to_string()),
                        message: tr!(
                            "Resmi DLC '{}' ({}), Core'dan (ludeon.rimworld) sonra yüklenmeli.",
                            "Official expansion '{}' ({}) must load after Core (ludeon.rimworld).",
                            dlc_name, dlc_id
                        ),
                    });
                }
            }
        }
    }

    // Build XML dependency/order graph for cycle detection among active mods
    let mut cycle_graph: DiGraph<String, ()> = DiGraph::new();
    let mut node_map: HashMap<String, NodeIndex> = HashMap::with_capacity(active_ordered.len());
    for id in &active_ordered {
        let idx = cycle_graph.add_node(id.clone());
        node_map.insert(id.clone(), idx);
    }

    for (pos_a, pkg_id) in active_ordered.iter().enumerate() {
        // Active in ModsConfig.xml but not installed
        let Some(entries) = mods_by_pkg.get(pkg_id) else {
            issues.push(ModIssue {
                kind: IssueKind::MissingMod,
                severity: IssueSeverity::Error,
                package_id: pkg_id.clone(),
                related_package_id: None,
                message: tr!(
                    "'{}' aktif ama kurulu değil.",
                    "'{}' is active but not installed.",
                    pkg_id
                ),
            });
            continue;
        };

        let meta = entries[0];

        // a) Duplicate packageId across multiple scanned folders
        if entries.len() > 1 {
            let sources: Vec<&str> = entries.iter().map(|e| source_label(e.source)).collect();
            issues.push(ModIssue {
                kind: IssueKind::DuplicatePackageId,
                severity: IssueSeverity::Warning,
                package_id: pkg_id.clone(),
                related_package_id: None,
                message: tr!(
                    "'{}' ({}) {} ayrı yerde kurulu ({}).",
                    "'{}' ({}) is installed in {} locations ({}).",
                    meta.name,
                    pkg_id,
                    entries.len(),
                    sources.join(", ")
                ),
            });
        }

        // d) Version mismatch
        if let Some(ref target_mm) = target_major_minor {
            if !meta.supported_versions.is_empty() {
                let matches = meta
                    .supported_versions
                    .iter()
                    .any(|v| normalize_major_minor(v) == *target_mm);
                if !matches {
                    issues.push(ModIssue {
                        kind: IssueKind::VersionMismatch,
                        severity: IssueSeverity::Warning,
                        package_id: pkg_id.clone(),
                        related_package_id: None,
                        message: tr!(
                            "'{}' [{}] sürümlerini destekliyor, oyun sürümü ise {}.",
                            "'{}' supports [{}], which does not match game version {}.",
                            meta.name,
                            meta.supported_versions.join(", "),
                            target_mm
                        ),
                    });
                }
            }
        }

        // b) Missing dependencies & dependency load order
        for dep in &meta.dependencies {
            let dep_id = dep.package_id.trim().to_lowercase();
            if dep_id.is_empty() || dep_id == *pkg_id {
                continue;
            }

            if let Some(&pos_dep) = active_pos.get(&dep_id) {
                if let (Some(&u), Some(&v)) = (node_map.get(&dep_id), node_map.get(pkg_id)) {
                    cycle_graph.update_edge(u, v, ());
                }
                if pos_a < pos_dep
                    && seen_order_pairs.insert((dep_id.clone(), pkg_id.clone()))
                {
                    let dep_name = dep
                        .display_name
                        .as_deref()
                        .unwrap_or_else(|| mod_display_name(&dep_id, &mods_by_pkg));
                    let message = tr!(
                        "'{}', bağımlı olduğu '{}' modundan sonra yüklenmeli.",
                        "'{}' depends on '{}' and must load after it.",
                        meta.name, dep_name
                    );
                    issues.push(ModIssue {
                        kind: IssueKind::LoadOrderViolation,
                        severity: IssueSeverity::Error,
                        package_id: pkg_id.clone(),
                        related_package_id: Some(dep_id),
                        message,
                    });
                }
            } else if seen_missing_deps.insert((pkg_id.clone(), dep_id.clone())) {
                let dep_name = dep
                    .display_name
                    .as_deref()
                    .filter(|s| !s.is_empty())
                    .unwrap_or(&dep_id);
                issues.push(ModIssue {
                    kind: IssueKind::MissingDependency,
                    severity: IssueSeverity::Error,
                    package_id: pkg_id.clone(),
                    related_package_id: Some(dep_id.clone()),
                    message: tr!(
                        "'{}' için gereken '{}' ({}) eksik.",
                        "'{}' requires missing dependency '{}' ({}).",
                        meta.name, dep_name, dep_id
                    ),
                });
            }
        }

        // c) Incompatible mods (deduplicated across reversed pairs)
        for incompat in &meta.incompatible_with {
            let incompat_id = incompat.trim().to_lowercase();
            if incompat_id.is_empty() || incompat_id == *pkg_id {
                continue;
            }
            if active_pos.contains_key(&incompat_id) {
                let pair = if pkg_id < &incompat_id {
                    (pkg_id.clone(), incompat_id.clone())
                } else {
                    (incompat_id.clone(), pkg_id.clone())
                };
                if seen_incompat_pairs.insert(pair) {
                    let other_name = mod_display_name(&incompat_id, &mods_by_pkg);
                    let message = tr!(
                        "'{}', aktif olan '{}' ile uyumsuz.",
                        "'{}' is incompatible with active mod '{}'.",
                        meta.name, other_name
                    );
                    issues.push(ModIssue {
                        kind: IssueKind::IncompatibleMod,
                        severity: IssueSeverity::Error,
                        package_id: pkg_id.clone(),
                        related_package_id: Some(incompat_id),
                        message,
                    });
                }
            }
        }

        // e) Load order violations: forceLoadAfter (Error) and loadAfter (Warning)
        for (list, severity) in [
            (&meta.force_load_after, IssueSeverity::Error),
            (&meta.load_after, IssueSeverity::Warning),
        ] {
            for other in list {
                let other_id = other.trim().to_lowercase();
                if other_id.is_empty() || other_id == *pkg_id {
                    continue;
                }
                if let Some(&pos_other) = active_pos.get(&other_id) {
                    if let (Some(&u), Some(&v)) = (node_map.get(&other_id), node_map.get(pkg_id)) {
                        cycle_graph.update_edge(u, v, ());
                    }
                    if pos_a < pos_other
                        && seen_order_pairs.insert((other_id.clone(), pkg_id.clone()))
                    {
                        let other_name = mod_display_name(&other_id, &mods_by_pkg);
                        let message = tr!(
                            "'{}', '{}' modundan sonra yüklenmeli.",
                            "'{}' should load after '{}'.",
                            meta.name, other_name
                        );
                        issues.push(ModIssue {
                            kind: IssueKind::LoadOrderViolation,
                            severity,
                            package_id: pkg_id.clone(),
                            related_package_id: Some(other_id),
                            message,
                        });
                    }
                }
            }
        }

        // e) Load order violations: forceLoadBefore (Error) and loadBefore (Warning)
        for (list, severity) in [
            (&meta.force_load_before, IssueSeverity::Error),
            (&meta.load_before, IssueSeverity::Warning),
        ] {
            for other in list {
                let other_id = other.trim().to_lowercase();
                if other_id.is_empty() || other_id == *pkg_id {
                    continue;
                }
                if let Some(&pos_other) = active_pos.get(&other_id) {
                    if let (Some(&u), Some(&v)) = (node_map.get(pkg_id), node_map.get(&other_id)) {
                        cycle_graph.update_edge(u, v, ());
                    }
                    if pos_a > pos_other
                        && seen_order_pairs.insert((pkg_id.clone(), other_id.clone()))
                    {
                        let other_name = mod_display_name(&other_id, &mods_by_pkg);
                        let message = tr!(
                            "'{}', '{}' modundan önce yüklenmeli.",
                            "'{}' should load before '{}'.",
                            meta.name, other_name
                        );
                        issues.push(ModIssue {
                            kind: IssueKind::LoadOrderViolation,
                            severity,
                            package_id: pkg_id.clone(),
                            related_package_id: Some(other_id),
                            message,
                        });
                    }
                }
            }
        }
    }

    // Detect cyclic dependencies/order constraints among active mods
    let sccs = tarjan_scc(&cycle_graph);
    for mut scc in sccs {
        if scc.len() > 1 {
            scc.sort_by(|a, b| cycle_graph[*a].cmp(&cycle_graph[*b]));
            let cycle_ids: Vec<String> = scc.iter().map(|&idx| cycle_graph[idx].clone()).collect();
            let first = cycle_ids[0].clone();
            let second = cycle_ids.get(1).cloned();
            issues.push(ModIssue {
                kind: IssueKind::DependencyCycle,
                severity: IssueSeverity::Warning,
                package_id: first,
                related_package_id: second,
                message: tr!(
                    "Şu modların sıralama kuralları birbiriyle döngü oluşturuyor: {}.",
                    "Circular load order constraint detected among: {}.",
                    cycle_ids.join(" <-> ")
                ),
            });
        }
    }

    issues
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::ModDependency;

    fn make_mod(pkg: &str, name: &str, source: ModSource, uid: &str) -> ModMetadata {
        ModMetadata {
            uid: uid.to_string(),
            package_id: pkg.to_lowercase(),
            name: name.to_string(),
            author: "Tester".to_string(),
            description: String::new(),
            path: uid.to_string(),
            source,
            supported_versions: vec!["1.5".to_string()],
            published_file_id: None,
            preview_image_path: None,
            dependencies: Vec::new(),
            load_after: Vec::new(),
            load_before: Vec::new(),
            force_load_after: Vec::new(),
            force_load_before: Vec::new(),
            incompatible_with: Vec::new(),
            warnings: Vec::new(),
            downloaded_at: None,
        }
    }

    #[test]
    fn test_missing_dependency_and_incompatible_dedup() {
        let mut mod_a = make_mod("test.moda", "Mod A", ModSource::Local, "/local/a");
        mod_a.dependencies.push(ModDependency {
            package_id: "brrainz.harmony".to_string(),
            display_name: Some("Harmony".to_string()),
            steam_workshop_url: None,
            download_url: None,
        });
        mod_a.incompatible_with.push("test.modb".to_string());

        let mut mod_b = make_mod("test.modb", "Mod B", ModSource::Local, "/local/b");
        mod_b.incompatible_with.push("test.moda".to_string());

        let issues = validate_active_mods(
            &["test.moda".to_string(), "test.modb".to_string()],
            &[mod_a, mod_b],
            "1.5.4104",
        );

        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::MissingDependency
                && i.severity == IssueSeverity::Error
                && i.package_id == "test.moda"
                && i.related_package_id.as_deref() == Some("brrainz.harmony")
        }));

        let incompat_issues: Vec<_> = issues
            .iter()
            .filter(|i| i.kind == IssueKind::IncompatibleMod)
            .collect();
        assert_eq!(incompat_issues.len(), 1);
        assert_eq!(incompat_issues[0].severity, IssueSeverity::Error);
    }

    #[test]
    fn test_uninstalled_active_mod_only_counts_as_missing() {
        let mut mod_a = make_mod("test.moda", "Mod A", ModSource::Local, "/local/a");
        mod_a.dependencies.push(ModDependency {
            package_id: "test.lib".to_string(),
            display_name: None,
            steam_workshop_url: None,
            download_url: None,
        });

        mod_a.incompatible_with.push("test.gone".to_string());
        mod_a.load_before.push("test.gone".to_string());

        // test.lib and test.gone are listed as active, but they are not on disk
        let issues = validate_active_mods(
            &[
                "test.lib".to_string(),
                "test.gone".to_string(),
                "test.moda".to_string(),
            ],
            &[mod_a],
            "1.5.4104",
        );

        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::MissingMod
                && i.severity == IssueSeverity::Error
                && i.package_id == "test.lib"
        }));
        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::MissingDependency
                && i.package_id == "test.moda"
                && i.related_package_id.as_deref() == Some("test.lib")
        }));
        let about_gone: Vec<_> = issues
            .iter()
            .filter(|i| {
                i.package_id == "test.gone" || i.related_package_id.as_deref() == Some("test.gone")
            })
            .map(|i| i.kind)
            .collect();
        assert_eq!(about_gone, [IssueKind::MissingMod]);
    }

    #[test]
    fn test_version_mismatch_and_duplicate_package_id() {
        let mut old_mod = make_mod("test.old", "Old Mod", ModSource::Local, "/local/old");
        old_mod.supported_versions = vec!["1.3".to_string(), "1.4".to_string()];

        let dup_local = make_mod("test.dup", "Dup Mod", ModSource::Local, "/local/dup");
        let dup_workshop = make_mod("test.dup", "Dup Mod", ModSource::Workshop, "/workshop/dup");

        let issues = validate_active_mods(
            &["test.old".to_string(), "test.dup".to_string()],
            &[old_mod, dup_local, dup_workshop],
            "1.5.4104 rev435",
        );

        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::VersionMismatch
                && i.severity == IssueSeverity::Warning
                && i.package_id == "test.old"
        }));

        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::DuplicatePackageId
                && i.severity == IssueSeverity::Warning
                && i.package_id == "test.dup"
        }));
    }

    #[test]
    fn test_load_order_violations_harmony_dlc_and_xml() {
        let core = make_mod("ludeon.rimworld", "Core", ModSource::Official, "/data/core");
        let royalty = make_mod(
            "ludeon.rimworld.royalty",
            "Royalty",
            ModSource::Official,
            "/data/royalty",
        );
        let harmony = make_mod("brrainz.harmony", "Harmony", ModSource::Workshop, "/ws/h");
        let mut child = make_mod("test.child", "Child", ModSource::Local, "/local/child");
        child.load_after.push("test.parent".to_string());
        let parent = make_mod("test.parent", "Parent", ModSource::Local, "/local/parent");

        // Deliberately wrong order: Royalty before Core, Harmony after Core, Child before Parent
        let active = vec![
            "ludeon.rimworld.royalty".to_string(),
            "ludeon.rimworld".to_string(),
            "brrainz.harmony".to_string(),
            "test.child".to_string(),
            "test.parent".to_string(),
        ];

        let issues = validate_active_mods(&active, &[core, royalty, harmony, child, parent], "1.5");

        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::LoadOrderViolation
                && i.package_id == "brrainz.harmony"
                && i.related_package_id.as_deref() == Some("ludeon.rimworld")
        }));
        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::LoadOrderViolation
                && i.package_id == "ludeon.rimworld.royalty"
                && i.related_package_id.as_deref() == Some("ludeon.rimworld")
        }));
        assert!(issues.iter().any(|i| {
            i.kind == IssueKind::LoadOrderViolation
                && i.package_id == "test.child"
                && i.related_package_id.as_deref() == Some("test.parent")
        }));
    }
}
