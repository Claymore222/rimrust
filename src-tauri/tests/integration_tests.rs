use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};

use rimrust_lib::core::{
    community_rules, log_analyzer, mods_config, profiles, scanner, sorter, validator,
};
use rimrust_lib::models::{
    AppPaths, ImportSourceFormat, IssueKind, IssueSeverity, LogEntryLevel, ModSource,
};
use tempfile::TempDir;

struct MockRimWorldEnv {
    _tmp: TempDir,
    game_dir: PathBuf,
    data_dir: PathBuf,
    local_dir: PathBuf,
    workshop_dir: PathBuf,
    config_dir: PathBuf,
}

impl MockRimWorldEnv {
    fn new() -> Self {
        let tmp = TempDir::new().expect("create temp dir");
        let game_dir = tmp.path().join("RimWorld");
        let data_dir = game_dir.join("Data");
        let local_dir = game_dir.join("Mods");
        let workshop_dir = tmp.path().join("Steam").join("steamapps").join("workshop").join("content").join("294100");
        let config_dir = tmp.path().join("UserData").join("Config");

        fs::create_dir_all(&data_dir).unwrap();
        fs::create_dir_all(&local_dir).unwrap();
        fs::create_dir_all(&workshop_dir).unwrap();
        fs::create_dir_all(&config_dir).unwrap();

        fs::write(game_dir.join("Version.txt"), "1.5.4104 rev435\n").unwrap();

        Self {
            _tmp: tmp,
            game_dir,
            data_dir,
            local_dir,
            workshop_dir,
            config_dir,
        }
    }

    fn app_paths(&self) -> AppPaths {
        AppPaths {
            game_dir: Some(self.game_dir.to_string_lossy().into_owned()),
            local_mods_dir: Some(self.local_dir.to_string_lossy().into_owned()),
            workshop_mods_dir: Some(self.workshop_dir.to_string_lossy().into_owned()),
            config_dir: Some(self.config_dir.to_string_lossy().into_owned()),
        }
    }
}

fn write_mod_xml(base_dir: &Path, folder: &str, about_xml: &str, with_preview: bool, pfid: Option<&str>) {
    let about_dir = base_dir.join(folder).join("About");
    fs::create_dir_all(&about_dir).unwrap();
    fs::write(about_dir.join("About.xml"), about_xml).unwrap();
    if with_preview {
        // Minimal valid PNG header bytes
        fs::write(
            about_dir.join("Preview.png"),
            b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR",
        )
        .unwrap();
    }
    if let Some(id) = pfid {
        fs::write(about_dir.join("PublishedFileId.txt"), format!("{}\n", id)).unwrap();
    }
}

fn simple_about_xml(name: &str, pkg_id: &str, versions: &[&str], extra_body: &str) -> String {
    let ver_lis: String = versions
        .iter()
        .map(|v| format!("    <li>{}</li>", v))
        .collect::<Vec<_>>()
        .join("\n");
    format!(
        r#"<?xml version="1.0" encoding="utf-8"?>
<ModMetaData>
  <name>{name}</name>
  <author>RimRust QA</author>
  <packageId>{pkg_id}</packageId>
  <description>Integration test mod {name}.</description>
  <supportedVersions>
{ver_lis}
  </supportedVersions>
{extra_body}
</ModMetaData>
"#
    )
}

