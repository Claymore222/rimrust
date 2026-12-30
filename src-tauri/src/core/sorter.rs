use crate::tr;
use std::cmp::Reverse;
use std::collections::{BinaryHeap, HashMap};

use petgraph::graph::{DiGraph, EdgeIndex, NodeIndex};
use petgraph::visit::EdgeRef;
use petgraph::Direction;

use crate::core::community_rules::CommunityRules;
use crate::core::mods_config::normalize_active_ids;
use crate::models::{ModMetadata, ModSource, SortResult, UserRuleKind, UserSortRule};

const HARMONY_ID: &str = "brrainz.harmony";
const WELL_KNOWN_TOP_MODS: &[&str] = &["zetrith.prepatcher", "bs.fishery"];
const OFFICIAL_ORDER: &[&str] = &[
    "ludeon.rimworld",
    "ludeon.rimworld.royalty",
    "ludeon.rimworld.ideology",
    "ludeon.rimworld.biotech",
    "ludeon.rimworld.anomaly",
    "ludeon.rimworld.odyssey",
];
const WELL_KNOWN_BOTTOM_MODS: &[&str] = &["krkr.rocketman", "bs.performance"];

const PRIORITY_USER: u8 = 4; // Custom user rules (highest priority)
const PRIORITY_HIGH: u8 = 3; // Official order, Harmony-first, forceLoadBefore/After, modDependencies
const PRIORITY_MEDIUM: u8 = 2; // About.xml loadBefore/After
const PRIORITY_LOW: u8 = 1; // Community rules loadBefore/After

#[derive(Debug, Clone)]
struct SortNode {
    package_id: String,
    sort_name: String,
    tier: u8,
    sub_rank: u16,
}

#[derive(Debug, Clone)]
struct SortEdge {
    priority: u8,
    reason: String,
}

fn is_official_fixed(pkg_id: &str, meta: Option<&ModMetadata>) -> bool {
    OFFICIAL_ORDER.contains(&pkg_id) || meta.is_some_and(|m| m.source == ModSource::Official)
}

fn official_order_index(pkg_id: &str) -> Option<usize> {
    OFFICIAL_ORDER.iter().position(|&id| id == pkg_id)
}

fn tier_label(pkg_id: &str, tier: u8, meta: Option<&ModMetadata>) -> String {
    if pkg_id == HARMONY_ID {
        return tr!("Harmony", "Harmony");
    }
    if is_official_fixed(pkg_id, meta) {
        return if pkg_id == "ludeon.rimworld" {
            tr!("Core", "Core")
        } else {
            tr!("resmi DLC", "official DLC")
        };
    }
    match tier {
        0 => tr!("en üst", "loadTop"),
        3 => tr!("en alt", "loadBottom"),
        _ => tr!("standart", "standard"),
    }
}

/// Computes `(tier, sub_rank)` for a mod:
/// - Tier 0: `brrainz.harmony` (sub_rank 0), well-known top loaders (1), community `loadTop` (2)
/// - Tier 1: Official Core & DLCs in fixed RimWorld order
/// - Tier 2: Standard mods & libraries
/// - Tier 3: `loadBottom` mods (community rules or well-known bottom mods)
fn classify_tier(
    pkg_id: &str,
    meta: Option<&ModMetadata>,
    community_rules: Option<&CommunityRules>,
    user_tier_overrides: &HashMap<String, UserRuleKind>,
) -> (u8, u16) {
    if pkg_id == HARMONY_ID {
        return (0, 0);
    }

    if let Some(pos) = OFFICIAL_ORDER.iter().position(|&id| id == pkg_id) {
        return (1, pos as u16);
    }

    if meta.is_some_and(|m| m.source == ModSource::Official) {
        return (1, 100);
    }

    if let Some(&override_kind) = user_tier_overrides.get(pkg_id) {
        match override_kind {
            UserRuleKind::LoadTop => return (0, 50),
            UserRuleKind::LoadBottom => return (3, 0),
            UserRuleKind::LoadAfter | UserRuleKind::LoadBefore => {}
        }
    }

    if let Some(pos) = WELL_KNOWN_TOP_MODS.iter().position(|&id| id == pkg_id) {
        return (0, 1 + pos as u16);
    }

    let rule = community_rules.and_then(|cr| cr.rules.get(pkg_id));

    if rule.is_some_and(|r| r.load_top) {
        return (0, 100);
    }

    if rule.is_some_and(|r| r.load_bottom)
        || WELL_KNOWN_BOTTOM_MODS.iter().any(|&id| id == pkg_id)
    {
        return (3, 0);
    }

    (2, 0)
}

