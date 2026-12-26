use crate::tr;
use std::collections::{HashMap, HashSet};
use std::fs::File;
use std::io::Write;
use std::path::Path;
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Deserializer, Serialize};
use serde_json::Value;

use crate::core::paths::normalize_major_minor;
use crate::error::AppError;
use crate::models::{
    CatalogModDependency, CatalogModEntry, CatalogSearchResponse, WorkshopCatalogStatus,
};

pub const STEAM_DB_RAW_URL: &str =
    "https://raw.githubusercontent.com/RimSort/Steam-Workshop-Database/main/steamDB.json";

fn current_unix_seconds() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn atomic_write_bytes(path: &Path, bytes: &[u8]) -> Result<(), AppError> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
    }

    let tmp_path = path.with_extension("tmp");
    {
        let mut f = File::create(&tmp_path)?;
        f.write_all(bytes)?;
        f.flush()?;
        f.sync_all()?;
    }

    if let Err(err) = std::fs::rename(&tmp_path, path) {
        let _ = std::fs::remove_file(&tmp_path);
        return Err(AppError::Io(err));
    }
    Ok(())
}

fn is_version_tag(raw: &str) -> bool {
    let trimmed = raw.trim();
    let without_v = trimmed
        .strip_prefix('v')
        .or_else(|| trimmed.strip_prefix('V'))
        .unwrap_or(trimmed);

    let mut parts = without_v.split('.');
    let (Some(major), Some(minor), None) = (parts.next(), parts.next(), parts.next()) else {
        return false;
    };

    !major.is_empty()
        && major.len() <= 2
        && major.chars().all(|c| c.is_ascii_digit())
        && !minor.is_empty()
        && minor.len() <= 2
        && minor.chars().all(|c| c.is_ascii_digit())
}

// --- Lightweight Tolerant Typed Deserializers for 49 MB RimSort steamDB.json ---

fn deserialize_tolerant_opt_u64<'de, D>(deserializer: D) -> Result<Option<u64>, D::Error>
where
    D: Deserializer<'de>,
{
    let val = Option::<Value>::deserialize(deserializer)?;
    Ok(val.and_then(|v| match v {
        Value::Number(n) => n.as_u64().or_else(|| n.as_f64().map(|f| f as u64)),
        Value::String(s) => s.trim().parse::<u64>().ok(),
        _ => None,
    }))
}

fn deserialize_tolerant_opt_bool<'de, D>(deserializer: D) -> Result<Option<bool>, D::Error>
where
    D: Deserializer<'de>,
{
    let val = Option::<Value>::deserialize(deserializer)?;
    Ok(val.and_then(|v| match v {
        Value::Bool(b) => Some(b),
        _ => None,
    }))
}

fn deserialize_tolerant_opt_string<'de, D>(deserializer: D) -> Result<Option<String>, D::Error>
where
    D: Deserializer<'de>,
{
    let val = Option::<Value>::deserialize(deserializer)?;
    Ok(val.and_then(|v| match v {
        Value::String(s) => {
            let trimmed = s.trim();
            if trimmed.is_empty() {
                None
            } else {
                Some(trimmed.to_string())
            }
        }
        _ => None,
    }))
}

fn deserialize_authors<'de, D>(deserializer: D) -> Result<Option<String>, D::Error>
where
    D: Deserializer<'de>,
{
    let val = Option::<Value>::deserialize(deserializer)?;
    let Some(v) = val else {
        return Ok(None);
    };
    match v {
        Value::String(s) => {
            let trimmed = s.trim();
            if trimmed.is_empty() {
                Ok(None)
            } else {
                Ok(Some(trimmed.to_string()))
            }
        }
        Value::Array(arr) => {
            let names: Vec<String> = arr
                .into_iter()
                .filter_map(|item| match item {
                    Value::String(s) => {
                        let t = s.trim();
                        if t.is_empty() {
                            None
                        } else {
                            Some(t.to_string())
                        }
                    }
                    _ => None,
                })
                .collect();
            if names.is_empty() {
                Ok(None)
            } else {
                Ok(Some(names.join(", ")))
            }
        }
        _ => Ok(None),
    }
}