/// Populates a realistic 305-mod fixture:
/// - 5 Official (Core + Royalty, Ideology, Biotech, Anomaly)
/// - 150 Local mods (including 3 malformed XMLs, 1 missing About.xml, 3 duplicates shared with Workshop,
///   chain deps, cycle pair, versioned *ByVersion rules, and Preview.pngs)
/// - 150 Workshop mods (including Harmony, 2 malformed XMLs, 1 missing About.xml, 3 duplicates shared with Local,
///   and Preview.pngs)
fn populate_large_fixture(env: &MockRimWorldEnv) {
    // Hidden staging dir inside Mods/ that scanner MUST ignore
    fs::create_dir_all(env.local_dir.join(".rimrust_staging")).unwrap();

    // 5 Official modules
    let officials = [
        ("Core", "Core", "Ludeon.RimWorld"),
        ("Royalty", "Royalty", "Ludeon.RimWorld.Royalty"),
        ("Ideology", "Ideology", "Ludeon.RimWorld.Ideology"),
        ("Biotech", "Biotech", "Ludeon.RimWorld.Biotech"),
        ("Anomaly", "Anomaly", "Ludeon.RimWorld.Anomaly"),
    ];
    for (folder, name, pkg) in officials {
        write_mod_xml(
            &env.data_dir,
            folder,
            &simple_about_xml(name, pkg, &["1.5"], ""),
            false,
            None,
        );
    }

    // --- 150 Local Mods ---
    // 1..=3: Duplicates with Workshop (brrainz.harmony, rimrust.dup.alpha, rimrust.dup.beta)
    write_mod_xml(
        &env.local_dir,
        "HarmonyLocalCopy",
        &simple_about_xml("Harmony", "Brrainz.Harmony", &["1.4", "1.5"], ""),
        true,
        Some("2009463077"),
    );
    write_mod_xml(
        &env.local_dir,
        "DupAlphaLocal",
        &simple_about_xml("Duplicate Alpha", "RimRust.Dup.Alpha", &["1.5"], ""),
        true,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "DupBetaLocal",
        &simple_about_xml("Duplicate Beta", "RimRust.Dup.Beta", &["1.5"], ""),
        false,
        None,
    );

    // 4..=7: Chain dependencies (base -> mid -> leaf -> final)
    write_mod_xml(
        &env.local_dir,
        "ChainBase",
        &simple_about_xml("Zeta Chain Base", "RimRust.Chain.Base", &["1.5"], ""),
        true,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "ChainMid",
        &simple_about_xml(
            "Middle Chain Mod",
            "RimRust.Chain.Mid",
            &["1.5"],
            r#"  <modDependencies>
    <li>
      <packageId>RimRust.Chain.Base</packageId>
      <displayName>Zeta Chain Base</displayName>
    </li>
  </modDependencies>"#,
        ),
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "ChainLeaf",
        &simple_about_xml(
            "Alpha Chain Leaf",
            "RimRust.Chain.Leaf",
            &["1.5"],
            r#"  <loadAfter>
    <li>RimRust.Chain.Mid</li>
  </loadAfter>"#,
        ),
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "ChainFinal",
        &simple_about_xml(
            "Aardvark Chain Final",
            "RimRust.Chain.Final",
            &["1.5"],
            r#"  <forceLoadAfter>
    <li>RimRust.Chain.Leaf</li>
  </forceLoadAfter>"#,
        ),
        false,
        None,
    );

    // 8..=9: Explicit A <-> B dependency cycle (A depends on B [prio 3], B loadAfter A [prio 2])
    write_mod_xml(
        &env.local_dir,
        "CycleA",
        &simple_about_xml(
            "Cycle Mod A",
            "RimRust.Cycle.A",
            &["1.5"],
            r#"  <modDependencies>
    <li>
      <packageId>RimRust.Cycle.B</packageId>
      <displayName>Cycle Mod B</displayName>
    </li>
  </modDependencies>"#,
        ),
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "CycleB",
        &simple_about_xml(
            "Cycle Mod B",
            "RimRust.Cycle.B",
            &["1.5"],
            r#"  <loadAfter>
    <li>RimRust.Cycle.A</li>
  </loadAfter>"#,
        ),
        false,
        None,
    );

    // 10: Versioned *ByVersion rules mod (1.4 rules should be ignored; 1.5 rules merged)
    write_mod_xml(
        &env.local_dir,
        "VersionedRulesMod",
        &simple_about_xml(
            "Versioned Rules Mod",
            "RimRust.Versioned.Rules",
            &["1.4", "1.5"],
            r#"  <modDependenciesByVersion>
    <v1.4>
      <li><packageId>Old.Dep14</packageId></li>
    </v1.4>
    <v1.5>
      <li>
        <packageId>RimRust.Chain.Base</packageId>
        <displayName>Zeta Chain Base</displayName>
      </li>
    </v1.5>
  </modDependenciesByVersion>
  <loadAfterByVersion>
    <v1.4><li>Old.After14</li></v1.4>
    <v1.5><li>Ludeon.RimWorld.Biotech</li></v1.5>
  </loadAfterByVersion>
  <loadBeforeByVersion>
    <v1.5><li>RimRust.Community.Bottom</li></v1.5>
  </loadBeforeByVersion>
  <forceLoadAfterByVersion>
    <v1.5><li>Brrainz.Harmony</li></v1.5>
  </forceLoadAfterByVersion>
  <incompatibleWithByVersion>
    <v1.4><li>Old.Incompat14</li></v1.4>
    <v1.5><li>RimRust.Incompat15</li></v1.5>
  </incompatibleWithByVersion>"#,
        ),
        true,
        None,
    );

    // 11..=13: Special mods targeted by communityRules.json
    write_mod_xml(
        &env.local_dir,
        "CommunityBottomMod",
        &simple_about_xml("AAA Bottom Utility", "RimRust.Community.Bottom", &["1.5"], ""),
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "CommunityFirstMod",
        &simple_about_xml("Zulu Community First", "RimRust.Community.First", &["1.5"], ""),
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "CommunitySecondMod",
        &simple_about_xml("Alpha Community Second", "RimRust.Community.Second", &["1.5"], ""),
        false,
        None,
    );

    // 14..=16: 3 intentionally malformed XML local mods
    write_mod_xml(
        &env.local_dir,
        "MalformedLocal1",
        r#"<ModMetaData><name>Malformed Unclosed</name><packageId>RimRust.BadXml.1</packageId><description>Broken <unclosed></ModMetaData>"#,
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "MalformedLocal2",
        r#"<ModMetaData><name>Malformed Extra Close</name><packageId>RimRust.BadXml.2</packageId></extraClose></ModMetaData>"#,
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "MalformedLocal3",
        r#"<ModMetaData><name>Malformed Truncated</name><packageId>RimRust.BadXml.3</packageId><supportedVersions><li>1.5"#,
        false,
        None,
    );

    // 17: 1 missing About.xml local folder
    fs::create_dir_all(env.local_dir.join("MissingAboutLocal")).unwrap();

    // 18..=150: Remaining 133 regular local mods
    for i in 18..=150 {
        let folder = format!("LocalMod_{:03}", i);
        let name = format!("Local Mod {:03}", i);
        let pkg = format!("RimRust.Local.Mod{:03}", i);
        let with_preview = i % 10 == 0;
        write_mod_xml(
            &env.local_dir,
            &folder,
            &simple_about_xml(&name, &pkg, &["1.5"], ""),
            with_preview,
            None,
        );
    }

    // --- 150 Workshop Mods ---
    // 1..=3: Duplicates matching Local (Harmony, DupAlpha, DupBeta)
    write_mod_xml(
        &env.workshop_dir,
        "2009463077",
        &simple_about_xml("Harmony", "brrainz.harmony", &["1.4", "1.5"], ""),
        true,
        Some("2009463077"),
    );
    write_mod_xml(
        &env.workshop_dir,
        "2800000001",
        &simple_about_xml("Duplicate Alpha", "rimrust.dup.alpha", &["1.5"], ""),
        true,
        None,
    );
    write_mod_xml(
        &env.workshop_dir,
        "2800000002",
        &simple_about_xml("Duplicate Beta", "rimrust.dup.beta", &["1.5"], ""),
        false,
        None,
    );

    // 4..=5: 2 intentionally malformed XML workshop mods (bringing total malformed XMLs to 5)
    write_mod_xml(
        &env.workshop_dir,
        "2800000003",
        r#"<ModMetaData><name>Workshop Bad Attr</name><packageId>RimRust.BadXml.4</packageId><bad attr="unterminated></ModMetaData>"#,
        false,
        None,
    );
    write_mod_xml(
        &env.workshop_dir,
        "2800000004",
        r#"<ModMetaData><name>Workshop Missing End Root</name><packageId>RimRust.BadXml.5</packageId><author>Broken"#,
        false,
        None,
    );

    // 6: 1 missing About.xml workshop folder (bringing total missing About.xml folders to 2)
    fs::create_dir_all(env.workshop_dir.join("2999900001")).unwrap();

    // 7..=150: Remaining 144 regular workshop mods
    for i in 7..=150 {
        let ws_id = format!("{}", 2900000000u64 + i as u64);
        let name = format!("Workshop Mod {:03}", i);
        let pkg = format!("RimRust.Workshop.Mod{:03}", i);
        let with_preview = i % 15 == 0;
        write_mod_xml(
            &env.workshop_dir,
            &ws_id,
            &simple_about_xml(&name, &pkg, &["1.5"], ""),
            with_preview,
            None,
        );
    }
}

