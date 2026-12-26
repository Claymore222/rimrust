use crate::{i18n, tr};
use std::collections::HashMap;
use std::fs::File;
use std::io::Write;
use std::path::{Path, PathBuf};

use tauri::{AppHandle, Manager, State};

use crate::core::{
    community_rules, history, mods_config, paths, scanner, sorter, steamcmd, user_rules, validator,
};
use crate::error::AppError;
use crate::models::{
    AppPaths, AppSettings, CommunityRulesStatus, DetectedPaths, ModIssue, ModSource,
    PathExistence, ScanResult, SortResult, UserRuleKind, UserSortRule,
};
use crate::state::AppState;

const SETTINGS_FILE_NAME: &str = "settings.json";
const COMMUNITY_RULES_FILE_NAME: &str = "community_rules.json";
const HISTORY_FILE_NAME: &str = "history.json";
const USER_RULES_FILE_NAME: &str = "user_rules.json";

fn settings_file_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let config_dir = app
        .path()
        .app_config_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app config dir: {}", e)))?;
    Ok(config_dir.join(SETTINGS_FILE_NAME))
}

fn community_rules_cache_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join(COMMUNITY_RULES_FILE_NAME))
}

fn history_file_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join(HISTORY_FILE_NAME))
}

fn user_rules_file_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join(USER_RULES_FILE_NAME))
}

fn normalize_settings(mut settings: AppSettings) -> AppSettings {
    let mut normalized_colors: HashMap<String, String> =
        HashMap::with_capacity(settings.mod_colors.len());
    for (k, v) in settings.mod_colors {
        let lower = k.trim().to_lowercase();
        let color = v.trim().to_string();
        if !lower.is_empty() && !color.is_empty() {
            normalized_colors.insert(lower, color);
        }
    }
    settings.mod_colors = normalized_colors;
    settings.steamcmd_path = settings
        .steamcmd_path
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    settings
}

#[tauri::command]
pub fn detect_paths() -> Result<DetectedPaths, AppError> {
    Ok(paths::detect_paths())
}

#[tauri::command]
pub fn inspect_game_dir(game_dir: String) -> DetectedPaths {
    paths::inspect_game_dir(Path::new(game_dir.trim()))
}

#[tauri::command]
pub fn check_paths_exist(paths: AppPaths) -> PathExistence {
    paths::check_paths_exist(&paths)
}

#[tauri::command]
pub async fn scan_mods(
    paths: AppPaths,
    state: State<'_, AppState>,
) -> Result<ScanResult, AppError> {
    let scan_paths = paths.clone();
    let result = tokio::task::spawn_blocking(move || scanner::scan_workspace(&scan_paths))
        .await
        .map_err(|e| AppError::Internal(format!("Mod scan worker failed: {}", e)))??;

    {
        let mut runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime.paths = paths;
        runtime.mods = result.mods.clone();
        runtime.active_ids = result.active_ids.clone();
        runtime.known_expansions = result.known_expansions.clone();
        runtime.game_version = result.game_version.clone();
    }

    Ok(result)
}

#[tauri::command]
pub async fn save_mods_config(
    active_ids: Vec<String>,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    let (config_dir_opt, fallback_version) = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

        let cfg = runtime
            .paths
            .config_dir
            .clone()
            .or_else(|| runtime.settings.paths.config_dir.clone())
            .filter(|s| !s.trim().is_empty());

        let version = if runtime.game_version.trim().is_empty() {
            "1.5".to_string()
        } else {
            runtime.game_version.clone()
        };

        (cfg, version)
    };

    let config_dir_str = match config_dir_opt {
        Some(dir) => dir,
        None => paths::detect_paths()
            .paths
            .config_dir
            .ok_or_else(|| {
                AppError::PathNotFound(
                    tr!(
                        "RimWorld Config klasörü ayarlanmamış ve otomatik bulunamadı",
                        "RimWorld Config directory is not configured and could not be auto-detected",
                    ),
                )
            })?,
    };

    let normalized_active = mods_config::normalize_active_ids(&active_ids);
    let ids_to_write = normalized_active.clone();
    let history_path = history_file_path(&app).ok();

    tokio::task::spawn_blocking(move || {
        mods_config::save_mods_config(Path::new(&config_dir_str), &ids_to_write, &fallback_version)?;
        // Best-effort snapshot history recording (never blocks saving ModsConfig.xml)
        if let Some(ref hp) = history_path {
            let _ = history::record_snapshot(hp, &ids_to_write, None);
        }
        Ok::<(), AppError>(())
    })
    .await
    .map_err(|e| AppError::Internal(format!("Save worker failed: {}", e)))??;

    {
        let mut runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime.active_ids = normalized_active;
    }

    Ok(())
}