fn deserialize_string_vec<'de, D>(deserializer: D) -> Result<Vec<String>, D::Error>
where
    D: Deserializer<'de>,
{
    let val = Option::<Value>::deserialize(deserializer)?;
    let Some(Value::Array(arr)) = val else {
        return Ok(Vec::new());
    };
    Ok(arr
        .into_iter()
        .filter_map(|item| match item {
            Value::String(s) => {
                let t = s.trim();
                if t.is_empty() {
                    None
                } else {
                    Some(t.to_string())
                }
            }
            _ => None,
        })
        .collect())
}

#[derive(Debug, Deserialize)]
#[serde(untagged)]
enum RawTagItem {
    Obj {
        #[serde(default)]
        tag: Option<String>,
        #[serde(default)]
        display_name: Option<String>,
    },
    Str(String),
    Other(#[allow(dead_code)] Value),
}

fn deserialize_raw_tags<'de, D>(deserializer: D) -> Result<Vec<String>, D::Error>
where
    D: Deserializer<'de>,
{
    let val = Option::<Vec<RawTagItem>>::deserialize(deserializer)?;
    let Some(items) = val else {
        return Ok(Vec::new());
    };

    let mut out = Vec::with_capacity(items.len());
    for item in items {
        let maybe_tag = match item {
            RawTagItem::Obj { tag, display_name } => tag.or(display_name),
            RawTagItem::Str(s) => Some(s),
            RawTagItem::Other(_) => None,
        };
        if let Some(t) = maybe_tag {
            let trimmed = t.trim();
            if !trimmed.is_empty() {
                out.push(trimmed.to_string());
            }
        }
    }
    Ok(out)
}

#[derive(Debug, Deserialize)]
struct RawSteamDb {
    #[serde(default, deserialize_with = "deserialize_tolerant_opt_u64")]
    version: Option<u64>,
    #[serde(default)]
    database: HashMap<String, RawSteamDbEntry>,
}

#[derive(Debug, Default, Deserialize)]
struct RawSteamDbEntry {
    #[serde(default, deserialize_with = "deserialize_tolerant_opt_bool")]
    appid: Option<bool>,
    #[serde(default, rename = "steamName", deserialize_with = "deserialize_tolerant_opt_string")]
    steam_name: Option<String>,
    #[serde(default, deserialize_with = "deserialize_tolerant_opt_string")]
    name: Option<String>,
    #[serde(default, rename = "packageId", deserialize_with = "deserialize_tolerant_opt_string")]
    package_id_camel: Option<String>,
    #[serde(default, rename = "packageid", deserialize_with = "deserialize_tolerant_opt_string")]
    package_id_lower: Option<String>,
    #[serde(default, deserialize_with = "deserialize_authors")]
    authors: Option<String>,
    #[serde(default, rename = "gameVersions", deserialize_with = "deserialize_string_vec")]
    game_versions: Vec<String>,
    #[serde(default, deserialize_with = "deserialize_raw_tags")]
    tags: Vec<String>,
    #[serde(default)]
    dependencies: Option<HashMap<String, Value>>,
}

/// Parses RimSort's `steamDB.json` bytes using lightweight typed deserialization into
/// normalized `CatalogModEntry` items sorted descending by numeric `workshop_id`.
pub fn parse_steamdb_json(raw_bytes: &[u8]) -> Result<(Option<u64>, Vec<CatalogModEntry>), AppError> {
    let slice = raw_bytes.strip_prefix(b"\xEF\xBB\xBF").unwrap_or(raw_bytes);
    let parsed: RawSteamDb = serde_json::from_slice(slice)
        .map_err(|e| AppError::InvalidConfig(tr!(
            "steamDB.json okunamadı: {}",
            "Failed to parse steamDB.json: {}",
            e
        )))?;

    let mut entries: Vec<(u64, CatalogModEntry)> = Vec::with_capacity(parsed.database.len());

    for (raw_id, raw) in parsed.database {
        if raw.appid == Some(true) {
            continue;
        }

        let workshop_id = raw_id.trim();
        if workshop_id.is_empty() || !workshop_id.chars().all(|c| c.is_ascii_digit()) {
            continue;
        }
        let Ok(workshop_id_num) = workshop_id.parse::<u64>() else {
            continue;
        };

        let name = raw
            .steam_name
            .or(raw.name)
            .unwrap_or_else(|| format!("Workshop #{}", workshop_id));

        let package_id = raw
            .package_id_camel
            .or(raw.package_id_lower)
            .map(|s| s.to_lowercase());

        // Normalize, deduplicate, and sort game_versions ascending
        let mut version_seen: HashSet<String> = HashSet::new();
        let mut game_versions: Vec<String> = Vec::new();
        for v in raw.game_versions {
            let norm = normalize_major_minor(&v);
            if version_seen.insert(norm.clone()) {
                game_versions.push(norm);
            }
        }
        // Also harvest version tags if gameVersions was empty
        if game_versions.is_empty() {
            for t in &raw.tags {
                if is_version_tag(t) {
                    let norm = normalize_major_minor(t);
                    if version_seen.insert(norm.clone()) {
                        game_versions.push(norm);
                    }
                }
            }
        }
        game_versions.sort_by_key(|v| {
            let mut parts = v.split('.');
            let maj = parts.next().and_then(|s| s.parse::<u32>().ok()).unwrap_or(0);
            let min = parts.next().and_then(|s| s.parse::<u32>().ok()).unwrap_or(0);
            (maj, min)
        });

        // Keep non-version tags deduplicated case-insensitively
        let mut tag_seen: HashSet<String> = HashSet::new();
        let mut tags: Vec<String> = Vec::new();
        for t in raw.tags {
            if is_version_tag(&t) {
                continue;
            }
            let lower = t.to_lowercase();
            if tag_seen.insert(lower) {
                tags.push(t);
            }
        }

        // Parse dependencies: { "<dep_id>": ["<dep_name>", "<dep_url>"] }
        let mut dependencies: Vec<CatalogModDependency> = Vec::new();
        if let Some(dep_map) = raw.dependencies {
            for (dep_id, dep_val) in dep_map {
                let clean_dep_id = dep_id.trim();
                if clean_dep_id.is_empty() {
                    continue;
                }
                let (dep_name, dep_url) = match dep_val {
                    Value::Array(arr) => {
                        let dname = arr
                            .first()
                            .and_then(Value::as_str)
                            .map(str::trim)
                            .filter(|s| !s.is_empty())
                            .map(String::from)
                            .unwrap_or_else(|| format!("Workshop #{}", clean_dep_id));
                        let durl = arr
                            .get(1)
                            .and_then(Value::as_str)
                            .unwrap_or("")
                            .to_ascii_lowercase();
                        (dname, durl)
                    }
                    Value::String(s) => (s.trim().to_string(), String::new()),
                    _ => (format!("Workshop #{}", clean_dep_id), String::new()),
                };

                dependencies.push(CatalogModDependency {
                    id: clean_dep_id.to_string(),
                    name: dep_name,
                    is_official_dlc: dep_url.contains("store.steampowered.com/app/"),
                });
            }
            dependencies.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
        }

        entries.push((
            workshop_id_num,
            CatalogModEntry {
                workshop_id: workshop_id.to_string(),
                name,
                package_id,
                authors: raw.authors,
                game_versions,
                tags,
                dependencies,
            },
        ));
    }

    // Sort descending by numeric workshop_id so newest mods naturally appear first
    entries.sort_by(|a, b| b.0.cmp(&a.0));

    let sorted_entries = entries.into_iter().map(|(_, entry)| entry).collect();
    Ok((parsed.version, sorted_entries))
}

#[derive(Debug, Clone)]
struct IndexedCatalogEntry {
    entry: CatalogModEntry,
    name_lower: String,
    pkg_lower: String,
    author_lower: String,
    tags_lower: Vec<String>,
}

/// Precomputed in-memory Workshop catalog index enabling sub-5ms searches across 45,000+ mods.
#[derive(Debug, Clone)]
pub struct CatalogIndex {
    pub db_version: Option<u64>,
    pub updated_at: Option<u64>,
    entries: Vec<IndexedCatalogEntry>,
}

impl CatalogIndex {
    pub fn from_entries(
        db_version: Option<u64>,
        updated_at: Option<u64>,
        mut entries: Vec<CatalogModEntry>,
    ) -> Self {
        entries.sort_by(|a, b| {
            let a_num = a.workshop_id.parse::<u64>().unwrap_or(0);
            let b_num = b.workshop_id.parse::<u64>().unwrap_or(0);
            b_num.cmp(&a_num)
        });

        let indexed = entries
            .into_iter()
            .map(|entry| {
                let name_lower = entry.name.to_lowercase();
                let pkg_lower = entry
                    .package_id
                    .as_deref()
                    .unwrap_or("")
                    .to_lowercase();
                let author_lower = entry.authors.as_deref().unwrap_or("").to_lowercase();
                let tags_lower = entry.tags.iter().map(|t| t.to_lowercase()).collect();
                IndexedCatalogEntry {
                    entry,
                    name_lower,
                    pkg_lower,
                    author_lower,
                    tags_lower,
                }
            })
            .collect();

        Self {
            db_version,
            updated_at,
            entries: indexed,
        }
    }

