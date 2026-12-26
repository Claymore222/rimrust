use crate::tr;
use std::collections::HashSet;
use std::fs::File;
use std::io::Write;
use std::path::Path;

use quick_xml::events::{BytesDecl, BytesEnd, BytesStart, BytesText, Event};
use quick_xml::{Reader, Writer};

use crate::error::AppError;
use crate::models::ModsConfigData;

const CORE_PACKAGE_ID: &str = "ludeon.rimworld";

/// Reads and parses `ModsConfig.xml` from `config_dir`.
/// If `ModsConfig.xml` does not exist yet, returns a sensible default containing `ludeon.rimworld`.
pub fn read_mods_config(config_dir: &Path) -> Result<ModsConfigData, AppError> {
    let config_path = config_dir.join("ModsConfig.xml");
    if !config_path.exists() {
        return Ok(ModsConfigData {
            version: String::new(),
            active_mods: vec![CORE_PACKAGE_ID.to_string()],
            known_expansions: Vec::new(),
        });
    }

    let raw_bytes = std::fs::read(&config_path)?;
    let content = String::from_utf8_lossy(&raw_bytes);
    let content = content.strip_prefix('\u{feff}').unwrap_or(&content);

    parse_mods_config_xml(content)
}

fn parse_mods_config_xml(xml: &str) -> Result<ModsConfigData, AppError> {
    let mut reader = Reader::from_str(xml);
    reader.config_mut().trim_text(false);

    let mut version = String::new();
    let mut active_mods = Vec::new();
    let mut known_expansions = Vec::new();

    let mut tag_stack: Vec<String> = Vec::new();
    let mut text_stack: Vec<String> = Vec::new();

    loop {
        match reader.read_event() {
            Ok(Event::Start(e)) => {
                let name = String::from_utf8_lossy(e.name().as_ref()).to_lowercase();
                tag_stack.push(name);
                text_stack.push(String::new());
            }
            Ok(Event::Text(e)) => {
                if let Some(buf) = text_stack.last_mut() {
                    let decoded = e
                        .unescape()
                        .map(|s| s.into_owned())
                        .unwrap_or_else(|_| String::from_utf8_lossy(e.as_ref()).into_owned());
                    buf.push_str(&decoded);
                }
            }
            Ok(Event::CData(e)) => {
                if let Some(buf) = text_stack.last_mut() {
                    buf.push_str(&String::from_utf8_lossy(e.as_ref()));
                }
            }
            Ok(Event::End(_)) => {
                let current_tag = tag_stack.pop().unwrap_or_default();
                let text = text_stack.pop().unwrap_or_default();
                let trimmed = text.trim();

                if trimmed.is_empty() {
                    continue;
                }

                let parent = tag_stack.last().map(String::as_str);
                match (parent, current_tag.as_str()) {
                    (Some("modsconfigdata"), "version") | (None, "version") => {
                        version = trimmed.to_string();
                    }
                    (Some("activemods"), "li") => {
                        active_mods.push(trimmed.to_lowercase());
                    }
                    (Some("knownexpansions"), "li") => {
                        known_expansions.push(trimmed.to_lowercase());
                    }
                    _ => {}
                }
            }
            Ok(Event::Eof) => break,
            Ok(_) => {}
            Err(err) => {
                return Err(AppError::Xml(tr!(
                    "ModsConfig.xml okunamadı: {}",
                    "Failed to parse ModsConfig.xml: {}",
                    err
                )));
            }
        }
    }

    Ok(ModsConfigData {
        version,
        active_mods,
        known_expansions,
    })
}

/// Suffix RimWorld appends to a Workshop mod's ID when a local copy of the same mod exists.
pub const STEAM_ID_SUFFIX: &str = "_steam";

