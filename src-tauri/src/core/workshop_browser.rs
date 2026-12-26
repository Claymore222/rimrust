use crate::tr;
use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};

use serde::Serialize;
use serde_json::Value;
use tauri::{
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, Position, Rect, Size, Url,
    WebviewBuilder, WebviewUrl, WebviewWindowBuilder,
};

use crate::core::paths::normalize_major_minor;
use crate::error::AppError;
use crate::models::{
    CollectionResolveResult, WorkshopItemDetectedEvent, WorkshopItemKind, WorkshopRichDetails,
};

pub const WORKSHOP_WINDOW_LABEL: &str = "workshop-browser";
pub const WORKSHOP_WEBVIEW_LABEL: &str = "workshop-webview";
pub const DEFAULT_WORKSHOP_URL: &str = "https://steamcommunity.com/app/294100/workshop/";
pub const EVENT_WORKSHOP_ITEM_DETECTED: &str = "workshop://item-detected";
pub const EVENT_WORKSHOP_URL_CHANGED: &str = "workshop://url-changed";

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkshopUrlChangedEvent {
    pub url: String,
}

const GET_PUBLISHED_FILE_DETAILS_URL: &str =
    "https://api.steampowered.com/ISteamRemoteStorage/GetPublishedFileDetails/v1/";
const GET_COLLECTION_DETAILS_URL: &str =
    "https://api.steampowered.com/ISteamRemoteStorage/GetCollectionDetails/v1/";

#[derive(Debug, Clone)]
pub struct PublishedFileDetail {
    pub published_file_id: String,
    pub title: Option<String>,
    pub description: Option<String>,
    pub preview_url: Option<String>,
    pub file_type: Option<u32>,
    pub file_size: Option<u64>,
    pub subscriptions: Option<u64>,
    pub favorited: Option<u64>,
    pub views: Option<u64>,
    pub time_created: Option<u64>,
    pub time_updated: Option<u64>,
    pub children: Vec<String>,
    pub supported_versions: Vec<String>,
}

/// Extracts normalized RimWorld `major.minor` version tags (e.g. `"1.4"`, `"1.5"`, `"1.6"`, `"0.19"`)
/// from a Steam Workshop `tags` list, ignoring non-version tags like `"Mod"`, `"Translation"`,
/// `"Scenario"`, or malformed numbers like `"1.000"`. Returns deduplicated tags sorted numerically ascending.
pub fn extract_version_tags(tags: &[String]) -> Vec<String> {
    let mut parsed: Vec<(u32, u32, String)> = Vec::new();
    let mut seen: HashSet<(u32, u32)> = HashSet::new();

    for raw in tags {
        let trimmed = raw.trim();
        let without_v = trimmed
            .strip_prefix('v')
            .or_else(|| trimmed.strip_prefix('V'))
            .unwrap_or(trimmed);

        let mut parts = without_v.split('.');
        let Some(major_str) = parts.next() else {
            continue;
        };
        let Some(minor_str) = parts.next() else {
            continue;
        };
        if parts.next().is_some() {
            continue;
        }

        if major_str.is_empty()
            || major_str.len() > 2
            || !major_str.chars().all(|c| c.is_ascii_digit())
        {
            continue;
        }
        if minor_str.is_empty()
            || minor_str.len() > 2
            || !minor_str.chars().all(|c| c.is_ascii_digit())
        {
            continue;
        }

        let (Ok(major), Ok(minor)) = (major_str.parse::<u32>(), minor_str.parse::<u32>()) else {
            continue;
        };

        if seen.insert((major, minor)) {
            parsed.push((major, minor, normalize_major_minor(trimmed)));
        }
    }

    parsed.sort_by_key(|(major, minor, _)| (*major, *minor));
    parsed.into_iter().map(|(_, _, norm)| norm).collect()
}

