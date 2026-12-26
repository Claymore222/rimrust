use crate::tr;
use std::path::Path;
use std::time::UNIX_EPOCH;

use crate::core::paths::clean_path_string;
use crate::error::AppError;
use crate::models::{ModConfigFileInfo, ModMetadata};

fn strip_non_alnum_lower(s: &str) -> String {
    s.chars()
        .filter(|c| c.is_ascii_alphanumeric())
        .map(|c| c.to_ascii_lowercase())
        .collect()
}

/// Checks whether a filename strictly matches `Mod_*.xml` (case-insensitive).
fn is_mod_config_filename(file_name: &str) -> bool {
    let lower = file_name.to_ascii_lowercase();
    lower.starts_with("mod_") && lower.ends_with(".xml") && file_name.len() > 8
}

/// Extracts the mod identifier segment between `Mod_` and the next `_` (or `.xml` if no second `_`).
/// E.g., `Mod_2009463077_HarmonyMod.xml` -> `"2009463077"`,
/// `Mod_MyModFolder_Settings.xml` -> `"mymodfolder"`.
pub fn extract_config_mod_token(file_name: &str) -> Option<String> {
    if !is_mod_config_filename(file_name) {
        return None;
    }
    let inner = &file_name[4..file_name.len() - 4];
    let token = inner.split('_').next().unwrap_or(inner).trim();
    if token.is_empty() {
        None
    } else {
        Some(token.to_lowercase())
    }
}

struct ModConfigMatcher<'a> {
    mod_ref: &'a ModMetadata,
    pfid: Option<String>,
    folder_lower: Option<String>,
    folder_alnum: Option<String>,
    pkg_lower: String,
    pkg_alnum: String,
    name_alnum: String,
}

fn build_matchers<'a>(scanned_mods: &'a [ModMetadata]) -> Vec<ModConfigMatcher<'a>> {
    scanned_mods
        .iter()
        .map(|m| {
            let folder_lower = Path::new(&m.path)
                .file_name()
                .and_then(|s| s.to_str())
                .map(|s| s.trim().to_lowercase())
                .filter(|s| !s.is_empty());
            let folder_alnum = folder_lower
                .as_deref()
                .map(strip_non_alnum_lower)
                .filter(|s| !s.is_empty());

            let pfid = m
                .published_file_id
                .as_deref()
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .map(String::from);

            let pkg_lower = m.package_id.trim().to_lowercase();
            let pkg_alnum = strip_non_alnum_lower(&pkg_lower);
            let name_alnum = strip_non_alnum_lower(&m.name);

            ModConfigMatcher {
                mod_ref: m,
                pfid,
                folder_lower,
                folder_alnum,
                pkg_lower,
                pkg_alnum,
                name_alnum,
            }
        })
        .collect()
}

fn match_mod<'a>(
    token_lower: &str,
    matchers: &[ModConfigMatcher<'a>],
) -> Option<&'a ModMetadata> {
    // 1. Exact published_file_id match
    for m in matchers {
        if m.pfid.as_deref() == Some(token_lower) {
            return Some(m.mod_ref);
        }
    }

    // 2. Mod folder name match (case-insensitive)
    for m in matchers {
        if m.folder_lower.as_deref() == Some(token_lower) {
            return Some(m.mod_ref);
        }
    }

    // 3. Normalized packageId or alphanumeric-stripped folder / packageId / mod.name match
    let token_alnum = strip_non_alnum_lower(token_lower);
    if token_alnum.is_empty() {
        return None;
    }

    for m in matchers {
        if m.pkg_lower == token_lower
            || m.pkg_alnum == token_alnum
            || m.folder_alnum.as_deref() == Some(token_alnum.as_str())
            || (!m.name_alnum.is_empty() && m.name_alnum == token_alnum)
        {
            return Some(m.mod_ref);
        }
    }

    None
}

