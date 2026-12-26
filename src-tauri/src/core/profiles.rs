use crate::tr;
use std::collections::{HashMap, HashSet};
use std::fs::File;
use std::io::Write;
use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use quick_xml::events::{BytesDecl, BytesEnd, BytesStart, BytesText, Event};
use quick_xml::{Reader, Writer};

use crate::core::mods_config::{is_installed_id, normalize_active_ids};
use crate::error::AppError;
use crate::models::{
    ImportModListResult, ImportSourceFormat, MissingModEntry, ModMetadata, ModProfile,
};

fn current_unix_seconds() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn atomic_write_bytes(path: &Path, bytes: &[u8]) -> Result<(), AppError> {
    if let Some(parent) = path.parent() {
        std::fs::create_dir_all(parent)?;
    }

    let tmp_path = path.with_extension("tmp");
    {
        let mut f = File::create(&tmp_path)?;
        f.write_all(bytes)?;
        f.flush()?;
        f.sync_all()?;
    }

    if let Err(err) = std::fs::rename(&tmp_path, path) {
        let _ = std::fs::remove_file(&tmp_path);
        return Err(AppError::Io(err));
    }

    Ok(())
}

/// Lists all saved mod profiles from `profiles_path`, sorted by `updated_at` descending then `name`.
pub fn list_profiles(profiles_path: &Path) -> Result<Vec<ModProfile>, AppError> {
    if !profiles_path.is_file() {
        return Ok(Vec::new());
    }

    let content = std::fs::read_to_string(profiles_path)?;
    let mut profiles: Vec<ModProfile> = serde_json::from_str(&content)?;
    profiles.sort_by(|a, b| {
        b.updated_at
            .cmp(&a.updated_at)
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase()))
    });
    Ok(profiles)
}

/// Creates a new profile (if `id` is `None` or not found) or updates an existing profile
/// while strictly preserving `created_at`. Writes atomically via temp file + rename.
pub fn save_profile(
    profiles_path: &Path,
    id: Option<String>,
    name: String,
    description: Option<String>,
    active_ids: Vec<String>,
) -> Result<ModProfile, AppError> {
    let trimmed_name = name.trim().to_string();
    if trimmed_name.is_empty() {
        return Err(AppError::InvalidInput(
            tr!("Profil adı boş olamaz", "Profile name cannot be empty"),
        ));
    }

    let cleaned_desc = description
        .map(|d| d.trim().to_string())
        .filter(|d| !d.is_empty());
    let normalized_ids = normalize_active_ids(&active_ids);
    let now = current_unix_seconds();

    let mut profiles = list_profiles(profiles_path)?;

    let saved = if let Some(target_id) = id.as_deref().map(str::trim).filter(|s| !s.is_empty()) {
        if let Some(existing) = profiles.iter_mut().find(|p| p.id == target_id) {
            existing.name = trimmed_name;
            existing.description = cleaned_desc;
            existing.active_ids = normalized_ids;
            existing.updated_at = now;
            existing.clone()
        } else {
            let profile = ModProfile {
                id: target_id.to_string(),
                name: trimmed_name,
                description: cleaned_desc,
                active_ids: normalized_ids,
                created_at: now,
                updated_at: now,
            };
            profiles.push(profile.clone());
            profile
        }
    } else {
        let existing_ids: HashSet<&str> = profiles.iter().map(|p| p.id.as_str()).collect();
        let mut seq = 1u64;
        let new_id = loop {
            let candidate = format!("profile-{}-{}", now, seq);
            if !existing_ids.contains(candidate.as_str()) {
                break candidate;
            }
            seq += 1;
        };

        let profile = ModProfile {
            id: new_id,
            name: trimmed_name,
            description: cleaned_desc,
            active_ids: normalized_ids,
            created_at: now,
            updated_at: now,
        };
        profiles.push(profile.clone());
        profile
    };

    let bytes = serde_json::to_vec_pretty(&profiles)?;
    atomic_write_bytes(profiles_path, &bytes)?;
    Ok(saved)
}

