use std::collections::HashSet;
use std::path::{Path, PathBuf};

use crate::core::mods_config;
use crate::models::{AppPaths, DetectedPaths, PathExistence};

pub const RIMWORLD_APP_ID: &str = "294100";
const DEFAULT_GAME_VERSION: &str = "1.5";

/// Normalizes a version string like `"1.5.4104 rev435"` or `"v1.6"` to `"major.minor"` (e.g. `"1.5"`, `"1.6"`).
pub fn normalize_major_minor(version: &str) -> String {
    let trimmed = version
        .trim_start_matches('\u{feff}')
        .trim()
        .trim_start_matches(['v', 'V']);

    let token = trimmed.split_whitespace().next().unwrap_or("");
    let numeric_parts: Vec<&str> = token
        .split('.')
        .map(|part| {
            let end = part
                .find(|c: char| !c.is_ascii_digit())
                .unwrap_or(part.len());
            &part[..end]
        })
        .filter(|part| !part.is_empty())
        .collect();

    if numeric_parts.len() >= 2 {
        format!("{}.{}", numeric_parts[0], numeric_parts[1])
    } else if numeric_parts.len() == 1 {
        numeric_parts[0].to_string()
    } else {
        DEFAULT_GAME_VERSION.to_string()
    }
}

/// Extracts the primary version token from a RimWorld version string (e.g. `"1.5.4104 rev435"` -> `"1.5.4104"`).
pub fn extract_version_token(raw: &str) -> Option<String> {
    let trimmed = raw
        .trim_start_matches('\u{feff}')
        .lines()
        .map(str::trim)
        .find(|line| !line.is_empty())?;

    let token = trimmed
        .split_whitespace()
        .next()?
        .trim_start_matches(['v', 'V']);

    if token.is_empty() {
        None
    } else {
        Some(token.to_string())
    }
}

/// Converts a `Path` to a clean display/storage string, removing Windows verbatim `\\?\` prefixes.
pub fn clean_path_string(path: &Path) -> String {
    let raw = path.to_string_lossy();
    if let Some(unc) = raw.strip_prefix(r"\\?\UNC\") {
        format!(r"\\{}", unc)
    } else if let Some(stripped) = raw.strip_prefix(r"\\?\") {
        stripped.to_string()
    } else {
        raw.into_owned()
    }
}

/// Produces a stable, unique identifier (`uid`) for a mod folder based on its canonical/normalized path.
pub fn normalize_uid_path(path: &Path) -> String {
    let canonical = std::fs::canonicalize(path).unwrap_or_else(|_| path.to_path_buf());
    let cleaned = clean_path_string(&canonical).replace('\\', "/");
    let trimmed = cleaned.trim_end_matches('/');
    if cfg!(windows) {
        trimmed.to_lowercase()
    } else {
        trimmed.to_string()
    }
}

/// Tokenizes Valve's VDF format (`libraryfolders.vdf`) into quoted strings and structural braces.
#[derive(Debug, PartialEq, Eq)]
enum VdfToken {
    Str(String),
    OpenBrace,
    CloseBrace,
}

fn tokenize_vdf(content: &str) -> Vec<VdfToken> {
    let mut tokens = Vec::new();
    let mut chars = content.chars().peekable();

    while let Some(&ch) = chars.peek() {
        match ch {
            c if c.is_whitespace() => {
                chars.next();
            }
            '/' => {
                chars.next();
                if chars.peek() == Some(&'/') {
                    // Single-line comment
                    for c in chars.by_ref() {
                        if c == '\n' {
                            break;
                        }
                    }
                }
            }
            '{' => {
                chars.next();
                tokens.push(VdfToken::OpenBrace);
            }
            '}' => {
                chars.next();
                tokens.push(VdfToken::CloseBrace);
            }
            '"' => {
                chars.next();
                let mut value = String::new();
                while let Some(c) = chars.next() {
                    if c == '\\' {
                        match chars.next() {
                            Some('\\') => value.push('\\'),
                            Some('"') => value.push('"'),
                            Some('n') => value.push('\n'),
                            Some('t') => value.push('\t'),
                            Some(other) => {
                                value.push('\\');
                                value.push(other);
                            }
                            None => break,
                        }
                    } else if c == '"' {
                        break;
                    } else {
                        value.push(c);
                    }
                }
                tokens.push(VdfToken::Str(value));
            }
            _ => {
                // Unquoted token fallback
                let mut value = String::new();
                while let Some(&c) = chars.peek() {
                    if c.is_whitespace() || c == '{' || c == '}' || c == '"' {
                        break;
                    }
                    value.push(c);
                    chars.next();
                }
                if !value.is_empty() {
                    tokens.push(VdfToken::Str(value));
                }
            }
        }
    }

    tokens
}