#[tauri::command]
pub fn load_settings(app: AppHandle, state: State<'_, AppState>) -> Result<AppSettings, AppError> {
    let path = settings_file_path(&app)?;
    let settings = if path.is_file() {
        let content = std::fs::read_to_string(&path)?;
        let parsed: AppSettings = serde_json::from_str(&content)?;
        normalize_settings(parsed)
    } else {
        AppSettings::default()
    };

    if let Ok(mut runtime) = state.runtime.lock() {
        runtime.settings = settings.clone();
        if runtime.paths == AppPaths::default() {
            runtime.paths = settings.paths.clone();
        }
    }

    Ok(settings)
}

/// Sets the language of backend messages. The choice itself is stored by `save_settings`.
#[tauri::command]
pub fn set_language(language: String) {
    i18n::set_language(&language);
}

#[tauri::command]
pub fn save_settings(
    settings: AppSettings,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    let normalized = normalize_settings(settings);
    let path = settings_file_path(&app)?;

    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
    }

    let tmp_path = path.with_extension("json.tmp");
    let json_bytes = serde_json::to_vec_pretty(&normalized)?;

    {
        let mut file = File::create(&tmp_path)?;
        file.write_all(&json_bytes)?;
        file.flush()?;
        file.sync_all()?;
    }

    if let Err(rename_err) = std::fs::rename(&tmp_path, &path) {
        let _ = std::fs::remove_file(&tmp_path);
        return Err(AppError::Io(rename_err));
    }

    {
        let mut runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime.paths = normalized.paths.clone();
        runtime.settings = normalized;
    }

    Ok(())
}

#[tauri::command]
pub fn validate_mods(
    active_ids: Vec<String>,
    state: State<'_, AppState>,
) -> Result<Vec<ModIssue>, AppError> {
    let runtime = state
        .runtime
        .lock()
        .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

    Ok(validator::validate_active_mods(
        &active_ids,
        &runtime.mods,
        &runtime.game_version,
    ))
}

