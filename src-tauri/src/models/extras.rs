use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModListSnapshot {
    pub id: String,
    pub timestamp: u64,
    pub active_ids: Vec<String>,
    pub label: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum UserRuleKind {
    LoadAfter,
    LoadBefore,
    LoadTop,
    LoadBottom,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UserSortRule {
    pub id: String,
    pub package_id: String,
    pub kind: UserRuleKind,
    pub target_package_id: Option<String>,
    pub comment: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModConfigFileInfo {
    pub file_name: String,
    pub path: String,
    pub size_bytes: u64,
    pub modified_at: Option<u64>,
    pub matched_mod_uid: Option<String>,
    pub matched_mod_name: Option<String>,
    pub matched_package_id: Option<String>,
    pub is_orphan: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ToddsPreset {
    High,
    Balanced,
    Fast,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ToddsStatus {
    pub installed: bool,
    pub executable_path: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ToddsProgressEvent {
    pub running: bool,
    pub mode: String,
    pub message: String,
    pub level: String,
    pub done: bool,
    pub success: bool,
}