#[test]
fn e2e_300_plus_mod_scan_performance_malformed_xml_and_duplicates() {
    let env = MockRimWorldEnv::new();
    populate_large_fixture(&env);
    let paths = env.app_paths();

    let start = Instant::now();
    let mods = scanner::scan_all_mods(&paths, "1.5.4104");
    let elapsed = start.elapsed();

    // Must complete cleanly well under 2 seconds
    assert!(
        elapsed < Duration::from_secs(2),
        "Scanning 305 mods took too long: {:?}",
        elapsed
    );

    // 5 Official + 150 Local + 150 Workshop = 305 (hidden .rimrust_staging skipped)
    assert_eq!(mods.len(), 305, "Expected 305 scanned mods");

    let official_count = mods.iter().filter(|m| m.source == ModSource::Official).count();
    let local_count = mods.iter().filter(|m| m.source == ModSource::Local).count();
    let workshop_count = mods.iter().filter(|m| m.source == ModSource::Workshop).count();
    assert_eq!(official_count, 5);
    assert_eq!(local_count, 150);
    assert_eq!(workshop_count, 150);

    // All 5 malformed XML mods are present with MalformedXml warning
    let malformed: Vec<_> = mods
        .iter()
        .filter(|m| m.warnings.iter().any(|w| w.code == "MalformedXml"))
        .collect();
    assert_eq!(
        malformed.len(),
        5,
        "Expected 5 MalformedXml warnings, got {}: {:?}",
        malformed.len(),
        malformed.iter().map(|m| (&m.package_id, &m.warnings)).collect::<Vec<_>>()
    );

    // Both missing About.xml folders are present with MissingAboutXml warning
    let missing_about: Vec<_> = mods
        .iter()
        .filter(|m| m.warnings.iter().any(|w| w.code == "MissingAboutXml"))
        .collect();
    assert_eq!(missing_about.len(), 2);
    let ws_missing = missing_about
        .iter()
        .find(|m| m.source == ModSource::Workshop)
        .expect("workshop missing About.xml entry");
    assert_eq!(ws_missing.published_file_id.as_deref(), Some("2999900001"));

    // All 3 duplicate packageIds retain distinct UIDs across Local and Workshop
    for dup_pkg in ["brrainz.harmony", "rimrust.dup.alpha", "rimrust.dup.beta"] {
        let matches: Vec<_> = mods.iter().filter(|m| m.package_id == dup_pkg).collect();
        assert_eq!(matches.len(), 2, "Expected 2 entries for duplicate {}", dup_pkg);
        assert_ne!(
            matches[0].uid, matches[1].uid,
            "Duplicate {} must have distinct UIDs",
            dup_pkg
        );
        assert!(matches.iter().any(|m| m.source == ModSource::Local));
        assert!(matches.iter().any(|m| m.source == ModSource::Workshop));
    }

    // Verify *ByVersion rules merged ONLY v1.5 and excluded v1.4
    let versioned = mods
        .iter()
        .find(|m| m.package_id == "rimrust.versioned.rules")
        .expect("versioned mod");
    assert!(versioned.dependencies.iter().any(|d| d.package_id == "rimrust.chain.base"));
    assert!(!versioned.dependencies.iter().any(|d| d.package_id == "old.dep14"));
    assert!(versioned.load_after.contains(&"ludeon.rimworld.biotech".to_string()));
    assert!(!versioned.load_after.contains(&"old.after14".to_string()));
    assert!(versioned.load_before.contains(&"rimrust.community.bottom".to_string()));
    assert!(versioned.force_load_after.contains(&"brrainz.harmony".to_string()));
    assert!(versioned.incompatible_with.contains(&"rimrust.incompat15".to_string()));
    assert!(!versioned.incompatible_with.contains(&"old.incompat14".to_string()));

    // Verify Preview.png detection worked
    let with_previews = mods.iter().filter(|m| m.preview_image_path.is_some()).count();
    assert!(with_previews >= 20, "Expected >= 20 preview images, found {}", with_previews);

    // Verify scan_workspace reads Version.txt accurately
    let workspace = scanner::scan_workspace(&paths).expect("scan_workspace");
    assert_eq!(workspace.game_version, "1.5.4104");
    assert_eq!(workspace.mods.len(), 305);
}