/// Extracts a numeric Steam Workshop ID from either a raw numeric string (`"2009463077"`)
/// or a Workshop URL (`sharedfiles/filedetails/?id=...`, `workshop/filedetails/?id=...`,
/// or `steam://url/CommunityFilePage/<id>`).
pub fn extract_workshop_id(input: &str) -> Option<String> {
    let trimmed = input.trim();
    if trimmed.is_empty() {
        return None;
    }

    if trimmed.chars().all(|c| c.is_ascii_digit()) {
        return Some(trimmed.to_string());
    }

    let lower = trimmed.to_ascii_lowercase();

    // Handle steam://url/CommunityFilePage/<id>
    if let Some(pos) = lower.find("communityfilepage/") {
        let rest = &trimmed[pos + "communityfilepage/".len()..];
        let digits: String = rest.chars().take_while(|c| c.is_ascii_digit()).collect();
        if !digits.is_empty() {
            return Some(digits);
        }
    }

    // Handle standard Steam Community URLs
    if !lower.contains("sharedfiles/filedetails") && !lower.contains("workshop/filedetails") {
        return None;
    }

    let query_start = trimmed.find('?')?;
    let query_and_frag = &trimmed[query_start + 1..];
    let query = query_and_frag.split('#').next().unwrap_or("");

    for pair in query.split('&') {
        let mut parts = pair.splitn(2, '=');
        let key = parts.next()?.trim();
        let val = parts.next().unwrap_or("").trim();
        if key.eq_ignore_ascii_case("id") && !val.is_empty() && val.chars().all(|c| c.is_ascii_digit())
        {
            return Some(val.to_string());
        }
    }

    None
}

fn canonical_workshop_url(id: &str) -> String {
    format!(
        "https://steamcommunity.com/sharedfiles/filedetails/?id={}",
        id
    )
}

const DETAILS_CACHE_TTL: Duration = Duration::from_secs(30 * 60);
const DETAILS_CACHE_MAX: usize = 500;

/// Returns a globally pooled `reqwest::Client` so TCP/TLS connections to Steam & GitHub are reused.
pub fn shared_http_client() -> &'static reqwest::Client {
    static CLIENT: OnceLock<reqwest::Client> = OnceLock::new();
    CLIENT.get_or_init(|| {
        reqwest::Client::builder()
            .user_agent("RimRust/0.1.1")
            .timeout(Duration::from_secs(30))
            .build()
            .expect("failed to initialize shared HTTP client")
    })
}

fn details_cache() -> &'static Mutex<HashMap<String, (Instant, WorkshopRichDetails)>> {
    static CACHE: OnceLock<Mutex<HashMap<String, (Instant, WorkshopRichDetails)>>> =
        OnceLock::new();
    CACHE.get_or_init(|| Mutex::new(HashMap::new()))
}

fn json_u64(val: &Value) -> Option<u64> {
    match val {
        Value::Number(n) => n.as_u64(),
        Value::String(s) => s.trim().parse::<u64>().ok(),
        _ => None,
    }
}

fn json_id_to_string(val: &Value) -> Option<String> {
    match val {
        Value::String(s) => {
            let t = s.trim();
            if !t.is_empty() && t.chars().all(|c| c.is_ascii_digit()) {
                Some(t.to_string())
            } else {
                None
            }
        }
        Value::Number(n) => n.as_u64().map(|u| u.to_string()),
        _ => None,
    }
}

