use std::path::{Path, PathBuf};

use crate::core::paths::clean_path_string;
use crate::error::AppError;
use crate::models::{LogAnalysisResult, LogEntryLevel, LogErrorEntry, ModMetadata};

const MAX_STACK_LINES: usize = 15;
const MAX_REPORTED_ENTRIES: usize = 250;

/// Picks `Logs/Player.log` (RimWorld 1.7+ Waylith) or legacy `Player.log` inside a RimWorld
/// data directory, preferring whichever exists (and the most recently modified if both exist).
fn pick_player_log_in_dir(base_dir: &Path) -> PathBuf {
    let v17_log = base_dir.join("Logs").join("Player.log");
    let legacy_log = base_dir.join("Player.log");

    match (v17_log.is_file(), legacy_log.is_file()) {
        (true, true) => {
            let v17_mtime = std::fs::metadata(&v17_log).and_then(|m| m.modified()).ok();
            let legacy_mtime = std::fs::metadata(&legacy_log)
                .and_then(|m| m.modified())
                .ok();
            if legacy_mtime > v17_mtime {
                legacy_log
            } else {
                v17_log
            }
        }
        (true, false) => v17_log,
        (false, true) => legacy_log,
        (false, false) => {
            if base_dir.join("Logs").is_dir() {
                v17_log
            } else {
                legacy_log
            }
        }
    }
}

/// Resolves the `Player.log` path from an explicit `custom_path`, `config_dir` parent,
/// or standard platform defaults.
pub fn resolve_player_log_path(
    config_dir: Option<&Path>,
    custom_path: Option<&Path>,
) -> Option<PathBuf> {
    if let Some(custom) = custom_path {
        if !custom.as_os_str().is_empty() {
            return Some(custom.to_path_buf());
        }
    }

    #[cfg(target_os = "macos")]
    {
        if let Some(home) = std::env::var_os("HOME").map(PathBuf::from) {
            let mac_dir = home.join("Library/Logs/Ludeon Studios/RimWorld by Ludeon Studios");
            let candidate = pick_player_log_in_dir(&mac_dir);
            if candidate.is_file() {
                return Some(candidate);
            }
        }
    }

    if let Some(cfg) = config_dir {
        if let Some(parent) = cfg.parent() {
            return Some(pick_player_log_in_dir(parent));
        }
    }

    #[cfg(windows)]
    {
        if let Some(home) = std::env::var_os("USERPROFILE").map(PathBuf::from) {
            let win_dir = home
                .join("AppData")
                .join("LocalLow")
                .join("Ludeon Studios")
                .join("RimWorld by Ludeon Studios");
            return Some(pick_player_log_in_dir(&win_dir));
        }
    }

    #[cfg(target_os = "linux")]
    {
        if let Some(home) = std::env::var_os("HOME").map(PathBuf::from) {
            let linux_dir =
                home.join(".config/unity3d/Ludeon Studios/RimWorld by Ludeon Studios");
            return Some(pick_player_log_in_dir(&linux_dir));
        }
    }

    #[cfg(target_os = "macos")]
    {
        if let Some(home) = std::env::var_os("HOME").map(PathBuf::from) {
            let mac_dir = home.join("Library/Logs/Ludeon Studios/RimWorld by Ludeon Studios");
            return Some(pick_player_log_in_dir(&mac_dir));
        }
    }

    None
}

struct ModMatcher<'a> {
    package_id: &'a str,
    mod_name: &'a str,
    pkg_needle: String,
    folder_needle: Option<String>,
    pfid_needle: Option<String>,
    name_needle: Option<String>,
}

fn build_mod_matchers<'a>(mods: &'a [ModMetadata]) -> Vec<ModMatcher<'a>> {
    mods.iter()
        .map(|m| {
            let folder_needle = Path::new(&m.path)
                .file_name()
                .and_then(|s| s.to_str())
                .map(|s| s.trim().to_lowercase())
                .filter(|s| s.len() >= 4 && !matches!(s.as_str(), "core" | "mods" | "data"));

            let pfid_needle = m
                .published_file_id
                .as_deref()
                .map(str::trim)
                .filter(|s| s.len() >= 6)
                .map(String::from);

            let name_needle = {
                let lower = m.name.trim().to_lowercase();
                if lower.len() >= 5 && !matches!(lower.as_str(), "core" | "royalty" | "ideology" | "biotech" | "anomaly" | "odyssey") {
                    Some(lower)
                } else {
                    None
                }
            };

            ModMatcher {
                package_id: m.package_id.as_str(),
                mod_name: m.name.as_str(),
                pkg_needle: m.package_id.to_lowercase(),
                folder_needle,
                pfid_needle,
                name_needle,
            }
        })
        .collect()
}