#[test]
fn e2e_tiered_topological_sort_300_mods_community_rules_and_cycle_breaking() {
    let env = MockRimWorldEnv::new();
    populate_large_fixture(&env);
    let paths = env.app_paths();
    let mods = scanner::scan_all_mods(&paths, "1.5.4104");

    // Parse realistic RimSort communityRules.json
    let community_json = r#"{
        "timestamp": 1730000000,
        "rules": {
            "RimRust.Community.Bottom": {
                "loadBottom": { "value": true, "comment": "Always load at bottom" }
            },
            "RimRust.Community.Second": {
                "loadAfter": {
                    "RimRust.Community.First": { "name": "Community First" }
                }
            }
        }
    }"#;
    let rules = community_rules::parse_community_rules_json(community_json).expect("parse rules");

    // Collect every unique packageId in the 305-mod fixture, then scramble order (reverse)
    let mut unique_pkgs: Vec<String> = Vec::new();
    let mut seen: HashSet<String> = HashSet::new();
    for m in &mods {
        if seen.insert(m.package_id.clone()) {
            unique_pkgs.push(m.package_id.clone());
        }
    }
    // Reverse so Harmony, Core, DLCs, chain deps, and bottom mod are completely out of order
    unique_pkgs.reverse();
    let expected_count = unique_pkgs.len();
    assert!(expected_count >= 300, "Expected >= 300 unique active mods");

    let sort_result = sorter::sort_active_mods(&unique_pkgs, &mods, Some(&rules));

    // Every single active mod must be preserved without drops or duplicates
    assert_eq!(sort_result.sorted_ids.len(), expected_count);
    let sorted_set: HashSet<&String> = sort_result.sorted_ids.iter().collect();
    assert_eq!(sorted_set.len(), expected_count);
    for id in &unique_pkgs {
        assert!(sorted_set.contains(id), "Sorter dropped active mod '{}'", id);
    }

    let pos = |pkg: &str| -> usize {
        sort_result
            .sorted_ids
            .iter()
            .position(|id| id == pkg)
            .unwrap_or_else(|| panic!("Missing '{}' in sorted_ids", pkg))
    };

    // 1. Harmony must be at exact index 0
    assert_eq!(sort_result.sorted_ids[0], "brrainz.harmony");

    // 2. Core + Official DLCs must follow in exact official order right after Tier 0
    assert_eq!(
        &sort_result.sorted_ids[1..=5],
        &[
            "ludeon.rimworld",
            "ludeon.rimworld.royalty",
            "ludeon.rimworld.ideology",
            "ludeon.rimworld.biotech",
            "ludeon.rimworld.anomaly",
        ]
    );

    // 3. Chain dependencies strictly respected: base -> mid -> leaf -> final
    assert!(pos("rimrust.chain.base") < pos("rimrust.chain.mid"));
    assert!(pos("rimrust.chain.mid") < pos("rimrust.chain.leaf"));
    assert!(pos("rimrust.chain.leaf") < pos("rimrust.chain.final"));

    // 4. Community rule loadAfter respected even though "Alpha Community Second" < "Zulu Community First"
    assert!(pos("rimrust.community.first") < pos("rimrust.community.second"));

    // 5. loadBottom mod must land at the very end (Tier 3)
    assert_eq!(
        sort_result.sorted_ids.last().map(String::as_str),
        Some("rimrust.community.bottom")
    );

    // 6. Explicit A <-> B cycle broke the lower-priority edge (A -> B loadAfter),
    // preserving higher-priority modDependency (B -> A), and emitted a warning
    assert!(
        !sort_result.warnings.is_empty(),
        "Expected cycle-breaking warning"
    );
    assert!(
        sort_result.warnings.iter().any(|w| w.to_lowercase().contains("cycle")),
        "Expected warning mentioning cycle, got: {:?}",
        sort_result.warnings
    );
    assert!(pos("rimrust.cycle.b") < pos("rimrust.cycle.a"));

    // 7. Determinism check
    let second_run = sorter::sort_active_mods(&unique_pkgs, &mods, Some(&rules));
    assert_eq!(sort_result.sorted_ids, second_run.sorted_ids);
}

