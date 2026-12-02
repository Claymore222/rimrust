use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SteamCmdStatus {
    pub installed: bool,
    pub executable_path: Option<String>,
    pub staging_dir: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum WorkshopItemKind {
    Mod,
    Collection,
    Unknown,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkshopItemDetectedEvent {
    pub workshop_id: String,
    pub kind: WorkshopItemKind,
    pub title: Option<String>,
    pub url: String,
    pub required_ids: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CollectionResolveResult {
    pub collection_id: String,
    pub title: Option<String>,
    pub item_ids: Vec<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum DownloadItemStatus {
    Queued,
    Downloading,
    Installing,
    Done,
    Error,
    Cancelled,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadProgressEvent {
    pub workshop_id: String,
    pub status: DownloadItemStatus,
    pub percent: Option<f32>,
    pub message: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum SteamCmdLogLevel {
    Info,
    Warn,
    Error,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SteamCmdLogEvent {
    pub line: String,
    pub level: SteamCmdLogLevel,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum UpdateCompatibility {
    Compatible,
    Incompatible,
    Unknown,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModUpdateInfo {
    pub workshop_id: String,
    pub mod_uid: String,
    pub package_id: String,
    pub mod_name: String,
    pub local_updated_at: Option<u64>,
    pub remote_updated_at: u64,
    pub update_available: bool,
    pub local_supported_versions: Vec<String>,
    pub remote_supported_versions: Vec<String>,
    pub compatibility: UpdateCompatibility,
    pub has_backup: bool,
    pub backup_created_at: Option<u64>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkshopCatalogStatus {
    pub loaded: bool,
    pub mod_count: usize,
    pub updated_at: Option<u64>,
    pub db_version: Option<u64>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CatalogModDependency {
    pub id: String,
    pub name: String,
    pub is_official_dlc: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CatalogModEntry {
    pub workshop_id: String,
    pub name: String,
    pub package_id: Option<String>,
    pub authors: Option<String>,
    pub game_versions: Vec<String>,
    pub tags: Vec<String>,
    pub dependencies: Vec<CatalogModDependency>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CatalogSearchResponse {
    pub total_matches: usize,
    pub items: Vec<CatalogModEntry>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkshopRichDetails {
    pub workshop_id: String,
    pub kind: WorkshopItemKind,
    pub title: Option<String>,
    pub description: Option<String>,
    pub preview_url: Option<String>,
    pub file_size: Option<u64>,
    pub subscriptions: Option<u64>,
    pub favorited: Option<u64>,
    pub views: Option<u64>,
    pub time_created: Option<u64>,
    pub time_updated: Option<u64>,
    pub supported_versions: Vec<String>,
    pub required_ids: Vec<String>,
    pub url: String,
}
