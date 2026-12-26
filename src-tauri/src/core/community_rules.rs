use crate::tr;
use std::collections::{HashMap, HashSet};
use std::fs::File;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::error::AppError;
use crate::models::CommunityRulesStatus;

pub const COMMUNITY_RULES_URL: &str =
    "https://raw.githubusercontent.com/RimSort/Community-Rules-Database/main/communityRules.json";

#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct ModRule {
    pub load_after: Vec<String>,
    pub load_before: Vec<String>,
    pub load_bottom: bool,
    pub load_top: bool,
}

#[derive(Debug, Clone, Default)]
pub struct CommunityRules {
    pub rules: HashMap<String, ModRule>,
    pub updated_at: Option<u64>,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RulesCacheMeta {
    updated_at: u64,
}

fn meta_path_for(cache_path: &Path) -> PathBuf {
    cache_path.with_extension("meta.json")
}

fn current_unix_timestamp() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn file_mtime_unix(path: &Path) -> Option<u64> {
    std::fs::metadata(path)
        .ok()?
        .modified()
        .ok()?
        .duration_since(UNIX_EPOCH)
        .ok()
        .map(|d| d.as_secs())
}

fn extract_id_list(val: &Value) -> Vec<String> {
    let mut seen = HashSet::new();
    let mut result = Vec::new();

    match val {
        Value::Object(map) => {
            for key in map.keys() {
                let lower = key.trim().to_lowercase();
                if !lower.is_empty() && seen.insert(lower.clone()) {
                    result.push(lower);
                }
            }
        }
        Value::Array(arr) => {
            for item in arr {
                if let Some(s) = item.as_str() {
                    let lower = s.trim().to_lowercase();
                    if !lower.is_empty() && seen.insert(lower.clone()) {
                        result.push(lower);
                    }
                }
            }
        }
        _ => {}
    }

    result.sort();
    result
}

fn extract_flag(val: &Value) -> bool {
    match val {
        Value::Bool(b) => *b,
        Value::Object(map) => map
            .get("value")
            .and_then(Value::as_bool)
            .unwrap_or(false),
        _ => false,
    }
}

fn get_field_case_insensitive<'a>(
    obj: &'a serde_json::Map<String, Value>,
    target: &str,
) -> Option<&'a Value> {
    obj.get(target).or_else(|| {
        obj.iter()
            .find(|(k, _)| k.eq_ignore_ascii_case(target))
            .map(|(_, v)| v)
    })
}

fn extend_unique(target: &mut Vec<String>, incoming: Vec<String>) {
    let mut existing: HashSet<String> = target.iter().cloned().collect();
    for id in incoming {
        if existing.insert(id.clone()) {
            target.push(id);
        }
    }
    target.sort();
}

/// Tolerantly parses RimSort `communityRules.json` content.
/// Handles both map and list forms for `loadAfter`/`loadBefore`, and both bool and `{ "value": true }`
/// forms for `loadBottom`/`loadTop`. All package IDs are normalized to lowercase.
pub fn parse_community_rules_json(json: &str) -> Result<CommunityRules, AppError> {
    let trimmed = json.strip_prefix('\u{feff}').unwrap_or(json);
    let root: Value = serde_json::from_str(trimmed)
        .map_err(|e| AppError::InvalidConfig(tr!(
            "Geçersiz communityRules.json: {}",
            "Invalid communityRules.json: {}",
            e
        )))?;

    let root_obj = root.as_object().ok_or_else(|| {
        AppError::InvalidConfig(tr!(
            "communityRules.json bir JSON nesnesiyle başlamalı",
            "communityRules.json root must be a JSON object",
        ))
    })?;

    let updated_at = root_obj
        .get("timestamp")
        .and_then(Value::as_u64);

    let rules_obj = match get_field_case_insensitive(root_obj, "rules") {
        Some(Value::Object(map)) => map,
        _ => root_obj,
    };

    let mut rules: HashMap<String, ModRule> = HashMap::with_capacity(rules_obj.len());

    for (raw_pkg, rule_val) in rules_obj {
        let Some(rule_map) = rule_val.as_object() else {
            continue;
        };

        let pkg = raw_pkg.trim().to_lowercase();
        if pkg.is_empty() {
            continue;
        }

        let load_after = get_field_case_insensitive(rule_map, "loadAfter")
            .or_else(|| get_field_case_insensitive(rule_map, "load_after"))
            .map(extract_id_list)
            .unwrap_or_default();

        let load_before = get_field_case_insensitive(rule_map, "loadBefore")
            .or_else(|| get_field_case_insensitive(rule_map, "load_before"))
            .map(extract_id_list)
            .unwrap_or_default();

        let load_bottom = get_field_case_insensitive(rule_map, "loadBottom")
            .or_else(|| get_field_case_insensitive(rule_map, "load_bottom"))
            .map(extract_flag)
            .unwrap_or(false);

        let load_top = get_field_case_insensitive(rule_map, "loadTop")
            .or_else(|| get_field_case_insensitive(rule_map, "load_top"))
            .map(extract_flag)
            .unwrap_or(false);

        if load_after.is_empty() && load_before.is_empty() && !load_bottom && !load_top {
            continue;
        }

        let entry = rules.entry(pkg).or_default();
        extend_unique(&mut entry.load_after, load_after);
        extend_unique(&mut entry.load_before, load_before);
        entry.load_bottom |= load_bottom;
        entry.load_top |= load_top;
    }

    Ok(CommunityRules { rules, updated_at })
}