/// Queries Steam's `ISteamRemoteStorage/GetPublishedFileDetails/v1/` API for one or more Workshop IDs.
pub async fn fetch_published_file_details(
    ids: &[String],
) -> Result<Vec<PublishedFileDetail>, AppError> {
    if ids.is_empty() {
        return Ok(Vec::new());
    }

    let client = shared_http_client();
    let mut form: Vec<(String, String)> = Vec::with_capacity(ids.len() + 1);
    form.push(("itemcount".to_string(), ids.len().to_string()));
    for (idx, id) in ids.iter().enumerate() {
        form.push((format!("publishedfileids[{}]", idx), id.clone()));
    }

    let response = client
        .post(GET_PUBLISHED_FILE_DETAILS_URL)
        .form(&form)
        .send()
        .await?
        .error_for_status()?;

    let root: Value = response.json().await?;
    let details_arr = root
        .get("response")
        .and_then(|r| r.get("publishedfiledetails"))
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default();

    let mut results = Vec::with_capacity(details_arr.len());
    for item in details_arr {
        let Some(published_file_id) = item.get("publishedfileid").and_then(json_id_to_string)
        else {
            continue;
        };

        let title = item
            .get("title")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(String::from);

        let description = item
            .get("description")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(String::from);

        let preview_url = item
            .get("preview_url")
            .and_then(Value::as_str)
            .map(str::trim)
            .filter(|s| !s.is_empty())
            .map(String::from);

        let file_type = item
            .get("file_type")
            .and_then(json_u64)
            .and_then(|v| u32::try_from(v).ok());

        let file_size = item.get("file_size").and_then(json_u64);
        let subscriptions = item.get("subscriptions").and_then(json_u64);
        let favorited = item.get("favorited").and_then(json_u64);
        let views = item.get("views").and_then(json_u64);
        let time_created = item.get("time_created").and_then(json_u64);
        let time_updated = item.get("time_updated").and_then(json_u64);

        let mut children = Vec::new();
        let mut seen = HashSet::new();
        if let Some(child_arr) = item.get("children").and_then(Value::as_array) {
            for child in child_arr {
                if let Some(cid) = child.get("publishedfileid").and_then(json_id_to_string) {
                    if cid != published_file_id && seen.insert(cid.clone()) {
                        children.push(cid);
                    }
                }
            }
        }

        let mut raw_tags: Vec<String> = Vec::new();
        if let Some(tag_arr) = item.get("tags").and_then(Value::as_array) {
            for tag_entry in tag_arr {
                if let Some(tag_str) = tag_entry.get("tag").and_then(Value::as_str) {
                    raw_tags.push(tag_str.to_string());
                }
            }
        }
        let supported_versions = extract_version_tags(&raw_tags);

        results.push(PublishedFileDetail {
            published_file_id,
            title,
            description,
            preview_url,
            file_type,
            file_size,
            subscriptions,
            favorited,
            views,
            time_created,
            time_updated,
            children,
            supported_versions,
        });
    }

    Ok(results)
}

/// Fetches rich Steam Workshop metadata for a single item, backed by a 30-minute in-memory cache
/// (max 500 entries) so repeated previews and WebView back/forward navigation incur zero Steam calls.
pub async fn get_workshop_item_details(input: &str) -> Result<WorkshopRichDetails, AppError> {
    let id = extract_workshop_id(input).ok_or_else(|| {
        AppError::InvalidInput(tr!(
            "Geçersiz Steam Workshop ID veya URL: '{}'",
            "Invalid Steam Workshop ID or URL: '{}'",
            input
        ))
    })?;

    {
        let cache = details_cache().lock().unwrap_or_else(|e| e.into_inner());
        if let Some((cached_at, details)) = cache.get(&id) {
            if cached_at.elapsed() < DETAILS_CACHE_TTL {
                return Ok(details.clone());
            }
        }
    }

    let url = canonical_workshop_url(&id);
    let details_list = fetch_published_file_details(std::slice::from_ref(&id)).await?;

    let rich = if let Some(detail) = details_list.into_iter().next() {
        let kind = match detail.file_type {
            Some(2) => WorkshopItemKind::Collection,
            Some(_) => WorkshopItemKind::Mod,
            None => {
                if detail.title.is_some() {
                    WorkshopItemKind::Mod
                } else {
                    WorkshopItemKind::Unknown
                }
            }
        };

        WorkshopRichDetails {
            workshop_id: id.clone(),
            kind,
            title: detail.title,
            description: detail.description,
            preview_url: detail.preview_url,
            file_size: detail.file_size,
            subscriptions: detail.subscriptions,
            favorited: detail.favorited,
            views: detail.views,
            time_created: detail.time_created,
            time_updated: detail.time_updated,
            supported_versions: detail.supported_versions,
            required_ids: detail.children,
            url,
        }
    } else {
        WorkshopRichDetails {
            workshop_id: id.clone(),
            kind: WorkshopItemKind::Unknown,
            title: None,
            description: None,
            preview_url: None,
            file_size: None,
            subscriptions: None,
            favorited: None,
            views: None,
            time_created: None,
            time_updated: None,
            supported_versions: Vec::new(),
            required_ids: Vec::new(),
            url,
        }
    };

    {
        let mut cache = details_cache().lock().unwrap_or_else(|e| e.into_inner());
        if cache.len() >= DETAILS_CACHE_MAX && !cache.contains_key(&id) {
            cache.retain(|_, (ts, _)| ts.elapsed() < DETAILS_CACHE_TTL);
            if cache.len() >= DETAILS_CACHE_MAX {
                if let Some(oldest_key) = cache
                    .iter()
                    .min_by_key(|(_, (ts, _))| *ts)
                    .map(|(k, _)| k.clone())
                {
                    cache.remove(&oldest_key);
                }
            }
        }
        cache.insert(id, (Instant::now(), rich.clone()));
    }

    Ok(rich)
}

