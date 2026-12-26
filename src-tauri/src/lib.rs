pub mod commands;
pub mod core;
pub mod error;
pub mod i18n;
pub mod models;
pub mod state;

use std::path::{Path, PathBuf};

use percent_encoding::percent_decode_str;
use tauri::http::{header, Request, Response, StatusCode};

use crate::state::AppState;

#[tauri::command]
fn ping() -> String {
    "RimRust backend ready".to_string()
}

fn preview_content_type(file_name: &str) -> Option<&'static str> {
    if file_name.eq_ignore_ascii_case("preview.png") {
        Some("image/png")
    } else if file_name.eq_ignore_ascii_case("preview.jpg")
        || file_name.eq_ignore_ascii_case("preview.jpeg")
    {
        Some("image/jpeg")
    } else {
        None
    }
}

fn is_valid_about_preview_structure(path: &Path) -> Option<&'static str> {
    let file_name = path.file_name()?.to_str()?;
    let content_type = preview_content_type(file_name)?;
    let parent_name = path.parent()?.file_name()?.to_str()?;
    if !parent_name.eq_ignore_ascii_case("about") {
        return None;
    }
    Some(content_type)
}

/// Validates that `raw_path` strictly points to `.../About/Preview.(png|jpg|jpeg)`
/// both before and after canonicalization (blocking path traversal and symlink escapes).
fn resolve_validated_preview_path(raw_path: &str) -> Result<(PathBuf, &'static str), StatusCode> {
    let trimmed = raw_path.trim();
    if trimmed.is_empty() {
        return Err(StatusCode::BAD_REQUEST);
    }

    let requested = Path::new(trimmed);
    if is_valid_about_preview_structure(requested).is_none() {
        return Err(StatusCode::FORBIDDEN);
    }

    let canonical = match std::fs::canonicalize(requested) {
        Ok(p) => p,
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => {
            return Err(StatusCode::NOT_FOUND);
        }
        Err(_) => return Err(StatusCode::FORBIDDEN),
    };

    if !canonical.is_file() {
        return Err(StatusCode::NOT_FOUND);
    }

    let content_type =
        is_valid_about_preview_structure(&canonical).ok_or(StatusCode::FORBIDDEN)?;

    Ok((canonical, content_type))
}

fn extract_query_param(query: &str, key: &str) -> Option<String> {
    for pair in query.split('&') {
        let mut parts = pair.splitn(2, '=');
        let k = parts.next()?;
        let v = parts.next().unwrap_or("");
        if k == key {
            return percent_decode_str(v).decode_utf8().ok().map(|s| s.into_owned());
        }
    }
    None
}

fn empty_response(status: StatusCode, body: &'static str) -> Response<Vec<u8>> {
    Response::builder()
        .status(status)
        .header(header::CONTENT_TYPE, "text/plain; charset=utf-8")
        .body(body.as_bytes().to_vec())
        .unwrap_or_else(|_| Response::new(Vec::new()))
}