/// Loads cached community rules from disk if the cache file exists.
pub fn load_cached_rules(cache_path: &Path) -> Result<Option<CommunityRules>, AppError> {
    if !cache_path.is_file() {
        return Ok(None);
    }

    let content = std::fs::read_to_string(cache_path)?;
    let mut parsed = parse_community_rules_json(&content)?;

    let meta_path = meta_path_for(cache_path);
    let sidecar_ts = std::fs::read_to_string(&meta_path)
        .ok()
        .and_then(|s| serde_json::from_str::<RulesCacheMeta>(&s).ok())
        .map(|m| m.updated_at);

    parsed.updated_at = sidecar_ts
        .or(parsed.updated_at)
        .or_else(|| file_mtime_unix(cache_path));

    Ok(Some(parsed))
}

fn atomic_write(path: &Path, bytes: &[u8]) -> Result<(), AppError> {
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

/// Downloads the official RimSort Community Rules database, validates it,
/// caches it atomically to `cache_path` along with timestamp metadata, and returns it.
pub async fn fetch_and_cache_community_rules(cache_path: &Path) -> Result<CommunityRules, AppError> {
    let client = reqwest::Client::builder()
        .user_agent("RimRust/0.1.0")
        .timeout(Duration::from_secs(30))
        .build()?;

    let response = client
        .get(COMMUNITY_RULES_URL)
        .send()
        .await?
        .error_for_status()?;

    let body = response.text().await?;
    let mut parsed = parse_community_rules_json(&body)?;

    let now = current_unix_timestamp();
    parsed.updated_at = Some(now);

    atomic_write(cache_path, body.as_bytes())?;

    let meta = RulesCacheMeta { updated_at: now };
    let meta_bytes = serde_json::to_vec_pretty(&meta)?;
    let _ = atomic_write(&meta_path_for(cache_path), &meta_bytes);

    Ok(parsed)
}

pub fn get_status(rules: Option<&CommunityRules>) -> CommunityRulesStatus {
    match rules {
        Some(r) => CommunityRulesStatus {
            loaded: true,
            rule_count: r.rules.len(),
            updated_at: r.updated_at,
        },
        None => CommunityRulesStatus {
            loaded: false,
            rule_count: 0,
            updated_at: None,
        },
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_parse_rimsort_community_rules_schema() {
        let sample = r#"{
            "timestamp": 1710000000,
            "rules": {
                "Example.Mod": {
                    "loadAfter": {
                        "Other.Mod": { "name": "Other Mod", "comment": "Requires defs" },
                        "brrainz.harmony": { "name": "Harmony" }
                    },
                    "loadBefore": {
                        "Another.Mod": { "name": "Another Mod" }
                    },
                    "loadBottom": { "value": true, "comment": "Load at bottom" }
                },
                "Zetrith.Prepatcher": {
                    "loadTop": { "value": true, "comment": "Early patcher" }
                },
                "BoolFlag.Mod": {
                    "loadAfter": ["Dep.One", "Dep.Two"],
                    "loadBefore": ["Late.Mod"],
                    "loadBottom": true,
                    "loadTop": false
                },
                "Empty.Rule": {
                    "loadBottom": { "value": false }
                }
            }
        }"#;

        let parsed = parse_community_rules_json(sample).unwrap();
        assert_eq!(parsed.updated_at, Some(1710000000));
        assert_eq!(parsed.rules.len(), 3);

        let ex = parsed.rules.get("example.mod").unwrap();
        assert_eq!(ex.load_after, vec!["brrainz.harmony", "other.mod"]);
        assert_eq!(ex.load_before, vec!["another.mod"]);
        assert!(ex.load_bottom);
        assert!(!ex.load_top);

        let prep = parsed.rules.get("zetrith.prepatcher").unwrap();
        assert!(prep.load_top);
        assert!(!prep.load_bottom);

        let bf = parsed.rules.get("boolflag.mod").unwrap();
        assert_eq!(bf.load_after, vec!["dep.one", "dep.two"]);
        assert_eq!(bf.load_before, vec!["late.mod"]);
        assert!(bf.load_bottom);
        assert!(!bf.load_top);
    }

    #[test]
    fn test_load_cached_rules_and_status() {
        let tmp = TempDir::new().unwrap();
        let cache_path = tmp.path().join("community_rules.json");

        assert!(load_cached_rules(&cache_path).unwrap().is_none());
        let empty_status = get_status(None);
        assert!(!empty_status.loaded);
        assert_eq!(empty_status.rule_count, 0);

        std::fs::write(
            &cache_path,
            r#"{ "rules": { "krkr.rocketman": { "loadBottom": { "value": true } } } }"#,
        )
        .unwrap();
        std::fs::write(
            meta_path_for(&cache_path),
            r#"{ "updatedAt": 1725000000 }"#,
        )
        .unwrap();

        let loaded = load_cached_rules(&cache_path).unwrap().unwrap();
        let status = get_status(Some(&loaded));
        assert!(status.loaded);
        assert_eq!(status.rule_count, 1);
        assert_eq!(status.updated_at, Some(1725000000));
    }
}