    pub fn len(&self) -> usize {
        self.entries.len()
    }

    pub fn is_empty(&self) -> bool {
        self.entries.is_empty()
    }

    pub fn status(&self) -> WorkshopCatalogStatus {
        WorkshopCatalogStatus {
            loaded: true,
            mod_count: self.entries.len(),
            updated_at: self.updated_at,
            db_version: self.db_version,
        }
    }
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct CompactCatalogCache {
    db_version: Option<u64>,
    updated_at: u64,
    entries: Vec<CatalogModEntry>,
}

/// Loads the compact local Workshop catalog cache from disk if present.
pub fn load_cached_catalog(cache_path: &Path) -> Result<Option<CatalogIndex>, AppError> {
    if !cache_path.is_file() {
        return Ok(None);
    }

    let bytes = std::fs::read(cache_path)?;
    let cached: CompactCatalogCache = serde_json::from_slice(&bytes)
        .map_err(|e| AppError::InvalidConfig(tr!(
            "Katalog önbelleği bozuk: {}",
            "Corrupt catalog cache: {}",
            e
        )))?;

    Ok(Some(CatalogIndex::from_entries(
        cached.db_version,
        Some(cached.updated_at),
        cached.entries,
    )))
}

/// Downloads RimSort's `steamDB.json` (gzip-compressed over the wire), parses it off the async
/// executor, persists a compact local cache atomically, and returns the ready `CatalogIndex`.
pub async fn fetch_and_cache_catalog(cache_path: &Path) -> Result<CatalogIndex, AppError> {
    let client = reqwest::Client::builder()
        .user_agent("RimRust/0.1.1")
        .timeout(Duration::from_secs(120))
        .build()?;

    let raw_bytes = client
        .get(STEAM_DB_RAW_URL)
        .send()
        .await?
        .error_for_status()?
        .bytes()
        .await?;

    let cache_path_owned = cache_path.to_path_buf();
    let bytes_vec = raw_bytes.to_vec();

    tokio::task::spawn_blocking(move || {
        let (db_version, entries) = parse_steamdb_json(&bytes_vec)?;
        let now = current_unix_seconds();

        let compact = CompactCatalogCache {
            db_version,
            updated_at: now,
            entries,
        };
        let compact_bytes = serde_json::to_vec(&compact)?;
        atomic_write_bytes(&cache_path_owned, &compact_bytes)?;

        Ok::<CatalogIndex, AppError>(CatalogIndex::from_entries(
            compact.db_version,
            Some(compact.updated_at),
            compact.entries,
        ))
    })
    .await
    .map_err(|e| AppError::Internal(format!("Catalog parser worker failed: {}", e)))?
}

/// Searches the local in-memory `CatalogIndex` with multi-token matching, version & tag filters,
/// and relevance ranking (exact ID > name prefix > name substring > all tokens in name > other,
/// tie-broken by newest numeric Workshop ID).
pub fn search_catalog(
    index: &CatalogIndex,
    query: &str,
    version: Option<&str>,
    tag: Option<&str>,
    limit: usize,
    offset: usize,
) -> CatalogSearchResponse {
    let clamped_limit = limit.clamp(1, 150);
    let query_lower = query.trim().to_lowercase();
    let tokens: Vec<&str> = query_lower.split_whitespace().collect();

    let version_filter = version
        .map(str::trim)
        .filter(|s| !s.is_empty() && !s.eq_ignore_ascii_case("all"))
        .map(normalize_major_minor);

    let tag_filter = tag
        .map(|s| s.trim().to_lowercase())
        .filter(|s| !s.is_empty() && s != "all");

    let matches_filters = |item: &IndexedCatalogEntry| -> bool {
        if let Some(ref vf) = version_filter {
            if !item.entry.game_versions.iter().any(|v| v == vf) {
                return false;
            }
        }
        if let Some(ref tf) = tag_filter {
            if !item.tags_lower.iter().any(|t| t == tf) {
                return false;
            }
        }
        true
    };

    // Fast path when query is empty: entries are already sorted by workshop_id descending
    if tokens.is_empty() {
        let mut total_matches = 0usize;
        let mut page_items = Vec::with_capacity(clamped_limit);

        for item in &index.entries {
            if !matches_filters(item) {
                continue;
            }
            if total_matches >= offset && page_items.len() < clamped_limit {
                page_items.push(item.entry.clone());
            }
            total_matches += 1;
        }

        return CatalogSearchResponse {
            total_matches,
            items: page_items,
        };
    }

    // Scored match pass
    let mut scored: Vec<(u8, usize)> = Vec::new();
    for (idx, item) in index.entries.iter().enumerate() {
        if !matches_filters(item) {
            continue;
        }

        let all_match = tokens.iter().all(|tok| {
            item.name_lower.contains(tok)
                || item.pkg_lower.contains(tok)
                || item.author_lower.contains(tok)
                || item.entry.workshop_id.contains(tok)
        });
        if !all_match {
            continue;
        }

        let score = if item.entry.workshop_id == query_lower {
            0
        } else if item.name_lower.starts_with(&query_lower) {
            1
        } else if item.name_lower.contains(&query_lower) {
            2
        } else if tokens.iter().all(|tok| item.name_lower.contains(tok)) {
            3
        } else {
            4
        };

        scored.push((score, idx));
    }

    // Tie-break by `idx` ascending (which is workshop_id numeric descending)
    scored.sort_unstable();

    let total_matches = scored.len();
    let items = scored
        .into_iter()
        .skip(offset)
        .take(clamped_limit)
        .map(|(_, idx)| index.entries[idx].entry.clone())
        .collect();

    CatalogSearchResponse {
        total_matches,
        items,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    fn sample_steamdb_bytes() -> &'static [u8] {
        br#"{
            "version": 1733100000,
            "database": {
                "294100": {
                    "appid": true,
                    "name": "RimWorld",
                    "packageId": "ludeon.rimworld"
                },
                "2009463077": {
                    "steamName": "Harmony",
                    "name": "Harmony Local",
                    "packageId": "Brrainz.Harmony",
                    "authors": "Andreas Pardeike",
                    "gameVersions": ["1.4", "1.5.4104", "v1.6"],
                    "tags": [
                        { "tag": "1.5", "display_name": "1.5" },
                        { "tag": "Mod", "display_name": "Mod" }
                    ],
                    "dependencies": {}
                },
                "2479389928": {
                    "steamName": "RocketMan - Performance Mod",
                    "packageid": "Krkr.RocketMan",
                    "authors": ["Karim", "RimWorld Community"],
                    "gameVersions": ["1.5"],
                    "tags": [
                        { "tag": "1.5", "display_name": "1.5" },
                        { "tag": "Mod", "display_name": "Mod" },
                        { "tag": "Performance", "display_name": "Performance" }
                    ],
                    "dependencies": {
                        "2009463077": ["Harmony", "https://steamcommunity.com/sharedfiles/filedetails/?id=2009463077"],
                        "1149640": ["Royalty", "https://store.steampowered.com/app/1149640"]
                    }
                },
                "2900000001": {
                    "name": "Turkish Harmony Translation",
                    "packageId": "tr.harmony.translation",
                    "authors": "Translator",
                    "gameVersions": ["1.4"],
                    "tags": [
                        { "tag": "Translation", "display_name": "Translation" }
                    ]
                }
            }
        }"#
    }