/// Deletes a saved profile by ID and persists the updated list atomically.
pub fn delete_profile(profiles_path: &Path, id: &str) -> Result<(), AppError> {
    if !profiles_path.is_file() {
        return Ok(());
    }

    let mut profiles = list_profiles(profiles_path)?;
    profiles.retain(|p| p.id != id);
    let bytes = serde_json::to_vec_pretty(&profiles)?;
    atomic_write_bytes(profiles_path, &bytes)?;
    Ok(())
}

#[derive(Debug, Default)]
struct ImportedMetaHint {
    name: Option<String>,
    workshop_id: Option<String>,
}

fn clean_workshop_id_hint(raw: &str) -> Option<String> {
    let trimmed = raw.trim();
    if !trimmed.is_empty() && trimmed != "0" && trimmed.chars().all(|c| c.is_ascii_digit()) {
        Some(trimmed.to_string())
    } else {
        None
    }
}

/// Tolerantly imports a mod list from standard `ModsConfig.xml` or RimPy/RimSort `.xml`/`.rml`
/// exports (`<ModsConfigData>`, `<savedModList>`, `<ModList>`), cross-referencing against
/// `scanned_mods` to identify missing mods with any available name/Workshop ID hints.
pub fn import_mod_list_from_xml(
    xml_content: &str,
    scanned_mods: &[ModMetadata],
) -> Result<ImportModListResult, AppError> {
    let xml = xml_content.strip_prefix('\u{feff}').unwrap_or(xml_content);
    let mut reader = Reader::from_str(xml);
    reader.config_mut().trim_text(false);
    reader.config_mut().check_end_names = false;

    let mut root_tag: Option<String> = None;
    let mut active_mods_list: Vec<String> = Vec::new();
    let mut ids_list: Vec<String> = Vec::new();
    let mut names_list: Vec<String> = Vec::new();
    let mut steam_ids_list: Vec<String> = Vec::new();
    let mut meta_hints: HashMap<String, ImportedMetaHint> = HashMap::new();

    // Builder for <modsMeta><li>...</li></modsMeta>
    let mut cur_meta_pkg = String::new();
    let mut cur_meta_name: Option<String> = None;
    let mut cur_meta_ws: Option<String> = None;
    let mut in_mods_meta_li = false;

    let mut tag_stack: Vec<String> = Vec::new();
    let mut text_stack: Vec<String> = Vec::new();

    loop {
        match reader.read_event() {
            Ok(Event::Start(e)) => {
                let tag = String::from_utf8_lossy(e.name().as_ref()).to_lowercase();
                if root_tag.is_none() {
                    root_tag = Some(tag.clone());
                }
                if tag == "li" && tag_stack.last().map(String::as_str) == Some("modsmeta") {
                    in_mods_meta_li = true;
                    cur_meta_pkg.clear();
                    cur_meta_name = None;
                    cur_meta_ws = None;
                }
                tag_stack.push(tag);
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
            Ok(Event::End(e)) => {
                let end_tag = String::from_utf8_lossy(e.name().as_ref()).to_lowercase();
                if let Some(pos) = tag_stack.iter().rposition(|t| t == &end_tag) {
                    tag_stack.truncate(pos + 1);
                    text_stack.truncate(pos + 1);
                } else {
                    continue;
                }

                let current_tag = tag_stack.pop().unwrap_or_default();
                let raw_text = text_stack.pop().unwrap_or_default();
                let trimmed = raw_text.trim();
                let parent = tag_stack.last().map(String::as_str);

                if in_mods_meta_li {
                    if current_tag == "li" && parent == Some("modsmeta") {
                        in_mods_meta_li = false;
                        if !cur_meta_pkg.is_empty() {
                            let entry = meta_hints.entry(cur_meta_pkg.clone()).or_default();
                            if entry.name.is_none() {
                                entry.name = cur_meta_name.take();
                            }
                            if entry.workshop_id.is_none() {
                                entry.workshop_id = cur_meta_ws.take();
                            }
                        }
                        continue;
                    } else if parent == Some("li") && !trimmed.is_empty() {
                        match current_tag.as_str() {
                            "packageid" => cur_meta_pkg = trimmed.to_lowercase(),
                            "name" => cur_meta_name = Some(trimmed.to_string()),
                            "steamworkshopid" | "steamid" | "publishedfileid" => {
                                cur_meta_ws = clean_workshop_id_hint(trimmed);
                            }
                            _ => {}
                        }
                        continue;
                    }
                }

                if current_tag == "li" {
                    match parent {
                        Some("activemods") if !trimmed.is_empty() => {
                            active_mods_list.push(trimmed.to_lowercase());
                        }
                        Some("ids") if !trimmed.is_empty() => {
                            ids_list.push(trimmed.to_lowercase());
                        }
                        Some("names") => {
                            names_list.push(trimmed.to_string());
                        }
                        Some("steamworkshopids") | Some("publishedfileids") => {
                            steam_ids_list.push(trimmed.to_string());
                        }
                        _ => {}
                    }
                }
            }
            Ok(Event::Eof) => break,
            Ok(_) => {}
            Err(err) => {
                return Err(AppError::Xml(tr!(
                    "İçe aktarılan XML mod listesi okunamadı: {}",
                    "Failed to parse imported XML mod list: {}",
                    err
                )));
            }
        }
    }

    // Merge positional RimPy <names> and <steamWorkshopIds> hints matching <ids>
    for (idx, pkg) in ids_list.iter().enumerate() {
        let entry = meta_hints.entry(pkg.clone()).or_default();
        if entry.name.is_none() {
            if let Some(name) = names_list.get(idx).map(|s| s.trim()).filter(|s| !s.is_empty()) {
                entry.name = Some(name.to_string());
            }
        }
        if entry.workshop_id.is_none() {
            if let Some(ws) = steam_ids_list
                .get(idx)
                .and_then(|s| clean_workshop_id_hint(s))
            {
                entry.workshop_id = Some(ws);
            }
        }
    }

    let source_format = match root_tag.as_deref() {
        Some("savedmodlist") | Some("modlist") => ImportSourceFormat::Rimpy,
        Some("modsconfigdata") => {
            if !ids_list.is_empty() || !names_list.is_empty() || !meta_hints.is_empty() {
                ImportSourceFormat::Rimpy
            } else {
                ImportSourceFormat::ModsConfig
            }
        }
        _ => {
            if !ids_list.is_empty() {
                ImportSourceFormat::Rimpy
            } else if !active_mods_list.is_empty() {
                ImportSourceFormat::ModsConfig
            } else {
                ImportSourceFormat::Unknown
            }
        }
    };

    let raw_ids = if !active_mods_list.is_empty() {
        active_mods_list
    } else {
        ids_list
    };

    let active_ids = normalize_active_ids(&raw_ids);
    if active_ids.is_empty() {
        return Err(AppError::Xml(
            tr!(
                "İçe aktarılan XML dosyasında aktif mod (<activeMods> veya <ids>) bulunamadı.",
                "No active mods (<activeMods> or <ids>) were found in the imported XML file.",
            ),
        ));
    }

    let installed_pkgs: HashSet<String> = scanned_mods
        .iter()
        .map(|m| m.package_id.to_lowercase())
        .collect();

    let missing_mods: Vec<MissingModEntry> = active_ids
        .iter()
        .filter(|id| !is_installed_id(id, &installed_pkgs))
        .map(|id| {
            let hint = meta_hints.get(id);
            MissingModEntry {
                package_id: id.clone(),
                workshop_id: hint.and_then(|h| h.workshop_id.clone()),
                name: hint.and_then(|h| h.name.clone()),
            }
        })
        .collect();

    Ok(ImportModListResult {
        active_ids,
        missing_mods,
        source_format,
    })
}

/// Streams a RimWorld `.rws` save file using `quick-xml::Reader::from_file` and stops
/// immediately on `</meta>` so even 50–100 MB save files parse in milliseconds.
/// Extracts `<meta><modIds><li>...</li></modIds><modNames><li>...</li></modNames></meta>`
/// case-insensitively and cross-references `scanned_mods` to populate `missing_mods`.
pub fn import_mod_list_from_rws_save(
    file_path: &Path,
    scanned_mods: &[ModMetadata],
) -> Result<ImportModListResult, AppError> {
    if !file_path.is_file() {
        return Err(AppError::PathNotFound(tr!(
            "Kayıt dosyası bulunamadı: {}",
            "Save file not found: {}",
            file_path.display()
        )));
    }

    let mut reader = Reader::from_file(file_path)?;
    reader.config_mut().trim_text(false);
    reader.config_mut().check_end_names = false;

    let mut buf: Vec<u8> = Vec::with_capacity(8192);
    let mut tag_stack: Vec<String> = Vec::new();
    let mut text_stack: Vec<String> = Vec::new();
    let mut in_meta = false;

    let mut raw_mod_ids: Vec<String> = Vec::new();
    let mut raw_mod_names: Vec<String> = Vec::new();

    loop {
        buf.clear();
        match reader.read_event_into(&mut buf) {
            Ok(Event::Start(e)) => {
                let tag = String::from_utf8_lossy(e.name().as_ref()).to_lowercase();
                if tag == "meta" {
                    in_meta = true;
                }
                tag_stack.push(tag);
                text_stack.push(String::new());
            }
            Ok(Event::Text(e)) => {
                if in_meta {
                    if let Some(tbuf) = text_stack.last_mut() {
                        let decoded = e
                            .unescape()
                            .map(|s| s.into_owned())
                            .unwrap_or_else(|_| String::from_utf8_lossy(e.as_ref()).into_owned());
                        tbuf.push_str(&decoded);
                    }
                }
            }
            Ok(Event::CData(e)) => {
                if in_meta {
                    if let Some(tbuf) = text_stack.last_mut() {
                        tbuf.push_str(&String::from_utf8_lossy(e.as_ref()));
                    }
                }
            }
            Ok(Event::End(e)) => {
                let end_tag = String::from_utf8_lossy(e.name().as_ref()).to_lowercase();
                if let Some(pos) = tag_stack.iter().rposition(|t| t == &end_tag) {
                    tag_stack.truncate(pos + 1);
                    text_stack.truncate(pos + 1);
                } else {
                    continue;
                }

                let current_tag = tag_stack.pop().unwrap_or_default();
                let raw_text = text_stack.pop().unwrap_or_default();
                let trimmed = raw_text.trim();
                let parent = tag_stack.last().map(String::as_str);

                if in_meta && current_tag == "li" {
                    match parent {
                        Some("modids") if !trimmed.is_empty() => {
                            raw_mod_ids.push(trimmed.to_lowercase());
                        }
                        Some("modnames") => {
                            raw_mod_names.push(trimmed.to_string());
                        }
                        _ => {}
                    }
                }

                if current_tag == "meta" {
                    // Stop streaming immediately — never read the rest of the save file!
                    break;
                }
            }
            Ok(Event::Eof) => break,
            Ok(_) => {}
            Err(err) => {
                return Err(AppError::Xml(tr!(
                    ".rws kaydının bilgileri okunamadı: {}",
                    "Failed to parse .rws save metadata: {}",
                    err
                )));
            }
        }
    }

    let mut name_hints: HashMap<String, String> = HashMap::new();
    for (idx, pkg) in raw_mod_ids.iter().enumerate() {
        if let Some(name) = raw_mod_names
            .get(idx)
            .map(|s| s.trim())
            .filter(|s| !s.is_empty())
        {
            name_hints.entry(pkg.clone()).or_insert_with(|| name.to_string());
        }
    }

    let active_ids = normalize_active_ids(&raw_mod_ids);
    if active_ids.is_empty() {
        return Err(AppError::Xml(
            tr!(
                ".rws kaydında <meta><modIds> bilgisi bulunamadı.",
                "No <meta><modIds> entries were found in the .rws save file.",
            ),
        ));
    }

    let installed_pkgs: HashSet<String> = scanned_mods
        .iter()
        .map(|m| m.package_id.to_lowercase())
        .collect();

    let missing_mods: Vec<MissingModEntry> = active_ids
        .iter()
        .filter(|id| !is_installed_id(id, &installed_pkgs))
        .map(|id| MissingModEntry {
            package_id: id.clone(),
            workshop_id: None,
            name: name_hints.get(id).cloned(),
        })
        .collect();

    Ok(ImportModListResult {
        active_ids,
        missing_mods,
        source_format: ImportSourceFormat::ModsConfig,
    })
}

/// Exports a clean RimWorld/RimPy-compatible `<ModsConfigData>` XML file atomically.
pub fn export_mod_list_xml(
    dest_path: &Path,
    active_ids: &[String],
    version: &str,
    known_expansions: &[String],
) -> Result<(), AppError> {
    let normalized_active = normalize_active_ids(active_ids);
    let normalized_expansions = normalize_active_ids(known_expansions);

    let mut writer = Writer::new_with_indent(Vec::new(), b' ', 2);
    writer.write_event(Event::Decl(BytesDecl::new("1.0", Some("utf-8"), None)))?;
    writer.get_mut().push(b'\n');

    writer.write_event(Event::Start(BytesStart::new("ModsConfigData")))?;

    writer.write_event(Event::Start(BytesStart::new("version")))?;
    writer.write_event(Event::Text(BytesText::new(version.trim())))?;
    writer.write_event(Event::End(BytesEnd::new("version")))?;

    writer.write_event(Event::Start(BytesStart::new("activeMods")))?;
    for id in &normalized_active {
        writer.write_event(Event::Start(BytesStart::new("li")))?;
        writer.write_event(Event::Text(BytesText::new(id)))?;
        writer.write_event(Event::End(BytesEnd::new("li")))?;
    }
    writer.write_event(Event::End(BytesEnd::new("activeMods")))?;

    writer.write_event(Event::Start(BytesStart::new("knownExpansions")))?;
    for exp in &normalized_expansions {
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

    atomic_write_bytes(dest_path, &out)
}

/// Formats an active mod list as plain text (`"text"`) or Markdown (`"markdown"`).
pub fn format_mod_list(
    active_ids: &[String],
    scanned_mods: &[ModMetadata],
    format: &str,
) -> String {
    let normalized = normalize_active_ids(active_ids);
    let mut mod_map: HashMap<String, &ModMetadata> = HashMap::new();
    for m in scanned_mods {
        mod_map.entry(m.package_id.to_lowercase()).or_insert(m);
    }

    let is_markdown = format.eq_ignore_ascii_case("markdown") || format.eq_ignore_ascii_case("md");
    let mut lines = Vec::with_capacity(normalized.len());

    for (idx, pkg_id) in normalized.iter().enumerate() {
        let num = idx + 1;
        let meta = mod_map.get(pkg_id).copied();
        let name = meta
            .map(|m| m.name.as_str())
            .filter(|s| !s.is_empty())
            .unwrap_or(pkg_id.as_str());
        let ws_url = meta
            .and_then(|m| m.published_file_id.as_deref())
            .filter(|id| !id.trim().is_empty())
            .map(|id| format!("https://steamcommunity.com/sharedfiles/filedetails/?id={}", id));

        let line = if is_markdown {
            match ws_url {
                Some(url) => format!("{}. [{}]({}) (`{}`)", num, name, url, pkg_id),
                None => format!("{}. **{}** (`{}`)", num, name, pkg_id),
            }
        } else {
            match ws_url {
                Some(url) => format!("{}. {} ({}) - {}", num, name, pkg_id, url),
                None => format!("{}. {} ({})", num, name, pkg_id),
            }
        };
        lines.push(line);
    }

    lines.join("\n")
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::ModSource;
    use tempfile::TempDir;

    fn make_mod(pkg: &str, name: &str, pfid: Option<&str>) -> ModMetadata {
        ModMetadata {
            uid: format!("/mods/{}", pkg),
            package_id: pkg.to_lowercase(),
            name: name.to_string(),
            author: "Tester".to_string(),
            description: String::new(),
            path: format!("/mods/{}", pkg),
            source: ModSource::Local,
            supported_versions: vec!["1.5".to_string()],
            published_file_id: pfid.map(String::from),
            preview_image_path: None,
            dependencies: Vec::new(),
            load_after: Vec::new(),
            load_before: Vec::new(),
            force_load_after: Vec::new(),
            force_load_before: Vec::new(),
            incompatible_with: Vec::new(),
            warnings: Vec::new(),
            downloaded_at: None,
        }
    }

    #[test]
    fn test_profile_crud_roundtrip() {
        let tmp = TempDir::new().unwrap();
        let path = tmp.path().join("profiles.json");

        assert!(list_profiles(&path).unwrap().is_empty());

        let created = save_profile(
            &path,
            None,
            "Medieval Run".to_string(),
            Some("Low tech pack".to_string()),
            vec!["Ludeon.RimWorld".to_string(), "Brrainz.Harmony".to_string()],
        )
        .unwrap();
        assert_eq!(created.name, "Medieval Run");
        assert_eq!(created.active_ids, vec!["ludeon.rimworld", "brrainz.harmony"]);

        let updated = save_profile(
            &path,
            Some(created.id.clone()),
            "Medieval Run v2".to_string(),
            None,
            vec!["ludeon.rimworld".to_string()],
        )
        .unwrap();
        assert_eq!(updated.id, created.id);
        assert_eq!(updated.created_at, created.created_at);
        assert_eq!(updated.name, "Medieval Run v2");
        assert_eq!(updated.active_ids, vec!["ludeon.rimworld"]);

        let listed = list_profiles(&path).unwrap();
        assert_eq!(listed.len(), 1);
        assert_eq!(listed[0].name, "Medieval Run v2");

        delete_profile(&path, &created.id).unwrap();
        assert!(list_profiles(&path).unwrap().is_empty());
    }

    #[test]
    fn test_import_mods_config_and_rimpy_xml_with_missing_mods() {
        let scanned = vec![
            make_mod("ludeon.rimworld", "Core", None),
            make_mod("brrainz.harmony", "Harmony", Some("2009463077")),
        ];

        let mods_config_xml = r#"<?xml version="1.0" encoding="utf-8"?>
<ModsConfigData>
  <version>1.5.4104</version>
  <activeMods>
    <li>Ludeon.RimWorld</li>
    <li>Brrainz.Harmony</li>
    <li>Missing.Mod</li>
  </activeMods>
</ModsConfigData>"#;

        let res1 = import_mod_list_from_xml(mods_config_xml, &scanned).unwrap();
        assert_eq!(res1.source_format, ImportSourceFormat::ModsConfig);
        assert_eq!(
            res1.active_ids,
            vec!["ludeon.rimworld", "brrainz.harmony", "missing.mod"]
        );
        assert_eq!(res1.missing_mods.len(), 1);
        assert_eq!(res1.missing_mods[0].package_id, "missing.mod");

        let rimpy_xml = r#"<?xml version="1.0" encoding="utf-8"?>
<savedModList>
  <meta>
    <gameVersion>1.5.4104</gameVersion>
  </meta>
  <modList>
    <ids>
      <li>brrainz.harmony</li>
      <li>ludeon.rimworld</li>
      <li>krkr.rocketman</li>
    </ids>
    <names>
      <li>Harmony</li>
      <li>Core</li>
      <li>RocketMan</li>
    </names>
    <steamWorkshopIds>
      <li>2009463077</li>
      <li>0</li>
      <li>2479389928</li>
    </steamWorkshopIds>
  </modList>
</savedModList>"#;

        let res2 = import_mod_list_from_xml(rimpy_xml, &scanned).unwrap();
        assert_eq!(res2.source_format, ImportSourceFormat::Rimpy);
        assert_eq!(
            res2.active_ids,
            vec!["brrainz.harmony", "ludeon.rimworld", "krkr.rocketman"]
        );
        assert_eq!(res2.missing_mods.len(), 1);
        assert_eq!(res2.missing_mods[0].package_id, "krkr.rocketman");
        assert_eq!(res2.missing_mods[0].name.as_deref(), Some("RocketMan"));
        assert_eq!(
            res2.missing_mods[0].workshop_id.as_deref(),
            Some("2479389928")
        );
    }

    #[test]
    fn test_format_mod_list_text_and_markdown_and_export() {
        let scanned = vec![
            make_mod("brrainz.harmony", "Harmony", Some("2009463077")),
            make_mod("ludeon.rimworld", "Core", None),
        ];
        let active = vec!["brrainz.harmony".to_string(), "ludeon.rimworld".to_string()];

        let md = format_mod_list(&active, &scanned, "markdown");
        assert!(md.contains("1. [Harmony](https://steamcommunity.com/sharedfiles/filedetails/?id=2009463077) (`brrainz.harmony`)"));
        assert!(md.contains("2. **Core** (`ludeon.rimworld`)"));

        let txt = format_mod_list(&active, &scanned, "text");
        assert!(txt.contains("1. Harmony (brrainz.harmony) - https://steamcommunity.com/sharedfiles/filedetails/?id=2009463077"));
        assert!(txt.contains("2. Core (ludeon.rimworld)"));

        let tmp = TempDir::new().unwrap();
        let export_path = tmp.path().join("exported.xml");
        export_mod_list_xml(&export_path, &active, "1.5.4104", &["ludeon.rimworld.royalty".to_string()]).unwrap();
        let exported_xml = std::fs::read_to_string(&export_path).unwrap();
        let reimported = import_mod_list_from_xml(&exported_xml, &scanned).unwrap();
        assert_eq!(reimported.active_ids, active);
    }

    #[test]
    fn test_streaming_rws_save_import_stops_at_meta_and_detects_missing() {
        let tmp = TempDir::new().unwrap();
        let save_path = tmp.path().join("Colony.rws");

        // Include deliberately huge/malformed trailing data after </meta> to prove streaming
        // early exit never parses past </meta>
        let mut rws = String::from(
            r#"<?xml version="1.0" encoding="utf-8"?>
<savegame>
  <meta>
    <gameVersion>1.5.4104 rev435</gameVersion>
    <modIds>
      <li>Ludeon.RimWorld</li>
      <li>brrainz.harmony</li>
      <li>oskar.vanillafurniture</li>
    </modIds>
    <modNames>
      <li>Core</li>
      <li>Harmony</li>
      <li>Vanilla Furniture Expanded</li>
    </modNames>
  </meta>
  <game><unclosed_garbage_that_would_fail_if_read"#,
        );
        rws.push_str(&"X".repeat(256 * 1024));
        std::fs::write(&save_path, &rws).unwrap();

        let scanned = vec![
            make_mod("ludeon.rimworld", "Core", None),
            make_mod("brrainz.harmony", "Harmony", Some("2009463077")),
        ];

        let res = import_mod_list_from_rws_save(&save_path, &scanned).unwrap();
        assert_eq!(
            res.active_ids,
            vec!["ludeon.rimworld", "brrainz.harmony", "oskar.vanillafurniture"]
        );
        assert_eq!(res.missing_mods.len(), 1);
        assert_eq!(res.missing_mods[0].package_id, "oskar.vanillafurniture");
        assert_eq!(
            res.missing_mods[0].name.as_deref(),
            Some("Vanilla Furniture Expanded")
        );
    }
}
