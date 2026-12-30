use crate::tr;
use std::collections::{HashMap, HashSet};
use std::fs::File;
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager};
use tokio::io::AsyncReadExt;
use tokio::process::Command;
use tokio::sync::mpsc;
use tokio::task::JoinSet;
use tokio_util::sync::CancellationToken;

use crate::core::paths::{clean_path_string, normalize_major_minor, RIMWORLD_APP_ID};
use crate::core::workshop_browser::{
    extract_workshop_id, fetch_published_file_details, PublishedFileDetail,
};
use crate::error::AppError;
use crate::models::{
    DownloadItemStatus, DownloadProgressEvent, ModMetadata, ModSource, ModUpdateInfo,
    SteamCmdLogEvent, SteamCmdLogLevel, SteamCmdStatus, UpdateCompatibility,
};

pub const EVENT_STEAMCMD_PROGRESS: &str = "steamcmd://progress";
pub const EVENT_STEAMCMD_LOG: &str = "steamcmd://log";
const BACKUP_META_FILE: &str = ".rimrust_backup_meta.json";

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

#[cfg(windows)]
const STEAMCMD_DOWNLOAD_URL: &str = "https://steamcdn-a.akamaihd.net/client/installer/steamcmd.zip";
#[cfg(target_os = "linux")]
const STEAMCMD_DOWNLOAD_URL: &str =
    "https://steamcdn-a.akamaihd.net/client/installer/steamcmd_linux.tar.gz";
#[cfg(target_os = "macos")]
const STEAMCMD_DOWNLOAD_URL: &str =
    "https://steamcdn-a.akamaihd.net/client/installer/steamcmd_osx.tar.gz";

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
struct RimRustModMeta<'a> {
    workshop_id: &'a str,
    downloaded_at: u64,
}

#[derive(Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct RimRustBackupMeta {
    workshop_id: String,
    backed_up_at: u64,
}

#[derive(Debug, PartialEq)]
pub enum SteamCmdLineAction {
    DownloadingItem { workshop_id: String },
    SuccessItem { workshop_id: String },
    FailedItem { workshop_id: Option<String>, message: String },
    Percent { percent: f32 },
    LogOnly,
}

#[derive(Debug, PartialEq)]
pub struct ParsedSteamCmdLine {
    pub level: SteamCmdLogLevel,
    pub action: SteamCmdLineAction,
}

fn current_unix_seconds() -> u64 {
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

pub fn steamcmd_dir(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join("steamcmd"))
}

pub fn steamcmd_staging_dir(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join("steamcmd_staging"))
}

pub fn mod_backups_dir(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join("mod_backups"))
}

fn validate_numeric_workshop_id(workshop_id: &str) -> Result<String, AppError> {
    let trimmed = workshop_id.trim();
    if trimmed.is_empty() || !trimmed.chars().all(|c| c.is_ascii_digit()) {
        return Err(AppError::InvalidInput(tr!(
            "Geçersiz Workshop ID '{}': yalnızca rakam içermeli",
            "Invalid Workshop ID '{}': must contain only digits",
            workshop_id
        )));
    }
    Ok(trimmed.to_string())
}

/// Copies an existing mod directory cleanly into `backups_root/<workshop_id>` (keeping max 1
/// pre-update snapshot per mod) and writes `.rimrust_backup_meta.json`.
pub fn backup_existing_mod_dir(
    existing_mod_dir: &Path,
    backups_root: &Path,
    workshop_id: &str,
    now: u64,
) -> Result<(), AppError> {
    let clean_id = validate_numeric_workshop_id(workshop_id)?;
    if !existing_mod_dir.is_dir() {
        return Err(AppError::PathNotFound(tr!(
            "Yedeklenecek mod klasörü bulunamadı: {}",
            "Existing mod directory not found for backup: {}",
            clean_path_string(existing_mod_dir)
        )));
    }

    std::fs::create_dir_all(backups_root)?;
    let tmp_backup = backups_root.join(format!("{}.tmp", clean_id));
    let target_backup = backups_root.join(&clean_id);

    if tmp_backup.exists() {
        let _ = std::fs::remove_dir_all(&tmp_backup);
    }

    if let Err(err) = copy_dir_recursive(existing_mod_dir, &tmp_backup) {
        let _ = std::fs::remove_dir_all(&tmp_backup);
        return Err(err);
    }

    let meta = RimRustBackupMeta {
        workshop_id: clean_id,
        backed_up_at: now,
    };
    let meta_bytes = serde_json::to_vec_pretty(&meta)?;
    {
        let mut f = File::create(tmp_backup.join(BACKUP_META_FILE))?;
        f.write_all(&meta_bytes)?;
        f.flush()?;
    }

    move_dir_cross_device(&tmp_backup, &target_backup)?;
    Ok(())
}

/// Restores a previously backed-up mod snapshot from `backups_root/<workshop_id>` back into
/// `local_mods_dir/<workshop_id>` and cleans up `.rimrust_backup_meta.json`.
pub fn rollback_mod_from_backup(
    backups_root: &Path,
    local_mods_dir: &Path,
    workshop_id: &str,
) -> Result<(), AppError> {
    let clean_id = validate_numeric_workshop_id(workshop_id)?;
    let backup_dir = backups_root.join(&clean_id);
    if !backup_dir.is_dir() {
        return Err(AppError::PathNotFound(tr!(
            "#{} numaralı Workshop öğesinin yedeği bulunamadı",
            "No backup snapshot found for Workshop item #{}",
            clean_id
        )));
    }

    std::fs::create_dir_all(local_mods_dir)?;
    let dst_mod = local_mods_dir.join(&clean_id);
    move_dir_cross_device(&backup_dir, &dst_mod)?;

    let meta_path = dst_mod.join(BACKUP_META_FILE);
    if meta_path.is_file() {
        let _ = std::fs::remove_file(&meta_path);
    }

    Ok(())
}

fn inspect_backup_snapshot(backups_root: Option<&Path>, workshop_id: &str) -> (bool, Option<u64>) {
    let Some(root) = backups_root else {
        return (false, None);
    };
    let backup_dir = root.join(workshop_id);
    if !backup_dir.is_dir() {
        return (false, None);
    }

    let ts = std::fs::read_to_string(backup_dir.join(BACKUP_META_FILE))
        .ok()
        .and_then(|s| serde_json::from_str::<RimRustBackupMeta>(&s).ok())
        .map(|m| m.backed_up_at)
        .or_else(|| file_mtime_unix(&backup_dir));

    (true, ts)
}

pub fn steamcmd_executable_path(dir: &Path) -> PathBuf {
    if cfg!(windows) {
        dir.join("steamcmd.exe")
    } else {
        dir.join("steamcmd.sh")
    }
}

/// Resolves an explicitly provided path to a SteamCMD executable.
/// Accepts either a direct path to the executable file or a directory containing `steamcmd.exe` / `steamcmd.sh` / `steamcmd`.
pub fn resolve_explicit_steamcmd_path(raw_path: &str) -> Option<PathBuf> {
    let trimmed = raw_path.trim().trim_matches('"').trim();
    if trimmed.is_empty() {
        return None;
    }

    let candidate = PathBuf::from(trimmed);
    if candidate.is_file() {
        return Some(candidate);
    }
    if candidate.is_dir() {
        let primary = steamcmd_executable_path(&candidate);
        if primary.is_file() {
            return Some(primary);
        }
        #[cfg(not(windows))]
        {
            let plain = candidate.join("steamcmd");
            if plain.is_file() {
                return Some(plain);
            }
        }
    }

    None
}

/// Extracts a SteamCMD path value from a RimPy `config.ini` file (key containing `steamcmd`, `=` separated).
pub fn parse_rimpy_config_steamcmd(content: &str) -> Option<String> {
    for raw_line in content.lines() {
        let line = raw_line.trim();
        if line.is_empty()
            || line.starts_with('#')
            || line.starts_with(';')
            || line.starts_with('[')
        {
            continue;
        }
        let Some((key, value)) = line.split_once('=') else {
            continue;
        };
        if key.trim().to_ascii_lowercase().contains("steamcmd") {
            let cleaned = value.trim().trim_matches('"').trim_matches('\'').trim();
            if !cleaned.is_empty() {
                return Some(cleaned.to_string());
            }
        }
    }
    None
}

fn find_steamcmd_in_path() -> Option<PathBuf> {
    let path_var = std::env::var_os("PATH")?;
    for dir in std::env::split_paths(&path_var) {
        #[cfg(windows)]
        {
            let exe = dir.join("steamcmd.exe");
            if exe.is_file() {
                return Some(exe);
            }
        }
        #[cfg(not(windows))]
        {
            for name in ["steamcmd.sh", "steamcmd"] {
                let exe = dir.join(name);
                if exe.is_file() {
                    return Some(exe);
                }
            }
        }
    }
    None
}

