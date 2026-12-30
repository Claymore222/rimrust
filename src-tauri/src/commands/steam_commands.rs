use crate::tr;
use std::path::PathBuf;
use std::sync::atomic::Ordering;

use tauri::{AppHandle, Emitter, Manager, State};
use tokio_util::sync::CancellationToken;

use crate::core::{paths, steamcmd, workshop_browser, workshop_catalog};
use crate::error::AppError;
use crate::models::{
    CatalogSearchResponse, CollectionResolveResult, ModUpdateInfo, SteamCmdLogEvent,
    SteamCmdLogLevel, SteamCmdStatus, WorkshopCatalogStatus, WorkshopItemDetectedEvent,
    WorkshopRichDetails,
};
use crate::state::AppState;

const WORKSHOP_CATALOG_CACHE_FILE: &str = "steam_catalog_compact.json";

fn workshop_catalog_cache_path(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join(WORKSHOP_CATALOG_CACHE_FILE))
}

fn custom_steamcmd_path_from_state(state: &State<'_, AppState>) -> Result<Option<String>, AppError> {
    let runtime = state
        .runtime
        .lock()
        .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
    Ok(runtime
        .settings
        .steamcmd_path
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(String::from))
}

#[tauri::command]
pub fn check_steamcmd_status(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<SteamCmdStatus, AppError> {
    let custom_path = custom_steamcmd_path_from_state(&state)?;
    steamcmd::check_status(&app, custom_path.as_deref())
}

#[tauri::command]
pub async fn setup_steamcmd(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<SteamCmdStatus, AppError> {
    let custom_path = custom_steamcmd_path_from_state(&state)?;
    let status = steamcmd::setup_steamcmd(&app).await?;
    if custom_path.is_some() {
        steamcmd::check_status(&app, custom_path.as_deref())
    } else {
        Ok(status)
    }
}

#[tauri::command]
pub async fn open_workshop_browser(
    app: AppHandle,
    initial_url: Option<String>,
) -> Result<(), AppError> {
    workshop_browser::open_workshop_window(&app, initial_url)
}

#[tauri::command]
#[allow(clippy::too_many_arguments)]
pub async fn sync_workshop_webview(
    app: AppHandle,
    x: f64,
    y: f64,
    width: f64,
    height: f64,
    viewport_width: f64,
    viewport_height: f64,
    visible: bool,
    url: Option<String>,
) -> Result<(), AppError> {
    workshop_browser::sync_workshop_webview(
        &app,
        x,
        y,
        width,
        height,
        viewport_width,
        viewport_height,
        visible,
        url,
    )
}

#[tauri::command]
pub async fn workshop_webview_action(
    app: AppHandle,
    action: String,
    url: Option<String>,
) -> Result<(), AppError> {
    workshop_browser::workshop_webview_action(&app, &action, url)
}

#[tauri::command]
pub async fn resolve_collection(
    input: String,
) -> Result<CollectionResolveResult, AppError> {
    workshop_browser::resolve_collection(&input).await
}

#[tauri::command]
pub async fn resolve_workshop_item(
    input: String,
) -> Result<WorkshopItemDetectedEvent, AppError> {
    workshop_browser::resolve_workshop_item(&input).await
}

#[tauri::command]
pub async fn enqueue_workshop_downloads(
    workshop_ids: Vec<String>,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    if workshop_ids.is_empty() {
        return Err(AppError::InvalidInput(
            tr!("İndirilecek Workshop ID verilmedi", "No Workshop IDs provided for download"),
        ));
    }

    // Verify SteamCMD is installed before spawning background job
    let custom_steamcmd_path = custom_steamcmd_path_from_state(&state)?;
    let status = steamcmd::check_status(&app, custom_steamcmd_path.as_deref())?;
    if !status.installed {
        return Err(AppError::PathNotFound(
            tr!(
                "SteamCMD kurulu değil. SteamCMD'yi kurun veya Ayarlar'dan yolunu seçin.",
                "SteamCMD is not installed. Please set up SteamCMD or configure its path in Settings.",
            ),
        ));
    }

    // Resolve local_mods_dir from state -> settings -> auto-detected paths
    let local_mods_opt = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime
            .paths
            .local_mods_dir
            .clone()
            .or_else(|| runtime.settings.paths.local_mods_dir.clone())
            .filter(|s| !s.trim().is_empty())
    };

    let local_mods_dir_str = match local_mods_opt {
        Some(dir) => dir,
        None => paths::detect_paths()
            .paths
            .local_mods_dir
            .ok_or_else(|| {
                AppError::PathNotFound(
                    tr!(
                        "RimWorld yerel Mods klasörü ayarlanmamış. Ayarlar'dan seçin.",
                        "RimWorld local Mods directory is not configured. Please set it in Settings.",
                    ),
                )
            })?,
    };

    let cancel_token = CancellationToken::new();
    let job_id = state.download_job_seq.fetch_add(1, Ordering::Relaxed) + 1;

    {
        let mut guard = state
            .download_cancel
            .lock()
            .map_err(|_| AppError::Internal("Download state lock poisoned".to_string()))?;
        if let Some((_, existing)) = guard.as_ref() {
            if !existing.is_cancelled() {
                return Err(AppError::InvalidInput(
                    tr!(
                        "Bir SteamCMD indirmesi zaten sürüyor. İptal edin veya bitmesini bekleyin.",
                        "A SteamCMD download batch is already running. Cancel it or wait for it to finish.",
                    ),
                ));
            }
        }
        *guard = Some((job_id, cancel_token.clone()));
    }

    let cancel_slot = state.download_cancel.clone();
    let exec_lock = state.download_exec_lock.clone();
    let local_mods_dir = PathBuf::from(local_mods_dir_str);

    tauri::async_runtime::spawn(async move {
        // Serialize SteamCMD executions so a newly started batch waits for any
        // recently-cancelled SteamCMD process to terminate before touching staging.
        let _exec_guard = exec_lock.lock().await;

        if !cancel_token.is_cancelled() {
            let result = steamcmd::download_workshop_items(
                app.clone(),
                workshop_ids,
                local_mods_dir,
                custom_steamcmd_path,
                cancel_token,
            )
            .await;

            if let Err(err) = result {
                let _ = app.emit(
                    steamcmd::EVENT_STEAMCMD_LOG,
                    SteamCmdLogEvent {
                        line: format!("SteamCMD download batch failed: {}", err),
                        level: SteamCmdLogLevel::Error,
                    },
                );
            }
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
pub fn cancel_downloads(state: State<'_, AppState>) -> Result<(), AppError> {
    let mut guard = state
        .download_cancel
        .lock()
        .map_err(|_| AppError::Internal("Download state lock poisoned".to_string()))?;
    if let Some((_, token)) = guard.take() {
        token.cancel();
    }
    Ok(())
}

#[tauri::command]
pub async fn check_steamcmd_updates(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<Vec<ModUpdateInfo>, AppError> {
    let (mods, game_version) = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        let ver = if runtime.game_version.trim().is_empty() {
            "1.5".to_string()
        } else {
            runtime.game_version.clone()
        };
        (runtime.mods.clone(), ver)
    };

    let backups_root = steamcmd::mod_backups_dir(&app).ok();
    steamcmd::check_updates(&mods, &game_version, backups_root.as_deref()).await
}

#[tauri::command]
pub async fn rollback_mod_update(
    workshop_id: String,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<String, AppError> {
    let local_mods_opt = {
        let runtime = state
            .runtime
            .lock()
            .map_err(|_| AppError::Internal("Application state lock poisoned".to_string()))?;
        runtime
            .paths
            .local_mods_dir
            .clone()
            .or_else(|| runtime.settings.paths.local_mods_dir.clone())
            .filter(|s| !s.trim().is_empty())
    };

    let local_mods_dir_str = match local_mods_opt {
        Some(dir) => dir,
        None => paths::detect_paths()
            .paths
            .local_mods_dir
            .ok_or_else(|| {
                AppError::PathNotFound(
                    tr!(
                        "RimWorld yerel Mods klasörü ayarlanmamış. Ayarlar'dan seçin.",
                        "RimWorld local Mods directory is not configured. Please set it in Settings.",
                    ),
                )
            })?,
    };

    let backups_root = steamcmd::mod_backups_dir(&app)?;
    let local_mods_dir = PathBuf::from(local_mods_dir_str);
    let ws_id = workshop_id.trim().to_string();
    let ws_id_for_worker = ws_id.clone();

    tokio::task::spawn_blocking(move || {
        steamcmd::rollback_mod_from_backup(&backups_root, &local_mods_dir, &ws_id_for_worker)
    })
    .await
    .map_err(|e| AppError::Internal(format!("Rollback worker failed: {}", e)))??;

    Ok(ws_id)
}

async fn ensure_catalog_loaded(
    app: &AppHandle,
    state: &State<'_, AppState>,
) -> Result<(), AppError> {
    let already_loaded = {
        let guard = state
            .workshop_catalog
            .lock()
            .map_err(|_| AppError::Internal("Catalog state lock poisoned".to_string()))?;
        guard.is_some()
    };

    if already_loaded {
        return Ok(());
    }

    let cache_path = workshop_catalog_cache_path(app)?;
    if !cache_path.is_file() {
        return Ok(());
    }

    let loaded = tokio::task::spawn_blocking(move || {
        workshop_catalog::load_cached_catalog(&cache_path)
    })
    .await
    .map_err(|e| AppError::Internal(format!("Catalog load worker failed: {}", e)))??;

    if let Some(index) = loaded {
        let mut guard = state
            .workshop_catalog
            .lock()
            .map_err(|_| AppError::Internal("Catalog state lock poisoned".to_string()))?;
        if guard.is_none() {
            *guard = Some(index);
        }
    }

    Ok(())
}

#[tauri::command]
pub async fn get_workshop_catalog_status(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<WorkshopCatalogStatus, AppError> {
    ensure_catalog_loaded(&app, &state).await?;

    let guard = state
        .workshop_catalog
        .lock()
        .map_err(|_| AppError::Internal("Catalog state lock poisoned".to_string()))?;

    Ok(match guard.as_ref() {
        Some(index) => index.status(),
        None => WorkshopCatalogStatus {
            loaded: false,
            mod_count: 0,
            updated_at: None,
            db_version: None,
        },
    })
}

#[tauri::command]
pub async fn update_workshop_catalog(
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<WorkshopCatalogStatus, AppError> {
    let cache_path = workshop_catalog_cache_path(&app)?;
    let index = workshop_catalog::fetch_and_cache_catalog(&cache_path).await?;
    let status = index.status();

    {
        let mut guard = state
            .workshop_catalog
            .lock()
            .map_err(|_| AppError::Internal("Catalog state lock poisoned".to_string()))?;
        *guard = Some(index);
    }

    Ok(status)
}

#[tauri::command]
pub async fn search_workshop_catalog(
    query: String,
    version: Option<String>,
    tag: Option<String>,
    limit: Option<usize>,
    offset: Option<usize>,
    app: AppHandle,
    state: State<'_, AppState>,
) -> Result<CatalogSearchResponse, AppError> {
    ensure_catalog_loaded(&app, &state).await?;

    let guard = state
        .workshop_catalog
        .lock()
        .map_err(|_| AppError::Internal("Catalog state lock poisoned".to_string()))?;

    let Some(index) = guard.as_ref() else {
        return Ok(CatalogSearchResponse {
            total_matches: 0,
            items: Vec::new(),
        });
    };

    Ok(workshop_catalog::search_catalog(
        index,
        &query,
        version.as_deref(),
        tag.as_deref(),
        limit.unwrap_or(60),
        offset.unwrap_or(0),
    ))
}

#[tauri::command]
pub async fn get_workshop_item_details(
    workshop_id: String,
) -> Result<WorkshopRichDetails, AppError> {
    workshop_browser::get_workshop_item_details(&workshop_id).await
}
