use std::sync::atomic::AtomicU64;
use std::sync::{Arc, Mutex};

use tokio_util::sync::CancellationToken;

use crate::core::community_rules::CommunityRules;
use crate::core::workshop_catalog::CatalogIndex;
use crate::models::{AppPaths, AppSettings, ModMetadata};

#[derive(Debug, Default)]
pub struct RuntimeState {
    pub paths: AppPaths,
    pub mods: Vec<ModMetadata>,
    pub active_ids: Vec<String>,
    pub known_expansions: Vec<String>,
    pub game_version: String,
    pub settings: AppSettings,
    pub community_rules: Option<CommunityRules>,
}

#[derive(Debug, Default)]
pub struct AppState {
    pub runtime: Mutex<RuntimeState>,
    pub download_cancel: Arc<Mutex<Option<(u64, CancellationToken)>>>,
    pub download_exec_lock: Arc<tokio::sync::Mutex<()>>,
    pub download_job_seq: AtomicU64,
    pub todds_cancel: Arc<Mutex<Option<(u64, CancellationToken)>>>,
    pub todds_job_seq: AtomicU64,
    pub workshop_catalog: Arc<Mutex<Option<CatalogIndex>>>,
}

impl AppState {
    pub fn new() -> Self {
        Self::default()
    }
}
