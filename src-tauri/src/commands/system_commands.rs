use crate::tr;
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::sync::atomic::Ordering;

use tauri::{AppHandle, Emitter, Manager, State};
use tokio_util::sync::CancellationToken;

use crate::core::mods_config::STEAM_ID_SUFFIX;
use crate::core::{history, launcher, log_analyzer, mod_configs, paths, profiles, todds};
use crate::error::AppError;
use crate::models::{
    ImportModListResult, LogAnalysisResult, ModConfigFileInfo, ModListSnapshot, ModProfile,
    ModSource, ToddsPreset, ToddsProgressEvent, ToddsStatus,
};
use crate::state::AppState;

const PROFILES_FILE_NAME: &str = "profiles.json";
const HISTORY_FILE_NAME: &str = "history.json";

fn profiles_file_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join(PROFILES_FILE_NAME))
}

fn history_file_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join(HISTORY_FILE_NAME))
}

#[tauri::command]
pub fn list_profiles(app: AppHandle) -> Result<Vec<ModProfile>, AppError> {
    let path = profiles_file_path(&app)?;
    profiles::list_profiles(&path)
}

#[tauri::command]
pub fn save_profile(
    id: Option<String>,
    name: String,
    description: Option<String>,
    active_ids: Vec<String>,
    app: AppHandle,
) -> Result<ModProfile, AppError> {
    let path = profiles_file_path(&app)?;
    profiles::save_profile(&path, id, name, description, active_ids)
}

#[tauri::command]
pub fn delete_profile(id: String, app: AppHandle) -> Result<(), AppError> {
    let path = profiles_file_path(&app)?;
    profiles::delete_profile(&path, &id)
}

#[tauri::command]
pub fn import_mod_list(
    file_path: String,
    state: State<'_, AppState>,
) -> Result<ImportModListResult, AppError> {
    let trimmed = file_path.trim();
    if trimmed.is_empty() {
        return Err(AppError::InvalidInput(tr!(
            "İçe aktarılacak dosya yolu boş",
            "Import file path is empty",
        )));
    }

    let path = Path::new(trimmed);
    if !path.is_file() {
        return Err(AppError::PathNotFound(tr!(
            "İçe aktarılacak dosya bulunamadı: {}",
            "Import file not found: {}",
            trimmed
        )));
    }

    let runtime = state
        .runtime
        .lock()
        .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

    if path
        .extension()
        .and_then(|s| s.to_str())
        .is_some_and(|ext| ext.eq_ignore_ascii_case("rws"))
    {
        return profiles::import_mod_list_from_rws_save(path, &runtime.mods);
    }

    let raw = std::fs::read(path)?;
    let xml_content = String::from_utf8_lossy(&raw);
    profiles::import_mod_list_from_xml(&xml_content, &runtime.mods)
}

#[tauri::command]
pub fn import_mod_list_from_save(
    file_path: String,
    state: State<'_, AppState>,
) -> Result<ImportModListResult, AppError> {
    let trimmed = file_path.trim();
    if trimmed.is_empty() {
        return Err(AppError::InvalidInput(tr!(
            "Kayıt dosyası yolu boş",
            "Save file path is empty",
        )));
    }

    let path = Path::new(trimmed);
    if !path.is_file() {
        return Err(AppError::PathNotFound(tr!(
            "Kayıt dosyası bulunamadı: {}",
            "Save file not found: {}",
            trimmed
        )));
    }

    let runtime = state
        .runtime
        .lock()
        .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

    profiles::import_mod_list_from_rws_save(path, &runtime.mods)
}

#[tauri::command]
pub fn get_saves_dir(state: State<'_, AppState>) -> Option<String> {
    let config_dir_opt = state
        .runtime
        .lock()
        .ok()
        .and_then(|runtime| {
            runtime
                .paths
                .config_dir
                .clone()
                .or_else(|| runtime.settings.paths.config_dir.clone())
                .filter(|s| !s.trim().is_empty())
        })
        .or_else(|| paths::detect_paths().paths.config_dir);

    let config_dir = PathBuf::from(config_dir_opt?);
    let saves_dir = config_dir.parent()?.join("Saves");
    if saves_dir.is_dir() {
        Some(paths::clean_path_string(&saves_dir))
    } else {
        None
    }
}

#[tauri::command]
pub fn list_mod_history(app: AppHandle) -> Result<Vec<ModListSnapshot>, AppError> {
    let path = history_file_path(&app)?;
    history::list_snapshots(&path)
}