#[cfg(windows)]
fn find_steamcmd_in_rimpy_and_common_locations() -> Option<PathBuf> {
    // 4. RimPy config.ini (%LOCALAPPDATA%\RimPy Mod Manager\config.ini)
    if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        let rimpy_ini = local_app_data.join("RimPy Mod Manager").join("config.ini");
        if let Ok(content) = std::fs::read_to_string(&rimpy_ini) {
            if let Some(raw_val) = parse_rimpy_config_steamcmd(&content) {
                if let Some(resolved) = resolve_explicit_steamcmd_path(&raw_val) {
                    return Some(resolved);
                }
            }
        }
    }

    // 5. Common Windows / RimPy / RimSort locations
    let mut candidates: Vec<PathBuf> = vec![
        PathBuf::from(r"C:\steamcmd\steamcmd.exe"),
        PathBuf::from(r"D:\steamcmd\steamcmd.exe"),
        PathBuf::from(r"E:\steamcmd\steamcmd.exe"),
        PathBuf::from(r"C:\Tools\steamcmd\steamcmd.exe"),
    ];

    if let Some(user_profile) = std::env::var_os("USERPROFILE").map(PathBuf::from) {
        candidates.push(user_profile.join("steamcmd").join("steamcmd.exe"));
        candidates.push(user_profile.join("Desktop").join("steamcmd").join("steamcmd.exe"));
        candidates.push(user_profile.join("Downloads").join("steamcmd").join("steamcmd.exe"));
        candidates.push(user_profile.join("Documents").join("steamcmd").join("steamcmd.exe"));
        candidates.push(
            user_profile
                .join("AppData")
                .join("LocalLow")
                .join("RimPy Mod Manager")
                .join("steamcmd")
                .join("steamcmd.exe"),
        );
    }

    if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        candidates.push(
            local_app_data
                .join("RimPy Mod Manager")
                .join("steamcmd")
                .join("steamcmd.exe"),
        );
        candidates.push(local_app_data.join("RimPy").join("steamcmd").join("steamcmd.exe"));
        candidates.push(local_app_data.join("RimSort").join("steamcmd").join("steamcmd.exe"));
        candidates.push(local_app_data.join("steamcmd").join("steamcmd.exe"));
    }

    if let Some(app_data) = std::env::var_os("APPDATA").map(PathBuf::from) {
        candidates.push(app_data.join("RimSort").join("steamcmd").join("steamcmd.exe"));
    }

    candidates.into_iter().find(|p| p.is_file())
}

#[cfg(not(windows))]
fn find_steamcmd_in_rimpy_and_common_locations() -> Option<PathBuf> {
    let home = PathBuf::from(std::env::var_os("HOME")?);
    let candidates = [
        home.join("steamcmd/steamcmd.sh"),
        home.join(".local/share/RimSort/steamcmd/steamcmd.sh"),
        home.join(".local/share/RimPy/steamcmd/steamcmd.sh"),
    ];
    candidates.into_iter().find(|p| p.is_file())
}

/// Resolves the SteamCMD executable using priority order:
/// 1. User-configured `custom_path` (file or directory)
/// 2. RimRust managed `<app_data_dir>/steamcmd/<exe>`
/// 3. System `PATH`
/// 4. RimPy `config.ini` (Windows)
/// 5. Common Windows/RimPy/RimSort/Unix locations
pub fn resolve_steamcmd_executable(app: &AppHandle, custom_path: Option<&str>) -> Option<PathBuf> {
    if let Some(resolved) = custom_path.and_then(resolve_explicit_steamcmd_path) {
        return Some(resolved);
    }

    if let Ok(managed_dir) = steamcmd_dir(app) {
        let managed_exe = steamcmd_executable_path(&managed_dir);
        if managed_exe.is_file() {
            return Some(managed_exe);
        }
    }

    if let Some(from_path) = find_steamcmd_in_path() {
        return Some(from_path);
    }

    find_steamcmd_in_rimpy_and_common_locations()
}

pub fn check_status(
    app: &AppHandle,
    custom_path: Option<&str>,
) -> Result<SteamCmdStatus, AppError> {
    let staging = steamcmd_staging_dir(app)?;
    let exe = resolve_steamcmd_executable(app, custom_path);

    Ok(SteamCmdStatus {
        installed: exe.is_some(),
        executable_path: exe.as_deref().map(clean_path_string),
        staging_dir: Some(clean_path_string(&staging)),
    })
}

fn emit_log(app: &AppHandle, level: SteamCmdLogLevel, line: impl Into<String>) {
    let _ = app.emit(
        EVENT_STEAMCMD_LOG,
        SteamCmdLogEvent {
            line: line.into(),
            level,
        },
    );
}

fn emit_progress(
    app: &AppHandle,
    workshop_id: &str,
    status: DownloadItemStatus,
    percent: Option<f32>,
    message: impl Into<String>,
) {
    let _ = app.emit(
        EVENT_STEAMCMD_PROGRESS,
        DownloadProgressEvent {
            workshop_id: workshop_id.to_string(),
            status,
            percent,
            message: message.into(),
        },
    );
}

fn configure_hidden_command(cmd: &mut Command) {
    #[cfg(windows)]
    {
        cmd.creation_flags(CREATE_NO_WINDOW);
    }
    let _ = cmd;
}

/// Downloads and extracts official Valve SteamCMD into `<app_data_dir>/steamcmd`
/// and runs initial `steamcmd +quit` self-update.
pub async fn setup_steamcmd(app: &AppHandle) -> Result<SteamCmdStatus, AppError> {
    let dir = steamcmd_dir(app)?;
    std::fs::create_dir_all(&dir)?;

    emit_log(
        app,
        SteamCmdLogLevel::Info,
        tr!(
            "SteamCMD indiriliyor: {}...",
            "Downloading SteamCMD from {}...",
            STEAMCMD_DOWNLOAD_URL
        ),
    );

    let client = reqwest::Client::builder()
        .user_agent("RimRust/0.1.0")
        .timeout(Duration::from_secs(120))
        .build()?;

    let archive_bytes = client
        .get(STEAMCMD_DOWNLOAD_URL)
        .send()
        .await?
        .error_for_status()?
        .bytes()
        .await?;

    emit_log(
        app,
        SteamCmdLogLevel::Info,
        tr!(
            "{} bayt indirildi. {} klasörüne çıkartılıyor...",
            "Downloaded {} bytes. Extracting to {}...",
            archive_bytes.len(),
            clean_path_string(&dir)
        ),
    );

    let extract_dir = dir.clone();
    let bytes_vec = archive_bytes.to_vec();
    tokio::task::spawn_blocking(move || extract_steamcmd_archive(&bytes_vec, &extract_dir))
        .await
        .map_err(|e| AppError::Internal(format!("Extraction worker failed: {}", e)))??;

    let exe = steamcmd_executable_path(&dir);
    if !exe.is_file() {
        return Err(AppError::Process(tr!(
            "Arşiv açıldı ama SteamCMD şu konumda bulunamadı: {}",
            "SteamCMD executable was not found after extraction at {}",
            clean_path_string(&exe)
        )));
    }

    emit_log(
        app,
        SteamCmdLogLevel::Info,
        tr!(
            "SteamCMD ilk kez kendini güncelliyor (+quit)...",
            "Running initial SteamCMD self-update (+quit)...",
        ),
    );

    let mut cmd = Command::new(&exe);
    cmd.arg("+quit")
        .current_dir(&dir)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    configure_hidden_command(&mut cmd);

    let mut child = cmd
        .spawn()
        .map_err(|e| AppError::Process(tr!(
            "SteamCMD güncellemesi başlatılamadı: {}",
            "Failed to start SteamCMD self-update: {}",
            e
        )))?;

    let (tx, mut rx) = mpsc::unbounded_channel::<(String, bool)>();
    if let Some(stdout) = child.stdout.take() {
        let tx_out = tx.clone();
        tokio::spawn(async move {
            read_chunked_lines(stdout, false, tx_out).await;
        });
    }
    if let Some(stderr) = child.stderr.take() {
        let tx_err = tx.clone();
        tokio::spawn(async move {
            read_chunked_lines(stderr, true, tx_err).await;
        });
    }
    drop(tx);

    while let Some((line, is_stderr)) = rx.recv().await {
        let parsed = parse_steamcmd_line(&line);
        let level = if is_stderr && parsed.level == SteamCmdLogLevel::Info {
            SteamCmdLogLevel::Warn
        } else {
            parsed.level
        };
        emit_log(app, level, line);
    }

    let status = child
        .wait()
        .await
        .map_err(|e| AppError::Process(format!("SteamCMD self-update wait failed: {}", e)))?;

    // Valve SteamCMD commonly returns exit code 7 on Windows after completing its first self-update.
    if !status.success() {
        emit_log(
            app,
            SteamCmdLogLevel::Warn,
            tr!(
                "SteamCMD ilk güncellemesi {} koduyla bitti (ilk çalıştırmada genelde normaldir).",
                "SteamCMD initial self-update exited with status {} (often normal for first-run update).",
                status
            ),
        );
    }

    if !exe.is_file() {
        return Err(AppError::Process(
            tr!(
                "Güncellemeden sonra SteamCMD dosyası bulunamadı",
                "SteamCMD executable missing after self-update",
            ),
        ));
    }

    emit_log(app, SteamCmdLogLevel::Info, tr!(
        "SteamCMD kurulumu tamamlandı.",
        "SteamCMD setup complete.",
    ));
    check_status(app, None)
}

#[cfg(windows)]
fn extract_steamcmd_archive(bytes: &[u8], target_dir: &Path) -> Result<(), AppError> {
    let cursor = std::io::Cursor::new(bytes);
    let mut archive = zip::ZipArchive::new(cursor)
        .map_err(|e| AppError::Process(tr!(
            "steamcmd.zip açılamadı: {}",
            "Failed to open steamcmd.zip: {}",
            e
        )))?;

    for i in 0..archive.len() {
        let mut file = archive
            .by_index(i)
            .map_err(|e| AppError::Process(tr!(
                "Zip içindeki {}. öğe okunamadı: {}",
                "Failed to read zip entry {}: {}",
                i, e
            )))?;
        let Some(rel_path) = file.enclosed_name() else {
            continue;
        };
        let out_path = target_dir.join(rel_path);
        if file.is_dir() {
            std::fs::create_dir_all(&out_path)?;
        } else {
            if let Some(parent) = out_path.parent() {
                std::fs::create_dir_all(parent)?;
            }
            let mut out_file = File::create(&out_path)?;
            std::io::copy(&mut file, &mut out_file)?;
        }
    }

    Ok(())
}

