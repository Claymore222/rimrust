use crate::tr;
use std::collections::HashSet;
use std::path::{Path, PathBuf};

use rayon::prelude::*;

use crate::core::mods_config;
use crate::core::paths::{normalize_uid_path, read_game_version, RIMWORLD_APP_ID};
use crate::core::xml_parser::parse_mod_dir;
use crate::error::AppError;
use crate::models::{AppPaths, ModMetadata, ModSource, ScanResult};

/// Collects direct non-hidden subdirectories of `root` as `(PathBuf, ModSource)` candidates.
fn collect_subdirs(root: &Path, source: ModSource, out: &mut Vec<(PathBuf, ModSource)>) {
    let Ok(entries) = std::fs::read_dir(root) else {
        return;
    };

    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_dir() {
            continue;
        }
        // Skip hidden/internal directories like .git or .rimrust_staging
        if let Some(name) = path.file_name().and_then(|s| s.to_str()) {
            if name.starts_with('.') {
                continue;
            }
        }
        out.push((path, source));
    }
}

/// Resolves the RimWorld `Data/` directory inside `game_dir` (including macOS `.app` bundle layout).
fn resolve_data_dir(game_dir: &Path) -> Option<PathBuf> {
    let direct = game_dir.join("Data");
    if direct.is_dir() {
        return Some(direct);
    }

    for bundle_name in ["RimWorld.app", "RimWorldMac.app"] {
        let mac_bundle = game_dir
            .join(bundle_name)
            .join("Contents")
            .join("Resources")
            .join("Data");
        if mac_bundle.is_dir() {
            return Some(mac_bundle);
        }
    }

    None
}

/// Scans `Data/` (`ModSource::Official`), `local_mods_dir` (`ModSource::Local`),
/// and `workshop_mods_dir` (`ModSource::Workshop`) in parallel using Rayon.
/// Preserves distinct entries (`uid` = normalized path) even if the same `packageId`
/// exists across multiple sources.
pub fn scan_all_mods(paths: &AppPaths, game_version: &str) -> Vec<ModMetadata> {
    let mut raw_candidates: Vec<(PathBuf, ModSource)> = Vec::new();

    if let Some(game_dir_str) = paths.game_dir.as_deref().filter(|s| !s.trim().is_empty()) {
        if let Some(data_dir) = resolve_data_dir(Path::new(game_dir_str)) {
            collect_subdirs(&data_dir, ModSource::Official, &mut raw_candidates);
        }
    }

    if let Some(local_dir_str) = paths
        .local_mods_dir
        .as_deref()
        .filter(|s| !s.trim().is_empty())
    {
        collect_subdirs(
            Path::new(local_dir_str),
            ModSource::Local,
            &mut raw_candidates,
        );
    }

    if let Some(workshop_dir_str) = paths
        .workshop_mods_dir
        .as_deref()
        .filter(|s| !s.trim().is_empty())
    {
        collect_subdirs(
            Path::new(workshop_dir_str),
            ModSource::Workshop,
            &mut raw_candidates,
        );
    }

    // Deduplicate only by exact normalized folder path (`uid`), never by `packageId`
    let mut seen_uids: HashSet<String> = HashSet::with_capacity(raw_candidates.len());
    let unique_candidates: Vec<(PathBuf, ModSource)> = raw_candidates
        .into_iter()
        .filter(|(dir, _)| seen_uids.insert(normalize_uid_path(dir)))
        .collect();

    let mut mods: Vec<ModMetadata> = unique_candidates
        .into_par_iter()
        .map(|(dir, source)| parse_mod_dir(&dir, source, game_version))
        .collect();

    // Deterministic sort: Official < Local < Workshop, then name (case-insensitive), packageId, uid
    mods.sort_by(|a, b| {
        a.source
            .cmp(&b.source)
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
            .then_with(|| a.package_id.cmp(&b.package_id))
            .then_with(|| a.uid.cmp(&b.uid))
    });

    mods
}

/// Performs a full scan: resolves `game_version`, reads `ModsConfig.xml`, and scans all mod folders.
pub fn scan_workspace(paths: &AppPaths) -> Result<ScanResult, AppError> {
    let game_dir = paths
        .game_dir
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .map(Path::new);
    let config_dir = paths
        .config_dir
        .as_deref()
        .filter(|s| !s.trim().is_empty())
        .map(Path::new);

    let game_version = read_game_version(game_dir, config_dir);
    let mods_config = match config_dir {
        Some(dir) => mods_config::read_mods_config(dir)?,
        None => crate::models::ModsConfigData {
            version: game_version.clone(),
            active_mods: vec!["ludeon.rimworld".to_string()],
            known_expansions: Vec::new(),
        },
    };

    let mods = scan_all_mods(paths, &game_version);

    Ok(ScanResult {
        mods,
        active_ids: mods_config.active_mods,
        known_expansions: mods_config.known_expansions,
        game_version,
    })
}