    #[test]
    fn test_parse_steamdb_json_and_compact_cache_roundtrip() {
        let (db_ver, entries) = parse_steamdb_json(sample_steamdb_bytes()).unwrap();
        assert_eq!(db_ver, Some(1733100000));
        // Official appid: true entry (294100) must be skipped
        assert_eq!(entries.len(), 3);
        // Sorted descending by numeric workshop_id
        assert_eq!(entries[0].workshop_id, "2900000001");
        assert_eq!(entries[1].workshop_id, "2479389928");
        assert_eq!(entries[2].workshop_id, "2009463077");

        // Verify Harmony entry
        let harmony = &entries[2];
        assert_eq!(harmony.name, "Harmony");
        assert_eq!(harmony.package_id.as_deref(), Some("brrainz.harmony"));
        assert_eq!(harmony.authors.as_deref(), Some("Andreas Pardeike"));
        assert_eq!(harmony.game_versions, vec!["1.4", "1.5", "1.6"]);
        // Version tag "1.5" stripped from tags, non-version "Mod" kept
        assert_eq!(harmony.tags, vec!["Mod"]);

        // Verify RocketMan array authors & DLC vs Workshop dependencies
        let rocketman = &entries[1];
        assert_eq!(rocketman.package_id.as_deref(), Some("krkr.rocketman"));
        assert_eq!(rocketman.authors.as_deref(), Some("Karim, RimWorld Community"));
        assert_eq!(rocketman.dependencies.len(), 2);
        let dlc_dep = rocketman
            .dependencies
            .iter()
            .find(|d| d.id == "1149640")
            .unwrap();
        assert!(dlc_dep.is_official_dlc);
        let ws_dep = rocketman
            .dependencies
            .iter()
            .find(|d| d.id == "2009463077")
            .unwrap();
        assert!(!ws_dep.is_official_dlc);

        // Compact cache round-trip
        let tmp = TempDir::new().unwrap();
        let cache_path = tmp.path().join("steam_catalog_compact.json");
        let compact = CompactCatalogCache {
            db_version: db_ver,
            updated_at: 1733200000,
            entries,
        };
        atomic_write_bytes(&cache_path, &serde_json::to_vec(&compact).unwrap()).unwrap();

        let loaded = load_cached_catalog(&cache_path).unwrap().unwrap();
        let status = loaded.status();
        assert!(status.loaded);
        assert_eq!(status.mod_count, 3);
        assert_eq!(status.db_version, Some(1733100000));
        assert_eq!(status.updated_at, Some(1733200000));
    }