#[tauri::command]
pub fn delete_mod_history_entry(id: String, app: AppHandle) -> Result<(), AppError> {
    let path = history_file_path(&app)?;
    history::delete_snapshot(&path, &id)
}

#[tauri::command]
pub fn export_mod_list_xml(
    file_path: String,
    active_ids: Vec<String>,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    let trimmed = file_path.trim();
    if trimmed.is_empty() {
        return Err(AppError::InvalidInput(tr!(
            "Dışa aktarılacak dosya yolu boş",
            "Export file path is empty",
        )));
    }

    let (version, known_expansions) = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        let ver = if runtime.game_version.trim().is_empty() {
            "1.5".to_string()
        } else {
            runtime.game_version.clone()
        };
        (ver, runtime.known_expansions.clone())
    };

    profiles::export_mod_list_xml(Path::new(trimmed), &active_ids, &version, &known_expansions)
}

#[tauri::command]
pub fn format_mod_list_text(
    active_ids: Vec<String>,
    format: String,
    state: State<'_, AppState>,
) -> Result<String, AppError> {
    let runtime = state
        .runtime
        .lock()
        .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

    Ok(profiles::format_mod_list(&active_ids, &runtime.mods, &format))
}

#[tauri::command]
pub fn launch_game(
    args: Option<Vec<String>>,
    via_steam: Option<bool>,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    let (game_dir_opt, launch_args, use_steam) = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

        let game_dir = runtime
            .paths
            .game_dir
            .clone()
            .or_else(|| runtime.settings.paths.game_dir.clone())
            .filter(|s| !s.trim().is_empty());

        let effective_args = args.unwrap_or_else(|| runtime.settings.launch_args.clone());
        let effective_via_steam = via_steam.unwrap_or(runtime.settings.launch_via_steam);

        (game_dir, effective_args, effective_via_steam)
    };

    let resolved_game_dir = game_dir_opt
        .or_else(|| paths::detect_paths().paths.game_dir)
        .map(PathBuf::from);

    launcher::launch_rimworld(resolved_game_dir.as_deref(), &launch_args, use_steam, &app)
}

#[tauri::command]
pub async fn analyze_player_log(
    custom_path: Option<String>,
    state: State<'_, AppState>,
) -> Result<LogAnalysisResult, AppError> {
    let (config_dir_opt, mods) = {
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

        (cfg, runtime.mods.clone())
    };

    let resolved_config_dir = config_dir_opt
        .or_else(|| paths::detect_paths().paths.config_dir)
        .map(PathBuf::from);

    let custom_pb = custom_path
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(PathBuf::from);

    let log_path = log_analyzer::resolve_player_log_path(
        resolved_config_dir.as_deref(),
        custom_pb.as_deref(),
    );

    tokio::task::spawn_blocking(move || {
        log_analyzer::analyze_player_log_file(log_path.as_deref(), &mods)
    })
    .await
    .map_err(|e| AppError::Internal(format!("Log analyzer worker failed: {}", e)))?
}

fn resolve_config_dir_from_state(state: &State<'_, AppState>) -> Result<PathBuf, AppError> {
    let config_dir_opt = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime
            .paths
            .config_dir
            .clone()
            .or_else(|| runtime.settings.paths.config_dir.clone())
            .filter(|s| !s.trim().is_empty())
    };

    let dir_str = config_dir_opt
        .or_else(|| paths::detect_paths().paths.config_dir)
        .ok_or_else(|| {
            AppError::PathNotFound(
                tr!(
                    "RimWorld Config klasörü ayarlanmamış ve otomatik bulunamadı",
                    "RimWorld Config directory is not configured and could not be auto-detected",
                ),
            )
        })?;

    Ok(PathBuf::from(dir_str))
}

#[tauri::command]
pub async fn scan_mod_configs(
    state: State<'_, AppState>,
) -> Result<Vec<ModConfigFileInfo>, AppError> {
    let config_dir = resolve_config_dir_from_state(&state)?;
    let mods = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime.mods.clone()
    };

    tokio::task::spawn_blocking(move || mod_configs::scan_mod_config_files(&config_dir, &mods))
        .await
        .map_err(|e| AppError::Internal(format!("Mod config scan worker failed: {}", e)))?
}

#[tauri::command]
pub async fn delete_mod_configs(
    file_names: Vec<String>,
    state: State<'_, AppState>,
) -> Result<usize, AppError> {
    let config_dir = resolve_config_dir_from_state(&state)?;
    tokio::task::spawn_blocking(move || mod_configs::delete_mod_config_files(&config_dir, &file_names))
        .await
        .map_err(|e| AppError::Internal(format!("Mod config delete worker failed: {}", e)))?
}