/// Resolves all child Workshop item IDs in a Steam Workshop collection via `GetCollectionDetails/v1/`
/// and fetches the collection title via cached `get_workshop_item_details`.
pub async fn resolve_collection(collection_id: &str) -> Result<CollectionResolveResult, AppError> {
    let id = extract_workshop_id(collection_id).ok_or_else(|| {
        AppError::InvalidInput(tr!(
            "Geçersiz Steam Workshop koleksiyon ID veya URL: '{}'",
            "Invalid Steam Workshop collection ID or URL: '{}'",
            collection_id
        ))
    })?;

    let client = shared_http_client();
    let form = [
        ("collectioncount", "1".to_string()),
        ("publishedfileids[0]", id.clone()),
    ];

    let response = client
        .post(GET_COLLECTION_DETAILS_URL)
        .form(&form)
        .send()
        .await?
        .error_for_status()?;

    let root: Value = response.json().await?;
    let mut item_ids = Vec::new();
    let mut seen = HashSet::new();

    if let Some(collections) = root
        .get("response")
        .and_then(|r| r.get("collectiondetails"))
        .and_then(Value::as_array)
    {
        if let Some(first) = collections.first() {
            if let Some(children) = first.get("children").and_then(Value::as_array) {
                for child in children {
                    if let Some(cid) = child.get("publishedfileid").and_then(json_id_to_string) {
                        if seen.insert(cid.clone()) {
                            item_ids.push(cid);
                        }
                    }
                }
            }
        }
    }

    let title = get_workshop_item_details(&id)
        .await
        .ok()
        .and_then(|d| d.title);

    Ok(CollectionResolveResult {
        collection_id: id,
        title,
        item_ids,
    })
}

/// Resolves a Workshop item ID or URL into a `WorkshopItemDetectedEvent`, leveraging the
/// 30-minute in-memory rich details cache.
pub async fn resolve_workshop_item(input: &str) -> Result<WorkshopItemDetectedEvent, AppError> {
    let rich = get_workshop_item_details(input).await?;
    Ok(WorkshopItemDetectedEvent {
        workshop_id: rich.workshop_id,
        kind: rich.kind,
        title: rich.title,
        url: rich.url,
        required_ids: rich.required_ids,
    })
}