#[cfg(not(windows))]
fn extract_steamcmd_archive(bytes: &[u8], target_dir: &Path) -> Result<(), AppError> {
    use std::os::unix::fs::PermissionsExt;

    let cursor = std::io::Cursor::new(bytes);
    let gz = flate2::read::GzDecoder::new(cursor);
    let mut archive = tar::Archive::new(gz);
    archive
        .unpack(target_dir)
        .map_err(|e| AppError::Process(tr!(
            "SteamCMD tar.gz arşivi açılamadı: {}",
            "Failed to extract SteamCMD tar.gz: {}",
            e
        )))?;

    let sh_path = target_dir.join("steamcmd.sh");
    if sh_path.is_file() {
        let mut perms = std::fs::metadata(&sh_path)?.permissions();
        perms.set_mode(0o755);
        std::fs::set_permissions(&sh_path, perms)?;
    }

    Ok(())
}

/// Recursively copies directory `src` into `dst`.
pub fn copy_dir_recursive(src: &Path, dst: &Path) -> Result<(), AppError> {
    std::fs::create_dir_all(dst)?;
    for entry in std::fs::read_dir(src)? {
        let entry = entry?;
        let file_type = entry.file_type()?;
        let src_path = entry.path();
        let dst_path = dst.join(entry.file_name());

        if file_type.is_dir() {
            copy_dir_recursive(&src_path, &dst_path)?;
        } else {
            std::fs::copy(&src_path, &dst_path)?;
        }
    }
    Ok(())
}

static TEMP_SWAP_COUNTER: AtomicU64 = AtomicU64::new(0);

fn unique_sibling_path(dst: &Path, tag: &str) -> Result<PathBuf, AppError> {
    let parent = dst.parent().ok_or_else(|| {
        AppError::InvalidInput(format!(
            "Destination path has no parent directory: {}",
            clean_path_string(dst)
        ))
    })?;
    let name = dst
        .file_name()
        .ok_or_else(|| {
            AppError::InvalidInput(format!(
                "Destination path has no file name: {}",
                clean_path_string(dst)
            ))
        })?
        .to_string_lossy();
    let pid = std::process::id();
    for _ in 0..1000 {
        let seq = TEMP_SWAP_COUNTER.fetch_add(1, Ordering::Relaxed);
        let candidate = parent.join(format!(".{}.rimrust_{}_{}_{}", name, tag, pid, seq));
        if candidate.symlink_metadata().is_err() {
            return Ok(candidate);
        }
    }
    Err(AppError::Internal(format!(
        "Could not allocate unique temporary path next to {}",
        clean_path_string(dst)
    )))
}

fn remove_path_best_effort(path: &Path) {
    if let Ok(meta) = std::fs::symlink_metadata(path) {
        if meta.is_dir() {
            let _ = std::fs::remove_dir_all(path);
        } else {
            let _ = std::fs::remove_file(path);
        }
    }
}

/// Moves directory `src` to `dst`, replacing any existing `dst` safely.
/// Falls back to recursive copy + delete when `std::fs::rename` fails (e.g. cross-drive move),
/// and never deletes an existing `dst` until the new version is completely staged on `dst`'s
/// filesystem.
pub fn move_dir_cross_device(src: &Path, dst: &Path) -> Result<(), AppError> {
    move_dir_cross_device_with(
        src,
        dst,
        |from, to| std::fs::rename(from, to),
        copy_dir_recursive,
    )
}

fn move_dir_cross_device_with<FRename, FCopy>(
    src: &Path,
    dst: &Path,
    mut try_rename: FRename,
    mut copy_dir: FCopy,
) -> Result<(), AppError>
where
    FRename: FnMut(&Path, &Path) -> std::io::Result<()>,
    FCopy: FnMut(&Path, &Path) -> Result<(), AppError>,
{
    if !src.is_dir() {
        return Err(AppError::PathNotFound(format!(
            "Source directory does not exist: {}",
            clean_path_string(src)
        )));
    }

    if let Some(parent) = dst.parent() {
        std::fs::create_dir_all(parent)?;
    }

    let dst_present = dst.symlink_metadata().is_ok();
    if !dst_present {
        if try_rename(src, dst).is_ok() {
            return Ok(());
        }
        let incoming = unique_sibling_path(dst, "incoming")?;
        if let Err(copy_err) = copy_dir(src, &incoming) {
            remove_path_best_effort(&incoming);
            return Err(copy_err);
        }
        if let Err(rename_err) = std::fs::rename(&incoming, dst) {
            remove_path_best_effort(&incoming);
            return Err(AppError::Io(rename_err));
        }
        std::fs::remove_dir_all(src)?;
        return Ok(());
    }

    // `dst` already exists: stage the complete new directory into a sibling path on `dst`'s
    // filesystem before moving or deleting `dst`.
    let incoming = unique_sibling_path(dst, "incoming")?;
    let moved_via_rename = match try_rename(src, &incoming) {
        Ok(()) => true,
        Err(_) => {
            if let Err(copy_err) = copy_dir(src, &incoming) {
                remove_path_best_effort(&incoming);
                return Err(copy_err);
            }
            false
        }
    };

    let rollback_incoming = |incoming: &Path, src: &Path, moved_via_rename: bool| {
        if moved_via_rename {
            let _ = std::fs::rename(incoming, src);
        } else {
            remove_path_best_effort(incoming);
        }
    };

    let old_tmp = match unique_sibling_path(dst, "old") {
        Ok(p) => p,
        Err(err) => {
            rollback_incoming(&incoming, src, moved_via_rename);
            return Err(err);
        }
    };

    if let Err(err) = std::fs::rename(dst, &old_tmp) {
        rollback_incoming(&incoming, src, moved_via_rename);
        return Err(AppError::Io(err));
    }

    if let Err(err) = std::fs::rename(&incoming, dst) {
        let _ = std::fs::rename(&old_tmp, dst);
        rollback_incoming(&incoming, src, moved_via_rename);
        return Err(AppError::Io(err));
    }

    remove_path_best_effort(&old_tmp);
    if !moved_via_rename {
        std::fs::remove_dir_all(src)?;
    }
    Ok(())
}

fn find_or_create_about_dir(mod_dir: &Path) -> Result<PathBuf, AppError> {
    if let Ok(entries) = std::fs::read_dir(mod_dir) {
        for entry in entries.flatten() {
            if entry.path().is_dir()
                && entry
                    .file_name()
                    .to_string_lossy()
                    .eq_ignore_ascii_case("about")
            {
                return Ok(entry.path());
            }
        }
    }
    let about_dir = mod_dir.join("About");
    std::fs::create_dir_all(&about_dir)?;
    Ok(about_dir)
}

/// Writes `About/PublishedFileId.txt` and `.rimrust_meta.json` inside an installed Workshop mod directory.
pub fn write_mod_metadata_files(
    mod_dir: &Path,
    workshop_id: &str,
    downloaded_at: u64,
) -> Result<(), AppError> {
    let about_dir = find_or_create_about_dir(mod_dir)?;
    let pfid_path = about_dir.join("PublishedFileId.txt");
    std::fs::write(&pfid_path, workshop_id)?;

    let meta = RimRustModMeta {
        workshop_id,
        downloaded_at,
    };
    let meta_bytes = serde_json::to_vec_pretty(&meta)?;
    let meta_path = mod_dir.join(".rimrust_meta.json");
    let mut f = File::create(&meta_path)?;
    f.write_all(&meta_bytes)?;
    f.flush()?;

    Ok(())
}

/// Extracts the first numeric sequence after `needle` (case-insensitive) in `haystack`.
fn extract_digits_after(haystack: &str, needle: &str) -> Option<String> {
    let lower = haystack.to_ascii_lowercase();
    let idx = lower.find(&needle.to_ascii_lowercase())?;
    let rest = haystack[idx + needle.len()..].trim_start();
    let digits: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
    if digits.is_empty() {
        None
    } else {
        Some(digits)
    }
}

fn extract_percent(line: &str) -> Option<f32> {
    let lower = line.to_ascii_lowercase();
    if let Some(pos) = lower.find("progress:") {
        let rest = line[pos + "progress:".len()..].trim_start();
        let num_str: String = rest
            .chars()
            .take_while(|c| c.is_ascii_digit() || *c == '.')
            .collect();
        if let Ok(val) = num_str.parse::<f32>() {
            return Some(val.clamp(0.0, 100.0));
        }
    }

    if let Some(pct_idx) = line.find('%') {
        let before = line[..pct_idx].trim_end();
        let start = before
            .rfind(|c: char| !c.is_ascii_digit() && c != '.')
            .map(|i| i + 1)
            .unwrap_or(0);
        if let Ok(val) = before[start..].parse::<f32>() {
            return Some(val.clamp(0.0, 100.0));
        }
    }

    None
}