#[tauri::command]
pub fn check_todds_status(app: AppHandle) -> Result<ToddsStatus, AppError> {
    todds::check_status(&app)
}

#[tauri::command]
pub async fn setup_todds(app: AppHandle) -> Result<ToddsStatus, AppError> {
    todds::setup_todds(&app).await
}

fn spawn_todds_job(
    scope: &str,
    mode: String,
    preset: ToddsPreset,
    app: AppHandle,
    state: &State<'_, AppState>,
) -> Result<(), AppError> {
    let status = todds::check_status(&app)?;
    if !status.installed {
        return Err(AppError::PathNotFound(
            tr!(
                "todds kurulu değil. Önce todds'u kurun.",
                "todds is not installed. Please set up todds first.",
            ),
        ));
    }

    let target_dirs: Vec<PathBuf> = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;

        let active_set: HashSet<String> = runtime
            .active_ids
            .iter()
            .map(|id| id.trim().to_lowercase())
            .collect();

        let only_active = scope.trim().eq_ignore_ascii_case("active");
        let mut seen_paths: HashSet<String> = HashSet::new();
        let mut dirs: Vec<PathBuf> = Vec::new();

        for m in &runtime.mods {
            if m.source == ModSource::Official {
                continue;
            }
            if only_active {
                let pkg = m.package_id.to_lowercase();
                let is_active = active_set.contains(&pkg)
                    || (m.source == ModSource::Workshop
                        && active_set.contains(&format!("{}{}", pkg, STEAM_ID_SUFFIX)));
                if !is_active {
                    continue;
                }
            }
            let pb = PathBuf::from(&m.path);
            if pb.is_dir() && seen_paths.insert(m.uid.clone()) {
                dirs.push(pb);
            }
        }
        dirs
    };

    if target_dirs.is_empty() {
        return Err(AppError::InvalidInput(
            tr!(
                "Seçilen kapsamda işlenecek geçerli mod klasörü bulunamadı.",
                "No valid mod folders to process in the chosen scope.",
            ),
        ));
    }

    let cancel_token = CancellationToken::new();
    let job_id = state.todds_job_seq.fetch_add(1, Ordering::Relaxed) + 1;

    {
        let mut guard = state
            .todds_cancel
            .lock()
            .map_err(|_| AppError::Internal("todds state lock poisoned".to_string()))?;
        if let Some((_, existing)) = guard.as_ref() {
            if !existing.is_cancelled() {
                return Err(AppError::InvalidInput(
                    tr!(
                        "Bir todds doku işlemi zaten çalışıyor. İptal edin veya bitmesini bekleyin.",
                        "A todds job is already running. Cancel it or wait for it to finish.",
                    ),
                ));
            }
        }
        *guard = Some((job_id, cancel_token.clone()));
    }

    let cancel_slot = state.todds_cancel.clone();
    tauri::async_runtime::spawn(async move {
        let mode_clone = mode.clone();
        let result = todds::run_todds(app.clone(), target_dirs, mode, preset, cancel_token).await;

        if let Err(err) = result {
            let _ = app.emit(
                todds::EVENT_TODDS_PROGRESS,
                ToddsProgressEvent {
                    running: false,
                    mode: mode_clone,
                    message: tr!("todds hatası: {}", "todds error: {}", err),
                    level: "error".to_string(),
                    done: true,
                    success: false,
                },
            );
        }

        if let Ok(mut guard) = cancel_slot.lock() {
            if guard.as_ref().is_some_and(|(id, _)| *id == job_id) {
                *guard = None;
            }
        }
    });

    Ok(())
}

#[tauri::command]
pub async fn run_todds_optimize(
    scope: String,
    preset: ToddsPreset,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    spawn_todds_job(&scope, "optimize".to_string(), preset, app, &state)
}

#[tauri::command]
pub async fn run_todds_clean(
    scope: String,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    spawn_todds_job(&scope, "clean".to_string(), ToddsPreset::Balanced, app, &state)
}

#[tauri::command]
pub fn cancel_todds(state: State<'_, AppState>) -> Result<(), AppError> {
    let mut guard = state
        .todds_cancel
        .lock()
        .map_err(|_| AppError::Internal("todds state lock poisoned".to_string()))?;
    if let Some((_, token)) = guard.take() {
        token.cancel();
    }
    Ok(())
}