#[test]
fn e2e_validator_detects_all_six_issue_kinds() {
    let env = MockRimWorldEnv::new();

    // Official Core + Royalty
    write_mod_xml(
        &env.data_dir,
        "Core",
        &simple_about_xml("Core", "Ludeon.RimWorld", &["1.5"], ""),
        false,
        None,
    );
    write_mod_xml(
        &env.data_dir,
        "Royalty",
        &simple_about_xml("Royalty", "Ludeon.RimWorld.Royalty", &["1.5"], ""),
        false,
        None,
    );

    // Harmony (Workshop)
    write_mod_xml(
        &env.workshop_dir,
        "2009463077",
        &simple_about_xml("Harmony", "Brrainz.Harmony", &["1.5"], ""),
        false,
        Some("2009463077"),
    );

    // Mod with MissingDependency + IncompatibleWith
    write_mod_xml(
        &env.local_dir,
        "ConflictA",
        &simple_about_xml(
            "Conflict A",
            "Test.ConflictA",
            &["1.5"],
            r#"  <modDependencies>
    <li>
      <packageId>Missing.Framework</packageId>
      <displayName>Missing Framework</displayName>
    </li>
  </modDependencies>
  <incompatibleWith>
    <li>Test.ConflictB</li>
  </incompatibleWith>"#,
        ),
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "ConflictB",
        &simple_about_xml(
            "Conflict B",
            "Test.ConflictB",
            &["1.5"],
            r#"  <incompatibleWith>
    <li>Test.ConflictA</li>
  </incompatibleWith>"#,
        ),
        false,
        None,
    );

    // VersionMismatch mod (only supports 1.3 and 1.4)
    write_mod_xml(
        &env.local_dir,
        "OutdatedMod",
        &simple_about_xml("Outdated Mod", "Test.Outdated", &["1.3", "1.4"], ""),
        false,
        None,
    );

    // DuplicatePackageId mod installed in both Local and Workshop
    write_mod_xml(
        &env.local_dir,
        "DupModLocal",
        &simple_about_xml("Duplicated Mod", "Test.Duplicate", &["1.5"], ""),
        false,
        None,
    );
    write_mod_xml(
        &env.workshop_dir,
        "2901111111",
        &simple_about_xml("Duplicated Mod", "Test.Duplicate", &["1.5"], ""),
        false,
        None,
    );

    // DependencyCycle pair (CycleX <-> CycleY)
    write_mod_xml(
        &env.local_dir,
        "CycleX",
        &simple_about_xml(
            "Cycle X",
            "Test.CycleX",
            &["1.5"],
            r#"  <loadAfter><li>Test.CycleY</li></loadAfter>"#,
        ),
        false,
        None,
    );
    write_mod_xml(
        &env.local_dir,
        "CycleY",
        &simple_about_xml(
            "Cycle Y",
            "Test.CycleY",
            &["1.5"],
            r#"  <loadAfter><li>Test.CycleX</li></loadAfter>"#,
        ),
        false,
        None,
    );

    let mods = scanner::scan_all_mods(&env.app_paths(), "1.5.4104");

    // Deliberately broken load order: Royalty BEFORE Core, Harmony AFTER Core
    let active_ids = vec![
        "ludeon.rimworld.royalty".to_string(),
        "ludeon.rimworld".to_string(),
        "brrainz.harmony".to_string(),
        "test.conflicta".to_string(),
        "test.conflictb".to_string(),
        "test.outdated".to_string(),
        "test.duplicate".to_string(),
        "test.cyclex".to_string(),
        "test.cycley".to_string(),
    ];

    let issues = validator::validate_active_mods(&active_ids, &mods, "1.5.4104 rev435");

    // 1. MissingDependency
    assert!(issues.iter().any(|i| {
        i.kind == IssueKind::MissingDependency
            && i.severity == IssueSeverity::Error
            && i.package_id == "test.conflicta"
            && i.related_package_id.as_deref() == Some("missing.framework")
    }));

    // 2. IncompatibleMod (must be deduplicated to 1 even though both declare each other)
    let incompat: Vec<_> = issues
        .iter()
        .filter(|i| i.kind == IssueKind::IncompatibleMod)
        .collect();
    assert_eq!(incompat.len(), 1);
    assert_eq!(incompat[0].severity, IssueSeverity::Error);

    // 3. VersionMismatch
    assert!(issues.iter().any(|i| {
        i.kind == IssueKind::VersionMismatch
            && i.severity == IssueSeverity::Warning
            && i.package_id == "test.outdated"
    }));

    // 4. DuplicatePackageId
    assert!(issues.iter().any(|i| {
        i.kind == IssueKind::DuplicatePackageId
            && i.severity == IssueSeverity::Warning
            && i.package_id == "test.duplicate"
    }));

    // 5. LoadOrderViolation (Harmony after Core & Royalty before Core)
    assert!(issues.iter().any(|i| {
        i.kind == IssueKind::LoadOrderViolation
            && i.severity == IssueSeverity::Error
            && i.package_id == "brrainz.harmony"
            && i.related_package_id.as_deref() == Some("ludeon.rimworld")
    }));
    assert!(issues.iter().any(|i| {
        i.kind == IssueKind::LoadOrderViolation
            && i.severity == IssueSeverity::Error
            && i.package_id == "ludeon.rimworld.royalty"
            && i.related_package_id.as_deref() == Some("ludeon.rimworld")
    }));

    // 6. DependencyCycle
    assert!(issues.iter().any(|i| {
        i.kind == IssueKind::DependencyCycle
            && i.severity == IssueSeverity::Warning
            && ((i.package_id == "test.cyclex" && i.related_package_id.as_deref() == Some("test.cycley"))
                || (i.package_id == "test.cycley" && i.related_package_id.as_deref() == Some("test.cyclex")))
    }));
}