/// Parses a single SteamCMD output line into log severity and structured progress action.
pub fn parse_steamcmd_line(line: &str) -> ParsedSteamCmdLine {
    let trimmed = line.trim();
    let lower = trimmed.to_ascii_lowercase();

    if lower.contains("success. downloaded item") {
        if let Some(id) = extract_digits_after(trimmed, "downloaded item") {
            return ParsedSteamCmdLine {
                level: SteamCmdLogLevel::Info,
                action: SteamCmdLineAction::SuccessItem { workshop_id: id },
            };
        }
    }

    if lower.contains("error!") || lower.contains("failed (") || lower.contains("failed to download")
    {
        let id = extract_digits_after(trimmed, "download item")
            .or_else(|| extract_digits_after(trimmed, "item"));
        return ParsedSteamCmdLine {
            level: SteamCmdLogLevel::Error,
            action: SteamCmdLineAction::FailedItem {
                workshop_id: id,
                message: trimmed.to_string(),
            },
        };
    }

    if lower.contains("downloading item") {
        if let Some(id) = extract_digits_after(trimmed, "downloading item") {
            return ParsedSteamCmdLine {
                level: SteamCmdLogLevel::Info,
                action: SteamCmdLineAction::DownloadingItem { workshop_id: id },
            };
        }
    }

    if let Some(pct) = extract_percent(trimmed) {
        return ParsedSteamCmdLine {
            level: SteamCmdLogLevel::Info,
            action: SteamCmdLineAction::Percent { percent: pct },
        };
    }

    let level = if lower.contains("warning") || lower.contains("retrying") || lower.contains("timeout")
    {
        SteamCmdLogLevel::Warn
    } else {
        SteamCmdLogLevel::Info
    };

    ParsedSteamCmdLine {
        level,
        action: SteamCmdLineAction::LogOnly,
    }
}

/// Reads an async stream in raw chunks, splitting on BOTH `\r` and `\n` so SteamCMD progress
/// updates using carriage returns never stall.
async fn read_chunked_lines<R: AsyncReadExt + Unpin>(
    mut reader: R,
    is_stderr: bool,
    tx: mpsc::UnboundedSender<(String, bool)>,
) {
    let mut buf = [0u8; 4096];
    let mut line_buf: Vec<u8> = Vec::with_capacity(256);

    loop {
        match reader.read(&mut buf).await {
            Ok(0) => break,
            Ok(n) => {
                for &b in &buf[..n] {
                    if b == b'\r' || b == b'\n' {
                        if !line_buf.is_empty() {
                            let line = String::from_utf8_lossy(&line_buf).trim().to_string();
                            line_buf.clear();
                            if !line.is_empty() {
                                let _ = tx.send((line, is_stderr));
                            }
                        }
                    } else {
                        line_buf.push(b);
                    }
                }
            }
            Err(_) => break,
        }
    }

    if !line_buf.is_empty() {
        let line = String::from_utf8_lossy(&line_buf).trim().to_string();
        if !line.is_empty() {
            let _ = tx.send((line, is_stderr));
        }
    }
}

fn dir_has_entries(dir: &Path) -> bool {
    dir.is_dir()
        && std::fs::read_dir(dir)
            .ok()
            .and_then(|mut it| it.next())
            .is_some()
}

/// Checks whether a staged RimWorld mod folder contains a case-insensitive `About/About.xml` file.
/// Prevents installing empty or partial skeleton folders left behind by failed SteamCMD downloads.
fn staged_mod_has_about_xml(dir: &Path) -> bool {
    let Ok(entries) = std::fs::read_dir(dir) else {
        return false;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir()
            && entry
                .file_name()
                .to_string_lossy()
                .eq_ignore_ascii_case("about")
        {
            if let Ok(about_entries) = std::fs::read_dir(&path) {
                for f in about_entries.flatten() {
                    if f.path().is_file()
                        && f.file_name()
                            .to_string_lossy()
                            .eq_ignore_ascii_case("about.xml")
                    {
                        return true;
                    }
                }
            }
        }
    }
    false
}

/// Copies `src` into a unique sibling directory next to `dst`, writes RimRust metadata into that
/// sibling copy, and atomically swaps it into `dst` without modifying or deleting `src`.
/// Keeping `src` intact in `steamcmd_staging` prevents breaking SteamCMD's depot cache and
/// cross-mod chunk deduplication during batch downloads.
fn install_dir_copy_atomic_with<FCopy>(
    src: &Path,
    dst: &Path,
    workshop_id: &str,
    downloaded_at: u64,
    mut copy_dir: FCopy,
) -> Result<(), AppError>
where
    FCopy: FnMut(&Path, &Path) -> Result<(), AppError>,
{
    if !src.is_dir() {
        return Err(AppError::PathNotFound(format!(
            "Source directory does not exist: {}",
            clean_path_string(src)
        )));
    }

    if let Some(parent) = dst.parent() {
        std::fs::create_dir_all(parent)?;
    }

    let incoming = unique_sibling_path(dst, "incoming")?;
    if let Err(copy_err) = copy_dir(src, &incoming) {
        remove_path_best_effort(&incoming);
        return Err(copy_err);
    }

    if let Err(meta_err) = write_mod_metadata_files(&incoming, workshop_id, downloaded_at) {
        remove_path_best_effort(&incoming);
        return Err(meta_err);
    }

    let dst_present = dst.symlink_metadata().is_ok();
    if !dst_present {
        if let Err(err) = std::fs::rename(&incoming, dst) {
            remove_path_best_effort(&incoming);
            return Err(AppError::Io(err));
        }
        return Ok(());
    }

    let old_tmp = match unique_sibling_path(dst, "old") {
        Ok(p) => p,
        Err(err) => {
            remove_path_best_effort(&incoming);
            return Err(err);
        }
    };

    if let Err(err) = std::fs::rename(dst, &old_tmp) {
        remove_path_best_effort(&incoming);
        return Err(AppError::Io(err));
    }

    if let Err(err) = std::fs::rename(&incoming, dst) {
        let _ = std::fs::rename(&old_tmp, dst);
        remove_path_best_effort(&incoming);
        return Err(AppError::Io(err));
    }

    remove_path_best_effort(&old_tmp);
    Ok(())
}

/// Performs blocking validation + backup + non-destructive atomic copy-swap + metadata write for a
/// single staged Workshop mod, retrying up to 3 times (150ms apart) to tolerate brief Windows
/// file-handle release delays right after SteamCMD prints `Success. Downloaded item <ID>`.
fn install_staged_mod_sync(
    workshop_id: &str,
    staged_mod: &Path,
    dst_mod: &Path,
    backups_root: Option<&Path>,
    now: u64,
) -> Result<Option<(SteamCmdLogLevel, String)>, String> {
    let mut backed_up = false;
    let mut backup_notice: Option<(SteamCmdLogLevel, String)> = None;
    let mut last_err = String::new();

    for attempt in 0..3usize {
        if attempt > 0 {
            std::thread::sleep(Duration::from_millis(150));
        }

        if !dir_has_entries(staged_mod) {
            last_err = tr!(
                "#{} için indirilen klasör yok veya boş",
                "Staged directory for #{} is missing or empty",
                workshop_id
            );
            continue;
        }

        if !staged_mod_has_about_xml(staged_mod) {
            last_err = tr!(
                "#{} için indirilen klasör eksik (About/About.xml bulunamadı), eski mod korundu",
                "Staged directory for #{} is incomplete (About/About.xml missing), existing mod was kept",
                workshop_id
            );
            continue;
        }

        if !backed_up && dst_mod.is_dir() {
            let Some(root) = backups_root else {
                return Err(tr!(
                    "#{} için yedekleme klasörü belirlenemedi, güncelleme durduruldu ve eski mod korundu.",
                    "Could not resolve backup directory for #{}, update aborted and existing mod was kept.",
                    workshop_id
                ));
            };
            match backup_existing_mod_dir(dst_mod, root, workshop_id, now) {
                Ok(()) => {
                    backed_up = true;
                    backup_notice = Some((
                        SteamCmdLogLevel::Info,
                        tr!(
                            "Güncellemeden önce #{} modunun eski sürümü yedeklendi.",
                            "Backed up previous version of #{} before updating.",
                            workshop_id
                        ),
                    ));
                }
                Err(err) => {
                    last_err = tr!(
                        "#{} güncelleme öncesi yedeklenemedi, güncelleme durduruldu ve eski mod korundu: {}",
                        "Pre-update backup failed for #{}, update aborted and existing mod was kept: {}",
                        workshop_id, err
                    );
                    continue;
                }
            }
        }

        match install_dir_copy_atomic_with(
            staged_mod,
            dst_mod,
            workshop_id,
            now,
            copy_dir_recursive,
        ) {
            Ok(()) => return Ok(backup_notice),
            Err(err) => {
                last_err = err.to_string();
            }
        }
    }

    Err(last_err)
}

async fn kill_process_tree(child: &mut tokio::process::Child) {
    #[cfg(windows)]
    if let Some(pid) = child.id() {
        let mut tk = Command::new("taskkill");
        tk.args(["/PID", &pid.to_string(), "/T", "/F"])
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null());
        configure_hidden_command(&mut tk);
        let _ = tk.status().await;
    }
    let _ = child.kill().await;
    let _ = child.wait().await;
}