/// Parses Steam's `steamapps/libraryfolders.vdf` (both modern nested format and legacy flat format)
/// and returns deduplicated library root paths.
pub fn parse_library_folders_vdf(content: &str) -> Vec<PathBuf> {
    let tokens = tokenize_vdf(content);
    let mut libraries = Vec::new();
    let mut seen = HashSet::new();

    let mut push_unique = |raw: &str| {
        let trimmed = raw.trim();
        if trimmed.is_empty() {
            return;
        }
        let key = if cfg!(windows) {
            trimmed.replace('\\', "/").trim_end_matches('/').to_lowercase()
        } else {
            trimmed.trim_end_matches('/').to_string()
        };
        if seen.insert(key) {
            libraries.push(PathBuf::from(trimmed));
        }
    };

    let mut depth: usize = 0;
    let mut i = 0;
    while i < tokens.len() {
        match &tokens[i] {
            VdfToken::OpenBrace => {
                depth += 1;
                i += 1;
            }
            VdfToken::CloseBrace => {
                depth = depth.saturating_sub(1);
                i += 1;
            }
            VdfToken::Str(key) => {
                if let Some(VdfToken::Str(val)) = tokens.get(i + 1) {
                    if key.eq_ignore_ascii_case("path") {
                        push_unique(val);
                    } else if depth == 1 && key.chars().all(|c| c.is_ascii_digit()) {
                        // Legacy VDF format: "1" "D:\\SteamLibrary" directly under "libraryfolders"
                        push_unique(val);
                    }
                    i += 2;
                } else {
                    i += 1;
                }
            }
        }
    }

    libraries
}

/// Collects all candidate Steam library root directories starting from `steam_root`
/// plus any additional libraries listed in `steamapps/libraryfolders.vdf`.
pub fn collect_steam_libraries(steam_root: &Path) -> Vec<PathBuf> {
    let mut result = Vec::new();
    let mut seen = HashSet::new();

    let mut add_lib = |p: PathBuf| {
        let key = normalize_uid_path(&p);
        if seen.insert(key) {
            result.push(p);
        }
    };

    add_lib(steam_root.to_path_buf());

    let vdf_candidates = [
        steam_root.join("steamapps").join("libraryfolders.vdf"),
        steam_root.join("SteamApps").join("libraryfolders.vdf"),
    ];

    for vdf_path in &vdf_candidates {
        if let Ok(content) = std::fs::read_to_string(vdf_path) {
            for lib in parse_library_folders_vdf(&content) {
                add_lib(lib);
            }
            break;
        }
    }

    result
}

/// Searches Steam library roots for the RimWorld installation directory and Workshop 294100 folder.
/// Only returns paths that actually exist on disk (`is_dir()`).
pub fn find_rimworld_in_libraries(libraries: &[PathBuf]) -> (Option<PathBuf>, Option<PathBuf>) {
    let mut game_dir: Option<PathBuf> = None;
    let mut workshop_dir: Option<PathBuf> = None;

    for lib in libraries {
        let candidate_game = lib.join("steamapps").join("common").join("RimWorld");
        if game_dir.is_none() && candidate_game.is_dir() {
            game_dir = Some(candidate_game);
        }

        let candidate_workshop = lib
            .join("steamapps")
            .join("workshop")
            .join("content")
            .join(RIMWORLD_APP_ID);
        if workshop_dir.is_none() && candidate_workshop.is_dir() {
            workshop_dir = Some(candidate_workshop);
        }
    }

    (game_dir, workshop_dir)
}