fn parse_http_url(raw: &str) -> Result<Url, AppError> {
    let parsed_url = Url::parse(raw).map_err(|e| {
        AppError::InvalidInput(tr!(
            "Geçersiz Workshop URL '{}': {}",
            "Invalid Workshop URL '{}': {}",
            raw, e
        ))
    })?;

    if !matches!(parsed_url.scheme(), "https" | "http") {
        return Err(AppError::InvalidInput(
            tr!(
                "Workshop tarayıcısında yalnızca http:// ve https:// adresleri açılabilir",
                "Only http:// and https:// URLs are allowed in the Workshop browser",
            ),
        ));
    }

    Ok(parsed_url)
}

fn handle_workshop_navigation(
    app_handle: &AppHandle,
    last_detected: &Arc<Mutex<Option<(String, Instant)>>>,
    nav_url: &Url,
) {
    let url_str = nav_url.as_str().to_string();
    let _ = app_handle.emit(
        EVENT_WORKSHOP_URL_CHANGED,
        WorkshopUrlChangedEvent {
            url: url_str.clone(),
        },
    );

    if let Some(workshop_id) = extract_workshop_id(&url_str) {
        let should_emit = {
            let mut guard = last_detected.lock().unwrap_or_else(|e| e.into_inner());
            let is_recent_dup = guard.as_ref().is_some_and(|(prev_id, ts)| {
                prev_id == &workshop_id && ts.elapsed() < Duration::from_secs(2)
            });
            if is_recent_dup {
                false
            } else {
                *guard = Some((workshop_id.clone(), Instant::now()));
                true
            }
        };

        if should_emit {
            let handle = app_handle.clone();
            tauri::async_runtime::spawn(async move {
                let event = match resolve_workshop_item(&url_str).await {
                    Ok(resolved) => resolved,
                    Err(_) => WorkshopItemDetectedEvent {
                        workshop_id: workshop_id.clone(),
                        kind: WorkshopItemKind::Unknown,
                        title: None,
                        url: canonical_workshop_url(&workshop_id),
                        required_ids: Vec::new(),
                    },
                };
                let _ = handle.emit(EVENT_WORKSHOP_ITEM_DETECTED, event);
            });
        }
    } else {
        // User navigated away from a mod/collection page; clear debounce cache so revisiting re-detects immediately
        let mut guard = last_detected.lock().unwrap_or_else(|e| e.into_inner());
        *guard = None;
    }
}