fn handle_rimrust_protocol(request: Request<Vec<u8>>) -> Response<Vec<u8>> {
    let uri = request.uri();
    let path = uri.path().trim_end_matches('/');
    let is_preview_route = path == "/preview"
        || (uri.host() == Some("preview") && (path.is_empty() || path == "/"));

    if !is_preview_route {
        return empty_response(StatusCode::NOT_FOUND, "Not Found");
    }

    let Some(query) = uri.query() else {
        return empty_response(StatusCode::BAD_REQUEST, "Missing path parameter");
    };

    let Some(decoded_path) = extract_query_param(query, "path") else {
        return empty_response(StatusCode::BAD_REQUEST, "Invalid or missing path parameter");
    };

    let (canonical_path, content_type) = match resolve_validated_preview_path(&decoded_path) {
        Ok(valid) => valid,
        Err(status) => return empty_response(status, "Forbidden or Not Found"),
    };

    match std::fs::read(&canonical_path) {
        Ok(bytes) => Response::builder()
            .status(StatusCode::OK)
            .header(header::CONTENT_TYPE, content_type)
            .header(header::CACHE_CONTROL, "max-age=3600")
            .header(header::ACCESS_CONTROL_ALLOW_ORIGIN, "*")
            .body(bytes)
            .unwrap_or_else(|_| empty_response(StatusCode::INTERNAL_SERVER_ERROR, "Response error")),
        Err(_) => empty_response(StatusCode::NOT_FOUND, "Unable to read preview image"),
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(AppState::new())
        .register_uri_scheme_protocol("rimrust", |_ctx, request| {
            handle_rimrust_protocol(request)
        })
        .invoke_handler(tauri::generate_handler![
            ping,
            commands::detect_paths,
            commands::inspect_game_dir,
            commands::check_paths_exist,
            commands::scan_mods,
            commands::delete_mod,
            commands::save_mods_config,
            commands::set_language,
            commands::load_settings,
            commands::save_settings,
            commands::validate_mods,
            commands::sort_mods,
            commands::list_user_rules,
            commands::save_user_rule,
            commands::delete_user_rule,
            commands::update_community_rules,
            commands::get_community_rules_status,
            commands::check_steamcmd_status,
            commands::setup_steamcmd,
            commands::open_workshop_browser,
            commands::sync_workshop_webview,
            commands::workshop_webview_action,
            commands::resolve_collection,
            commands::resolve_workshop_item,
            commands::enqueue_workshop_downloads,
            commands::cancel_downloads,
            commands::check_steamcmd_updates,
            commands::rollback_mod_update,
            commands::get_workshop_catalog_status,
            commands::update_workshop_catalog,
            commands::search_workshop_catalog,
            commands::get_workshop_item_details,
            commands::list_profiles,
            commands::save_profile,
            commands::delete_profile,
            commands::import_mod_list,
            commands::import_mod_list_from_save,
            commands::get_saves_dir,
            commands::list_mod_history,
            commands::delete_mod_history_entry,
            commands::export_mod_list_xml,
            commands::format_mod_list_text,
            commands::launch_game,
            commands::analyze_player_log,
            commands::scan_mod_configs,
            commands::delete_mod_configs,
            commands::check_todds_status,
            commands::setup_todds,
            commands::run_todds_optimize,
            commands::run_todds_clean,
            commands::cancel_todds,
        ])
        .run(tauri::generate_context!())
        .expect("error while running RimRust");
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_preview_protocol_validation_allows_about_preview_and_blocks_arbitrary_files() {
        let tmp = TempDir::new().unwrap();
        let about = tmp.path().join("MyMod").join("About");
        std::fs::create_dir_all(&about).unwrap();

        let preview_png = about.join("Preview.png");
        std::fs::write(&preview_png, b"pngdata").unwrap();

        let preview_jpg = about.join("preview.JPG");
        std::fs::write(&preview_jpg, b"jpgdata").unwrap();

        let about_xml = about.join("About.xml");
        std::fs::write(&about_xml, b"<ModMetaData/>").unwrap();

        let secret = tmp.path().join("Preview.png");
        std::fs::write(&secret, b"outside about dir").unwrap();

        // Allowed: About/Preview.png and About/preview.JPG
        let (_, ct_png) = resolve_validated_preview_path(&preview_png.to_string_lossy()).unwrap();
        assert_eq!(ct_png, "image/png");

        let (_, ct_jpg) = resolve_validated_preview_path(&preview_jpg.to_string_lossy()).unwrap();
        assert_eq!(ct_jpg, "image/jpeg");

        // Blocked: non-preview file inside About/
        assert_eq!(
            resolve_validated_preview_path(&about_xml.to_string_lossy()),
            Err(StatusCode::FORBIDDEN)
        );

        // Blocked: Preview.png outside About/
        assert_eq!(
            resolve_validated_preview_path(&secret.to_string_lossy()),
            Err(StatusCode::FORBIDDEN)
        );

        // Missing valid preview -> 404
        let missing = about.join("Preview.jpeg");
        assert_eq!(
            resolve_validated_preview_path(&missing.to_string_lossy()),
            Err(StatusCode::NOT_FOUND)
        );
    }
}