/// Parses an Epic Games Launcher `.item` manifest JSON and returns `InstallLocation`
/// if the manifest represents RimWorld (`DisplayName` or `LaunchExecutable` contains `"rimworld"`).
pub fn parse_epic_manifest_install_location(json: &str) -> Option<PathBuf> {
    let trimmed = json.strip_prefix('\u{feff}').unwrap_or(json);
    let val: serde_json::Value = serde_json::from_str(trimmed).ok()?;
    let obj = val.as_object()?;

    let display_matches = obj
        .get("DisplayName")
        .and_then(serde_json::Value::as_str)
        .is_some_and(|s| s.to_ascii_lowercase().contains("rimworld"));

    let exe_matches = obj
        .get("LaunchExecutable")
        .and_then(serde_json::Value::as_str)
        .is_some_and(|s| s.to_ascii_lowercase().contains("rimworld"));

    if !display_matches && !exe_matches {
        return None;
    }

    let install_loc = obj
        .get("InstallLocation")
        .and_then(serde_json::Value::as_str)?
        .trim();

    if install_loc.is_empty() {
        None
    } else {
        Some(PathBuf::from(install_loc))
    }
}

/// Detects RimWorld installed via Epic Games Launcher, GOG, or standalone directories.
pub fn detect_epic_and_standalone_rimworld() -> Option<PathBuf> {
    #[cfg(windows)]
    {
        // 1. Scan Epic Games Launcher manifests (*.item)
        let program_data = std::env::var_os("ProgramData")
            .or_else(|| std::env::var_os("PROGRAMDATA"))
            .map(PathBuf::from)
            .unwrap_or_else(|| PathBuf::from(r"C:\ProgramData"));
        let manifests_dir = program_data
            .join("Epic")
            .join("EpicGamesLauncher")
            .join("Data")
            .join("Manifests");

        if let Ok(entries) = std::fs::read_dir(&manifests_dir) {
            for entry in entries.flatten() {
                let path = entry.path();
                if path
                    .extension()
                    .and_then(|s| s.to_str())
                    .is_some_and(|ext| ext.eq_ignore_ascii_case("item"))
                {
                    if let Ok(content) = std::fs::read_to_string(&path) {
                        if let Some(install_dir) = parse_epic_manifest_install_location(&content) {
                            if install_dir.is_dir() {
                                return Some(install_dir);
                            }
                        }
                    }
                }
            }
        }

        // 2. Check common non-Steam installation folders across drives C:..F:
        const DRIVES: &[&str] = &["C:", "D:", "E:", "F:"];
        const SUBPATHS: &[&str] = &[
            r"Program Files\Epic Games\RimWorld",
            r"Epic Games\RimWorld",
            r"Games\RimWorld",
            r"GOG Games\RimWorld",
            r"Program Files (x86)\GOG Galaxy\Games\RimWorld",
        ];

        for drive in DRIVES {
            for sub in SUBPATHS {
                let candidate = PathBuf::from(format!(r"{}\{}", drive, sub));
                if candidate.is_dir() {
                    return Some(candidate);
                }
            }
        }

        None
    }

    #[cfg(not(windows))]
    {
        let home = PathBuf::from(std::env::var_os("HOME")?);
        let candidate = home.join("Games").join("RimWorld");
        if candidate.is_dir() {
            Some(candidate)
        } else {
            None
        }
    }
}