/// Non-recursively scans `config_dir` for `Mod_*.xml` files, matches each against `scanned_mods`,
/// flags orphaned configs (`is_orphan = matched_mod_uid.is_none()`), and sorts orphans first,
/// then descending by `size_bytes`, then ascending by `file_name`.
pub fn scan_mod_config_files(
    config_dir: &Path,
    scanned_mods: &[ModMetadata],
) -> Result<Vec<ModConfigFileInfo>, AppError> {
    if !config_dir.is_dir() {
        return Ok(Vec::new());
    }

    let matchers = build_matchers(scanned_mods);
    let mut results: Vec<ModConfigFileInfo> = Vec::new();

    for entry in std::fs::read_dir(config_dir)? {
        let entry = match entry {
            Ok(e) => e,
            Err(_) => continue,
        };
        let path = entry.path();
        if !path.is_file() {
            continue;
        }
        let Some(file_name) = entry.file_name().to_str().map(String::from) else {
            continue;
        };
        if !is_mod_config_filename(&file_name) {
            continue;
        }

        let metadata = std::fs::metadata(&path).ok();
        let size_bytes = metadata.as_ref().map(|m| m.len()).unwrap_or(0);
        let modified_at = metadata
            .and_then(|m| m.modified().ok())
            .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
            .map(|d| d.as_secs());

        let matched = extract_config_mod_token(&file_name)
            .and_then(|tok| match_mod(&tok, &matchers));

        results.push(ModConfigFileInfo {
            file_name,
            path: clean_path_string(&path),
            size_bytes,
            modified_at,
            matched_mod_uid: matched.map(|m| m.uid.clone()),
            matched_mod_name: matched.map(|m| m.name.clone()),
            matched_package_id: matched.map(|m| m.package_id.clone()),
            is_orphan: matched.is_none(),
        });
    }

    results.sort_by(|a, b| {
        b.is_orphan
            .cmp(&a.is_orphan)
            .then_with(|| b.size_bytes.cmp(&a.size_bytes))
            .then_with(|| a.file_name.to_lowercase().cmp(&b.file_name.to_lowercase()))
    });

    Ok(results)
}

