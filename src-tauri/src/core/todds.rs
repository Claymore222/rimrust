#[cfg(windows)]
#[cfg(windows)]
use crate::tr;
use std::fs::File;
use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::time::Duration;

use serde_json::Value;
use tauri::{AppHandle, Emitter, Manager};
use tokio::io::AsyncReadExt;
use tokio::process::Command;
use tokio::sync::mpsc;
use tokio_util::sync::CancellationToken;

use crate::core::paths::clean_path_string;
use crate::error::AppError;
use crate::models::{ToddsPreset, ToddsProgressEvent, ToddsStatus};

pub const EVENT_TODDS_PROGRESS: &str = "todds://progress";
const TODDS_RELEASES_API_URL: &str =
    "https://api.github.com/repos/joseasoler/todds/releases/latest";

#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

pub fn todds_dir(app: &AppHandle) -> Result<PathBuf, AppError> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| AppError::PathNotFound(format!("Unable to resolve app data dir: {}", e)))?;
    Ok(data_dir.join("todds"))
}

fn todds_exe_name() -> &'static str {
    if cfg!(windows) {
        "todds.exe"
    } else {
        "todds"
    }
}

fn find_todds_in_dir(dir: &Path) -> Option<PathBuf> {
    let direct = dir.join(todds_exe_name());
    if direct.is_file() {
        return Some(direct);
    }

    // Also check one subdirectory deep in case a release archive extracted into a folder
    let entries = std::fs::read_dir(dir).ok()?;
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            let nested = path.join(todds_exe_name());
            if nested.is_file() {
                return Some(nested);
            }
        }
    }
    None
}

fn find_todds_in_path() -> Option<PathBuf> {
    let path_var = std::env::var_os("PATH")?;
    for dir in std::env::split_paths(&path_var) {
        let exe = dir.join(todds_exe_name());
        if exe.is_file() {
            return Some(exe);
        }
    }
    None
}

#[cfg(windows)]
fn find_todds_in_common_locations() -> Option<PathBuf> {
    let mut candidates: Vec<PathBuf> = Vec::new();
    if let Some(local_app_data) = std::env::var_os("LOCALAPPDATA").map(PathBuf::from) {
        candidates.push(
            local_app_data
                .join("RimPy Mod Manager")
                .join("todds")
                .join("todds.exe"),
        );
        candidates.push(local_app_data.join("RimSort").join("todds").join("todds.exe"));
    }
    if let Some(app_data) = std::env::var_os("APPDATA").map(PathBuf::from) {
        candidates.push(app_data.join("RimSort").join("todds").join("todds.exe"));
    }
    candidates.into_iter().find(|p| p.is_file())
}

#[cfg(not(windows))]
fn find_todds_in_common_locations() -> Option<PathBuf> {
    let home = PathBuf::from(std::env::var_os("HOME")?);
    let candidates = [
        home.join(".local/share/RimSort/todds/todds"),
        home.join(".local/share/RimPy/todds/todds"),
    ];
    candidates.into_iter().find(|p| p.is_file())
}

/// Resolves `todds` executable in order:
/// 1. RimRust managed `<app_data_dir>/todds/todds(.exe)`
/// 2. System `PATH`
/// 3. Common RimPy / RimSort locations
pub fn resolve_todds_executable(app: &AppHandle) -> Option<PathBuf> {
    if let Ok(dir) = todds_dir(app) {
        if let Some(found) = find_todds_in_dir(&dir) {
            return Some(found);
        }
    }

    if let Some(from_path) = find_todds_in_path() {
        return Some(from_path);
    }

    find_todds_in_common_locations()
}

pub fn check_status(app: &AppHandle) -> Result<ToddsStatus, AppError> {
    let exe = resolve_todds_executable(app);
    Ok(ToddsStatus {
        installed: exe.is_some(),
        executable_path: exe.as_deref().map(clean_path_string),
    })
}

fn emit_progress(
    app: &AppHandle,
    running: bool,
    mode: &str,
    level: &str,
    message: impl Into<String>,
    done: bool,
    success: bool,
) {
    let _ = app.emit(
        EVENT_TODDS_PROGRESS,
        ToddsProgressEvent {
            running,
            mode: mode.to_string(),
            message: message.into(),
            level: level.to_string(),
            done,
            success,
        },
    );
}