/// Whether a lowercase `ModsConfig.xml` ID refers to an installed mod, with or without `_steam`.
pub fn is_installed_id(id: &str, installed_pkgs: &HashSet<String>) -> bool {
    installed_pkgs.contains(id)
        || id
            .strip_suffix(STEAM_ID_SUFFIX)
            .is_some_and(|base| installed_pkgs.contains(base))
}

/// Normalizes a slice of package IDs to lowercase and deduplicates while preserving order.
pub fn normalize_active_ids(active_ids: &[String]) -> Vec<String> {
    let mut seen = HashSet::new();
    let mut normalized = Vec::with_capacity(active_ids.len());
    for id in active_ids {
        let lower = id.trim().to_lowercase();
        if !lower.is_empty() && seen.insert(lower.clone()) {
            normalized.push(lower);
        }
    }
    normalized
}

/// Safely saves `ModsConfig.xml`:
/// 1. Reads existing `ModsConfig.xml` (if present) and STRICTLY preserves `<version>` and `<knownExpansions>`.
/// 2. Creates `ModsConfig.xml.bak` backup of the existing file first.
/// 3. Normalizes and deduplicates `active_ids` (lowercase, order preserved).
/// 4. Writes atomically to `ModsConfig.xml.tmp` in the same directory, flushes/syncs, and renames over `ModsConfig.xml`.
pub fn save_mods_config(
    config_dir: &Path,
    active_ids: &[String],
    fallback_version: &str,
) -> Result<(), AppError> {
    std::fs::create_dir_all(config_dir)?;

    let config_path = config_dir.join("ModsConfig.xml");
    let bak_path = config_dir.join("ModsConfig.xml.bak");
    let tmp_path = config_dir.join("ModsConfig.xml.tmp");

    let (preserved_version, preserved_expansions) = if config_path.exists() {
        // Backup existing file BEFORE any modification
        std::fs::copy(&config_path, &bak_path)?;

        let existing = read_mods_config(config_dir)?;
        let version = if existing.version.trim().is_empty() {
            fallback_version.trim().to_string()
        } else {
            existing.version
        };
        (version, existing.known_expansions)
    } else {
        (fallback_version.trim().to_string(), Vec::new())
    };

    let normalized_active = normalize_active_ids(active_ids);
    let xml_bytes = serialize_mods_config(&preserved_version, &normalized_active, &preserved_expansions)?;

    // Write to temporary file in the exact same directory and sync to disk
    {
        let mut tmp_file = File::create(&tmp_path)?;
        tmp_file.write_all(&xml_bytes)?;
        tmp_file.flush()?;
        tmp_file.sync_all()?;
    }

    // Atomic rename into place
    if let Err(rename_err) = std::fs::rename(&tmp_path, &config_path) {
        let _ = std::fs::remove_file(&tmp_path);
        return Err(AppError::Io(rename_err));
    }

    Ok(())
}