/// Synchronizes (creates, positions, shows, hides, or navigates) the embedded Steam Workshop
/// child WebView (`"workshop-webview"`) inside the `"main"` window using exact fractional-to-physical
/// pixel coordinates so Windows DPI scaling (125%/150%/200%) and browser zoom align 100%.
/// Security invariant: `capabilities/default.json` grants permissions strictly to `"webviews": ["main"]`,
/// so `"workshop-webview"` receives ZERO Tauri IPC / fs / dialog / opener capabilities and NEVER
/// runs injected IPC scripts.
#[allow(clippy::too_many_arguments)]
pub fn sync_workshop_webview(
    app: &AppHandle,
    x: f64,
    y: f64,
    width: f64,
    height: f64,
    viewport_width: f64,
    viewport_height: f64,
    visible: bool,
    url: Option<String>,
) -> Result<(), AppError> {
    if !visible || width < 10.0 || height < 10.0 {
        if let Some(wv) = app.get_webview(WORKSHOP_WEBVIEW_LABEL) {
            let _ = wv.hide();
        }
        return Ok(());
    }

    let explicit_url = url.as_deref().map(str::trim).filter(|s| !s.is_empty());
    let parsed_explicit = match explicit_url {
        Some(raw) => Some(parse_http_url(raw)?),
        None => None,
    };

    let parent_window = app
        .get_window("main")
        .or_else(|| app.get_webview_window("main").map(|w| w.as_ref().window()))
        .ok_or_else(|| AppError::Internal("Main window not found".to_string()))?;

    let inner = parent_window
        .inner_size()
        .map_err(|e| AppError::Internal(format!("Failed to query window inner size: {}", e)))?;

    let (scale_x, scale_y) = if viewport_width > 0.0 && viewport_height > 0.0 {
        (
            inner.width as f64 / viewport_width,
            inner.height as f64 / viewport_height,
        )
    } else {
        let sf = parent_window.scale_factor().unwrap_or(1.0);
        (sf, sf)
    };

    let phys_pos = PhysicalPosition::new(
        (x.max(0.0) * scale_x).round() as i32,
        (y.max(0.0) * scale_y).round() as i32,
    );
    let phys_size = PhysicalSize::new(
        (width.max(10.0) * scale_x).round().max(10.0) as u32,
        (height.max(10.0) * scale_y).round().max(10.0) as u32,
    );

    if let Some(wv) = app.get_webview(WORKSHOP_WEBVIEW_LABEL) {
        wv.set_bounds(Rect {
            position: phys_pos.into(),
            size: phys_size.into(),
        })
        .map_err(|e| AppError::Internal(format!("Failed to resize Workshop webview: {}", e)))?;

        wv.show()
            .map_err(|e| AppError::Internal(format!("Failed to show Workshop webview: {}", e)))?;

        if let Some(target_url) = parsed_explicit {
            wv.navigate(target_url).map_err(|e| {
                AppError::Internal(format!("Failed to navigate Workshop webview: {}", e))
            })?;
        }
        return Ok(());
    }

    let initial_url = match parsed_explicit {
        Some(u) => u,
        None => parse_http_url(DEFAULT_WORKSHOP_URL)?,
    };
    let initial_url_str = initial_url.as_str().to_string();

    let app_handle = app.clone();
    let last_detected: Arc<Mutex<Option<(String, Instant)>>> = Arc::new(Mutex::new(None));

    let builder = WebviewBuilder::new(WORKSHOP_WEBVIEW_LABEL, WebviewUrl::External(initial_url))
        .background_color(tauri::window::Color(14, 14, 18, 255))
        .on_navigation(move |nav_url| {
            handle_workshop_navigation(&app_handle, &last_detected, nav_url);
            true
        });

    parent_window
        .add_child(
            builder,
            Position::Physical(phys_pos),
            Size::Physical(phys_size),
        )
        .map_err(|e| AppError::Internal(format!("Failed to attach Workshop child webview: {}", e)))?;

    let _ = app.emit(
        EVENT_WORKSHOP_URL_CHANGED,
        WorkshopUrlChangedEvent {
            url: initial_url_str,
        },
    );

    Ok(())
}

/// Executes a navigation action (`"back"`, `"forward"`, `"reload"`, `"home"`, `"navigate"`)
/// on the embedded Steam Workshop child WebView if it exists.
pub fn workshop_webview_action(
    app: &AppHandle,
    action: &str,
    url: Option<String>,
) -> Result<(), AppError> {
    let Some(wv) = app.get_webview(WORKSHOP_WEBVIEW_LABEL) else {
        return Ok(());
    };

    match action.trim().to_ascii_lowercase().as_str() {
        "back" => {
            wv.eval("window.history.back()")
                .map_err(|e| AppError::Internal(format!("Workshop back failed: {}", e)))?;
        }
        "forward" => {
            wv.eval("window.history.forward()")
                .map_err(|e| AppError::Internal(format!("Workshop forward failed: {}", e)))?;
        }
        "reload" => {
            wv.reload()
                .map_err(|e| AppError::Internal(format!("Workshop reload failed: {}", e)))?;
        }
        "home" => {
            let home_url = parse_http_url(DEFAULT_WORKSHOP_URL)?;
            wv.navigate(home_url)
                .map_err(|e| AppError::Internal(format!("Workshop home navigation failed: {}", e)))?;
        }
        "navigate" => {
            let raw = url
                .as_deref()
                .map(str::trim)
                .filter(|s| !s.is_empty())
                .ok_or_else(|| {
                    AppError::InvalidInput("Missing URL for 'navigate' action".to_string())
                })?;
            let parsed = parse_http_url(raw)?;
            wv.navigate(parsed)
                .map_err(|e| AppError::Internal(format!("Workshop navigation failed: {}", e)))?;
        }
        other => {
            return Err(AppError::InvalidInput(format!(
                "Unsupported Workshop webview action: '{}'",
                other
            )));
        }
    }

    Ok(())
}