#[test]
fn e2e_atomic_mods_config_roundtrip_preserves_version_expansions_and_backup() {
    let env = MockRimWorldEnv::new();
    let initial_xml = r#"<?xml version="1.0" encoding="utf-8"?>
<ModsConfigData>
  <version>1.5.4104 rev435</version>
  <activeMods>
    <li>ludeon.rimworld</li>
    <li>old.removed.mod</li>
  </activeMods>
  <knownExpansions>
    <li>ludeon.rimworld.royalty</li>
    <li>ludeon.rimworld.ideology</li>
    <li>ludeon.rimworld.biotech</li>
  </knownExpansions>
</ModsConfigData>
"#;
    let config_path = env.config_dir.join("ModsConfig.xml");
    fs::write(&config_path, initial_xml).unwrap();

    // Save with mixed case, duplicates, leading/trailing spaces, and empty string
    let new_active = vec![
        "  Brrainz.Harmony ".to_string(),
        "Ludeon.RimWorld".to_string(),
        "brrainz.harmony".to_string(),
        "".to_string(),
        "Ludeon.RimWorld.Royalty".to_string(),
        "Ludeon.RimWorld.Ideology".to_string(),
        "Ludeon.RimWorld.Biotech".to_string(),
        "UnlimitedHugs.HugsLib".to_string(),
    ];

    mods_config::save_mods_config(&env.config_dir, &new_active, "1.5.9999-fallback")
        .expect("save_mods_config");

    // 1. ModsConfig.xml.bak exists and matches previous file byte-for-byte
    let bak_path = env.config_dir.join("ModsConfig.xml.bak");
    assert!(bak_path.is_file(), "ModsConfig.xml.bak must be created");
    let bak_content = fs::read_to_string(&bak_path).unwrap();
    assert_eq!(bak_content, initial_xml);

    // 2. No leftover .tmp file remains
    assert!(
        !env.config_dir.join("ModsConfig.xml.tmp").exists(),
        "Temporary atomic write file must not remain"
    );

    // 3. Re-read ModsConfig.xml and verify strict preservation + normalization
    let parsed = mods_config::read_mods_config(&env.config_dir).expect("read_mods_config");
    assert_eq!(parsed.version, "1.5.4104 rev435");
    assert_eq!(
        parsed.known_expansions,
        vec![
            "ludeon.rimworld.royalty",
            "ludeon.rimworld.ideology",
            "ludeon.rimworld.biotech",
        ]
    );
    assert_eq!(
        parsed.active_mods,
        vec![
            "brrainz.harmony",
            "ludeon.rimworld",
            "ludeon.rimworld.royalty",
            "ludeon.rimworld.ideology",
            "ludeon.rimworld.biotech",
            "unlimitedhugs.hugslib",
        ]
    );
}