fn select_todds_asset<'a>(assets: &'a [Value]) -> Option<(&'a str, &'a str)> {
    let matches: Vec<(&'a str, &'a str)> = assets
        .iter()
        .filter_map(|a| {
            let name = a.get("name")?.as_str()?;
            let url = a.get("browser_download_url")?.as_str()?;
            let lower = name.to_ascii_lowercase();

            #[cfg(windows)]
            let os_ok = lower.contains("windows") && lower.ends_with(".zip");

            #[cfg(target_os = "linux")]
            let os_ok = lower.contains("linux")
                && (lower.ends_with(".tar.gz") || lower.ends_with(".tgz") || lower.ends_with(".zip"));

            #[cfg(target_os = "macos")]
            let os_ok = (lower.contains("macos") || lower.contains("darwin") || lower.contains("osx"))
                && (lower.ends_with(".tar.gz") || lower.ends_with(".tgz") || lower.ends_with(".zip"));

            #[cfg(not(any(windows, target_os = "linux", target_os = "macos")))]
            let os_ok = false;

            if os_ok {
                Some((name, url))
            } else {
                None
            }
        })
        .collect();

    // Prefer x86_64/x64/64-bit asset if multiple candidates exist
    matches
        .iter()
        .copied()
        .find(|(name, _)| {
            let l = name.to_ascii_lowercase();
            l.contains("x86_64") || l.contains("x64") || l.contains("amd64") || l.contains("64")
        })
        .or_else(|| matches.first().copied())
}