fn serialize_mods_config(
    version: &str,
    active_mods: &[String],
    known_expansions: &[String],
) -> Result<Vec<u8>, AppError> {
    let mut writer = Writer::new_with_indent(Vec::new(), b' ', 2);

    writer.write_event(Event::Decl(BytesDecl::new("1.0", Some("utf-8"), None)))?;
    // Ensure a newline after XML declaration for clean RimWorld formatting
    writer.get_mut().push(b'\n');

    writer.write_event(Event::Start(BytesStart::new("ModsConfigData")))?;

    // <version>
    writer.write_event(Event::Start(BytesStart::new("version")))?;
    writer.write_event(Event::Text(BytesText::new(version)))?;
    writer.write_event(Event::End(BytesEnd::new("version")))?;

    // <activeMods>
    writer.write_event(Event::Start(BytesStart::new("activeMods")))?;
    for id in active_mods {
        writer.write_event(Event::Start(BytesStart::new("li")))?;
        writer.write_event(Event::Text(BytesText::new(id)))?;
        writer.write_event(Event::End(BytesEnd::new("li")))?;
    }
    writer.write_event(Event::End(BytesEnd::new("activeMods")))?;

    // <knownExpansions>
    writer.write_event(Event::Start(BytesStart::new("knownExpansions")))?;
    for exp in known_expansions {
        writer.write_event(Event::Start(BytesStart::new("li")))?;
        writer.write_event(Event::Text(BytesText::new(exp)))?;
        writer.write_event(Event::End(BytesEnd::new("li")))?;
    }
    writer.write_event(Event::End(BytesEnd::new("knownExpansions")))?;

    writer.write_event(Event::End(BytesEnd::new("ModsConfigData")))?;

    let mut out = writer.into_inner();
    if !out.ends_with(b"\n") {
        out.push(b'\n');
    }
    Ok(out)
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_read_default_when_missing() {
        let tmp = TempDir::new().unwrap();
        let data = read_mods_config(tmp.path()).unwrap();
        assert_eq!(data.version, "");
        assert_eq!(data.active_mods, vec!["ludeon.rimworld"]);
        assert!(data.known_expansions.is_empty());
    }

    #[test]
    fn test_save_roundtrip_preserves_version_known_expansions_and_creates_backup() {
        let tmp = TempDir::new().unwrap();
        let original_xml = r#"<?xml version="1.0" encoding="utf-8"?>
<ModsConfigData>
  <version>1.5.4104 rev435</version>
  <activeMods>
    <li>Ludeon.RimWorld</li>
    <li>Old.Mod</li>
  </activeMods>
  <knownExpansions>
    <li>ludeon.rimworld.royalty</li>
    <li>ludeon.rimworld.ideology</li>
    <li>ludeon.rimworld.biotech</li>
    <li>ludeon.rimworld.anomaly</li>
  </knownExpansions>
</ModsConfigData>
"#;
        let config_path = tmp.path().join("ModsConfig.xml");
        std::fs::write(&config_path, original_xml).unwrap();

        let new_active = vec![
            "Ludeon.RimWorld".to_string(),
            "Brrainz.Harmony".to_string(),
            "brrainz.harmony".to_string(), // duplicate with different case
            "  ".to_string(),              // blank ignored
            "UnlimitedHugs.HugsLib".to_string(),
        ];

        save_mods_config(tmp.path(), &new_active, "1.5.9999").unwrap();

        // Backup must exist and contain exact original content
        let bak_path = tmp.path().join("ModsConfig.xml.bak");
        assert!(bak_path.exists());
        let bak_content = std::fs::read_to_string(&bak_path).unwrap();
        assert_eq!(bak_content, original_xml);

        // Temp file must not be left behind
        assert!(!tmp.path().join("ModsConfig.xml.tmp").exists());

        // Re-read and verify version & knownExpansions are strictly preserved
        let updated = read_mods_config(tmp.path()).unwrap();
        assert_eq!(updated.version, "1.5.4104 rev435");
        assert_eq!(
            updated.known_expansions,
            vec![
                "ludeon.rimworld.royalty",
                "ludeon.rimworld.ideology",
                "ludeon.rimworld.biotech",
                "ludeon.rimworld.anomaly",
            ]
        );
        assert_eq!(
            updated.active_mods,
            vec![
                "ludeon.rimworld",
                "brrainz.harmony",
                "unlimitedhugs.hugslib",
            ]
        );
    }

    #[test]
    fn test_save_creates_new_file_with_fallback_version() {
        let tmp = TempDir::new().unwrap();
        save_mods_config(
            tmp.path(),
            &["Ludeon.RimWorld".to_string(), "My.Mod".to_string()],
            "1.5.4104",
        )
        .unwrap();

        let data = read_mods_config(tmp.path()).unwrap();
        assert_eq!(data.version, "1.5.4104");
        assert_eq!(data.active_mods, vec!["ludeon.rimworld", "my.mod"]);
        assert!(data.known_expansions.is_empty());
        assert!(!tmp.path().join("ModsConfig.xml.bak").exists());
    }
}