fn match_mod_in_text<'a>(text_lower: &str, matchers: &[ModMatcher<'a>]) -> Option<(&'a str, &'a str)> {
    // Pass 1: exact packageId match (highest confidence)
    for m in matchers {
        if m.pkg_needle.len() >= 4 && text_lower.contains(&m.pkg_needle) {
            return Some((m.package_id, m.mod_name));
        }
    }
    // Pass 2: Workshop publishedFileId match
    for m in matchers {
        if let Some(ref pfid) = m.pfid_needle {
            if text_lower.contains(pfid) {
                return Some((m.package_id, m.mod_name));
            }
        }
    }
    // Pass 3: Mod folder name match
    for m in matchers {
        if let Some(ref folder) = m.folder_needle {
            if text_lower.contains(folder) {
                return Some((m.package_id, m.mod_name));
            }
        }
    }
    // Pass 4: Mod display name match
    for m in matchers {
        if let Some(ref name) = m.name_needle {
            if text_lower.contains(name) {
                return Some((m.package_id, m.mod_name));
            }
        }
    }
    None
}

fn classify_log_line(line: &str) -> Option<LogEntryLevel> {
    let trimmed = line.trim();
    if trimmed.is_empty() {
        return None;
    }

    let lower = trimmed.to_ascii_lowercase();

    // Ignore benign Unity / Mono startup chatter
    if lower.starts_with("fallback handler") || lower.starts_with("unloadtime:") {
        return None;
    }

    let is_error = lower.contains("xml error:")
        || lower.contains("nullreferenceexception")
        || lower.contains("missingmethodexception")
        || lower.contains("typeloadexception")
        || lower.contains("exception:")
        || lower.contains("exception ")
        || lower.starts_with("error while")
        || lower.contains("error while ")
        || lower.contains("could not resolve cross-reference")
        || lower.contains("failed to find")
        || lower.contains("[error]")
        || (lower.contains("harmony")
            && (lower.contains("error") || lower.contains("failed") || lower.contains("exception")));

    if is_error {
        return Some(LogEntryLevel::Error);
    }

    let is_warning = lower.starts_with("warning:")
        || lower.contains(" warning:")
        || lower.contains("[warning]")
        || lower.starts_with("could not execute");

    if is_warning {
        return Some(LogEntryLevel::Warning);
    }

    None
}

fn is_stack_continuation(line: &str) -> bool {
    if line.is_empty() {
        return false;
    }
    let trimmed = line.trim_start();
    if trimmed.is_empty() {
        return false;
    }
    let leading_ws = line.len() > trimmed.len();
    let lower = trimmed.to_ascii_lowercase();

    leading_ws
        || lower.starts_with("at ")
        || lower.starts_with("[ref ")
        || lower.starts_with("(filename:")
        || lower.starts_with("unityengine.")
        || lower.starts_with("verse.")
        || lower.starts_with("rimworld.")
        || lower.starts_with("harmonylib.")
        || lower.starts_with("system.")
        || lower.starts_with("stacktrace:")
        || lower.starts_with("inner exception")
        || lower.starts_with("--- end of stack trace")
}

