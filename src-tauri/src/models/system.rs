use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModProfile {
    pub id: String,
    pub name: String,
    pub description: Option<String>,
    pub active_ids: Vec<String>,
    pub created_at: u64,
    pub updated_at: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MissingModEntry {
    pub package_id: String,
    pub workshop_id: Option<String>,
    pub name: Option<String>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum ImportSourceFormat {
    ModsConfig,
    Rimpy,
    Unknown,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ImportModListResult {
    pub active_ids: Vec<String>,
    pub missing_mods: Vec<MissingModEntry>,
    pub source_format: ImportSourceFormat,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub enum LogEntryLevel {
    Error,
    Warning,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LogErrorEntry {
    pub level: LogEntryLevel,
    pub title: String,
    pub detail: String,
    pub line_number: usize,
    pub matched_package_id: Option<String>,
    pub matched_mod_name: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LogAnalysisResult {
    pub log_path: Option<String>,
    pub exists: bool,
    pub total_lines: usize,
    pub error_count: usize,
    pub warning_count: usize,
    pub entries: Vec<LogErrorEntry>,
}
