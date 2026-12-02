use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppPaths {
    #[serde(default)]
    pub game_dir: Option<String>,
    #[serde(default)]
    pub local_mods_dir: Option<String>,
    #[serde(default)]
    pub workshop_mods_dir: Option<String>,
    #[serde(default)]
    pub config_dir: Option<String>,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PathExistence {
    pub game_dir: bool,
    pub local_mods_dir: bool,
    pub workshop_mods_dir: bool,
    pub config_dir: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DetectedPaths {
    pub paths: AppPaths,
    pub steam_root: Option<String>,
    pub game_version: Option<String>,
    pub exists: PathExistence,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ModsConfigData {
    pub version: String,
    pub active_mods: Vec<String>,
    pub known_expansions: Vec<String>,
}

fn default_use_community_rules() -> bool {
    true
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    #[serde(default)]
    pub paths: AppPaths,
    #[serde(default = "default_use_community_rules")]
    pub use_community_rules: bool,
    #[serde(default)]
    pub launch_args: Vec<String>,
    #[serde(default)]
    pub launch_via_steam: bool,
    #[serde(default)]
    pub mod_colors: HashMap<String, String>,
    #[serde(default)]
    pub steamcmd_path: Option<String>,
}

impl Default for AppSettings {
    fn default() -> Self {
        Self {
            paths: AppPaths::default(),
            use_community_rules: true,
            launch_args: Vec::new(),
            launch_via_steam: false,
            mod_colors: HashMap::new(),
            steamcmd_path: None,
        }
    }
}