#[test]
fn e2e_profiles_rimpy_import_and_player_log_analyzer() {
    let env = MockRimWorldEnv::new();

    // Create scanned mods
    write_mod_xml(
        &env.data_dir,
        "Core",
        &simple_about_xml("Core", "Ludeon.RimWorld", &["1.5"], ""),
        false,
        None,
    );
    write_mod_xml(
        &env.workshop_dir,
        "2009463077",
        &simple_about_xml("Harmony", "Brrainz.Harmony", &["1.5"], ""),
        true,
        Some("2009463077"),
    );
    write_mod_xml(
        &env.local_dir,
        "PlasmaTurretsFolder",
        &simple_about_xml("Plasma Turrets Expanded", "Author.PlasmaTurrets", &["1.5"], ""),
        false,
        Some("2777777777"),
    );

    let scanned = scanner::scan_all_mods(&env.app_paths(), "1.5.4104");
    assert_eq!(scanned.len(), 3);

    // --- 1. Profiles Save / List / Update / Delete Round-Trip ---
    let profiles_path = env._tmp.path().join("app_data").join("profiles.json");
    assert!(profiles::list_profiles(&profiles_path).unwrap().is_empty());

    let created = profiles::save_profile(
        &profiles_path,
        None,
        "Combat Extended Run".to_string(),
        Some("Hardcore colony pack".to_string()),
        vec![
            "Brrainz.Harmony".to_string(),
            "Ludeon.RimWorld".to_string(),
            "Author.PlasmaTurrets".to_string(),
        ],
    )
    .expect("create profile");
    assert_eq!(created.name, "Combat Extended Run");
    assert_eq!(
        created.active_ids,
        vec!["brrainz.harmony", "ludeon.rimworld", "author.plasmaturrets"]
    );

    let updated = profiles::save_profile(
        &profiles_path,
        Some(created.id.clone()),
        "Combat Extended Run v2".to_string(),
        Some("Updated pack".to_string()),
        vec!["brrainz.harmony".to_string(), "ludeon.rimworld".to_string()],
    )
    .expect("update profile");
    assert_eq!(updated.id, created.id);
    assert_eq!(updated.created_at, created.created_at);
    assert_eq!(updated.name, "Combat Extended Run v2");

    let listed = profiles::list_profiles(&profiles_path).expect("list profiles");
    assert_eq!(listed.len(), 1);
    assert_eq!(listed[0].id, created.id);

    // Export XML & format markdown/text
    let exported_xml_path = env._tmp.path().join("exported_pack.xml");
    profiles::export_mod_list_xml(
        &exported_xml_path,
        &created.active_ids,
        "1.5.4104",
        &["ludeon.rimworld.royalty".to_string()],
    )
    .expect("export_mod_list_xml");
    let exported_str = fs::read_to_string(&exported_xml_path).unwrap();
    let reimported = profiles::import_mod_list_from_xml(&exported_str, &scanned).unwrap();
    assert_eq!(reimported.active_ids, created.active_ids);
    assert!(reimported.missing_mods.is_empty());

    let md = profiles::format_mod_list(&created.active_ids, &scanned, "markdown");
    assert!(md.contains("https://steamcommunity.com/sharedfiles/filedetails/?id=2009463077"));

    profiles::delete_profile(&profiles_path, &created.id).expect("delete profile");
    assert!(profiles::list_profiles(&profiles_path).unwrap().is_empty());

    // --- 2. RimPy XML Import Detecting Missing Mods with Workshop IDs ---
    let rimpy_xml = r#"<?xml version="1.0" encoding="utf-8"?>
<savedModList>
  <meta>
    <gameVersion>1.5.4104 rev435</gameVersion>
  </meta>
  <modList>
    <ids>
      <li>Brrainz.Harmony</li>
      <li>Ludeon.RimWorld</li>
      <li>Author.PlasmaTurrets</li>
      <li>OskarPotocki.VanillaFactionsExpanded.Core</li>
      <li>Krkr.RocketMan</li>
    </ids>
    <names>
      <li>Harmony</li>
      <li>Core</li>
      <li>Plasma Turrets Expanded</li>
      <li>Vanilla Expanded Framework</li>
      <li>RocketMan - Performance Mod</li>
    </names>
    <steamWorkshopIds>
      <li>2009463077</li>
      <li>0</li>
      <li>2777777777</li>
      <li>2023507013</li>
      <li>2479389928</li>
    </steamWorkshopIds>
  </modList>
</savedModList>"#;

    let imported = profiles::import_mod_list_from_xml(rimpy_xml, &scanned).expect("import RimPy");
    assert_eq!(imported.source_format, ImportSourceFormat::Rimpy);
    assert_eq!(imported.active_ids.len(), 5);
    assert_eq!(imported.missing_mods.len(), 2);

    let missing_map: HashMap<&str, (&Option<String>, &Option<String>)> = imported
        .missing_mods
        .iter()
        .map(|m| (m.package_id.as_str(), (&m.name, &m.workshop_id)))
        .collect();

    let vef = missing_map
        .get("oskarpotocki.vanillafactionsexpanded.core")
        .expect("VEF missing entry");
    assert_eq!(vef.0.as_deref(), Some("Vanilla Expanded Framework"));
    assert_eq!(vef.1.as_deref(), Some("2023507013"));

    let rocket = missing_map.get("krkr.rocketman").expect("RocketMan missing entry");
    assert_eq!(rocket.0.as_deref(), Some("RocketMan - Performance Mod"));
    assert_eq!(rocket.1.as_deref(), Some("2479389928"));

    // --- 3. Player.log Analyzer E2E ---
    // Place Player.log in parent of Config/ (mirrors real RimWorld UserData/Player.log layout)
    let player_log_path = env.config_dir.parent().unwrap().join("Player.log");
    let mock_log = r#"Mono path[0] = 'C:/Games/RimWorld/RimWorldWin64_Data/Managed'
RimWorld 1.5.4104 rev435
Fallback handler could not load library steam_api64
XML error: Could not find parent node named "TurretBase" while loading mod author.plasmaturrets
  at Verse.XmlInheritance.ResolveXmlNodes () [0x00018]
  at Verse.LoadedModManager.ApplyPatches () [0x00031]
Warning: Minor texture compression warning in VanillaTextures
NullReferenceException: Object reference not set to an instance of an object
  at PlasmaTurrets.CompBeamWeapon.Tick () [0x00004]
  (Filename: C:/Games/RimWorld/Mods/PlasmaTurretsFolder/Source/CompBeamWeapon.cs Line: 88)
UnloadTime: 1.421000 ms
"#;
    fs::write(&player_log_path, mock_log).unwrap();

    let resolved_log =
        log_analyzer::resolve_player_log_path(Some(&env.config_dir), None).expect("resolve log");
    assert_eq!(resolved_log, player_log_path);

    let analysis = log_analyzer::analyze_player_log_file(Some(&resolved_log), &scanned)
        .expect("analyze_player_log_file");
    assert!(analysis.exists);
    assert_eq!(analysis.error_count, 2);
    assert_eq!(analysis.warning_count, 1);
    assert_eq!(analysis.entries.len(), 3);

    // Entry 0: XML error matched by packageId
    assert_eq!(analysis.entries[0].level, LogEntryLevel::Error);
    assert_eq!(
        analysis.entries[0].matched_package_id.as_deref(),
        Some("author.plasmaturrets")
    );
    assert_eq!(
        analysis.entries[0].matched_mod_name.as_deref(),
        Some("Plasma Turrets Expanded")
    );
    assert!(analysis.entries[0].detail.contains("Verse.XmlInheritance.ResolveXmlNodes"));

    // Entry 1: Warning (unmatched)
    assert_eq!(analysis.entries[1].level, LogEntryLevel::Warning);
    assert_eq!(analysis.entries[1].matched_package_id, None);

    // Entry 2: NullReferenceException matched by folder name in stack trace
    assert_eq!(analysis.entries[2].level, LogEntryLevel::Error);
    assert_eq!(
        analysis.entries[2].matched_package_id.as_deref(),
        Some("author.plasmaturrets")
    );
    assert_eq!(
        analysis.entries[2].matched_mod_name.as_deref(),
        Some("Plasma Turrets Expanded")
    );
    assert!(analysis.entries[2].detail.contains("CompBeamWeapon.cs"));
}