/// Safely deletes a scanned non-official mod directory after enforcing strict path traversal
/// guards (must be a direct child of `allowed_root`) and cleans up any stale SteamCMD staging
/// cache for its `published_file_id`.
pub fn delete_mod_from_disk(
    mod_info: &ModMetadata,
    allowed_root: &Path,
    staging_dir: Option<&Path>,
) -> Result<(), AppError> {
    if mod_info.source == ModSource::Official {
        return Err(AppError::InvalidInput(
            tr!(
                "Core ve resmi RimWorld DLC'leri silinemez.",
                "Core and the official RimWorld DLCs cannot be deleted.",
            ),
        ));
    }

    let mod_path = Path::new(&mod_info.path);
    let canonical_mod = std::fs::canonicalize(mod_path).map_err(|_| {
        AppError::PathNotFound(tr!(
            "Mod klasörü bulunamadı: {}",
            "Mod folder not found: {}",
            mod_info.path
        ))
    })?;
    let canonical_root = std::fs::canonicalize(allowed_root).map_err(|_| {
        AppError::PathNotFound(tr!(
            "İzin verilen mod dizini bulunamadı: {}",
            "Allowed mod folder not found: {}",
            allowed_root.display()
        ))
    })?;

    if !canonical_mod.is_dir() || canonical_mod.parent() != Some(canonical_root.as_path()) {
        return Err(AppError::InvalidInput(
            tr!(
                "Güvenlik engeli: Mod klasörü yalnızca yapılandırılmış Mods veya Workshop dizininin doğrudan alt klasörü ise silinebilir.",
                "Safety check: a mod folder can only be deleted if it is directly inside the configured Mods or Workshop folder.",
            ),
        ));
    }

    std::fs::remove_dir_all(&canonical_mod)?;

    // SteamCMD staging cache cleanup
    if let (Some(ws_id), Some(stage_root)) = (
        mod_info
            .published_file_id
            .as_deref()
            .map(str::trim)
            .filter(|s| !s.is_empty() && s.chars().all(|c| c.is_ascii_digit())),
        staging_dir,
    ) {
        let staged_mod = stage_root
            .join("steamapps")
            .join("workshop")
            .join("content")
            .join(RIMWORLD_APP_ID)
            .join(ws_id);
        if staged_mod.is_dir() {
            let _ = std::fs::remove_dir_all(&staged_mod);
        }
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    fn create_fake_mod(base: &Path, folder: &str, name: &str, pkg_id: &str) {
        let about = base.join(folder).join("About");
        std::fs::create_dir_all(&about).unwrap();
        std::fs::write(
            about.join("About.xml"),
            format!(
                r#"<?xml version="1.0" encoding="utf-8"?>
<ModMetaData>
  <name>{}</name>
  <author>Tester</author>
  <packageId>{}</packageId>
  <supportedVersions><li>1.5</li></supportedVersions>
</ModMetaData>"#,
                name, pkg_id
            ),
        )
        .unwrap();
    }

    #[test]
    fn test_parallel_scan_preserves_duplicate_package_id_across_local_and_workshop() {
        let tmp = TempDir::new().unwrap();
        let game_dir = tmp.path().join("RimWorld");
        let data_dir = game_dir.join("Data");
        let local_dir = game_dir.join("Mods");
        let workshop_dir = tmp.path().join("Workshop/294100");
        let config_dir = tmp.path().join("Config");

        std::fs::create_dir_all(&data_dir).unwrap();
        std::fs::create_dir_all(&local_dir).unwrap();
        std::fs::create_dir_all(&workshop_dir).unwrap();
        std::fs::create_dir_all(&config_dir).unwrap();

        std::fs::write(game_dir.join("Version.txt"), "1.5.4104 rev435").unwrap();
        create_fake_mod(&data_dir, "Core", "Core", "Ludeon.RimWorld");
        create_fake_mod(&local_dir, "HarmonyLocal", "Harmony", "brrainz.harmony");
        create_fake_mod(&workshop_dir, "2009463077", "Harmony", "Brrainz.Harmony");
        // Hidden staging dir should be skipped
        std::fs::create_dir_all(local_dir.join(".rimrust_staging")).unwrap();

        let paths = AppPaths {
            game_dir: Some(game_dir.to_string_lossy().into_owned()),
            local_mods_dir: Some(local_dir.to_string_lossy().into_owned()),
            workshop_mods_dir: Some(workshop_dir.to_string_lossy().into_owned()),
            config_dir: Some(config_dir.to_string_lossy().into_owned()),
        };

        let result = scan_workspace(&paths).unwrap();
        assert_eq!(result.game_version, "1.5.4104");
        assert_eq!(result.mods.len(), 3);

        // Official first, then Local, then Workshop
        assert_eq!(result.mods[0].source, ModSource::Official);
        assert_eq!(result.mods[0].package_id, "ludeon.rimworld");

        assert_eq!(result.mods[1].source, ModSource::Local);
        assert_eq!(result.mods[1].package_id, "brrainz.harmony");

        assert_eq!(result.mods[2].source, ModSource::Workshop);
        assert_eq!(result.mods[2].package_id, "brrainz.harmony");
        assert_eq!(
            result.mods[2].published_file_id.as_deref(),
            Some("2009463077")
        );

        // Both Harmony copies MUST have distinct UIDs
        assert_ne!(result.mods[1].uid, result.mods[2].uid);
    }

    #[test]
    fn test_delete_mod_from_disk_guards_and_staging_cleanup() {
        let tmp = TempDir::new().unwrap();
        let data_dir = tmp.path().join("RimWorld").join("Data");
        let local_mods = tmp.path().join("RimWorld").join("Mods");
        let outside_dir = tmp.path().join("Outside");
        let staging_dir = tmp.path().join("steamcmd_staging");
        let staged_mod = staging_dir
            .join("steamapps")
            .join("workshop")
            .join("content")
            .join(RIMWORLD_APP_ID)
            .join("2009463077");

        std::fs::create_dir_all(&data_dir).unwrap();
        std::fs::create_dir_all(&local_mods).unwrap();
        std::fs::create_dir_all(&outside_dir).unwrap();
        std::fs::create_dir_all(&staged_mod).unwrap();
        std::fs::write(staged_mod.join("cached.bin"), b"cache").unwrap();

        create_fake_mod(&data_dir, "Core", "Core", "Ludeon.RimWorld");
        create_fake_mod(&local_mods, "2009463077", "Harmony", "Brrainz.Harmony");
        create_fake_mod(&outside_dir, "EvilMod", "Evil", "evil.mod");

        // 1. Official mod deletion MUST be rejected
        let official_meta = ModMetadata {
            uid: normalize_uid_path(&data_dir.join("Core")),
            package_id: "ludeon.rimworld".to_string(),
            name: "Core".to_string(),
            author: "Ludeon".to_string(),
            description: String::new(),
            path: data_dir.join("Core").to_string_lossy().into_owned(),
            source: ModSource::Official,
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
        };
        let err = delete_mod_from_disk(&official_meta, &data_dir, Some(&staging_dir)).unwrap_err();
        assert_eq!(err.code(), "INVALID_INPUT");
        assert!(data_dir.join("Core").is_dir());

        // 2. Path outside allowed_root MUST be rejected
        let outside_meta = ModMetadata {
            uid: normalize_uid_path(&outside_dir.join("EvilMod")),
            package_id: "evil.mod".to_string(),
            name: "Evil".to_string(),
            author: "Evil".to_string(),
            description: String::new(),
            path: outside_dir.join("EvilMod").to_string_lossy().into_owned(),
            source: ModSource::Local,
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
        };
        let err =
            delete_mod_from_disk(&outside_meta, &local_mods, Some(&staging_dir)).unwrap_err();
        assert_eq!(err.code(), "INVALID_INPUT");
        assert!(outside_dir.join("EvilMod").is_dir());

        // 3. Valid direct-child local mod + SteamCMD staging cache cleanly removed
        let local_mod_path = local_mods.join("2009463077");
        let valid_meta = ModMetadata {
            uid: normalize_uid_path(&local_mod_path),
            package_id: "brrainz.harmony".to_string(),
            name: "Harmony".to_string(),
            author: "Brrainz".to_string(),
            description: String::new(),
            path: local_mod_path.to_string_lossy().into_owned(),
            source: ModSource::Local,
            supported_versions: vec!["1.5".to_string()],
            published_file_id: Some("2009463077".to_string()),
            preview_image_path: None,
            dependencies: Vec::new(),
            load_after: Vec::new(),
            load_before: Vec::new(),
            force_load_after: Vec::new(),
            force_load_before: Vec::new(),
            incompatible_with: Vec::new(),
            warnings: Vec::new(),
            downloaded_at: None,
        };
        delete_mod_from_disk(&valid_meta, &local_mods, Some(&staging_dir)).unwrap();
        assert!(!local_mod_path.exists());
        assert!(!staged_mod.exists());
    }
}