fn add_or_upgrade_edge(
    graph: &mut DiGraph<SortNode, SortEdge>,
    from: NodeIndex,
    to: NodeIndex,
    priority: u8,
    reason: String,
) {
    if from == to {
        return;
    }

    // Only allow edges that respect tier order (tier(from) <= tier(to))
    if graph[from].tier > graph[to].tier {
        return;
    }

    if let Some(existing_idx) = graph.find_edge(from, to) {
        let edge = &mut graph[existing_idx];
        if priority > edge.priority {
            edge.priority = priority;
            edge.reason = reason;
        }
    } else {
        graph.add_edge(from, to, SortEdge { priority, reason });
    }
}

/// Finds a deterministic directed cycle among unvisited nodes in `target_tier`.
/// Guaranteed to find a cycle whenever `heap[target_tier]` is empty and at least one
/// node in `target_tier` remains unvisited (since every unvisited node has an unvisited
/// predecessor in `target_tier`).
fn find_cycle_in_tier(
    graph: &DiGraph<SortNode, SortEdge>,
    visited: &[bool],
    target_tier: u8,
) -> Option<Vec<EdgeIndex>> {
    // Start from the lexicographically smallest unvisited node in target_tier
    let mut current = graph
        .node_indices()
        .filter(|&n| !visited[n.index()] && graph[n].tier == target_tier)
        .min_by(|&a, &b| graph[a].package_id.cmp(&graph[b].package_id))?;

    let mut path_nodes: Vec<NodeIndex> = Vec::new();
    let mut path_edges: Vec<EdgeIndex> = Vec::new();
    let mut index_in_path: HashMap<NodeIndex, usize> = HashMap::new();

    loop {
        if let Some(&loop_start) = index_in_path.get(&current) {
            // Edges in path_edges[loop_start..] form an exact cycle
            return Some(path_edges[loop_start..].to_vec());
        }

        index_in_path.insert(current, path_nodes.len());
        path_nodes.push(current);

        // Pick a deterministic incoming edge from another unvisited node in target_tier
        let next_edge = graph
            .edges_directed(current, Direction::Incoming)
            .filter(|e| !visited[e.source().index()] && graph[e.source()].tier == target_tier)
            .min_by(|a, b| {
                a.weight()
                    .priority
                    .cmp(&b.weight().priority)
                    .then_with(|| graph[a.source()].package_id.cmp(&graph[b.source()].package_id))
            })?;

        path_edges.push(next_edge.id());
        current = next_edge.source();
    }
}

/// Performs deterministic tiered topological sorting of `active_ids` using `petgraph::DiGraph`
/// and Kahn's algorithm with automatic lowest-priority cycle breaking.
/// Never panics and never drops any active mod.
pub fn sort_active_mods(
    active_ids: &[String],
    mods: &[ModMetadata],
    community_rules: Option<&CommunityRules>,
) -> SortResult {
    sort_active_mods_with_user_rules(active_ids, mods, community_rules, None)
}