#[cfg(windows)]
fn extract_todds_archive(bytes: &[u8], _asset_name: &str, target_dir: &Path) -> Result<(), AppError> {
    let cursor = std::io::Cursor::new(bytes);
    let mut archive = zip::ZipArchive::new(cursor)
        .map_err(|e| AppError::Process(tr!(
            "todds zip arşivi açılamadı: {}",
            "Failed to open todds zip archive: {}",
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
fn extract_todds_archive(bytes: &[u8], asset_name: &str, target_dir: &Path) -> Result<(), AppError> {
    use std::os::unix::fs::PermissionsExt;

    let lower = asset_name.to_ascii_lowercase();
    if lower.ends_with(".tar.gz") || lower.ends_with(".tgz") {
        let cursor = std::io::Cursor::new(bytes);
        let gz = flate2::read::GzDecoder::new(cursor);
        let mut archive = tar::Archive::new(gz);
        archive
            .unpack(target_dir)
            .map_err(|e| AppError::Process(tr!(
                "todds tar.gz arşivi açılamadı: {}",
                "Failed to extract todds tar.gz: {}",
                e
            )))?;
    } else {
        return Err(AppError::Process(tr!(
            "todds için desteklenmeyen arşiv türü: {}",
            "Unsupported archive format for Unix todds setup: {}",
            asset_name
        )));
    }

    if let Some(exe) = find_todds_in_dir(target_dir) {
        let mut perms = std::fs::metadata(&exe)?.permissions();
        perms.set_mode(0o755);
        std::fs::set_permissions(&exe, perms)?;
    }

    Ok(())
}

/// Downloads and extracts the latest official `todds` release from GitHub into `<app_data_dir>/todds/`.
pub async fn setup_todds(app: &AppHandle) -> Result<ToddsStatus, AppError> {
    let dir = todds_dir(app)?;
    std::fs::create_dir_all(&dir)?;

    emit_progress(
        app,
        true,
        "optimize",
        "info",
        tr!(
            "GitHub üzerinden en son todds sürümü kontrol ediliyor...",
            "Checking GitHub for the latest todds release...",
        ),
        false,
        false,
    );

    let client = reqwest::Client::builder()
        .user_agent("RimRust/0.1.0")
        .timeout(Duration::from_secs(120))
        .build()?;

    let release: Value = client
        .get(TODDS_RELEASES_API_URL)
        .header("Accept", "application/vnd.github+json")
        .send()
        .await?
        .error_for_status()?
        .json()
        .await?;

    let assets = release
        .get("assets")
        .and_then(Value::as_array)
        .ok_or_else(|| {
            AppError::Network(tr!(
                "GitHub sürümünde indirilebilir dosya bulunamadı",
                "GitHub release metadata did not contain any assets",
            ))
        })?;

    let (asset_name, download_url) = select_todds_asset(assets).ok_or_else(|| {
        AppError::PathNotFound(
            tr!(
                "Bu işletim sistemi için uygun todds arşivi bulunamadı",
                "No compatible todds release archive found for this operating system",
            ),
        )
    })?;

    let asset_name_owned = asset_name.to_string();
    let download_url_owned = download_url.to_string();

    emit_progress(
        app,
        true,
        "optimize",
        "info",
        tr!("todds indiriliyor: {}...", "Downloading todds: {}...", asset_name_owned),
        false,
        false,
    );

    let archive_bytes = client
        .get(&download_url_owned)
        .send()
        .await?
        .error_for_status()?
        .bytes()
        .await?;

    emit_progress(
        app,
        true,
        "optimize",
        "info",
        tr!(
            "{} bayt indirildi. {} dizinine çıkartılıyor...",
            "Downloaded {} bytes. Extracting to {}...",
            archive_bytes.len(),
            clean_path_string(&dir)
        ),
        false,
        false,
    );

    let extract_dir = dir.clone();
    let bytes_vec = archive_bytes.to_vec();
    tokio::task::spawn_blocking(move || {
        extract_todds_archive(&bytes_vec, &asset_name_owned, &extract_dir)
    })
    .await
    .map_err(|e| AppError::Internal(format!("todds extraction worker failed: {}", e)))??;

    let status = check_status(app)?;
    if !status.installed {
        emit_progress(
            app,
            false,
            "optimize",
            "error",
            tr!(
                "todds arşivden çıkartıldı ancak çalıştırılabilir dosya bulunamadı.",
                "todds was extracted, but its executable was not found.",
            ),
            true,
            false,
        );
        return Err(AppError::Process(
            tr!(
                "Arşiv açıldı ama todds dosyası bulunamadı",
                "todds executable was not found after extraction",
            ),
        ));
    }

    emit_progress(
        app,
        false,
        "optimize",
        "info",
        tr!("todds kurulumu tamamlandı.", "todds setup complete."),
        true,
        true,
    );

    Ok(status)
}

/// Builds the universal `todds` CLI argument list for `optimize` (High / Balanced / Fast) or `clean`.
pub fn build_todds_args(mode: &str, preset: ToddsPreset, target_dirs: &[PathBuf]) -> Vec<String> {
    let mut args: Vec<String> = Vec::with_capacity(8 + target_dirs.len());

    if mode.eq_ignore_ascii_case("clean") {
        args.push("-cl".to_string());
        args.push("-p".to_string());
        args.push("-t".to_string());
    } else {
        let alpha_fmt = match preset {
            ToddsPreset::High => "BC7",
            ToddsPreset::Balanced => "BC3",
            ToddsPreset::Fast => "BC1",
        };
        args.push("-f".to_string());
        args.push("BC1".to_string());
        args.push("-af".to_string());
        args.push(alpha_fmt.to_string());
        args.push("-on".to_string());
        args.push("-p".to_string());
        args.push("-t".to_string());
    }

    for dir in target_dirs {
        args.push(clean_path_string(dir));
    }

    args
}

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

/// Runs `todds` in `"optimize"` or `"clean"` mode across `target_dirs`, streaming `\r`/`\n`
/// progress events via `"todds://progress"` and supporting clean cancellation.
pub async fn run_todds(
    app: AppHandle,
    target_dirs: Vec<PathBuf>,
    mode: String,
    preset: ToddsPreset,
    cancel_token: CancellationToken,
) -> Result<(), AppError> {
    let exe = resolve_todds_executable(&app).ok_or_else(|| {
        AppError::PathNotFound(
            tr!(
                "todds kurulu değil. Önce todds'u kurun.",
                "todds is not installed. Run todds setup first.",
            ),
        )
    })?;

    let existing_dirs: Vec<PathBuf> = target_dirs.into_iter().filter(|p| p.is_dir()).collect();
    if existing_dirs.is_empty() {
        emit_progress(
            &app,
            false,
            &mode,
            "warn",
            tr!("İşlenecek geçerli mod klasörü bulunamadı.", "No valid mod folders to process."),
            true,
            false,
        );
        return Err(AppError::InvalidInput(
            tr!(
                "todds için geçerli mod klasörü bulunamadı",
                "No valid mod directories found for todds",
            ),
        ));
    }

    let args = build_todds_args(&mode, preset, &existing_dirs);

    emit_progress(
        &app,
        true,
        &mode,
        "info",
        tr!(
            "todds başlatılıyor ({} mod klasörü)...",
            "Starting todds ({} mod folders)...",
            existing_dirs.len()
        ),
        false,
        false,
    );

    let mut cmd = Command::new(&exe);
    cmd.args(&args)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .kill_on_drop(true);

    #[cfg(windows)]
    {
        cmd.creation_flags(CREATE_NO_WINDOW);
    }

    let mut child = cmd
        .spawn()
        .map_err(|e| AppError::Process(tr!(
            "todds başlatılamadı: {}",
            "Failed to launch todds: {}",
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

    let mut cancelled = false;

    loop {
        tokio::select! {
            _ = cancel_token.cancelled() => {
                cancelled = true;
                let _ = child.kill().await;
                let _ = child.wait().await;
                break;
            }
            maybe_line = rx.recv() => {
                match maybe_line {
                    Some((line, is_stderr)) => {
                        let lower = line.to_ascii_lowercase();
                        let level = if lower.contains("error") {
                            "error"
                        } else if is_stderr || lower.contains("warn") {
                            "warn"
                        } else {
                            "info"
                        };
                        emit_progress(&app, true, &mode, level, line, false, false);
                    }
                    None => break,
                }
            }
        }
    }

    if cancelled || cancel_token.is_cancelled() {
        emit_progress(
            &app,
            false,
            &mode,
            "warn",
            tr!(
                "todds işlemi kullanıcı tarafından iptal edildi.",
                "The todds job was cancelled by the user.",
            ),
            true,
            false,
        );
        return Ok(());
    }

    let status = child
        .wait()
        .await
        .map_err(|e| AppError::Process(format!("todds process wait failed: {}", e)))?;

    if status.success() {
        emit_progress(
            &app,
            false,
            &mode,
            "info",
            if mode.eq_ignore_ascii_case("clean") {
                tr!("DDS doku temizliği tamamlandı.", "DDS texture cleanup complete.")
            } else {
                tr!("DDS doku optimizasyonu tamamlandı.", "DDS texture optimization complete.")
            },
            true,
            true,
        );
    } else {
        emit_progress(
            &app,
            false,
            &mode,
            "error",
            tr!("todds hata kodu ile sonlandı: {}", "todds exited with an error code: {}", status),
            true,
            false,
        );
    }

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_build_todds_args_presets_and_clean() {
        let dirs = vec![PathBuf::from("/mods/a"), PathBuf::from("/mods/b")];

        let high = build_todds_args("optimize", ToddsPreset::High, &dirs);
        assert_eq!(
            high,
            vec!["-f", "BC1", "-af", "BC7", "-on", "-p", "-t", "/mods/a", "/mods/b"]
        );

        let balanced = build_todds_args("optimize", ToddsPreset::Balanced, &dirs);
        assert_eq!(
            balanced,
            vec!["-f", "BC1", "-af", "BC3", "-on", "-p", "-t", "/mods/a", "/mods/b"]
        );

        let fast = build_todds_args("optimize", ToddsPreset::Fast, &dirs);
        assert_eq!(
            fast,
            vec!["-f", "BC1", "-af", "BC1", "-on", "-p", "-t", "/mods/a", "/mods/b"]
        );

        let clean = build_todds_args("clean", ToddsPreset::High, &dirs);
        assert_eq!(clean, vec!["-cl", "-p", "-t", "/mods/a", "/mods/b"]);
    }
}
