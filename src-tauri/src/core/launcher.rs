use crate::tr;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};

use percent_encoding::{utf8_percent_encode, NON_ALPHANUMERIC};
use tauri::AppHandle;
use tauri_plugin_opener::OpenerExt;

use crate::core::paths::{clean_path_string, RIMWORLD_APP_ID};
use crate::error::AppError;

fn locate_rimworld_executable(game_dir: &Path) -> Option<PathBuf> {
    #[cfg(windows)]
    let candidates = ["RimWorld.exe", "RimWorldWin64.exe", "RimWorldWin.exe"];

    #[cfg(target_os = "linux")]
    let candidates = [
        "RimWorld",
        "RimWorldLinux",
        "RimWorldLinux.x86_64",
        "start_rimworld.sh",
    ];

    #[cfg(target_os = "macos")]
    let candidates = [
        "RimWorld.app/Contents/MacOS/RimWorld",
        "RimWorldMac.app/Contents/MacOS/RimWorldMac",
        "RimWorldMac.app/Contents/MacOS/RimWorld",
    ];

    #[cfg(not(any(windows, target_os = "linux", target_os = "macos")))]
    let candidates: [&str; 0] = [];

    for rel in candidates {
        let candidate = game_dir.join(rel);
        if candidate.is_file() {
            return Some(candidate);
        }
    }

    None
}

/// Launches RimWorld either via Steam (`steam://rungameid/294100` / `steam://run/294100//<args>/`)
/// or directly via the local RimWorld executable detached from the UI process.
pub fn launch_rimworld(
    game_dir: Option<&Path>,
    args: &[String],
    via_steam: bool,
    app: &AppHandle,
) -> Result<(), AppError> {
    let clean_args: Vec<String> = args
        .iter()
        .map(|a| a.trim().to_string())
        .filter(|a| !a.is_empty())
        .collect();

    if via_steam {
        let steam_url = if clean_args.is_empty() {
            format!("steam://rungameid/{}", RIMWORLD_APP_ID)
        } else {
            let joined = clean_args.join(" ");
            let encoded = utf8_percent_encode(&joined, NON_ALPHANUMERIC).to_string();
            format!("steam://run/{}//{}/", RIMWORLD_APP_ID, encoded)
        };

        app.opener()
            .open_url(&steam_url, None::<&str>)
            .map_err(|e| AppError::Process(tr!(
                "RimWorld Steam üzerinden başlatılamadı: {}",
                "Failed to launch RimWorld via Steam: {}",
                e
            )))?;
        return Ok(());
    }

    let dir = game_dir.ok_or_else(|| {
        AppError::PathNotFound(
            tr!(
                "RimWorld oyun klasörü ayarlanmamış. Ayarlar'dan seçin.",
                "RimWorld game directory is not configured. Please set it in Settings.",
            ),
        )
    })?;

    if !dir.is_dir() {
        return Err(AppError::PathNotFound(tr!(
            "RimWorld oyun klasörü bulunamadı: {}",
            "RimWorld game directory does not exist: {}",
            clean_path_string(dir)
        )));
    }

    #[cfg(target_os = "macos")]
    {
        for bundle_name in ["RimWorld.app", "RimWorldMac.app"] {
            let app_bundle = dir.join(bundle_name);
            if app_bundle.is_dir() {
                let mut cmd = Command::new("open");
                cmd.arg("-a").arg(&app_bundle);
                if !clean_args.is_empty() {
                    cmd.arg("--args").args(&clean_args);
                }
                cmd.stdin(Stdio::null())
                    .stdout(Stdio::null())
                    .stderr(Stdio::null())
                    .spawn()
                    .map_err(|e| AppError::Process(tr!(
                        "{} başlatılamadı: {}",
                        "Failed to launch {}: {}",
                        bundle_name,
                        e
                    )))?;
                return Ok(());
            }
        }
    }

    let exe = locate_rimworld_executable(dir).ok_or_else(|| {
        AppError::PathNotFound(tr!(
            "'{}' içinde RimWorld çalıştırılabilir dosyası bulunamadı",
            "RimWorld executable not found in '{}'",
            clean_path_string(dir)
        ))
    })?;

    Command::new(&exe)
        .args(&clean_args)
        .current_dir(dir)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
        .map_err(|e| {
            AppError::Process(tr!(
                "RimWorld başlatılamadı ('{}'): {}",
                "Failed to launch RimWorld executable '{}': {}",
                clean_path_string(&exe),
                e
            ))
        })?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_locate_rimworld_executable_supports_1_7_and_legacy_names() {
        #[cfg(windows)]
        let names = ["RimWorld.exe", "RimWorldWin64.exe", "RimWorldWin.exe"];
        #[cfg(target_os = "linux")]
        let names = ["RimWorld", "RimWorldLinux", "RimWorldLinux.x86_64"];
        #[cfg(target_os = "macos")]
        let names = [
            "RimWorld.app/Contents/MacOS/RimWorld",
            "RimWorldMac.app/Contents/MacOS/RimWorldMac",
        ];

        for rel in names {
            let tmp = TempDir::new().unwrap();
            let exe_path = tmp.path().join(rel);
            if let Some(parent) = exe_path.parent() {
                std::fs::create_dir_all(parent).unwrap();
            }
            std::fs::write(&exe_path, b"stub").unwrap();
            assert_eq!(locate_rimworld_executable(tmp.path()), Some(exe_path));
        }
    }
}