#[tauri::command]
pub fn sort_mods(
    active_ids: Vec<String>,
    use_community_rules: bool,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<SortResult, AppError> {
    // Lazy-load cached community rules from disk if requested and not yet loaded in memory
    if use_community_rules {
        let needs_load = {
            let runtime = state
                .runtime
                .lock()
                .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
            runtime.community_rules.is_none()
        };

        if needs_load {
            if let Ok(cache_path) = community_rules_cache_path(&app) {
                if let Ok(Some(loaded)) = community_rules::load_cached_rules(&cache_path) {
                    if let Ok(mut runtime) = state.runtime.lock() {
                        runtime.community_rules = Some(loaded);
                    }
                }
            }
        }
    }

    let custom_rules: Vec<UserSortRule> = user_rules_file_path(&app)
        .ok()
        .and_then(|p| user_rules::load_user_rules(&p).ok())
        .unwrap_or_default();

    let runtime = state
        .runtime
        .lock()
        .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

    let rules_ref = if use_community_rules {
        runtime.community_rules.as_ref()
    } else {
        None
    };

    Ok(sorter::sort_active_mods_with_user_rules(
        &active_ids,
        &runtime.mods,
        rules_ref,
        if custom_rules.is_empty() {
            None
        } else {
            Some(&custom_rules)
        },
    ))
}

#[tauri::command]
pub fn list_user_rules(app: AppHandle) -> Result<Vec<UserSortRule>, AppError> {
    let path = user_rules_file_path(&app)?;
    user_rules::load_user_rules(&path)
}

#[tauri::command]
pub fn save_user_rule(
    package_id: String,
    kind: UserRuleKind,
    target_package_id: Option<String>,
    comment: Option<String>,
    app: AppHandle,
) -> Result<Vec<UserSortRule>, AppError> {
    let path = user_rules_file_path(&app)?;
    user_rules::save_user_rule(
        &path,
        UserSortRule {
            id: String::new(),
            package_id,
            kind,
            target_package_id,
            comment,
        },
    )
}

#[tauri::command]
pub fn delete_user_rule(id: String, app: AppHandle) -> Result<Vec<UserSortRule>, AppError> {
    let path = user_rules_file_path(&app)?;
    user_rules::delete_user_rule(&path, &id)
}

#[tauri::command]
pub async fn update_community_rules(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<CommunityRulesStatus, AppError> {
    let cache_path = community_rules_cache_path(&app)?;
    let rules = community_rules::fetch_and_cache_community_rules(&cache_path).await?;
    let status = community_rules::get_status(Some(&rules));

    {
        let mut runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime.community_rules = Some(rules);
    }

    Ok(status)
}

#[tauri::command]
pub fn get_community_rules_status(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<CommunityRulesStatus, AppError> {
    let already_loaded = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime
            .community_rules
            .as_ref()
            .map(|r| community_rules::get_status(Some(r)))
    };

    if let Some(status) = already_loaded {
        return Ok(status);
    }

    let cache_path = community_rules_cache_path(&app)?;
    match community_rules::load_cached_rules(&cache_path)? {
        Some(rules) => {
            let status = community_rules::get_status(Some(&rules));
            if let Ok(mut runtime) = state.runtime.lock() {
                runtime.community_rules = Some(rules);
            }
            Ok(status)
        }
        None => Ok(community_rules::get_status(None)),
    }
}

#[tauri::command]
pub async fn delete_mod(
    mod_uid: String,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<String, AppError> {
    let (mod_info, allowed_root_opt) = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

        let found = runtime
            .mods
            .iter()
            .find(|m| m.uid == mod_uid)
            .cloned()
            .ok_or_else(|| AppError::PathNotFound(tr!(
                "Mod bulunamadı: {}",
                "Mod not found: {}",
                mod_uid
            )))?;

        let allowed_root = match found.source {
            ModSource::Official => None,
            ModSource::Local => runtime
                .paths
                .local_mods_dir
                .clone()
                .or_else(|| runtime.settings.paths.local_mods_dir.clone())
                .filter(|s| !s.trim().is_empty()),
            ModSource::Workshop => runtime
                .paths
                .workshop_mods_dir
                .clone()
                .or_else(|| runtime.settings.paths.workshop_mods_dir.clone())
                .filter(|s| !s.trim().is_empty()),
        };

        (found, allowed_root)
    };

    if mod_info.source == ModSource::Official {
        return Err(AppError::InvalidInput(
            tr!(
                "Core ve resmi RimWorld DLC'leri silinemez.",
                "Core and the official RimWorld DLCs cannot be deleted.",
            ),
        ));
    }

    let allowed_root_str = allowed_root_opt.ok_or_else(|| {
        AppError::PathNotFound(
            tr!(
                "İzin verilen mod dizini yapılandırılmamış; silme işlemi iptal edildi.",
                "No allowed mod folder is configured, so nothing was deleted.",
            ),
        )
    })?;

    let staging_dir = steamcmd::steamcmd_staging_dir(&app).ok();
    let pkg_id = mod_info.package_id.clone();
    let uid_to_remove = mod_info.uid.clone();

    tokio::task::spawn_blocking(move || {
        scanner::delete_mod_from_disk(
            &mod_info,
            Path::new(&allowed_root_str),
            staging_dir.as_deref(),
        )
    })
    .await
    .map_err(|e| AppError::Internal(format!("Mod delete worker failed: {}", e)))??;

    {
        let mut runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime.mods.retain(|m| m.uid != uid_to_remove);
    }

    Ok(pkg_id)
}