/// Runs a lightweight `steamcmd +quit` check before downloading so any pending SteamCMD client
/// self-update (which relaunches `steamcmd.exe` as a detached child on Windows) completes cleanly
/// without leaving an orphaned batch download process running in the background.
async fn ensure_steamcmd_up_to_date(
    app: &AppHandle,
    exe: &Path,
    work_dir: &Path,
    cancel_token: &CancellationToken,
) -> Result<bool, AppError> {
    emit_log(
        app,
        SteamCmdLogLevel::Info,
        tr!(
            "SteamCMD sürümü kontrol ediliyor...",
            "Checking SteamCMD version...",
        ),
    );

    let mut cmd = Command::new(exe);
    cmd.arg("+quit")
        .current_dir(work_dir)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);
    configure_hidden_command(&mut cmd);

    let mut child = cmd.spawn().map_err(|e| {
        AppError::Process(tr!(
            "SteamCMD başlatılamadı: {}",
            "Failed to launch SteamCMD: {}",
            e
        ))
    })?;

    let (tx, mut rx) = mpsc::unbounded_channel::<(String, bool)>();
    if let Some(stdout) = child.stdout.take() {
        let tx_out = tx.clone();
        tokio::spawn(async move {
            read_chunked_lines(stdout, false, tx_out).await;
        });
    }
    if let Some(stderr) = child.stderr.take() {
        let tx_err = tx.clone();
        tokio::spawn(async move {
            read_chunked_lines(stderr, true, tx_err).await;
        });
    }
    drop(tx);

    loop {
        tokio::select! {
            _ = cancel_token.cancelled() => {
                kill_process_tree(&mut child).await;
                emit_log(app, SteamCmdLogLevel::Warn, tr!(
                    "SteamCMD indirmesi kullanıcı tarafından iptal edildi.",
                    "SteamCMD download cancelled by user.",
                ));
                return Ok(false);
            }
            maybe_line = rx.recv() => {
                match maybe_line {
                    Some((line, is_stderr)) => {
                        let parsed = parse_steamcmd_line(&line);
                        let level = if is_stderr && parsed.level == SteamCmdLogLevel::Info {
                            SteamCmdLogLevel::Warn
                        } else {
                            parsed.level
                        };
                        emit_log(app, level, &line);
                    }
                    None => {
                        let _ = child.wait().await;
                        return Ok(true);
                    }
                }
            }
        }
    }
}

async fn install_staged_mod(
    app: AppHandle,
    workshop_id: String,
    staged_mod: PathBuf,
    dst_mod: PathBuf,
    backups_root: Option<PathBuf>,
    now: u64,
) -> Result<(), String> {
    emit_progress(
        &app,
        &workshop_id,
        DownloadItemStatus::Installing,
        Some(100.0),
        tr!("Yedekleniyor ve kuruluyor...", "Backing up and installing..."),
    );

    let id_clone = workshop_id.clone();
    let result = tokio::task::spawn_blocking(move || {
        install_staged_mod_sync(
            &id_clone,
            &staged_mod,
            &dst_mod,
            backups_root.as_deref(),
            now,
        )
    })
    .await
    .map_err(|e| format!("Install worker failed: {}", e))?;

    match result {
        Ok(backup_notice) => {
            if let Some((lvl, msg)) = backup_notice {
                emit_log(&app, lvl, msg);
            }
            emit_progress(
                &app,
                &workshop_id,
                DownloadItemStatus::Done,
                Some(100.0),
                tr!("Kuruldu", "Installed"),
            );
            Ok(())
        }
        Err(msg) => {
            emit_log(
                &app,
                SteamCmdLogLevel::Warn,
                tr!("#{} kurulamadı: {}", "Install failed for #{}: {}", workshop_id, msg),
            );
            Err(msg)
        }
    }
}

/// Batch downloads Workshop items in a single SteamCMD session, streaming live logs & progress,
/// backing up and installing each mod immediately in parallel as soon as SteamCMD finishes
/// downloading it, retrying failed items up to 2 times, and supporting safe cancellation.
pub async fn download_workshop_items(
    app: AppHandle,
    workshop_ids: Vec<String>,
    local_mods_dir: PathBuf,
    custom_steamcmd_path: Option<String>,
    cancel_token: CancellationToken,
) -> Result<(), AppError> {
    let mut seen = HashSet::new();
    let clean_ids: Vec<String> = workshop_ids
        .iter()
        .filter_map(|raw| extract_workshop_id(raw))
        .filter(|id| seen.insert(id.clone()))
        .collect();

    if clean_ids.is_empty() {
        return Ok(());
    }

    let exe = resolve_steamcmd_executable(&app, custom_steamcmd_path.as_deref()).ok_or_else(
        || {
            AppError::PathNotFound(
                tr!(
                    "SteamCMD kurulu değil veya ayarlanmamış. SteamCMD'yi kurun ya da Ayarlar'dan yolunu seçin.",
                    "SteamCMD is not installed or configured. Run SteamCMD setup or set a custom SteamCMD path in Settings.",
                ),
            )
        },
    )?;
    let work_dir = exe
        .parent()
        .map(Path::to_path_buf)
        .unwrap_or_else(|| steamcmd_dir(&app).unwrap_or_else(|_| PathBuf::from(".")));

    let staging = steamcmd_staging_dir(&app)?;
    std::fs::create_dir_all(&staging)?;
    std::fs::create_dir_all(&local_mods_dir)?;

    let workshop_stage_root = staging
        .join("steamapps")
        .join("workshop")
        .join("content")
        .join(RIMWORLD_APP_ID);
    let backups_root = mod_backups_dir(&app).ok();

    for id in &clean_ids {
        emit_progress(&app, id, DownloadItemStatus::Queued, None, tr!("Sırada", "Queued"));
    }

    if !ensure_steamcmd_up_to_date(&app, &exe, &work_dir, &cancel_token).await? {
        for id in &clean_ids {
            emit_progress(&app, id, DownloadItemStatus::Cancelled, None, tr!(
                "İptal edildi",
                "Cancelled",
            ));
        }
        return Ok(());
    }

    let installed_ids: Arc<Mutex<HashSet<String>>> = Arc::new(Mutex::new(HashSet::new()));
    let mut pending_ids = clean_ids;
    let mut last_errors: HashMap<String, String> = HashMap::new();

    for attempt in 0..=2usize {
        if cancel_token.is_cancelled() {
            let done_guard = installed_ids.lock().unwrap_or_else(|e| e.into_inner());
            for id in &pending_ids {
                if !done_guard.contains(id) {
                    emit_progress(&app, id, DownloadItemStatus::Cancelled, None, tr!(
                        "İptal edildi",
                        "Cancelled",
                    ));
                }
            }
            return Ok(());
        }

        if attempt > 0 {
            emit_log(
                &app,
                SteamCmdLogLevel::Warn,
                tr!(
                    "{}/2. deneme: {} başarısız öğe yeniden indiriliyor...",
                    "Retry attempt {}/2 for {} failed item(s)...",
                    attempt,
                    pending_ids.len()
                ),
            );
            for id in &pending_ids {
                emit_progress(
                    &app,
                    id,
                    DownloadItemStatus::Queued,
                    None,
                    tr!("Yeniden deneniyor ({}/2)...", "Retrying ({}/2)...", attempt),
                );
            }
        }

        let staging_str = clean_path_string(&staging);
        let mut args: Vec<String> = Vec::with_capacity(5 + pending_ids.len() * 3);
        args.push("+force_install_dir".to_string());
        args.push(staging_str);
        args.push("+login".to_string());
        args.push("anonymous".to_string());
        for id in &pending_ids {
            args.push("+workshop_download_item".to_string());
            args.push(RIMWORLD_APP_ID.to_string());
            args.push(id.clone());
        }
        args.push("+quit".to_string());

        emit_log(
            &app,
            SteamCmdLogLevel::Info,
            tr!(
                "SteamCMD ile {} öğe indiriliyor...",
                "Starting SteamCMD batch download for {} item(s)...",
                pending_ids.len()
            ),
        );

        let mut cmd = Command::new(&exe);
        cmd.args(&args)
            .current_dir(&work_dir)
            .stdin(Stdio::null())
            .stdout(Stdio::piped())
            .stderr(Stdio::piped())
            .kill_on_drop(true);
        configure_hidden_command(&mut cmd);

        let mut child = cmd
            .spawn()
            .map_err(|e| AppError::Process(tr!(
                "SteamCMD başlatılamadı: {}",
                "Failed to launch SteamCMD: {}",
                e
            )))?;

        let (tx, mut rx) = mpsc::unbounded_channel::<(String, bool)>();
        if let Some(stdout) = child.stdout.take() {
            let tx_out = tx.clone();
            tokio::spawn(async move {
                read_chunked_lines(stdout, false, tx_out).await;
            });
        }
        if let Some(stderr) = child.stderr.take() {
            let tx_err = tx.clone();
            tokio::spawn(async move {
                read_chunked_lines(stderr, true, tx_err).await;
            });
        }
        drop(tx);

        let mut current_id: Option<String> = None;
        let mut cancelled_mid_run = false;
        let mut in_flight: JoinSet<(String, Result<(), String>)> = JoinSet::new();
        let mut spawned_installs: HashSet<String> = HashSet::new();
        let mut succeeded_in_run: HashSet<String> = HashSet::new();
        let mut failed_in_run: HashSet<String> = HashSet::new();

        loop {
            tokio::select! {
                _ = cancel_token.cancelled() => {
                    cancelled_mid_run = true;
                    kill_process_tree(&mut child).await;
                    emit_log(&app, SteamCmdLogLevel::Warn, tr!(
                        "SteamCMD indirmesi kullanıcı tarafından iptal edildi.",
                        "SteamCMD download cancelled by user.",
                    ));
                    break;
                }
                Some(join_res) = in_flight.join_next(), if !in_flight.is_empty() => {
                    if let Ok((done_id, res)) = join_res {
                        match res {
                            Ok(()) => {
                                installed_ids
                                    .lock()
                                    .unwrap_or_else(|e| e.into_inner())
                                    .insert(done_id.clone());
                                last_errors.remove(&done_id);
                            }
                            Err(err_msg) => {
                                last_errors.insert(done_id, err_msg);
                            }
                        }
                    }
                }
                maybe_line = rx.recv() => {
                    match maybe_line {
                        Some((line, is_stderr)) => {
                            let parsed = parse_steamcmd_line(&line);
                            let level = if is_stderr && parsed.level == SteamCmdLogLevel::Info {
                                SteamCmdLogLevel::Warn
                            } else {
                                parsed.level
                            };
                            emit_log(&app, level, &line);

                            match parsed.action {
                                SteamCmdLineAction::DownloadingItem { workshop_id } => {
                                    current_id = Some(workshop_id.clone());
                                    emit_progress(
                                        &app,
                                        &workshop_id,
                                        DownloadItemStatus::Downloading,
                                        Some(0.0),
                                        tr!("İndiriliyor...", "Downloading..."),
                                    );
                                }
                                SteamCmdLineAction::Percent { percent } => {
                                    if let Some(ref active_id) = current_id {
                                        emit_progress(
                                            &app,
                                            active_id,
                                            DownloadItemStatus::Downloading,
                                            Some(percent),
                                            tr!(
                                                "İndiriliyor ({:.1}%)",
                                                "Downloading ({:.1}%)",
                                                percent
                                            ),
                                        );
                                    }
                                }
                                SteamCmdLineAction::SuccessItem { workshop_id } => {
                                    if current_id.as_deref() == Some(workshop_id.as_str()) {
                                        current_id = None;
                                    }
                                    failed_in_run.remove(&workshop_id);
                                    succeeded_in_run.insert(workshop_id.clone());
                                    let already_installed = installed_ids
                                        .lock()
                                        .unwrap_or_else(|e| e.into_inner())
                                        .contains(&workshop_id);
                                    if !already_installed && spawned_installs.insert(workshop_id.clone()) {
                                        let app_c = app.clone();
                                        let id_c = workshop_id.clone();
                                        let staged_c = workshop_stage_root.join(&workshop_id);
                                        let dst_c = local_mods_dir.join(&workshop_id);
                                        let backups_c = backups_root.clone();
                                        let now = current_unix_seconds();
                                        in_flight.spawn(async move {
                                            let res = install_staged_mod(
                                                app_c,
                                                id_c.clone(),
                                                staged_c,
                                                dst_c,
                                                backups_c,
                                                now,
                                            )
                                            .await;
                                            (id_c, res)
                                        });
                                    }
                                }
                                SteamCmdLineAction::FailedItem { workshop_id, message } => {
                                    if let Some(id) = workshop_id.or_else(|| current_id.clone()) {
                                        failed_in_run.insert(id.clone());
                                        last_errors.insert(id, message);
                                    }
                                }
                                SteamCmdLineAction::LogOnly => {}
                            }
                        }
                        None => {
                            let _ = child.wait().await;
                            break;
                        }
                    }
                }
            }
        }

        // Always await all already-spawned installs so partially-moving folders are never corrupted
        while let Some(join_res) = in_flight.join_next().await {
            if let Ok((done_id, res)) = join_res {
                match res {
                    Ok(()) => {
                        installed_ids
                            .lock()
                            .unwrap_or_else(|e| e.into_inner())
                            .insert(done_id.clone());
                        last_errors.remove(&done_id);
                    }
                    Err(err_msg) => {
                        last_errors.insert(done_id, err_msg);
                    }
                }
            }
        }

        if cancelled_mid_run || cancel_token.is_cancelled() {
            let done_guard = installed_ids.lock().unwrap_or_else(|e| e.into_inner());
            for id in &pending_ids {
                if !done_guard.contains(id) {
                    emit_progress(&app, id, DownloadItemStatus::Cancelled, None, tr!(
                        "İptal edildi",
                        "Cancelled",
                    ));
                }
            }
            return Ok(());
        }

        // Post-exit sweep: ONLY install items SteamCMD explicitly reported as succeeded in THIS
        // run and that contain a valid About/About.xml. Never install failed or stale staging dirs.
        let mut next_retry_ids: Vec<String> = Vec::new();
        for id in &pending_ids {
            let already_installed = installed_ids
                .lock()
                .unwrap_or_else(|e| e.into_inner())
                .contains(id);
            if already_installed {
                continue;
            }

            let staged_mod = workshop_stage_root.join(id);
            if succeeded_in_run.contains(id)
                && !failed_in_run.contains(id)
                && staged_mod_has_about_xml(&staged_mod)
            {
                let dst_mod = local_mods_dir.join(id);
                match install_staged_mod(
                    app.clone(),
                    id.clone(),
                    staged_mod,
                    dst_mod,
                    backups_root.clone(),
                    current_unix_seconds(),
                )
                .await
                {
                    Ok(()) => {
                        installed_ids
                            .lock()
                            .unwrap_or_else(|e| e.into_inner())
                            .insert(id.clone());
                        last_errors.remove(id);
                    }
                    Err(msg) => {
                        last_errors.insert(id.clone(), msg);
                        next_retry_ids.push(id.clone());
                    }
                }
            } else {
                next_retry_ids.push(id.clone());
            }
        }

        if next_retry_ids.is_empty() {
            emit_log(
                &app,
                SteamCmdLogLevel::Info,
                tr!(
                    "Tüm SteamCMD Workshop indirmeleri tamamlandı.",
                    "All SteamCMD Workshop downloads completed.",
                ),
            );
            break;
        }

        if attempt == 2 {
            for id in &next_retry_ids {
                let err_msg = last_errors
                    .get(id)
                    .cloned()
                    .unwrap_or_else(|| tr!(
                        "2 yeniden denemeden sonra indirilemedi",
                        "Download failed after 2 retries",
                    ));
                emit_progress(&app, id, DownloadItemStatus::Error, None, err_msg);
            }
        }

        pending_ids = next_retry_ids;
    }

    Ok(())
}