/// Opens (or focuses) a standalone isolated Steam Workshop browser window (`"workshop-browser"`).
/// Security invariant: This window is NOT listed in `capabilities/default.json` and NEVER
/// receives Tauri IPC / fs / dialog / shell permissions or injected IPC scripts.
pub fn open_workshop_window(app: &AppHandle, initial_url: Option<String>) -> Result<(), AppError> {
    let explicit_url = initial_url
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty());

    let target_url_str = explicit_url.unwrap_or(DEFAULT_WORKSHOP_URL);
    let parsed_url = parse_http_url(target_url_str)?;

    if let Some(existing) = app.get_webview_window(WORKSHOP_WINDOW_LABEL) {
        let _ = existing.unminimize();
        let _ = existing.show();
        let _ = existing.set_focus();
        if explicit_url.is_some() {
            let _ = existing.navigate(parsed_url);
        }
        return Ok(());
    }

    let app_handle = app.clone();
    let last_detected: Arc<Mutex<Option<(String, Instant)>>> = Arc::new(Mutex::new(None));

    WebviewWindowBuilder::new(app, WORKSHOP_WINDOW_LABEL, WebviewUrl::External(parsed_url))
        .title("RimRust — Steam Workshop")
        .inner_size(1200.0, 800.0)
        .min_inner_size(800.0, 560.0)
        .background_color(tauri::window::Color(14, 14, 18, 255))
        .on_navigation(move |nav_url| {
            handle_workshop_navigation(&app_handle, &last_detected, nav_url);
            true
        })
        .build()
        .map_err(|e| AppError::Internal(format!("Failed to open Workshop browser window: {}", e)))?;

    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_extract_workshop_id_variants() {
        assert_eq!(extract_workshop_id("2009463077").as_deref(), Some("2009463077"));
        assert_eq!(extract_workshop_id("  818773962 ").as_deref(), Some("818773962"));
        assert_eq!(
            extract_workshop_id("https://steamcommunity.com/sharedfiles/filedetails/?id=2009463077")
                .as_deref(),
            Some("2009463077")
        );
        assert_eq!(
            extract_workshop_id(
                "https://steamcommunity.com/workshop/filedetails/?id=2479389928&searchtext=rocketman#comments"
            )
            .as_deref(),
            Some("2479389928")
        );
        assert_eq!(
            extract_workshop_id(
                "https://steamcommunity.com/sharedfiles/filedetails/?searchtext=harmony&id=2009463077"
            )
            .as_deref(),
            Some("2009463077")
        );
        assert_eq!(
            extract_workshop_id("steam://url/CommunityFilePage/2009463077").as_deref(),
            Some("2009463077")
        );
    }

    #[test]
    fn test_extract_workshop_id_rejects_invalid_inputs() {
        assert_eq!(extract_workshop_id(""), None);
        assert_eq!(extract_workshop_id("https://steamcommunity.com/app/294100/workshop/"), None);
        assert_eq!(extract_workshop_id("https://example.com/?id=12345"), None);
        assert_eq!(
            extract_workshop_id("https://steamcommunity.com/sharedfiles/filedetails/?id=abc123"),
            None
        );
    }

    #[test]
    fn test_extract_version_tags() {
        let raw_tags: Vec<String> = vec![
            "Mod",
            "Translation",
            "Scenario",
            "1.7",
            "v1.5",
            "1.6",
            "1.5",
            "0.19",
            "1.000",
            "1.5.4104",
            "2024",
        ]
        .into_iter()
        .map(String::from)
        .collect();

        assert_eq!(
            extract_version_tags(&raw_tags),
            vec!["0.19", "1.5", "1.6", "1.7"]
        );
    }
}