/// Safely deletes the specified `Mod_*.xml` files directly inside `config_dir`.
/// Strictly rejects path separators, `..`, `ModsConfig.xml`, `Prefs.xml`, non-`Mod_*.xml` files,
/// and any symlink/path whose canonicalized parent is not `canonical_config`.
pub fn delete_mod_config_files(
    config_dir: &Path,
    file_names: &[String],
) -> Result<usize, AppError> {
    let canonical_config = std::fs::canonicalize(config_dir).map_err(|_| {
        AppError::PathNotFound(tr!(
            "RimWorld Config klasörü bulunamadı: {}",
            "RimWorld Config directory not found: {}",
            clean_path_string(config_dir)
        ))
    })?;

    if !canonical_config.is_dir() {
        return Err(AppError::PathNotFound(tr!(
            "RimWorld Config yolu bir klasör değil: {}",
            "RimWorld Config path is not a directory: {}",
            clean_path_string(config_dir)
        )));
    }

    let mut targets_to_delete = Vec::with_capacity(file_names.len());

    // Validate EVERY filename up front before deleting any file
    for raw_name in file_names {
        let name = raw_name.trim();
        if name.is_empty()
            || name.contains('/')
            || name.contains('\\')
            || name.contains("..")
        {
            return Err(AppError::InvalidInput(tr!(
                "Geçersiz config dosya adı '{}': klasör yolu içeremez",
                "Invalid config filename '{}': path traversal is not allowed",
                raw_name
            )));
        }

        if name.eq_ignore_ascii_case("ModsConfig.xml") || name.eq_ignore_ascii_case("Prefs.xml") {
            return Err(AppError::InvalidInput(tr!(
                "'{}' korunan bir RimWorld dosyası, silinemez",
                "Protected RimWorld file '{}' cannot be deleted",
                name
            )));
        }

        if !is_mod_config_filename(name) {
            return Err(AppError::InvalidInput(tr!(
                "Yalnızca Mod_*.xml dosyaları silinebilir ('{}' reddedildi)",
                "Only Mod_*.xml files may be deleted (rejected '{}')",
                name
            )));
        }

        let candidate = canonical_config.join(name);
        if !candidate.exists() {
            continue;
        }

        let canonical_target = std::fs::canonicalize(&candidate)?;
        if !canonical_target.is_file()
            || canonical_target.parent() != Some(canonical_config.as_path())
        {
            return Err(AppError::InvalidInput(tr!(
                "Güvenlik engeli: '{}' Config klasörünün dışında",
                "Security guard: '{}' resolves outside Config directory",
                name
            )));
        }

        targets_to_delete.push(canonical_target);
    }

    let mut deleted = 0usize;
    for target in targets_to_delete {
        std::fs::remove_file(&target)?;
        deleted += 1;
    }

    Ok(deleted)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::ModSource;
    use tempfile::TempDir;

    fn make_mod(pkg: &str, name: &str, path: &str, pfid: Option<&str>) -> ModMetadata {
        ModMetadata {
            uid: path.to_lowercase(),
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
    fn test_scan_and_safe_delete_mod_config_files() {
        let tmp = TempDir::new().unwrap();
        let cfg = tmp.path().join("Config");
        std::fs::create_dir_all(&cfg).unwrap();

        std::fs::write(cfg.join("ModsConfig.xml"), "<ModsConfigData/>").unwrap();
        std::fs::write(cfg.join("Prefs.xml"), "<PrefsData/>").unwrap();
        std::fs::write(cfg.join("Mod_2009463077_HarmonyMod.xml"), "<Settings/>").unwrap();
        std::fs::write(cfg.join("Mod_MyCustomFolder_Settings.xml"), "<Settings/>").unwrap();
        std::fs::write(
            cfg.join("Mod_9999999999_DeletedMod.xml"),
            "<Settings>big orphan config data here</Settings>",
        )
        .unwrap();

        let mods = vec![
            make_mod("brrainz.harmony", "Harmony", "C:/Mods/2009463077", Some("2009463077")),
            make_mod("dev.custom", "Custom Stuff", "C:/Mods/MyCustomFolder", None),
        ];

        let scanned = scan_mod_config_files(&cfg, &mods).unwrap();
        assert_eq!(scanned.len(), 3);

        // Orphan must be sorted first
        assert!(scanned[0].is_orphan);
        assert_eq!(scanned[0].file_name, "Mod_9999999999_DeletedMod.xml");
        assert!(scanned[0].matched_mod_uid.is_none());

        // Matched by Workshop ID & folder name
        let harmony_cfg = scanned
            .iter()
            .find(|c| c.file_name == "Mod_2009463077_HarmonyMod.xml")
            .unwrap();
        assert!(!harmony_cfg.is_orphan);
        assert_eq!(harmony_cfg.matched_package_id.as_deref(), Some("brrainz.harmony"));

        let folder_cfg = scanned
            .iter()
            .find(|c| c.file_name == "Mod_MyCustomFolder_Settings.xml")
            .unwrap();
        assert!(!folder_cfg.is_orphan);
        assert_eq!(folder_cfg.matched_package_id.as_deref(), Some("dev.custom"));

        // Reject protected & traversal filenames
        assert!(delete_mod_config_files(&cfg, &["ModsConfig.xml".to_string()]).is_err());
        assert!(delete_mod_config_files(&cfg, &["Prefs.xml".to_string()]).is_err());
        assert!(delete_mod_config_files(&cfg, &["../Mod_evil_1.xml".to_string()]).is_err());
        assert!(delete_mod_config_files(&cfg, &["Other.xml".to_string()]).is_err());

        // Protected files remain intact
        assert!(cfg.join("ModsConfig.xml").is_file());
        assert!(cfg.join("Prefs.xml").is_file());

        // Delete valid orphan file
        let count =
            delete_mod_config_files(&cfg, &["Mod_9999999999_DeletedMod.xml".to_string()]).unwrap();
        assert_eq!(count, 1);
        assert!(!cfg.join("Mod_9999999999_DeletedMod.xml").exists());
    }
}