fn compatibility_sort_rank(c: UpdateCompatibility) -> u8 {
    match c {
        UpdateCompatibility::Compatible => 0,
        UpdateCompatibility::Unknown => 1,
        UpdateCompatibility::Incompatible => 2,
    }
}

/// Checks remote Steam Workshop `time_updated` timestamps & version tags against local mods
/// with `published_file_id` in batches of 100 IDs, enriching each entry with game-version
/// compatibility and local pre-update backup snapshot status.
pub async fn check_updates(
    mods: &[ModMetadata],
    game_version: &str,
    backups_root: Option<&Path>,
) -> Result<Vec<ModUpdateInfo>, AppError> {
    struct LocalTrackedMod {
        workshop_id: String,
        mod_uid: String,
        package_id: String,
        mod_name: String,
        local_updated_at: Option<u64>,
        local_supported_versions: Vec<String>,
    }

    let mut seen_ids: HashSet<String> = HashSet::new();
    let mut tracked: Vec<LocalTrackedMod> = Vec::new();

    for m in mods {
        if m.source == ModSource::Official {
            continue;
        }
        let Some(ref wid) = m.published_file_id else {
            continue;
        };
        let cleaned = wid.trim();
        if cleaned.is_empty() || !cleaned.chars().all(|c| c.is_ascii_digit()) {
            continue;
        }
        if !seen_ids.insert(cleaned.to_string()) {
            continue;
        }

        let local_ts = m
            .downloaded_at
            .or_else(|| file_mtime_unix(Path::new(&m.path)));

        tracked.push(LocalTrackedMod {
            workshop_id: cleaned.to_string(),
            mod_uid: m.uid.clone(),
            package_id: m.package_id.clone(),
            mod_name: m.name.clone(),
            local_updated_at: local_ts,
            local_supported_versions: m.supported_versions.clone(),
        });
    }

    if tracked.is_empty() {
        return Ok(Vec::new());
    }

    let mut remote_details: HashMap<String, PublishedFileDetail> =
        HashMap::with_capacity(tracked.len());
    let all_ids: Vec<String> = tracked.iter().map(|t| t.workshop_id.clone()).collect();

    for chunk in all_ids.chunks(100) {
        let details = fetch_published_file_details(chunk).await?;
        for detail in details {
            remote_details.insert(detail.published_file_id.clone(), detail);
        }
    }

    let target_ver = normalize_major_minor(game_version);
    let mut results: Vec<ModUpdateInfo> = Vec::with_capacity(tracked.len());

    for item in tracked {
        let Some(detail) = remote_details.get(&item.workshop_id) else {
            continue;
        };
        let Some(remote_updated_at) = detail.time_updated else {
            continue;
        };

        let update_available = match item.local_updated_at {
            Some(local_ts) => remote_updated_at > local_ts,
            None => remote_updated_at > 0,
        };

        let remote_supported_versions = detail.supported_versions.clone();
        let compatibility = if remote_supported_versions.is_empty() {
            UpdateCompatibility::Unknown
        } else if remote_supported_versions
            .iter()
            .any(|v| normalize_major_minor(v) == target_ver)
        {
            UpdateCompatibility::Compatible
        } else {
            UpdateCompatibility::Incompatible
        };

        let (has_backup, backup_created_at) =
            inspect_backup_snapshot(backups_root, &item.workshop_id);

        results.push(ModUpdateInfo {
            workshop_id: item.workshop_id,
            mod_uid: item.mod_uid,
            package_id: item.package_id,
            mod_name: item.mod_name,
            local_updated_at: item.local_updated_at,
            remote_updated_at,
            update_available,
            local_supported_versions: item.local_supported_versions,
            remote_supported_versions,
            compatibility,
            has_backup,
            backup_created_at,
        });
    }

    results.sort_by(|a, b| {
        b.update_available
            .cmp(&a.update_available)
            .then_with(|| {
                if a.update_available && b.update_available {
                    compatibility_sort_rank(a.compatibility)
                        .cmp(&compatibility_sort_rank(b.compatibility))
                } else {
                    std::cmp::Ordering::Equal
                }
            })
            .then_with(|| b.has_backup.cmp(&a.has_backup))
            .then_with(|| a.mod_name.to_lowercase().cmp(&b.mod_name.to_lowercase()))
    });

    Ok(results)
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_move_dir_cross_device_normal_and_overwrite_and_recursive_copy() {
        let tmp = TempDir::new().unwrap();
        let src = tmp.path().join("src_mod");
        let dst = tmp.path().join("dst_mod");

        std::fs::create_dir_all(src.join("About")).unwrap();
        std::fs::write(src.join("About/About.xml"), "<ModMetaData/>").unwrap();
        std::fs::create_dir_all(src.join("Defs/Sub")).unwrap();
        std::fs::write(src.join("Defs/Sub/thing.xml"), "<Defs/>").unwrap();

        // Pre-populate dst with stale file to ensure overwrite works cleanly
        std::fs::create_dir_all(&dst).unwrap();
        std::fs::write(dst.join("stale.txt"), "old").unwrap();

        move_dir_cross_device(&src, &dst).unwrap();
        assert!(!src.exists());
        assert!(!dst.join("stale.txt").exists());
        assert!(dst.join("About/About.xml").is_file());
        assert!(dst.join("Defs/Sub/thing.xml").is_file());

        // Test copy_dir_recursive directly
        let copy_dst = tmp.path().join("copied_mod");
        copy_dir_recursive(&dst, &copy_dst).unwrap();
        assert!(copy_dst.join("About/About.xml").is_file());
        assert!(copy_dst.join("Defs/Sub/thing.xml").is_file());
    }

    #[test]
    fn test_parse_steamcmd_lines() {
        let downloading = parse_steamcmd_line("Downloading item 2009463077 ...");
        assert_eq!(downloading.level, SteamCmdLogLevel::Info);
        assert_eq!(
            downloading.action,
            SteamCmdLineAction::DownloadingItem {
                workshop_id: "2009463077".to_string()
            }
        );

        let progress =
            parse_steamcmd_line("Update state (0x61) downloading, progress: 42.50 (1000 / 2352)");
        assert_eq!(progress.level, SteamCmdLogLevel::Info);
        assert_eq!(progress.action, SteamCmdLineAction::Percent { percent: 42.5 });

        let success = parse_steamcmd_line(
            r#"Success. Downloaded item 2009463077 to "C:\staging\2009463077" (12345 bytes)"#,
        );
        assert_eq!(success.level, SteamCmdLogLevel::Info);
        assert_eq!(
            success.action,
            SteamCmdLineAction::SuccessItem {
                workshop_id: "2009463077".to_string()
            }
        );

        let failed = parse_steamcmd_line("ERROR! Download item 818773962 failed (Timeout).");
        assert_eq!(failed.level, SteamCmdLogLevel::Error);
        assert!(matches!(
            failed.action,
            SteamCmdLineAction::FailedItem {
                workshop_id: Some(ref id),
                ..
            } if id == "818773962"
        ));
    }

    #[test]
    fn test_write_mod_metadata_files() {
        let tmp = TempDir::new().unwrap();
        let mod_dir = tmp.path().join("2009463077");
        std::fs::create_dir_all(&mod_dir).unwrap();

        write_mod_metadata_files(&mod_dir, "2009463077", 1730000123).unwrap();

        let pfid = std::fs::read_to_string(mod_dir.join("About/PublishedFileId.txt")).unwrap();
        assert_eq!(pfid, "2009463077");

        let meta_raw = std::fs::read_to_string(mod_dir.join(".rimrust_meta.json")).unwrap();
        let meta_val: serde_json::Value = serde_json::from_str(&meta_raw).unwrap();
        assert_eq!(meta_val["workshopId"], "2009463077");
        assert_eq!(meta_val["downloadedAt"], 1730000123);
    }

    #[test]
    fn test_resolve_explicit_steamcmd_path_file_and_dir() {
        let tmp = TempDir::new().unwrap();
        let steamcmd_folder = tmp.path().join("custom_steamcmd");
        std::fs::create_dir_all(&steamcmd_folder).unwrap();

        let exe_path = steamcmd_executable_path(&steamcmd_folder);
        std::fs::write(&exe_path, b"fake binary").unwrap();

        // Direct executable file path
        assert_eq!(
            resolve_explicit_steamcmd_path(&exe_path.to_string_lossy()),
            Some(exe_path.clone())
        );

        // Quoted directory path containing executable
        let quoted_dir = format!("\"{}\"", steamcmd_folder.to_string_lossy());
        assert_eq!(
            resolve_explicit_steamcmd_path(&quoted_dir),
            Some(exe_path)
        );

        // Non-existent path returns None
        assert_eq!(
            resolve_explicit_steamcmd_path(&tmp.path().join("missing").to_string_lossy()),
            None
        );
    }

    #[test]
    fn test_parse_rimpy_config_steamcmd() {
        let ini = r#"
[Folders]
# comment line
game_folder = C:\Program Files\Epic Games\RimWorld
steamcmd = D:\Tools\steamcmd
other_setting = true
"#;
        assert_eq!(
            parse_rimpy_config_steamcmd(ini).as_deref(),
            Some(r"D:\Tools\steamcmd")
        );

        let ini_quoted = "[Paths]\nsteamcmd_path = \"C:\\RimPy\\steamcmd\\steamcmd.exe\"\n";
        assert_eq!(
            parse_rimpy_config_steamcmd(ini_quoted).as_deref(),
            Some(r"C:\RimPy\steamcmd\steamcmd.exe")
        );

        let ini_empty = "[Paths]\nsteamcmd =\n";
        assert_eq!(parse_rimpy_config_steamcmd(ini_empty), None);
    }

    #[test]
    fn test_backup_and_rollback_mod_update() {
        let tmp = TempDir::new().unwrap();
        let local_mods = tmp.path().join("Mods");
        let backups_root = tmp.path().join("mod_backups");
        let ws_id = "2009463077";
        let mod_dir = local_mods.join(ws_id);

        // 1. Install v1 mod
        std::fs::create_dir_all(mod_dir.join("About")).unwrap();
        std::fs::write(
            mod_dir.join("About/About.xml"),
            "<ModMetaData><name>Harmony v1</name></ModMetaData>",
        )
        .unwrap();
        write_mod_metadata_files(&mod_dir, ws_id, 1700000001).unwrap();

        // 2. Snapshot backup before update
        backup_existing_mod_dir(&mod_dir, &backups_root, ws_id, 1700000500).unwrap();
        let (has_backup, backup_ts) = inspect_backup_snapshot(Some(&backups_root), ws_id);
        assert!(has_backup);
        assert_eq!(backup_ts, Some(1700000500));

        // 3. Simulate update overwriting mod dir with v2
        let staged_v2 = tmp.path().join("staged_v2");
        std::fs::create_dir_all(staged_v2.join("About")).unwrap();
        std::fs::write(
            staged_v2.join("About/About.xml"),
            "<ModMetaData><name>Harmony v2</name></ModMetaData>",
        )
        .unwrap();
        move_dir_cross_device(&staged_v2, &mod_dir).unwrap();
        write_mod_metadata_files(&mod_dir, ws_id, 1700000999).unwrap();
        assert!(std::fs::read_to_string(mod_dir.join("About/About.xml"))
            .unwrap()
            .contains("Harmony v2"));

        // 4. Reject non-numeric workshop_id (path traversal guard)
        let bad = rollback_mod_from_backup(&backups_root, &local_mods, "../escape");
        assert!(bad.is_err());

        // 5. Rollback restores v1 cleanly and removes backup metadata file
        rollback_mod_from_backup(&backups_root, &local_mods, ws_id).unwrap();
        let restored_xml = std::fs::read_to_string(mod_dir.join("About/About.xml")).unwrap();
        assert!(restored_xml.contains("Harmony v1"));
        assert!(!mod_dir.join(BACKUP_META_FILE).exists());
        assert_eq!(
            std::fs::read_to_string(mod_dir.join("About/PublishedFileId.txt")).unwrap(),
            ws_id
        );
        let restored_meta: serde_json::Value =
            serde_json::from_str(&std::fs::read_to_string(mod_dir.join(".rimrust_meta.json")).unwrap())
                .unwrap();
        assert_eq!(restored_meta["downloadedAt"], 1700000001);
        assert!(!backups_root.join(ws_id).exists());
    }

    #[test]
    fn test_install_staged_mod_sync_fresh_update_and_missing_staging() {
        let tmp = TempDir::new().unwrap();
        let local_mods = tmp.path().join("Mods");
        let backups_root = tmp.path().join("mod_backups");
        let ws_id = "2479389928";
        let dst_mod = local_mods.join(ws_id);

        // 1. Fresh install (no prior mod, no backup created)
        let staged_v1 = tmp.path().join("stage_v1");
        std::fs::create_dir_all(staged_v1.join("About")).unwrap();
        std::fs::write(staged_v1.join("About/About.xml"), "<ModMetaData><name>RocketMan v1</name></ModMetaData>").unwrap();

        let notice1 = install_staged_mod_sync(ws_id, &staged_v1, &dst_mod, Some(&backups_root), 1700000100).unwrap();
        assert!(notice1.is_none());
        // Staging folder must stay intact for SteamCMD's workshop cache & chunk deduplication
        assert!(staged_v1.join("About/About.xml").is_file());
        assert!(!staged_v1.join(".rimrust_meta.json").exists());
        assert!(dst_mod.join("About/About.xml").is_file());
        assert!(dst_mod.join(".rimrust_meta.json").is_file());
        assert!(!backups_root.join(ws_id).exists());

        // 2. Update install (prior mod exists -> backup snapshot created automatically)
        let staged_v2 = tmp.path().join("stage_v2");
        std::fs::create_dir_all(staged_v2.join("About")).unwrap();
        std::fs::write(staged_v2.join("About/About.xml"), "<ModMetaData><name>RocketMan v2</name></ModMetaData>").unwrap();

        let notice2 = install_staged_mod_sync(ws_id, &staged_v2, &dst_mod, Some(&backups_root), 1700000200).unwrap();
        assert!(matches!(notice2, Some((SteamCmdLogLevel::Info, _))));
        assert!(std::fs::read_to_string(dst_mod.join("About/About.xml")).unwrap().contains("RocketMan v2"));
        assert!(std::fs::read_to_string(backups_root.join(ws_id).join("About/About.xml")).unwrap().contains("RocketMan v1"));

        // 3. Missing staging dir fails cleanly without disturbing installed dst_mod
        let missing_stage = tmp.path().join("missing_stage");
        let err = install_staged_mod_sync(ws_id, &missing_stage, &dst_mod, Some(&backups_root), 1700000300);
        assert!(err.is_err());
        assert!(std::fs::read_to_string(dst_mod.join("About/About.xml")).unwrap().contains("RocketMan v2"));
    }

    #[test]
    fn test_install_staged_mod_aborts_and_keeps_old_mod_when_backup_fails() {
        let tmp = TempDir::new().unwrap();
        let local_mods = tmp.path().join("Mods");
        let ws_id = "2479389928";
        let dst_mod = local_mods.join(ws_id);

        // Existing installed mod (v1)
        std::fs::create_dir_all(dst_mod.join("About")).unwrap();
        std::fs::write(
            dst_mod.join("About/About.xml"),
            "<ModMetaData><name>RocketMan v1</name></ModMetaData>",
        )
        .unwrap();
        std::fs::create_dir_all(dst_mod.join("Defs")).unwrap();
        std::fs::write(dst_mod.join("Defs/keep.xml"), "<Defs>v1</Defs>").unwrap();

        // Staged update (v2)
        let staged_v2 = tmp.path().join("stage_v2");
        std::fs::create_dir_all(staged_v2.join("About")).unwrap();
        std::fs::write(
            staged_v2.join("About/About.xml"),
            "<ModMetaData><name>RocketMan v2</name></ModMetaData>",
        )
        .unwrap();

        // Case 1: backups_root is a regular file so backup_existing_mod_dir fails on every OS
        let blocked_backups_root = tmp.path().join("not_a_dir");
        std::fs::write(&blocked_backups_root, "blocking file").unwrap();

        let err = install_staged_mod_sync(
            ws_id,
            &staged_v2,
            &dst_mod,
            Some(&blocked_backups_root),
            1700000500,
        );
        assert!(err.is_err());
        assert!(std::fs::read_to_string(dst_mod.join("About/About.xml"))
            .unwrap()
            .contains("RocketMan v1"));
        assert!(dst_mod.join("Defs/keep.xml").is_file());
        assert!(staged_v2.join("About/About.xml").is_file());

        // Case 2: backups_root is None while updating an existing mod -> must also abort
        let err_none = install_staged_mod_sync(ws_id, &staged_v2, &dst_mod, None, 1700000600);
        assert!(err_none.is_err());
        assert!(std::fs::read_to_string(dst_mod.join("About/About.xml"))
            .unwrap()
            .contains("RocketMan v1"));
        assert!(dst_mod.join("Defs/keep.xml").is_file());
    }

    #[test]
    fn test_move_dir_cross_device_preserves_existing_dst_when_copy_fails_midway() {
        let tmp = TempDir::new().unwrap();
        let src = tmp.path().join("src_v2");
        let dst = tmp.path().join("dst_mod");

        std::fs::create_dir_all(src.join("About")).unwrap();
        std::fs::write(src.join("About/About.xml"), "<ModMetaData>v2</ModMetaData>").unwrap();

        std::fs::create_dir_all(dst.join("About")).unwrap();
        std::fs::write(dst.join("About/About.xml"), "<ModMetaData>v1</ModMetaData>").unwrap();
        std::fs::create_dir_all(dst.join("Defs")).unwrap();
        std::fs::write(dst.join("Defs/keep.xml"), "<Defs>v1</Defs>").unwrap();

        let simulate_cross_device =
            |_from: &Path, _to: &Path| -> std::io::Result<()> {
                Err(std::io::Error::new(
                    std::io::ErrorKind::Other,
                    "simulated cross-device EXDEV",
                ))
            };

        let failing_partial_copy = |_from: &Path, to: &Path| -> Result<(), AppError> {
            std::fs::create_dir_all(to)?;
            std::fs::write(to.join("partial.tmp"), "incomplete")?;
            Err(AppError::Io(std::io::Error::new(
                std::io::ErrorKind::Other,
                "simulated disk full mid-copy",
            )))
        };

        let res = move_dir_cross_device_with(&src, &dst, simulate_cross_device, failing_partial_copy);
        assert!(res.is_err());

        // Existing dst must remain completely untouched
        assert_eq!(
            std::fs::read_to_string(dst.join("About/About.xml")).unwrap(),
            "<ModMetaData>v1</ModMetaData>"
        );
        assert_eq!(
            std::fs::read_to_string(dst.join("Defs/keep.xml")).unwrap(),
            "<Defs>v1</Defs>"
        );
        assert!(!dst.join("partial.tmp").exists());
        // Source must also remain untouched
        assert!(src.join("About/About.xml").is_file());

        // No temporary swap directories left behind in parent
        let leftovers: Vec<String> = std::fs::read_dir(tmp.path())
            .unwrap()
            .filter_map(|e| e.ok())
            .map(|e| e.file_name().to_string_lossy().to_string())
            .filter(|name| name.contains(".rimrust_"))
            .collect();
        assert!(leftovers.is_empty(), "leftover temp dirs: {:?}", leftovers);

        // Now verify cross-device copy succeeds cleanly when copy finishes
        move_dir_cross_device_with(&src, &dst, simulate_cross_device, copy_dir_recursive).unwrap();
        assert!(!src.exists());
        assert_eq!(
            std::fs::read_to_string(dst.join("About/About.xml")).unwrap(),
            "<ModMetaData>v2</ModMetaData>"
        );
        assert!(!dst.join("Defs/keep.xml").exists());

        let leftovers_after: Vec<String> = std::fs::read_dir(tmp.path())
            .unwrap()
            .filter_map(|e| e.ok())
            .map(|e| e.file_name().to_string_lossy().to_string())
            .filter(|name| name.contains(".rimrust_"))
            .collect();
        assert!(leftovers_after.is_empty(), "leftover temp dirs: {:?}", leftovers_after);
    }

    #[test]
    fn test_install_staged_mod_rejects_skeleton_without_about_xml_and_keeps_existing_mod() {
        let tmp = TempDir::new().unwrap();
        let local_mods = tmp.path().join("Mods");
        let backups_root = tmp.path().join("mod_backups");
        let ws_id = "1319782555";
        let dst_mod = local_mods.join(ws_id);

        // Existing healthy mod
        std::fs::create_dir_all(dst_mod.join("About")).unwrap();
        std::fs::write(
            dst_mod.join("About/About.xml"),
            "<ModMetaData><name>Snap Out!</name><packageId>weilbyte.snapout</packageId></ModMetaData>",
        )
        .unwrap();

        // Failed SteamCMD skeleton: has empty subdirs (`1.0/Assemblies`), NO About/About.xml
        let broken_stage = tmp.path().join("broken_stage");
        std::fs::create_dir_all(broken_stage.join("1.0/Assemblies")).unwrap();

        let err = install_staged_mod_sync(ws_id, &broken_stage, &dst_mod, Some(&backups_root), 1700000700);
        assert!(err.is_err());
        assert!(err.unwrap_err().contains("About/About.xml"));

        // Existing healthy mod must remain completely untouched, and no bogus backup created
        assert!(std::fs::read_to_string(dst_mod.join("About/About.xml"))
            .unwrap()
            .contains("Snap Out!"));
        assert!(!backups_root.join(ws_id).exists());
    }

    #[test]
    fn test_install_dir_copy_atomic_preserves_existing_and_staging_on_copy_failure() {
        let tmp = TempDir::new().unwrap();
        let src = tmp.path().join("staged_mod");
        let dst = tmp.path().join("dst_mod");

        std::fs::create_dir_all(src.join("About")).unwrap();
        std::fs::write(src.join("About/About.xml"), "<ModMetaData>v2</ModMetaData>").unwrap();

        std::fs::create_dir_all(dst.join("About")).unwrap();
        std::fs::write(dst.join("About/About.xml"), "<ModMetaData>v1</ModMetaData>").unwrap();

        let failing_copy = |_from: &Path, to: &Path| -> Result<(), AppError> {
            std::fs::create_dir_all(to)?;
            std::fs::write(to.join("partial.bin"), "half")?;
            Err(AppError::Io(std::io::Error::new(
                std::io::ErrorKind::Other,
                "simulated mid-copy error",
            )))
        };

        let err = install_dir_copy_atomic_with(&src, &dst, "2009463077", 1700000800, failing_copy);
        assert!(err.is_err());
        assert_eq!(
            std::fs::read_to_string(dst.join("About/About.xml")).unwrap(),
            "<ModMetaData>v1</ModMetaData>"
        );
        assert!(src.join("About/About.xml").is_file());
        assert!(!src.join(".rimrust_meta.json").exists());

        // Succeeding atomic copy preserves src intact and installs dst with metadata
        install_dir_copy_atomic_with(&src, &dst, "2009463077", 1700000801, copy_dir_recursive)
            .unwrap();
        assert_eq!(
            std::fs::read_to_string(dst.join("About/About.xml")).unwrap(),
            "<ModMetaData>v2</ModMetaData>"
        );
        assert!(dst.join(".rimrust_meta.json").is_file());
        assert!(src.join("About/About.xml").is_file());
        assert!(!src.join(".rimrust_meta.json").exists());
    }
}
