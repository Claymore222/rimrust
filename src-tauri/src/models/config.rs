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
    /// UI language code (e.g. `tr`, `en`, `es`, `pt-BR`, `de`, `fr`, `ru`, `zh-CN`).
    /// `None` follows the system language / region.
    #[serde(default)]
    pub language: Option<String>,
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
            language: None,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    /// A field without a serde default would reset the settings of everyone who updates.
    #[test]
    fn settings_saved_before_the_language_option_still_load() {
        let old = r##"{
            "paths": { "gameDir": "C:/RimWorld", "configDir": "C:/Config" },
            "useCommunityRules": false,
            "launchArgs": ["-quicktest"],
            "launchViaSteam": true,
            "modColors": { "a.alpha": "#f59e0b" },
            "steamcmdPath": null
        }"##;
        let settings: AppSettings = serde_json::from_str(old).unwrap();
        assert_eq!(settings.language, None);
        assert_eq!(settings.paths.game_dir.as_deref(), Some("C:/RimWorld"));
        assert!(!settings.use_community_rules);
        assert_eq!(settings.launch_args, ["-quicktest"]);
        assert!(settings.launch_via_steam);
        assert_eq!(settings.mod_colors["a.alpha"], "#f59e0b");
    }

    #[test]
    fn language_is_saved_and_loaded() {
        for code in ["en", "es", "pt-BR", "de", "fr", "ru", "zh-CN"] {
            let settings = AppSettings {
                language: Some(code.to_string()),
                ..AppSettings::default()
            };
            let json = serde_json::to_string(&settings).unwrap();
            assert_eq!(serde_json::from_str::<AppSettings>(&json).unwrap(), settings);
        }
    }
}