#[test]
fn e2e_zero_data_loss_across_v010_upgrade() {
    use rimrust_lib::core::{history, user_rules};
    use rimrust_lib::models::AppSettings;

    // 1. Guard: bundle identifier MUST remain "com.rimrust.app" so %APPDATA%/com.rimrust.app
    //    never changes across updates (preventing silent user data orphaning).
    let conf_path = Path::new(env!("CARGO_MANIFEST_DIR")).join("tauri.conf.json");
    let conf_str = fs::read_to_string(&conf_path).expect("read tauri.conf.json");
    let conf_json: serde_json::Value =
        serde_json::from_str(&conf_str).expect("parse tauri.conf.json");
    assert_eq!(
        conf_json.get("identifier").and_then(|v| v.as_str()),
        Some("com.rimrust.app"),
        "Bundle identifier must stay stable across updates to guarantee zero data loss"
    );
    assert_eq!(
        conf_json
            .pointer("/app/windows/0/center")
            .and_then(|v| v.as_bool()),
        Some(true),
        "Main window should open centered"
    );

    // 2. Legacy v0.1.0 settings.json (without newer optional fields like steamcmdPath)
    //    must deserialize cleanly with zero data loss.
    let legacy_settings_json = r##"{
        "paths": {
            "gameDir": "C:\\Program Files\\Epic Games\\RimWorld",
            "localModsDir": "C:\\Program Files\\Epic Games\\RimWorld\\Mods",
            "workshopModsDir": null,
            "configDir": "C:\\Users\\Test\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config"
        },
        "useCommunityRules": true,
        "launchArgs": ["-quicktest"],
        "launchViaSteam": false,
        "modColors": {
            "brrainz.harmony": "#f59e0b"
        }
    }"##;
    let parsed_settings: AppSettings =
        serde_json::from_str(legacy_settings_json).expect("legacy v0.1.0 settings must load");
    assert_eq!(
        parsed_settings.paths.game_dir.as_deref(),
        Some(r"C:\Program Files\Epic Games\RimWorld")
    );
    assert_eq!(parsed_settings.steamcmd_path, None);
    assert_eq!(
        parsed_settings
            .mod_colors
            .get("brrainz.harmony")
            .map(String::as_str),
        Some("#f59e0b")
    );

    // 3. Profiles, snapshot history, and user rules JSON files survive upgrade intact.
    let tmp = TempDir::new().unwrap();
    let profiles_path = tmp.path().join("profiles.json");
    let history_path = tmp.path().join("history.json");
    let user_rules_path = tmp.path().join("user_rules.json");

    profiles::save_profile(
        &profiles_path,
        None,
        "Epic Main Save".to_string(),
        Some("117 mods".to_string()),
        vec!["brrainz.harmony".to_string(), "ludeon.rimworld".to_string()],
    )
    .expect("save profile");
    history::record_snapshot(
        &history_path,
        &["brrainz.harmony".to_string(), "ludeon.rimworld".to_string()],
        Some("Before v0.1.1".to_string()),
    )
    .expect("record snapshot");
    user_rules::save_user_rule(
        &user_rules_path,
        rimrust_lib::models::UserSortRule {
            id: String::new(),
            package_id: "my.custom.mod".to_string(),
            kind: rimrust_lib::models::UserRuleKind::LoadBottom,
            target_package_id: None,
            comment: Some("Keep at bottom".to_string()),
        },
    )
    .expect("save user rule");

    assert_eq!(profiles::list_profiles(&profiles_path).unwrap().len(), 1);
    assert_eq!(history::list_snapshots(&history_path).unwrap().len(), 1);
    assert_eq!(user_rules::load_user_rules(&user_rules_path).unwrap().len(), 1);
}