    #[test]
    fn test_search_catalog_ranking_and_filters() {
        let (db_ver, entries) = parse_steamdb_json(sample_steamdb_bytes()).unwrap();
        let index = CatalogIndex::from_entries(db_ver, Some(1733200000), entries);

        // Ranking: "harmony" should put "Harmony" (starts_with -> score 1) ahead of "Turkish Harmony Translation" (contains -> score 2)
        let res = search_catalog(&index, "harmony", None, None, 20, 0);
        assert_eq!(res.total_matches, 2);
        assert_eq!(res.items[0].workshop_id, "2009463077");
        assert_eq!(res.items[1].workshop_id, "2900000001");

        // Exact Workshop ID match gets score 0
        let id_res = search_catalog(&index, "2479389928", None, None, 20, 0);
        assert_eq!(id_res.total_matches, 1);
        assert_eq!(id_res.items[0].name, "RocketMan - Performance Mod");

        // Version filter ("1.5") excludes 1.4-only translation
        let ver_res = search_catalog(&index, "harmony", Some("1.5"), None, 20, 0);
        assert_eq!(ver_res.total_matches, 1);
        assert_eq!(ver_res.items[0].workshop_id, "2009463077");

        // Tag filter ("Translation") returns only translation mod
        let tag_res = search_catalog(&index, "", None, Some("translation"), 20, 0);
        assert_eq!(tag_res.total_matches, 1);
        assert_eq!(tag_res.items[0].workshop_id, "2900000001");

        // Empty query pagination
        let page = search_catalog(&index, "", Some("all"), Some("all"), 2, 1);
        assert_eq!(page.total_matches, 3);
        assert_eq!(page.items.len(), 2);
        assert_eq!(page.items[0].workshop_id, "2479389928");
        assert_eq!(page.items[1].workshop_id, "2009463077");
    }
}