/// Parses RimWorld's `Player.log`, grouping multi-line error/warning stack traces
/// and matching each block against scanned mod metadata to pinpoint likely culprit mods.
pub fn analyze_player_log_file(
    log_path: Option<&Path>,
    mods: &[ModMetadata],
) -> Result<LogAnalysisResult, AppError> {
    let Some(path) = log_path else {
        return Ok(LogAnalysisResult {
            log_path: None,
            exists: false,
            total_lines: 0,
            error_count: 0,
            warning_count: 0,
            entries: Vec::new(),
        });
    };

    let path_str = clean_path_string(path);
    if !path.is_file() {
        return Ok(LogAnalysisResult {
            log_path: Some(path_str),
            exists: false,
            total_lines: 0,
            error_count: 0,
            warning_count: 0,
            entries: Vec::new(),
        });
    }

    let raw_bytes = std::fs::read(path)?;
    let content = String::from_utf8_lossy(&raw_bytes);
    let lines: Vec<&str> = content.lines().collect();
    let total_lines = lines.len();

    let matchers = build_mod_matchers(mods);
    let mut entries: Vec<LogErrorEntry> = Vec::new();
    let mut error_count = 0usize;
    let mut warning_count = 0usize;

    let mut i = 0usize;
    while i < total_lines {
        let line = lines[i];
        if let Some(level) = classify_log_line(line) {
            match level {
                LogEntryLevel::Error => error_count += 1,
                LogEntryLevel::Warning => warning_count += 1,
            }

            let start_line_number = i + 1; // 1-based line number
            let title = line.trim().to_string();
            let mut detail_lines: Vec<&str> = Vec::new();
            detail_lines.push(line);

            let mut j = i + 1;
            while j < total_lines && detail_lines.len() < MAX_STACK_LINES {
                let next_line = lines[j];
                // Stop if a new independent error/warning starts (unless indented stack frame)
                if !next_line.starts_with([' ', '\t']) && classify_log_line(next_line).is_some() {
                    break;
                }
                if is_stack_continuation(next_line) {
                    detail_lines.push(next_line);
                    j += 1;
                } else {
                    break;
                }
            }

            if entries.len() < MAX_REPORTED_ENTRIES {
                let detail = detail_lines.join("\n");
                let combined_lower = detail.to_lowercase();
                let (matched_package_id, matched_mod_name) =
                    match match_mod_in_text(&combined_lower, &matchers) {
                        Some((pkg, name)) => (Some(pkg.to_string()), Some(name.to_string())),
                        None => (None, None),
                    };

                entries.push(LogErrorEntry {
                    level,
                    title,
                    detail,
                    line_number: start_line_number,
                    matched_package_id,
                    matched_mod_name,
                });
            }

            i = j;
        } else {
            i += 1;
        }
    }

    Ok(LogAnalysisResult {
        log_path: Some(path_str),
        exists: true,
        total_lines,
        error_count,
        warning_count,
        entries,
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::ModSource;
    use tempfile::TempDir;

    fn make_mod(pkg: &str, name: &str, path: &str, pfid: Option<&str>) -> ModMetadata {
        ModMetadata {
            uid: path.to_string(),
            package_id: pkg.to_lowercase(),
            name: name.to_string(),
            author: "Tester".to_string(),
            description: String::new(),
            path: path.to_string(),
            source: ModSource::Local,
            supported_versions: vec!["1.5".to_string()],
            published_file_id: pfid.map(String::from),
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
    fn test_analyze_player_log_matches_mods_and_groups_stack_traces() {
        let tmp = TempDir::new().unwrap();
        let log_file = tmp.path().join("Player.log");

        let sample_log = r#"Mono path[0] = 'C:/Games/RimWorld/RimWorldWin64_Data/Managed'
RimWorld 1.5.4104 rev435
XML error: Could not find parent node named "GunBase" for node "ThingDef" in mod CoolWeaponsPack (author.coolweapons)
  at Verse.XmlInheritance.ResolveXmlNodes () [0x00012]
  at Verse.LoadedModManager.ApplyPatches () [0x00044]
Loading defs complete.
Warning: Duplicate defName detected in SomeOtherFile.xml
NullReferenceException: Object reference not set to an instance of an object
  at FancyTurrets.CompAutoAim.CompTick () [0x00001]
  at Verse.ThingWithComps.Tick () [0x00024]
  (Filename: C:/Mods/FancyTurretsFolder/Source/CompAutoAim.cs Line: 42)
Shutdown complete.
"#;
        std::fs::write(&log_file, sample_log).unwrap();

        let mods = vec![
            make_mod(
                "author.coolweapons",
                "Cool Weapons Pack",
                "C:/Mods/CoolWeapons",
                Some("1234567890"),
            ),
            make_mod(
                "dev.fancyturrets",
                "Fancy Turrets",
                "C:/Mods/FancyTurretsFolder",
                None,
            ),
        ];

        let res = analyze_player_log_file(Some(&log_file), &mods).unwrap();
        assert!(res.exists);
        assert_eq!(res.error_count, 2);
        assert_eq!(res.warning_count, 1);
        assert_eq!(res.entries.len(), 3);

        // Entry 0: XML error matched by packageId
        assert_eq!(res.entries[0].level, LogEntryLevel::Error);
        assert_eq!(res.entries[0].line_number, 3);
        assert_eq!(
            res.entries[0].matched_package_id.as_deref(),
            Some("author.coolweapons")
        );
        assert_eq!(
            res.entries[0].matched_mod_name.as_deref(),
            Some("Cool Weapons Pack")
        );
        assert!(res.entries[0].detail.contains("Verse.XmlInheritance.ResolveXmlNodes"));

        // Entry 1: Warning
        assert_eq!(res.entries[1].level, LogEntryLevel::Warning);
        assert_eq!(res.entries[1].matched_package_id, None);

        // Entry 2: NullReferenceException matched by folder name in stack trace
        assert_eq!(res.entries[2].level, LogEntryLevel::Error);
        assert_eq!(
            res.entries[2].matched_package_id.as_deref(),
            Some("dev.fancyturrets")
        );
        assert_eq!(
            res.entries[2].matched_mod_name.as_deref(),
            Some("Fancy Turrets")
        );
        assert!(res.entries[2].detail.contains("FancyTurrets.CompAutoAim.CompTick"));
    }

    #[test]
    fn test_analyze_player_log_missing_file_returns_exists_false() {
        let tmp = TempDir::new().unwrap();
        let missing = tmp.path().join("Player.log");
        let res = analyze_player_log_file(Some(&missing), &[]).unwrap();
        assert!(!res.exists);
        assert_eq!(res.error_count, 0);
        assert!(res.entries.is_empty());
    }

    #[test]
    fn test_resolve_player_log_path_supports_rimworld_1_7_logs_subdir() {
        let tmp = TempDir::new().unwrap();
        let cfg_dir = tmp.path().join("Config");
        let logs_dir = tmp.path().join("Logs");
        std::fs::create_dir_all(&cfg_dir).unwrap();
        std::fs::create_dir_all(&logs_dir).unwrap();

        let v17_log = logs_dir.join("Player.log");
        std::fs::write(&v17_log, "RimWorld 1.7 log").unwrap();

        assert_eq!(
            resolve_player_log_path(Some(&cfg_dir), None),
            Some(v17_log)
        );
    }
}