#[cfg(windows)]
fn detect_steam_root() -> Option<PathBuf> {
    use winreg::enums::{HKEY_CURRENT_USER, HKEY_LOCAL_MACHINE};
    use winreg::RegKey;

    if let Ok(key) = RegKey::predef(HKEY_CURRENT_USER).open_subkey(r"Software\Valve\Steam") {
        if let Ok(path) = key.get_value::<String, _>("SteamPath") {
            let pb = PathBuf::from(path.replace('/', r"\"));
            if pb.is_dir() {
                return Some(pb);
            }
        }
    }

    for subkey in [r"SOFTWARE\WOW6432Node\Valve\Steam", r"SOFTWARE\Valve\Steam"] {
        if let Ok(key) = RegKey::predef(HKEY_LOCAL_MACHINE).open_subkey(subkey) {
            if let Ok(path) = key.get_value::<String, _>("InstallPath") {
                let pb = PathBuf::from(path);
                if pb.is_dir() {
                    return Some(pb);
                }
            }
        }
    }

    for fallback in [r"C:\Program Files (x86)\Steam", r"C:\Program Files\Steam"] {
        let pb = PathBuf::from(fallback);
        if pb.is_dir() {
            return Some(pb);
        }
    }

    None
}

#[cfg(target_os = "linux")]
fn detect_steam_root() -> Option<PathBuf> {
    let home = PathBuf::from(std::env::var_os("HOME")?);
    let candidates = [
        home.join(".steam/steam"),
        home.join(".local/share/Steam"),
        home.join(".var/app/com.valvesoftware.Steam/.local/share/Steam"),
        home.join(".var/app/com.valvesoftware.Steam/.steam/steam"),
    ];
    candidates.into_iter().find(|p| p.is_dir())
}

#[cfg(target_os = "macos")]
fn detect_steam_root() -> Option<PathBuf> {
    let home = PathBuf::from(std::env::var_os("HOME")?);
    let candidate = home.join("Library/Application Support/Steam");
    if candidate.is_dir() {
        Some(candidate)
    } else {
        None
    }
}

#[cfg(not(any(windows, target_os = "linux", target_os = "macos")))]
fn detect_steam_root() -> Option<PathBuf> {
    None
}

#[cfg(windows)]
fn detect_config_dir() -> Option<PathBuf> {
    let base = std::env::var_os("USERPROFILE")
        .map(PathBuf::from)
        .or_else(|| {
            std::env::var_os("LOCALAPPDATA")
                .map(PathBuf::from)
                .and_then(|p| p.parent().and_then(|pp| pp.parent()).map(PathBuf::from))
        })?;
    Some(
        base.join("AppData")
            .join("LocalLow")
            .join("Ludeon Studios")
            .join("RimWorld by Ludeon Studios")
            .join("Config"),
    )
}

#[cfg(target_os = "linux")]
fn detect_config_dir() -> Option<PathBuf> {
    let home = PathBuf::from(std::env::var_os("HOME")?);
    let native =
        home.join(".config/unity3d/Ludeon Studios/RimWorld by Ludeon Studios/Config");
    if native.is_dir() {
        return Some(native);
    }
    let flatpak = home.join(
        ".var/app/com.valvesoftware.Steam/config/unity3d/Ludeon Studios/RimWorld by Ludeon Studios/Config",
    );
    if flatpak.is_dir() {
        return Some(flatpak);
    }
    Some(native)
}

#[cfg(target_os = "macos")]
fn detect_config_dir() -> Option<PathBuf> {
    let home = PathBuf::from(std::env::var_os("HOME")?);
    Some(home.join("Library/Application Support/RimWorld/Config"))
}

#[cfg(not(any(windows, target_os = "linux", target_os = "macos")))]
fn detect_config_dir() -> Option<PathBuf> {
    None
}

/// Attempts to read the RimWorld version string from `Version.txt` inside `game_dir`.
fn read_version_from_game_dir(game_dir: &Path) -> Option<String> {
    let candidates = [
        game_dir.join("Version.txt"),
        game_dir
            .join("RimWorld.app")
            .join("Contents")
            .join("Resources")
            .join("Version.txt"),
        game_dir
            .join("RimWorldMac.app")
            .join("Contents")
            .join("Resources")
            .join("Version.txt"),
    ];

    for path in &candidates {
        if let Ok(content) = std::fs::read_to_string(path) {
            if let Some(version) = extract_version_token(&content) {
                return Some(version);
            }
        }
    }
    None
}

/// Reads the RimWorld version: checks `game_dir/Version.txt` first, falls back to
/// `ModsConfig.xml`'s `<version>`, and finally defaults to `"1.5"`.
pub fn read_game_version(game_dir: Option<&Path>, config_dir: Option<&Path>) -> String {
    if let Some(dir) = game_dir {
        if let Some(version) = read_version_from_game_dir(dir) {
            return version;
        }
    }

    if let Some(cfg_dir) = config_dir {
        if let Ok(cfg) = mods_config::read_mods_config(cfg_dir) {
            if let Some(version) = extract_version_token(&cfg.version) {
                return version;
            }
        }
    }

    DEFAULT_GAME_VERSION.to_string()
}

/// Checks whether each configured directory in `AppPaths` currently exists on disk.
pub fn check_paths_exist(paths: &AppPaths) -> PathExistence {
    let exists_dir = |opt: &Option<String>| -> bool {
        opt.as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .is_some_and(|s| Path::new(s).is_dir())
    };

    PathExistence {
        game_dir: exists_dir(&paths.game_dir),
        local_mods_dir: exists_dir(&paths.local_mods_dir),
        workshop_mods_dir: exists_dir(&paths.workshop_mods_dir),
        config_dir: exists_dir(&paths.config_dir),
    }
}

/// Checks whether `game_dir` resides inside a Steam library (`.../steamapps/common/RimWorld`)
/// and, if so, returns the sibling `.../steamapps/workshop/content/294100` ONLY if it exists on disk.
fn find_sibling_steam_workshop_dir(game_dir: &Path) -> Option<PathBuf> {
    let common_dir = game_dir.parent()?;
    if !common_dir
        .file_name()
        .and_then(|s| s.to_str())
        .is_some_and(|n| n.eq_ignore_ascii_case("common"))
    {
        return None;
    }

    let steamapps_dir = common_dir.parent()?;
    if !steamapps_dir
        .file_name()
        .and_then(|s| s.to_str())
        .is_some_and(|n| n.eq_ignore_ascii_case("steamapps"))
    {
        return None;
    }

    let workshop = steamapps_dir
        .join("workshop")
        .join("content")
        .join(RIMWORLD_APP_ID);
    if workshop.is_dir() {
        Some(workshop)
    } else {
        None
    }
}

/// Given a user-picked `game_dir`, derives `local_mods_dir`, `config_dir`, any existing
/// Steam `workshop_mods_dir`, `game_version`, and exact directory existence flags.
pub fn inspect_game_dir(game_dir: &Path) -> DetectedPaths {
    let game_dir_pb = game_dir.to_path_buf();
    let local_mods_pb = Some(game_dir_pb.join("Mods"));
    let config_dir_pb = detect_config_dir();
    let steam_root_pb = detect_steam_root();

    let workshop_dir_pb = find_sibling_steam_workshop_dir(&game_dir_pb).or_else(|| {
        steam_root_pb.as_deref().and_then(|root| {
            let libraries = collect_steam_libraries(root);
            let (_, ws) = find_rimworld_in_libraries(&libraries);
            ws.filter(|p| p.is_dir())
        })
    });

    let detected_version = read_version_from_game_dir(&game_dir_pb).or_else(|| {
        config_dir_pb.as_deref().and_then(|cfg_dir| {
            mods_config::read_mods_config(cfg_dir)
                .ok()
                .and_then(|c| extract_version_token(&c.version))
        })
    });

    let paths = AppPaths {
        game_dir: Some(clean_path_string(&game_dir_pb)),
        local_mods_dir: local_mods_pb.as_deref().map(clean_path_string),
        workshop_mods_dir: workshop_dir_pb.as_deref().map(clean_path_string),
        config_dir: config_dir_pb.as_deref().map(clean_path_string),
    };

    let exists = check_paths_exist(&paths);

    DetectedPaths {
        paths,
        steam_root: steam_root_pb.as_deref().map(clean_path_string),
        game_version: detected_version,
        exists,
    }
}

/// Auto-detects RimWorld installation paths (Steam, Epic Games, GOG, standalone),
/// existing Workshop directory, Config directory, Steam root, and current game version.
pub fn detect_paths() -> DetectedPaths {
    let steam_root_pb = detect_steam_root();
    let (steam_game_pb, steam_workshop_pb) = match steam_root_pb.as_deref() {
        Some(root) => {
            let libraries = collect_steam_libraries(root);
            find_rimworld_in_libraries(&libraries)
        }
        None => (None, None),
    };

    let game_dir_pb = steam_game_pb
        .filter(|p| p.is_dir())
        .or_else(detect_epic_and_standalone_rimworld);
    let workshop_dir_pb = steam_workshop_pb.filter(|p| p.is_dir());
    let local_mods_pb = game_dir_pb.as_ref().map(|g| g.join("Mods"));
    let config_dir_pb = detect_config_dir();

    let detected_version = game_dir_pb
        .as_deref()
        .and_then(read_version_from_game_dir)
        .or_else(|| {
            config_dir_pb.as_deref().and_then(|cfg_dir| {
                mods_config::read_mods_config(cfg_dir)
                    .ok()
                    .and_then(|c| extract_version_token(&c.version))
            })
        });

    let paths = AppPaths {
        game_dir: game_dir_pb.as_deref().map(clean_path_string),
        local_mods_dir: local_mods_pb.as_deref().map(clean_path_string),
        workshop_mods_dir: workshop_dir_pb.as_deref().map(clean_path_string),
        config_dir: config_dir_pb.as_deref().map(clean_path_string),
    };

    let exists = check_paths_exist(&paths);

    DetectedPaths {
        paths,
        steam_root: steam_root_pb.as_deref().map(clean_path_string),
        game_version: detected_version,
        exists,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_normalize_major_minor_variants() {
        assert_eq!(normalize_major_minor("1.5.4104 rev435"), "1.5");
        assert_eq!(normalize_major_minor("v1.6"), "1.6");
        assert_eq!(normalize_major_minor("V1.4.3901"), "1.4");
        assert_eq!(normalize_major_minor("  1.5  "), "1.5");
        assert_eq!(normalize_major_minor("\u{feff}1.5.4243"), "1.5");
        assert_eq!(normalize_major_minor("1.5-beta"), "1.5");
        assert_eq!(normalize_major_minor(""), "1.5");
    }

    #[test]
    fn test_parse_library_folders_vdf_modern_and_legacy() {
        let modern_vdf = r#"
// Steam library folders
"libraryfolders"
{
    "0"
    {
        "path"      "C:\\Program Files (x86)\\Steam"
        "label"     ""
        "apps"
        {
            "294100"    "123456789"
        }
    }
    "1"
    {
        "path"      "D:\\SteamLibrary"
        "apps"
        {
            "228980"    "1000"
        }
    }
    "2"
    {
        "path"      "/mnt/games/SteamLibrary"
    }
}
"#;
        let libs = parse_library_folders_vdf(modern_vdf);
        assert_eq!(libs.len(), 3);
        assert_eq!(libs[0], PathBuf::from(r"C:\Program Files (x86)\Steam"));
        assert_eq!(libs[1], PathBuf::from(r"D:\SteamLibrary"));
        assert_eq!(libs[2], PathBuf::from("/mnt/games/SteamLibrary"));

        let legacy_vdf = r#"
"LibraryFolders"
{
    "TimeNextStatsReport"   "1600000000"
    "ContentStatsID"        "-12345"
    "1"     "E:\\Games\\Steam"
    "2"     "F:\\MoreSteam"
}
"#;
        let legacy_libs = parse_library_folders_vdf(legacy_vdf);
        assert_eq!(legacy_libs.len(), 2);
        assert_eq!(legacy_libs[0], PathBuf::from(r"E:\Games\Steam"));
        assert_eq!(legacy_libs[1], PathBuf::from(r"F:\MoreSteam"));
    }

    #[test]
    fn test_find_rimworld_across_secondary_library() {
        let tmp = TempDir::new().unwrap();
        let steam_root = tmp.path().join("SteamMain");
        let second_lib = tmp.path().join("SteamSecond");

        std::fs::create_dir_all(steam_root.join("steamapps")).unwrap();
        let rw_game = second_lib.join("steamapps/common/RimWorld");
        let rw_workshop = second_lib.join("steamapps/workshop/content/294100");
        std::fs::create_dir_all(&rw_game).unwrap();
        std::fs::create_dir_all(&rw_workshop).unwrap();

        let escaped_second = second_lib.to_string_lossy().replace('\\', r"\\");
        let vdf = format!(
            "\"libraryfolders\"\n{{\n  \"0\"\n  {{\n    \"path\" \"{}\"\n  }}\n}}\n",
            escaped_second
        );
        std::fs::write(steam_root.join("steamapps/libraryfolders.vdf"), vdf).unwrap();

        let libs = collect_steam_libraries(&steam_root);
        let (found_game, found_workshop) = find_rimworld_in_libraries(&libs);
        assert_eq!(found_game, Some(rw_game));
        assert_eq!(found_workshop, Some(rw_workshop));
    }

    #[test]
    fn test_read_game_version_priority_and_fallback() {
        let tmp = TempDir::new().unwrap();
        let game_dir = tmp.path().join("RimWorld");
        let config_dir = tmp.path().join("Config");
        std::fs::create_dir_all(&game_dir).unwrap();
        std::fs::create_dir_all(&config_dir).unwrap();

        // Fallback when neither Version.txt nor ModsConfig.xml exists
        assert_eq!(read_game_version(Some(&game_dir), Some(&config_dir)), "1.5");

        // Fallback to ModsConfig.xml when Version.txt is absent
        std::fs::write(
            config_dir.join("ModsConfig.xml"),
            r#"<?xml version="1.0" encoding="utf-8"?>
<ModsConfigData>
  <version>1.4.3901 rev238</version>
  <activeMods><li>ludeon.rimworld</li></activeMods>
</ModsConfigData>"#,
        )
        .unwrap();
        assert_eq!(
            read_game_version(Some(&game_dir), Some(&config_dir)),
            "1.4.3901"
        );

        // Version.txt takes precedence over ModsConfig.xml
        std::fs::write(game_dir.join("Version.txt"), "\u{feff}1.5.4104 rev435\n").unwrap();
        assert_eq!(
            read_game_version(Some(&game_dir), Some(&config_dir)),
            "1.5.4104"
        );
        assert_eq!(
            normalize_major_minor(&read_game_version(Some(&game_dir), Some(&config_dir))),
            "1.5"
        );
    }

    #[test]
    fn test_parse_epic_manifest_install_location() {
        let rw_manifest = r#"{
            "FormatVersion": 0,
            "DisplayName": "RimWorld",
            "InstallLocation": "D:\\Epic Games\\RimWorld",
            "LaunchExecutable": "RimWorldWin64.exe"
        }"#;
        assert_eq!(
            parse_epic_manifest_install_location(rw_manifest),
            Some(PathBuf::from(r"D:\Epic Games\RimWorld"))
        );

        let exe_only_manifest = r#"{
            "DisplayName": "Colony Sim",
            "InstallLocation": "E:\\Games\\RimWorld",
            "LaunchExecutable": "RimWorldWin64.exe"
        }"#;
        assert_eq!(
            parse_epic_manifest_install_location(exe_only_manifest),
            Some(PathBuf::from(r"E:\Games\RimWorld"))
        );

        let other_game = r#"{
            "DisplayName": "Fortnite",
            "InstallLocation": "C:\\Program Files\\Epic Games\\Fortnite",
            "LaunchExecutable": "FortniteClient-Win64-Shipping.exe"
        }"#;
        assert_eq!(parse_epic_manifest_install_location(other_game), None);
    }

    #[test]
    fn test_inspect_game_dir_and_check_paths_exist() {
        let tmp = TempDir::new().unwrap();
        let steam_lib = tmp.path().join("SteamLib");
        let game_dir = steam_lib.join("steamapps").join("common").join("RimWorld");
        let local_mods = game_dir.join("Mods");
        let workshop_dir = steam_lib
            .join("steamapps")
            .join("workshop")
            .join("content")
            .join("294100");
        std::fs::create_dir_all(&local_mods).unwrap();
        std::fs::create_dir_all(&workshop_dir).unwrap();
        std::fs::write(game_dir.join("Version.txt"), "1.5.4243 rev999").unwrap();

        let inspected = inspect_game_dir(&game_dir);
        assert!(inspected.exists.game_dir);
        assert!(inspected.exists.local_mods_dir);
        assert!(inspected.exists.workshop_mods_dir);
        assert_eq!(inspected.game_version.as_deref(), Some("1.5.4243"));
        assert_eq!(
            inspected.paths.local_mods_dir.as_deref(),
            Some(clean_path_string(&local_mods).as_str())
        );
        assert_eq!(
            inspected.paths.workshop_mods_dir.as_deref(),
            Some(clean_path_string(&workshop_dir).as_str())
        );

        // Standalone Epic/GOG directory (no sibling steamapps workshop)
        let epic_dir = tmp.path().join("EpicGames/RimWorld");
        std::fs::create_dir_all(&epic_dir).unwrap();
        let epic_existence = check_paths_exist(&AppPaths {
            game_dir: Some(clean_path_string(&epic_dir)),
            local_mods_dir: Some(clean_path_string(&epic_dir.join("Mods"))),
            workshop_mods_dir: None,
            config_dir: None,
        });
        assert!(epic_existence.game_dir);
        assert!(!epic_existence.local_mods_dir);
        assert!(!epic_existence.workshop_mods_dir);
        assert!(!epic_existence.config_dir);
    }
}