/// Same as `sort_active_mods`, additionally applying custom `UserSortRule` overrides at Priority 4
/// (highest priority, overriding community rules and About.xml ordering).
pub fn sort_active_mods_with_user_rules(
    active_ids: &[String],
    mods: &[ModMetadata],
    community_rules: Option<&CommunityRules>,
    user_rules: Option<&[UserSortRule]>,
) -> SortResult {
    let normalized_ids = normalize_active_ids(active_ids);
    if normalized_ids.is_empty() {
        return SortResult {
            sorted_ids: Vec::new(),
            warnings: Vec::new(),
        };
    }

    // Collect user tier overrides (LoadTop / LoadBottom)
    let mut user_tier_overrides: HashMap<String, UserRuleKind> = HashMap::new();
    if let Some(rules) = user_rules {
        for r in rules {
            if matches!(r.kind, UserRuleKind::LoadTop | UserRuleKind::LoadBottom) {
                let pkg = r.package_id.trim().to_lowercase();
                if !pkg.is_empty() {
                    user_tier_overrides.insert(pkg, r.kind);
                }
            }
        }
    }

    // Map lowercase packageId -> primary ModMetadata (first scanned entry wins: Official > Local > Workshop)
    let mut meta_by_pkg: HashMap<String, &ModMetadata> = HashMap::new();
    for m in mods {
        meta_by_pkg
            .entry(m.package_id.to_lowercase())
            .or_insert(m);
    }

    let mut graph: DiGraph<SortNode, SortEdge> = DiGraph::with_capacity(normalized_ids.len(), 0);
    let mut node_by_pkg: HashMap<String, NodeIndex> = HashMap::with_capacity(normalized_ids.len());
    let mut warnings: Vec<String> = Vec::new();

    for pkg_id in &normalized_ids {
        let meta = meta_by_pkg.get(pkg_id).copied();
        let (tier, sub_rank) = classify_tier(pkg_id, meta, community_rules, &user_tier_overrides);
        let sort_name = meta
            .map(|m| m.name.trim().to_lowercase())
            .filter(|s| !s.is_empty())
            .unwrap_or_else(|| pkg_id.clone());

        let idx = graph.add_node(SortNode {
            package_id: pkg_id.clone(),
            sort_name,
            tier,
            sub_rank,
        });
        node_by_pkg.insert(pkg_id.clone(), idx);
    }

    // Warn when a user LoadTop/LoadBottom rule targets Harmony or an official Core/DLC mod
    if let Some(rules) = user_rules {
        for r in rules {
            let pkg_id = r.package_id.trim().to_lowercase();
            if !node_by_pkg.contains_key(&pkg_id) {
                continue;
            }
            let meta = meta_by_pkg.get(&pkg_id).copied();
            match r.kind {
                UserRuleKind::LoadBottom if pkg_id == HARMONY_ID => {
                    warnings.push(tr!(
                        "Özel kural sabit sırayla çeliştiği için yok sayıldı: '{}' en alta sabitlenemez (Harmony her zaman en üstte yüklenir).",
                        "Custom rule ignored due to fixed load order: '{}' cannot be pinned to bottom (Harmony always loads first).",
                        pkg_id
                    ));
                }
                UserRuleKind::LoadTop | UserRuleKind::LoadBottom
                    if is_official_fixed(&pkg_id, meta) =>
                {
                    let pos_label = match r.kind {
                        UserRuleKind::LoadTop => tr!("en üste", "to top"),
                        UserRuleKind::LoadBottom => tr!("en alta", "to bottom"),
                        _ => unreachable!(),
                    };
                    warnings.push(tr!(
                        "Özel kural sabit sırayla çeliştiği için yok sayıldı: '{}' {} sabitlenemez (Core ve resmi DLC sırası sabittir).",
                        "Custom rule ignored due to fixed load order: '{}' cannot be pinned {} (Core and official DLC order is fixed).",
                        pkg_id, pos_label
                    ));
                }
                _ => {}
            }
        }
    }

    // 1. Priority 3: Harmony precedes all other Tier 0 mods
    if let Some(&harmony_idx) = node_by_pkg.get(HARMONY_ID) {
        let other_tier0: Vec<NodeIndex> = graph
            .node_indices()
            .filter(|&n| n != harmony_idx && graph[n].tier == 0)
            .collect();
        for other in other_tier0 {
            add_or_upgrade_edge(
                &mut graph,
                harmony_idx,
                other,
                PRIORITY_HIGH,
                tr!("Harmony en önce yüklenmeli", "Harmony must load first"),
            );
        }
    }

    // 2. Priority 3: Fixed official order among present official expansions
    let present_official: Vec<NodeIndex> = OFFICIAL_ORDER
        .iter()
        .filter_map(|&id| node_by_pkg.get(id).copied())
        .collect();
    for pair in present_official.windows(2) {
        add_or_upgrade_edge(
            &mut graph,
            pair[0],
            pair[1],
            PRIORITY_HIGH,
            tr!("resmi RimWorld sırası", "Official RimWorld load order"),
        );
    }

    // 3. About.xml constraints (Priority 3 for dependencies & forceLoad*, Priority 2 for load*)
    for pkg_id in &normalized_ids {
        let Some(&node_idx) = node_by_pkg.get(pkg_id) else {
            continue;
        };
        let Some(meta) = meta_by_pkg.get(pkg_id).copied() else {
            continue;
        };

        for dep in &meta.dependencies {
            let dep_id = dep.package_id.trim().to_lowercase();
            if let Some(&dep_idx) = node_by_pkg.get(&dep_id) {
                add_or_upgrade_edge(
                    &mut graph,
                    dep_idx,
                    node_idx,
                    PRIORITY_HIGH,
                    tr!(
                        "modDependency ({}, {} moduna bağımlı)",
                        "modDependency ({} depends on {})",
                        pkg_id, dep_id
                    ),
                );
            }
        }

        for other in &meta.force_load_after {
            let other_id = other.trim().to_lowercase();
            if let Some(&other_idx) = node_by_pkg.get(&other_id) {
                add_or_upgrade_edge(
                    &mut graph,
                    other_idx,
                    node_idx,
                    PRIORITY_HIGH,
                    tr!(
                        "forceLoadAfter ({}, {} modundan sonra)",
                        "forceLoadAfter ({} after {})",
                        pkg_id, other_id
                    ),
                );
            }
        }

        for other in &meta.force_load_before {
            let other_id = other.trim().to_lowercase();
            if let Some(&other_idx) = node_by_pkg.get(&other_id) {
                add_or_upgrade_edge(
                    &mut graph,
                    node_idx,
                    other_idx,
                    PRIORITY_HIGH,
                    tr!(
                        "forceLoadBefore ({}, {} modundan önce)",
                        "forceLoadBefore ({} before {})",
                        pkg_id, other_id
                    ),
                );
            }
        }

        for other in &meta.load_after {
            let other_id = other.trim().to_lowercase();
            if let Some(&other_idx) = node_by_pkg.get(&other_id) {
                add_or_upgrade_edge(
                    &mut graph,
                    other_idx,
                    node_idx,
                    PRIORITY_MEDIUM,
                    tr!(
                        "About.xml loadAfter ({}, {} modundan sonra)",
                        "About.xml loadAfter ({} after {})",
                        pkg_id, other_id
                    ),
                );
            }
        }

        for other in &meta.load_before {
            let other_id = other.trim().to_lowercase();
            if let Some(&other_idx) = node_by_pkg.get(&other_id) {
                add_or_upgrade_edge(
                    &mut graph,
                    node_idx,
                    other_idx,
                    PRIORITY_MEDIUM,
                    tr!(
                        "About.xml loadBefore ({}, {} modundan önce)",
                        "About.xml loadBefore ({} before {})",
                        pkg_id, other_id
                    ),
                );
            }
        }
    }

    // 4. Community rules constraints (Priority 1)
    if let Some(cr) = community_rules {
        for pkg_id in &normalized_ids {
            let Some(&node_idx) = node_by_pkg.get(pkg_id) else {
                continue;
            };
            let Some(rule) = cr.rules.get(pkg_id) else {
                continue;
            };

            for other in &rule.load_after {
                if let Some(&other_idx) = node_by_pkg.get(other) {
                    add_or_upgrade_edge(
                        &mut graph,
                        other_idx,
                        node_idx,
                        PRIORITY_LOW,
                        tr!(
                            "topluluk kuralı loadAfter ({}, {} modundan sonra)",
                            "Community rule loadAfter ({} after {})",
                            pkg_id, other
                        ),
                    );
                }
            }

            for other in &rule.load_before {
                if let Some(&other_idx) = node_by_pkg.get(other) {
                    add_or_upgrade_edge(
                        &mut graph,
                        node_idx,
                        other_idx,
                        PRIORITY_LOW,
                        tr!(
                            "topluluk kuralı loadBefore ({}, {} modundan önce)",
                            "Community rule loadBefore ({} before {})",
                            pkg_id, other
                        ),
                    );
                }
            }
        }
    }

    // 4b. Custom user sorting rules (Priority 4 — highest priority)
    if let Some(rules) = user_rules {
        for r in rules {
            let pkg_id = r.package_id.trim().to_lowercase();
            let Some(&node_idx) = node_by_pkg.get(&pkg_id) else {
                continue;
            };
            let Some(target_id) = r
                .target_package_id
                .as_deref()
                .map(|s| s.trim().to_lowercase())
                .filter(|s| !s.is_empty())
            else {
                continue;
            };
            let Some(&target_idx) = node_by_pkg.get(&target_id) else {
                continue;
            };

            let (from_idx, to_idx, rule_desc, edge_reason) = match r.kind {
                UserRuleKind::LoadAfter => (
                    target_idx,
                    node_idx,
                    tr!(
                        "'{}', '{}' modundan sonra",
                        "'{}' after '{}'",
                        pkg_id, target_id
                    ),
                    tr!(
                        "özel kural loadAfter ({}, {} modundan sonra)",
                        "User rule loadAfter ({} after {})",
                        pkg_id, target_id
                    ),
                ),
                UserRuleKind::LoadBefore => (
                    node_idx,
                    target_idx,
                    tr!(
                        "'{}', '{}' modundan önce",
                        "'{}' before '{}'",
                        pkg_id, target_id
                    ),
                    tr!(
                        "özel kural loadBefore ({}, {} modundan önce)",
                        "User rule loadBefore ({} before {})",
                        pkg_id, target_id
                    ),
                ),
                UserRuleKind::LoadTop | UserRuleKind::LoadBottom => continue,
            };

            if from_idx == to_idx {
                continue;
            }

            let from_pkg = graph[from_idx].package_id.clone();
            let to_pkg = graph[to_idx].package_id.clone();

            if graph[from_idx].tier > graph[to_idx].tier {
                let from_lbl = tier_label(
                    &from_pkg,
                    graph[from_idx].tier,
                    meta_by_pkg.get(&from_pkg).copied(),
                );
                let to_lbl = tier_label(
                    &to_pkg,
                    graph[to_idx].tier,
                    meta_by_pkg.get(&to_pkg).copied(),
                );
                warnings.push(tr!(
                    "Özel kural sabit sırayla çeliştiği için yok sayıldı ({}): '{}' ({}) her zaman '{}' ({}) modundan sonra yüklenir.",
                    "Custom rule ignored due to fixed load order ({}): '{}' ({}) always loads after '{}' ({}).",
                    rule_desc, from_pkg, from_lbl, to_pkg, to_lbl
                ));
                continue;
            }

            if to_pkg == HARMONY_ID {
                warnings.push(tr!(
                    "Özel kural sabit sırayla çeliştiği için yok sayıldı ({}): Harmony her zaman en önce yüklenir.",
                    "Custom rule ignored due to fixed load order ({}): Harmony must always load first.",
                    rule_desc
                ));
                continue;
            }

            if let (Some(from_pos), Some(to_pos)) = (
                official_order_index(&from_pkg),
                official_order_index(&to_pkg),
            ) {
                if from_pos > to_pos {
                    warnings.push(tr!(
                        "Özel kural sabit sırayla çeliştiği için yok sayıldı ({}): Core ve resmi DLC sırası sabittir.",
                        "Custom rule ignored due to fixed load order ({}): Core and official DLC order is fixed.",
                        rule_desc
                    ));
                    continue;
                }
            }

            add_or_upgrade_edge(&mut graph, from_idx, to_idx, PRIORITY_USER, edge_reason);
        }
    }

    // 5. Tiered Kahn's algorithm with deterministic tie-breaking and cycle breaking
    let node_count = graph.node_count();
    let mut in_degree = vec![0usize; node_count];
    let mut visited = vec![false; node_count];
    let mut remaining_per_tier = [0usize; 4];

    for edge in graph.edge_references() {
        in_degree[edge.target().index()] += 1;
    }

    // Min-heap key: Reverse((sub_rank, sort_name, package_id, node_index))
    type HeapKey = Reverse<(u16, String, String, NodeIndex)>;
    let mut heaps: [BinaryHeap<HeapKey>; 4] = [
        BinaryHeap::new(),
        BinaryHeap::new(),
        BinaryHeap::new(),
        BinaryHeap::new(),
    ];

    for idx in graph.node_indices() {
        let node = &graph[idx];
        let tier = (node.tier as usize).min(3);
        remaining_per_tier[tier] += 1;
        if in_degree[idx.index()] == 0 {
            heaps[tier].push(Reverse((
                node.sub_rank,
                node.sort_name.clone(),
                node.package_id.clone(),
                idx,
            )));
        }
    }

    let mut sorted_ids = Vec::with_capacity(node_count);

    while sorted_ids.len() < node_count {
        let Some(min_tier) = remaining_per_tier.iter().position(|&c| c > 0) else {
            break;
        };

        if let Some(Reverse((_, _, _, u))) = heaps[min_tier].pop() {
            if visited[u.index()] {
                continue;
            }
            visited[u.index()] = true;
            remaining_per_tier[min_tier] -= 1;
            sorted_ids.push(graph[u].package_id.clone());

            let neighbors: Vec<NodeIndex> = graph
                .neighbors_directed(u, Direction::Outgoing)
                .collect();
            for v in neighbors {
                if visited[v.index()] {
                    continue;
                }
                in_degree[v.index()] = in_degree[v.index()].saturating_sub(1);
                if in_degree[v.index()] == 0 {
                    let v_node = &graph[v];
                    let v_tier = (v_node.tier as usize).min(3);
                    heaps[v_tier].push(Reverse((
                        v_node.sub_rank,
                        v_node.sort_name.clone(),
                        v_node.package_id.clone(),
                        v,
                    )));
                }
            }
        } else {
            // Stall in min_tier => cycle exists among unvisited nodes in min_tier
            let Some(cycle_edges) = find_cycle_in_tier(&graph, &visited, min_tier as u8) else {
                // Defensive fallback: break by emitting smallest unvisited node in min_tier
                if let Some(u) = graph
                    .node_indices()
                    .filter(|&n| !visited[n.index()] && graph[n].tier as usize == min_tier)
                    .min_by(|&a, &b| graph[a].package_id.cmp(&graph[b].package_id))
                {
                    let node = &graph[u];
                    heaps[min_tier].push(Reverse((
                        node.sub_rank,
                        node.sort_name.clone(),
                        node.package_id.clone(),
                        u,
                    )));
                    continue;
                } else {
                    break;
                }
            };

            // Choose the lowest-priority edge participating in the cycle (deterministic tie-break)
            let edge_to_remove = cycle_edges
                .into_iter()
                .min_by(|&ea, &eb| {
                    let (sa, ta) = graph.edge_endpoints(ea).unwrap();
                    let (sb, tb) = graph.edge_endpoints(eb).unwrap();
                    graph[ea]
                        .priority
                        .cmp(&graph[eb].priority)
                        .then_with(|| graph[sa].package_id.cmp(&graph[sb].package_id))
                        .then_with(|| graph[ta].package_id.cmp(&graph[tb].package_id))
                })
                .unwrap();

            let (src, dst) = graph.edge_endpoints(edge_to_remove).unwrap();
            let src_id = graph[src].package_id.clone();
            let dst_id = graph[dst].package_id.clone();
            let reason = graph[edge_to_remove].reason.clone();

            graph.remove_edge(edge_to_remove);
            in_degree[dst.index()] = in_degree[dst.index()].saturating_sub(1);

            warnings.push(tr!(
                "Bağımlılık döngüsü, '{}' -> '{}' kuralı yok sayılarak çözüldü ({}).",
                "Dependency cycle broken by ignoring rule '{}' -> '{}' ({}).",
                src_id, dst_id, reason
            ));

            if in_degree[dst.index()] == 0 && !visited[dst.index()] {
                let dst_node = &graph[dst];
                let dst_tier = (dst_node.tier as usize).min(3);
                heaps[dst_tier].push(Reverse((
                    dst_node.sub_rank,
                    dst_node.sort_name.clone(),
                    dst_node.package_id.clone(),
                    dst,
                )));
            }
        }
    }

    SortResult {
        sorted_ids,
        warnings,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::core::community_rules::{CommunityRules, ModRule};
    use crate::models::ModDependency;

    fn make_mod(pkg: &str, name: &str, source: ModSource) -> ModMetadata {
        ModMetadata {
            uid: format!("/mods/{}", pkg),
            package_id: pkg.to_lowercase(),
            name: name.to_string(),
            author: "Tester".to_string(),
            description: String::new(),
            path: format!("/mods/{}", pkg),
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
    fn test_harmony_core_dlc_and_tiers_order() {
        let mods = vec![
            make_mod("ludeon.rimworld", "Core", ModSource::Official),
            make_mod("ludeon.rimworld.royalty", "Royalty", ModSource::Official),
            make_mod("ludeon.rimworld.ideology", "Ideology", ModSource::Official),
            make_mod("ludeon.rimworld.biotech", "Biotech", ModSource::Official),
            make_mod("ludeon.rimworld.anomaly", "Anomaly", ModSource::Official),
            make_mod("ludeon.rimworld.odyssey", "Odyssey", ModSource::Official),
            make_mod("brrainz.harmony", "Harmony", ModSource::Workshop),
            make_mod("zetrith.prepatcher", "Prepatcher", ModSource::Workshop),
            make_mod("krkr.rocketman", "RocketMan", ModSource::Workshop),
            make_mod("user.alpha", "Alpha Mod", ModSource::Local),
            make_mod("user.zebra", "Zebra Mod", ModSource::Local),
        ];

        // Scrambled input order
        let active = vec![
            "krkr.rocketman".to_string(),
            "user.zebra".to_string(),
            "ludeon.rimworld.odyssey".to_string(),
            "ludeon.rimworld.anomaly".to_string(),
            "zetrith.prepatcher".to_string(),
            "ludeon.rimworld.biotech".to_string(),
            "user.alpha".to_string(),
            "ludeon.rimworld.ideology".to_string(),
            "ludeon.rimworld.royalty".to_string(),
            "ludeon.rimworld".to_string(),
            "brrainz.harmony".to_string(),
        ];

        let res = sort_active_mods(&active, &mods, None);
        assert!(res.warnings.is_empty(), "warnings: {:?}", res.warnings);
        assert_eq!(
            res.sorted_ids,
            vec![
                "brrainz.harmony",
                "zetrith.prepatcher",
                "ludeon.rimworld",
                "ludeon.rimworld.royalty",
                "ludeon.rimworld.ideology",
                "ludeon.rimworld.biotech",
                "ludeon.rimworld.anomaly",
                "ludeon.rimworld.odyssey",
                "user.alpha",
                "user.zebra",
                "krkr.rocketman",
            ]
        );
    }

    #[test]
    fn test_chain_dependencies_and_alphabetical_tie_breaking() {
        let mod_a = make_mod("test.a", "Zeta Base", ModSource::Local);
        let mut mod_b = make_mod("test.b", "Middle Mod", ModSource::Local);
        mod_b.dependencies.push(ModDependency {
            package_id: "test.a".to_string(),
            display_name: None,
            steam_workshop_url: None,
            download_url: None,
        });
        let mut mod_c = make_mod("test.c", "Alpha Child", ModSource::Local);
        mod_c.load_after.push("test.b".to_string());

        let tie_1 = make_mod("test.tie1", "Bravo Independent", ModSource::Local);
        let tie_2 = make_mod("test.tie2", "Charlie Independent", ModSource::Local);

        let active = vec![
            "test.c".to_string(),
            "test.tie2".to_string(),
            "test.b".to_string(),
            "test.tie1".to_string(),
            "test.a".to_string(),
        ];

        let res = sort_active_mods(&active, &[mod_a, mod_b, mod_c, tie_1, tie_2], None);
        assert!(res.warnings.is_empty());

        let pos = |id: &str| res.sorted_ids.iter().position(|x| x == id).unwrap();
        assert!(pos("test.a") < pos("test.b"));
        assert!(pos("test.b") < pos("test.c"));
        assert!(pos("test.tie1") < pos("test.tie2"));
    }

    #[test]
    fn test_cycle_detection_and_lowest_priority_breaking() {
        let mut mod_a = make_mod("test.a", "Mod A", ModSource::Local);
        // Priority 3: A depends on B (so B -> A)
        mod_a.dependencies.push(ModDependency {
            package_id: "test.b".to_string(),
            display_name: None,
            steam_workshop_url: None,
            download_url: None,
        });

        let mut mod_b = make_mod("test.b", "Mod B", ModSource::Local);
        // Priority 2: B loadAfter A (so A -> B) -> cycle with lower priority than B -> A!
        mod_b.load_after.push("test.a".to_string());

        let res = sort_active_mods(
            &["test.a".to_string(), "test.b".to_string()],
            &[mod_a, mod_b],
            None,
        );

        assert_eq!(res.sorted_ids.len(), 2);
        // Lower-priority edge (A -> B) is broken, preserving high-priority dependency (B -> A)
        assert_eq!(res.sorted_ids, vec!["test.b", "test.a"]);
        assert_eq!(res.warnings.len(), 1);
        assert!(res.warnings[0].contains("cycle"));
    }

    #[test]
    fn test_community_rules_integration() {
        let mods = vec![
            make_mod("ludeon.rimworld", "Core", ModSource::Official),
            make_mod("mod.top", "Custom Top", ModSource::Local),
            make_mod("mod.first", "Zulu First", ModSource::Local),
            make_mod("mod.second", "Alpha Second", ModSource::Local),
            make_mod("mod.bottom", "Custom Bottom", ModSource::Local),
        ];

        let mut cr = CommunityRules::default();
        cr.rules.insert(
            "mod.top".to_string(),
            ModRule {
                load_top: true,
                ..Default::default()
            },
        );
        cr.rules.insert(
            "mod.second".to_string(),
            ModRule {
                load_after: vec!["mod.first".to_string()],
                ..Default::default()
            },
        );
        cr.rules.insert(
            "mod.bottom".to_string(),
            ModRule {
                load_bottom: true,
                ..Default::default()
            },
        );

        let active = vec![
            "mod.bottom".to_string(),
            "mod.second".to_string(),
            "mod.first".to_string(),
            "ludeon.rimworld".to_string(),
            "mod.top".to_string(),
        ];

        let res = sort_active_mods(&active, &mods, Some(&cr));
        assert!(res.warnings.is_empty());
        assert_eq!(
            res.sorted_ids,
            vec![
                "mod.top",
                "ludeon.rimworld",
                "mod.first",
                "mod.second",
                "mod.bottom",
            ]
        );
    }

    #[test]
    fn test_user_rules_override_alphabetical_and_community_rules() {
        let mods = vec![
            make_mod("brrainz.harmony", "Harmony", ModSource::Workshop),
            make_mod("ludeon.rimworld", "Core", ModSource::Official),
            make_mod("mod.alpha", "Alpha", ModSource::Local),
            make_mod("mod.bravo", "Bravo", ModSource::Local),
            make_mod("mod.charlie", "Charlie", ModSource::Local),
            make_mod("mod.delta", "Delta", ModSource::Local),
        ];

        // Community rule puts alpha before charlie, but user rule reverses it (charlie loadBefore alpha)
        let mut cr = CommunityRules::default();
        cr.rules.insert(
            "mod.charlie".to_string(),
            ModRule {
                load_after: vec!["mod.alpha".to_string()],
                ..Default::default()
            },
        );

        let user_rules = vec![
            UserSortRule {
                id: "r1".to_string(),
                package_id: "mod.charlie".to_string(),
                kind: UserRuleKind::LoadBefore,
                target_package_id: Some("mod.alpha".to_string()),
                comment: Some("Override community rule".to_string()),
            },
            UserSortRule {
                id: "r2".to_string(),
                package_id: "mod.alpha".to_string(),
                kind: UserRuleKind::LoadAfter,
                target_package_id: Some("mod.bravo".to_string()),
                comment: None,
            },
            UserSortRule {
                id: "r3".to_string(),
                package_id: "mod.delta".to_string(),
                kind: UserRuleKind::LoadBottom,
                target_package_id: None,
                comment: None,
            },
        ];

        let active = vec![
            "mod.delta".to_string(),
            "mod.alpha".to_string(),
            "mod.bravo".to_string(),
            "mod.charlie".to_string(),
            "ludeon.rimworld".to_string(),
            "brrainz.harmony".to_string(),
        ];

        let res = sort_active_mods_with_user_rules(&active, &mods, Some(&cr), Some(&user_rules));
        let pos = |id: &str| res.sorted_ids.iter().position(|x| x == id).unwrap();

        assert_eq!(pos("brrainz.harmony"), 0);
        assert_eq!(pos("ludeon.rimworld"), 1);
        // Priority 4 user rule (charlie -> alpha) beats Priority 1 community rule (alpha -> charlie)
        assert!(pos("mod.charlie") < pos("mod.alpha"));
        assert!(pos("mod.bravo") < pos("mod.alpha"));
        assert_eq!(res.sorted_ids.last().map(String::as_str), Some("mod.delta"));
        // Cycle with lower-priority community rule produces a warning without failing
        assert!(!res.warnings.is_empty());
    }

    #[test]
    fn test_user_rules_conflicting_with_fixed_order_emit_warnings() {
        let mods = vec![
            make_mod("brrainz.harmony", "Harmony", ModSource::Workshop),
            make_mod("zetrith.prepatcher", "Prepatcher", ModSource::Workshop),
            make_mod("ludeon.rimworld", "Core", ModSource::Official),
            make_mod("ludeon.rimworld.royalty", "Royalty", ModSource::Official),
            make_mod("mod.alpha", "Alpha", ModSource::Local),
            make_mod("krkr.rocketman", "RocketMan", ModSource::Workshop),
        ];

        let user_rules = vec![
            // Standard mod before Core (cross-tier)
            UserSortRule {
                id: "c1".to_string(),
                package_id: "mod.alpha".to_string(),
                kind: UserRuleKind::LoadBefore,
                target_package_id: Some("ludeon.rimworld".to_string()),
                comment: None,
            },
            // Standard mod after loadBottom RocketMan (cross-tier)
            UserSortRule {
                id: "c2".to_string(),
                package_id: "mod.alpha".to_string(),
                kind: UserRuleKind::LoadAfter,
                target_package_id: Some("krkr.rocketman".to_string()),
                comment: None,
            },
            // LoadTop mod after standard mod (cross-tier)
            UserSortRule {
                id: "c3".to_string(),
                package_id: "zetrith.prepatcher".to_string(),
                kind: UserRuleKind::LoadAfter,
                target_package_id: Some("mod.alpha".to_string()),
                comment: None,
            },
            // Pin Harmony to bottom (fixed top)
            UserSortRule {
                id: "c4".to_string(),
                package_id: "brrainz.harmony".to_string(),
                kind: UserRuleKind::LoadBottom,
                target_package_id: None,
                comment: None,
            },
            // Pin DLC to top (fixed official tier)
            UserSortRule {
                id: "c5".to_string(),
                package_id: "ludeon.rimworld.royalty".to_string(),
                kind: UserRuleKind::LoadTop,
                target_package_id: None,
                comment: None,
            },
            // Reorder DLC before Core (fixed official order within Tier 1)
            UserSortRule {
                id: "c6".to_string(),
                package_id: "ludeon.rimworld.royalty".to_string(),
                kind: UserRuleKind::LoadBefore,
                target_package_id: Some("ludeon.rimworld".to_string()),
                comment: None,
            },
            // Put another Tier 0 mod before Harmony (fixed Harmony-first within Tier 0)
            UserSortRule {
                id: "c7".to_string(),
                package_id: "zetrith.prepatcher".to_string(),
                kind: UserRuleKind::LoadBefore,
                target_package_id: Some("brrainz.harmony".to_string()),
                comment: None,
            },
        ];

        let active = vec![
            "krkr.rocketman".to_string(),
            "mod.alpha".to_string(),
            "ludeon.rimworld.royalty".to_string(),
            "ludeon.rimworld".to_string(),
            "zetrith.prepatcher".to_string(),
            "brrainz.harmony".to_string(),
        ];

        let res = sort_active_mods_with_user_rules(&active, &mods, None, Some(&user_rules));

        // Fixed order is strictly preserved
        assert_eq!(
            res.sorted_ids,
            vec![
                "brrainz.harmony",
                "zetrith.prepatcher",
                "ludeon.rimworld",
                "ludeon.rimworld.royalty",
                "mod.alpha",
                "krkr.rocketman",
            ]
        );
        // Every single one of the 7 conflicting custom rules produced a warning
        assert_eq!(res.warnings.len(), 7, "warnings: {:?}", res.warnings);
        assert!(res.warnings.iter().any(|w| w.contains("mod.alpha") && w.contains("ludeon.rimworld")));
        assert!(res.warnings.iter().any(|w| w.contains("mod.alpha") && w.contains("krkr.rocketman")));
        assert!(res.warnings.iter().any(|w| w.contains("zetrith.prepatcher") && w.contains("mod.alpha")));
        assert!(res.warnings.iter().any(|w| w.contains("brrainz.harmony") && w.contains("bottom")));
        assert!(res.warnings.iter().any(|w| w.contains("ludeon.rimworld.royalty") && w.contains("top")));
        assert!(res.warnings.iter().any(|w| w.contains("ludeon.rimworld.royalty") && w.contains("ludeon.rimworld")));
        assert!(res.warnings.iter().any(|w| w.contains("zetrith.prepatcher") && w.contains("brrainz.harmony")));
    }
}
