use crate::tr;
use std::collections::HashSet;
use std::path::{Path, PathBuf};

use quick_xml::events::Event;
use quick_xml::Reader;
use serde::Deserialize;

use crate::core::paths::{clean_path_string, normalize_major_minor, normalize_uid_path};
use crate::models::{ModDependency, ModMetadata, ModParseWarning, ModSource};

#[derive(Debug, Deserialize)]
struct RimRustMeta {
    #[serde(rename = "downloadedAt")]
    downloaded_at: Option<u64>,
}

#[derive(Debug, Default)]
struct DependencyBuilder {
    package_id: String,
    display_name: Option<String>,
    steam_workshop_url: Option<String>,
    download_url: Option<String>,
}

/// Finds a direct child entry in `dir` matching `target_name` case-insensitively.
fn find_child_case_insensitive(dir: &Path, target_name: &str) -> Option<PathBuf> {
    let direct = dir.join(target_name);
    if direct.exists() {
        return Some(direct);
    }

    let entries = std::fs::read_dir(dir).ok()?;
    for entry in entries.flatten() {
        let name = entry.file_name();
        if name.to_string_lossy().eq_ignore_ascii_case(target_name) {
            return Some(entry.path());
        }
    }
    None
}

/// Sanitizes a folder name so it can be used safely in a synthetic fallback `packageId`.
fn sanitize_folder_name(name: &str) -> String {
    let mut sanitized = String::with_capacity(name.len());
    let mut prev_underscore = false;

    for ch in name.chars() {
        if ch.is_ascii_alphanumeric() {
            sanitized.push(ch.to_ascii_lowercase());
            prev_underscore = false;
        } else if !prev_underscore {
            sanitized.push('_');
            prev_underscore = true;
        }
    }

    let trimmed = sanitized.trim_matches('_');
    if trimmed.is_empty() {
        "mod".to_string()
    } else {
        trimmed.to_string()
    }
}

fn push_unique_lower(vec: &mut Vec<String>, seen: &mut HashSet<String>, value: &str) {
    let lower = value.trim().to_lowercase();
    if !lower.is_empty() && seen.insert(lower.clone()) {
        vec.push(lower);
    }
}

fn push_unique_trimmed(vec: &mut Vec<String>, seen: &mut HashSet<String>, value: &str) {
    let trimmed = value.trim();
    if !trimmed.is_empty() && seen.insert(trimmed.to_lowercase()) {
        vec.push(trimmed.to_string());
    }
}

fn merge_dependency(deps: &mut Vec<ModDependency>, incoming: ModDependency) {
    let pkg = incoming.package_id.trim().to_lowercase();
    if pkg.is_empty() {
        return;
    }

    if let Some(existing) = deps.iter_mut().find(|d| d.package_id == pkg) {
        if existing.display_name.is_none() {
            existing.display_name = incoming.display_name;
        }
        if existing.steam_workshop_url.is_none() {
            existing.steam_workshop_url = incoming.steam_workshop_url;
        }
        if existing.download_url.is_none() {
            existing.download_url = incoming.download_url;
        }
    } else {
        deps.push(ModDependency {
            package_id: pkg,
            display_name: incoming.display_name,
            steam_workshop_url: incoming.steam_workshop_url,
            download_url: incoming.download_url,
        });
    }
}

fn read_published_file_id(about_dir: Option<&Path>, mod_dir: &Path, source: ModSource) -> Option<String> {
    if let Some(about) = about_dir {
        if let Some(pfid_path) = find_child_case_insensitive(about, "PublishedFileId.txt") {
            if let Ok(content) = std::fs::read_to_string(&pfid_path) {
                let cleaned = content.trim_start_matches('\u{feff}').trim();
                if !cleaned.is_empty() && cleaned.chars().all(|c| c.is_ascii_digit()) {
                    return Some(cleaned.to_string());
                }
            }
        }
    }

    if source == ModSource::Workshop {
        if let Some(folder_name) = mod_dir.file_name().and_then(|s| s.to_str()) {
            let trimmed = folder_name.trim();
            if !trimmed.is_empty() && trimmed.chars().all(|c| c.is_ascii_digit()) {
                return Some(trimmed.to_string());
            }
        }
    }

    None
}

fn find_preview_image(about_dir: Option<&Path>) -> Option<String> {
    let about = about_dir?;
    for candidate in ["Preview.png", "Preview.jpg", "Preview.jpeg"] {
        if let Some(found) = find_child_case_insensitive(about, candidate) {
            if found.is_file() {
                return Some(clean_path_string(&found));
            }
        }
    }
    None
}

fn read_rimrust_meta(mod_dir: &Path) -> Option<u64> {
    let meta_path = mod_dir.join(".rimrust_meta.json");
    let content = std::fs::read_to_string(meta_path).ok()?;
    let meta: RimRustMeta = serde_json::from_str(&content).ok()?;
    meta.downloaded_at
}

/// Parses a single RimWorld mod directory tolerantly. Never fails or panics on malformed
/// or missing `About.xml`; instead emits `ModParseWarning` entries and synthesizes fallbacks.
pub fn parse_mod_dir(mod_dir: &Path, source: ModSource, game_version: &str) -> ModMetadata {
    let folder_name = mod_dir
        .file_name()
        .map(|s| s.to_string_lossy().into_owned())
        .filter(|s| !s.is_empty())
        .unwrap_or_else(|| "UnknownMod".to_string());

    let uid = normalize_uid_path(mod_dir);
    let path_str = clean_path_string(mod_dir);
    let target_major_minor = normalize_major_minor(game_version);

    let about_dir = find_child_case_insensitive(mod_dir, "About").filter(|p| p.is_dir());
    let about_xml = about_dir
        .as_deref()
        .and_then(|dir| find_child_case_insensitive(dir, "About.xml"))
        .filter(|p| p.is_file());

    let published_file_id = read_published_file_id(about_dir.as_deref(), mod_dir, source);
    let preview_image_path = find_preview_image(about_dir.as_deref());
    let downloaded_at = read_rimrust_meta(mod_dir);

    let mut warnings: Vec<ModParseWarning> = Vec::new();

    let Some(about_xml_path) = about_xml else {
        warnings.push(ModParseWarning {
            code: "MissingAboutXml".to_string(),
            message: tr!(
                "'{}' klasöründe About/About.xml bulunamadı",
                "About/About.xml was not found in '{}'",
                folder_name
            ),
        });
        return ModMetadata {
            uid,
            package_id: format!("unknown.{}", sanitize_folder_name(&folder_name)),
            name: folder_name,
            author: "Unknown".to_string(),
            description: String::new(),
            path: path_str,
            source,
            supported_versions: Vec::new(),
            published_file_id,
            preview_image_path,
            dependencies: Vec::new(),
            load_after: Vec::new(),
            load_before: Vec::new(),
            force_load_after: Vec::new(),
            force_load_before: Vec::new(),
            incompatible_with: Vec::new(),
            warnings,
            downloaded_at,
        };
    };

    let raw_bytes = match std::fs::read(&about_xml_path) {
        Ok(bytes) => bytes,
        Err(err) => {
            warnings.push(ModParseWarning {
                code: "MalformedXml".to_string(),
                message: tr!("About.xml okunamadı: {}", "Failed to read About.xml: {}", err),
            });
            return ModMetadata {
                uid,
                package_id: format!("unknown.{}", sanitize_folder_name(&folder_name)),
                name: folder_name,
                author: "Unknown".to_string(),
                description: String::new(),
                path: path_str,
                source,
                supported_versions: Vec::new(),
                published_file_id,
                preview_image_path,
                dependencies: Vec::new(),
                load_after: Vec::new(),
                load_before: Vec::new(),
                force_load_after: Vec::new(),
                force_load_before: Vec::new(),
                incompatible_with: Vec::new(),
                warnings,
                downloaded_at,
            };
        }
    };

    let content_lossy = String::from_utf8_lossy(&raw_bytes);
    let xml_str = content_lossy.strip_prefix('\u{feff}').unwrap_or(&content_lossy);

    parse_about_xml_str(
        xml_str,
        uid,
        path_str,
        folder_name,
        source,
        &target_major_minor,
        published_file_id,
        preview_image_path,
        downloaded_at,
        warnings,
    )
}

#[allow(clippy::too_many_arguments)]
fn parse_about_xml_str(
    xml_str: &str,
    uid: String,
    path_str: String,
    folder_name: String,
    source: ModSource,
    target_major_minor: &str,
    published_file_id: Option<String>,
    preview_image_path: Option<String>,
    downloaded_at: Option<u64>,
    mut warnings: Vec<ModParseWarning>,
) -> ModMetadata {
    let mut reader = Reader::from_str(xml_str);
    reader.config_mut().trim_text(false);
    // Do not reject tag name case mismatches like <PackageId>...</packageId>;
    // we validate structural mismatch case-insensitively ourselves.
    reader.config_mut().check_end_names = false;

    let mut name = String::new();
    let mut author = String::new();
    let mut authors_list: Vec<String> = Vec::new();
    let mut package_id = String::new();
    let mut description = String::new();

    let mut supported_versions: Vec<String> = Vec::new();
    let mut supported_seen: HashSet<String> = HashSet::new();

    let mut dependencies: Vec<ModDependency> = Vec::new();

    let mut load_after: Vec<String> = Vec::new();
    let mut load_after_seen: HashSet<String> = HashSet::new();

    let mut load_before: Vec<String> = Vec::new();
    let mut load_before_seen: HashSet<String> = HashSet::new();

    let mut force_load_after: Vec<String> = Vec::new();
    let mut force_load_after_seen: HashSet<String> = HashSet::new();

    let mut force_load_before: Vec<String> = Vec::new();
    let mut force_load_before_seen: HashSet<String> = HashSet::new();

    let mut incompatible_with: Vec<String> = Vec::new();
    let mut incompatible_seen: HashSet<String> = HashSet::new();

    let mut tag_stack: Vec<String> = Vec::new();
    let mut text_stack: Vec<String> = Vec::new();
    let mut current_dep: Option<DependencyBuilder> = None;
    let mut malformed_recorded = false;

    let mut record_malformed = |msg: String, warnings: &mut Vec<ModParseWarning>| {
        if !malformed_recorded {
            malformed_recorded = true;
            warnings.push(ModParseWarning {
                code: "MalformedXml".to_string(),
                message: msg,
            });
        }
    };

    loop {
        match reader.read_event() {
            Ok(Event::Start(e)) => {
                let tag = String::from_utf8_lossy(e.name().as_ref()).to_lowercase();

                // Detect opening <li> inside <modDependencies> or matching <modDependenciesByVersion>/<ver>
                if tag == "li" && is_in_active_mod_dependencies(&tag_stack, target_major_minor) {
                    current_dep = Some(DependencyBuilder::default());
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

                // Find matching open tag from the top of the stack (case-insensitive)
                if let Some(pos) = tag_stack.iter().rposition(|t| t == &end_tag) {
                    if pos + 1 < tag_stack.len() {
                        record_malformed(
                            tr!(
                                "</{}> kapanmadan önce kapatılmamış XML etiketi var",
                                "Unclosed XML element(s) before closing </{}>",
                                end_tag
                            ),
                            &mut warnings,
                        );
                        tag_stack.truncate(pos + 1);
                        text_stack.truncate(pos + 1);
                    }
                } else {
                    record_malformed(
                        tr!(
                            "Beklenmeyen kapanış etiketi </{}>",
                            "Unexpected closing tag </{}>",
                            end_tag
                        ),
                        &mut warnings,
                    );
                    continue;
                }

                let current_tag = tag_stack.pop().unwrap_or_default();
                let raw_text = text_stack.pop().unwrap_or_default();
                let trimmed = raw_text.trim();

                // Handle dependency fields inside <modDependencies>/<li> or matching <modDependenciesByVersion>/<ver>/<li>
                if current_dep.is_some() {
                    if current_tag == "li"
                        && is_in_active_mod_dependencies(&tag_stack, target_major_minor)
                    {
                        if let Some(dep) = current_dep.take() {
                            if !dep.package_id.is_empty() {
                                merge_dependency(
                                    &mut dependencies,
                                    ModDependency {
                                        package_id: dep.package_id,
                                        display_name: dep.display_name,
                                        steam_workshop_url: dep.steam_workshop_url,
                                        download_url: dep.download_url,
                                    },
                                );
                            }
                        }
                        continue;
                    } else if tag_stack.last().map(String::as_str) == Some("li") {
                        if let Some(dep) = current_dep.as_mut() {
                            if !trimmed.is_empty() {
                                match current_tag.as_str() {
                                    "packageid" => dep.package_id = trimmed.to_lowercase(),
                                    "displayname" => dep.display_name = Some(trimmed.to_string()),
                                    "steamworkshopurl" => {
                                        dep.steam_workshop_url = Some(trimmed.to_string())
                                    }
                                    "downloadurl" => dep.download_url = Some(trimmed.to_string()),
                                    _ => {}
                                }
                            }
                        }
                        continue;
                    }
                }

                // Direct children of <ModMetaData> (or depth 1 if root wrapper omitted)
                let parent = tag_stack.last().map(String::as_str);
                let grandparent = if tag_stack.len() >= 2 {
                    Some(tag_stack[tag_stack.len() - 2].as_str())
                } else {
                    None
                };

                if matches!(parent, Some("modmetadata") | None) {
                    match current_tag.as_str() {
                        "name" if !trimmed.is_empty() => name = trimmed.to_string(),
                        "author" if !trimmed.is_empty() => author = trimmed.to_string(),
                        "packageid" if !trimmed.is_empty() => {
                            package_id = trimmed.to_lowercase();
                        }
                        "description" => description = raw_text.trim().to_string(),
                        _ => {}
                    }
                    continue;
                }

                if current_tag == "li" && !trimmed.is_empty() {
                    // Non-versioned lists directly under section tags
                    match parent {
                        Some("authors") => {
                            authors_list.push(trimmed.to_string());
                        }
                        Some("supportedversions") => {
                            push_unique_trimmed(&mut supported_versions, &mut supported_seen, trimmed);
                        }
                        Some("loadafter") => {
                            push_unique_lower(&mut load_after, &mut load_after_seen, trimmed);
                        }
                        Some("loadbefore") => {
                            push_unique_lower(&mut load_before, &mut load_before_seen, trimmed);
                        }
                        Some("forceloadafter") => {
                            push_unique_lower(
                                &mut force_load_after,
                                &mut force_load_after_seen,
                                trimmed,
                            );
                        }
                        Some("forceloadbefore") => {
                            push_unique_lower(
                                &mut force_load_before,
                                &mut force_load_before_seen,
                                trimmed,
                            );
                        }
                        Some("incompatiblewith") => {
                            push_unique_lower(
                                &mut incompatible_with,
                                &mut incompatible_seen,
                                trimmed,
                            );
                        }
                        Some(version_tag) => {
                            // Check *ByVersion blocks where grandparent is the *ByVersion tag
                            if version_matches(version_tag, target_major_minor) {
                                match grandparent {
                                    Some("loadafterbyversion") => {
                                        push_unique_lower(
                                            &mut load_after,
                                            &mut load_after_seen,
                                            trimmed,
                                        );
                                    }
                                    Some("loadbeforebyversion") => {
                                        push_unique_lower(
                                            &mut load_before,
                                            &mut load_before_seen,
                                            trimmed,
                                        );
                                    }
                                    Some("forceloadafterbyversion") => {
                                        push_unique_lower(
                                            &mut force_load_after,
                                            &mut force_load_after_seen,
                                            trimmed,
                                        );
                                    }
                                    Some("forceloadbeforebyversion") => {
                                        push_unique_lower(
                                            &mut force_load_before,
                                            &mut force_load_before_seen,
                                            trimmed,
                                        );
                                    }
                                    Some("incompatiblewithbyversion") => {
                                        push_unique_lower(
                                            &mut incompatible_with,
                                            &mut incompatible_seen,
                                            trimmed,
                                        );
                                    }
                                    _ => {}
                                }
                            }
                        }
                        None => {}
                    }
                }
            }
            Ok(Event::Eof) => {
                if !tag_stack.is_empty() {
                    record_malformed(
                        tr!(
                            "Dosya sonunda kapatılmamış XML etiketleri var: {:?}",
                            "Unclosed XML tags at end of file: {:?}",
                            tag_stack
                        ),
                        &mut warnings,
                    );
                }
                break;
            }
            Ok(_) => {}
            Err(err) => {
                record_malformed(
                    tr!(
                        "{}. konumda XML yazım hatası: {}",
                        "XML syntax error at position {}: {}",
                        reader.error_position(), err
                    ),
                    &mut warnings,
                );
                break;
            }
        }
    }

    if author.is_empty() && !authors_list.is_empty() {
        author = authors_list.join(", ");
    }
    if author.is_empty() {
        author = "Unknown".to_string();
    }

    if name.is_empty() {
        name = folder_name.clone();
    }

    if package_id.is_empty() {
        warnings.push(ModParseWarning {
            code: "MissingPackageId".to_string(),
            message: tr!(
                "'{}' modunun About.xml dosyasında <packageId> yok, geçici bir kimlik oluşturuldu",
                "About.xml for '{}' is missing <packageId>; synthesized fallback ID",
                name
            ),
        });
        package_id = format!("unknown.{}", sanitize_folder_name(&folder_name));
    }

    ModMetadata {
        uid,
        package_id,
        name,
        author,
        description,
        path: path_str,
        source,
        supported_versions,
        published_file_id,
        preview_image_path,
        dependencies,
        load_after,
        load_before,
        force_load_after,
        force_load_before,
        incompatible_with,
        warnings,
        downloaded_at,
    }
}

fn version_matches(tag_name: &str, target_major_minor: &str) -> bool {
    let trimmed = tag_name.trim().trim_start_matches(['v', 'V']);
    if !trimmed.chars().next().is_some_and(|c| c.is_ascii_digit()) {
        return false;
    }
    normalize_major_minor(tag_name) == target_major_minor
}

fn is_in_active_mod_dependencies(tag_stack: &[String], target_major_minor: &str) -> bool {
    match tag_stack.last().map(String::as_str) {
        Some("moddependencies") => true,
        Some(ver_tag) => {
            if tag_stack.len() >= 2
                && tag_stack[tag_stack.len() - 2] == "moddependenciesbyversion"
            {
                version_matches(ver_tag, target_major_minor)
            } else {
                false
            }
        }
        None => false,
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_case_insensitive_tags_and_authors_list() {
        let tmp = TempDir::new().unwrap();
        let mod_dir = tmp.path().join("CoolMod");
        let about_dir = mod_dir.join("About");
        std::fs::create_dir_all(&about_dir).unwrap();

        std::fs::write(
            about_dir.join("About.xml"),
            r#"<?xml version="1.0" encoding="utf-8"?>
<modmetadata>
  <NAME>Cool Mod</NAME>
  <Authors>
    <LI>Alice</LI>
    <li>Bob</li>
  </Authors>
  <PackageId>Alice.CoolMod</packageId>
  <Description>Guns & Ammo &amp; More</Description>
  <SupportedVersions>
    <li>1.4</li>
    <li>1.5</li>
  </SupportedVersions>
  <LoadAfter>
    <li>Brrainz.Harmony</li>
  </LoadAfter>
  <LoadBefore>
    <li>Some.OtherMod</li>
  </LoadBefore>
  <ForceLoadAfter>
    <li>Ludeon.RimWorld</li>
  </ForceLoadAfter>
  <ForceLoadBefore>
    <li>Late.Mod</li>
  </ForceLoadBefore>
  <IncompatibleWith>
    <li>Bad.Mod</li>
  </IncompatibleWith>
</modmetadata>"#,
        )
        .unwrap();
        std::fs::write(about_dir.join("PublishedFileId.txt"), "2009463077\n").unwrap();
        std::fs::write(about_dir.join("Preview.png"), b"fakepng").unwrap();
        std::fs::write(
            mod_dir.join(".rimrust_meta.json"),
            r#"{"downloadedAt": 1700000123}"#,
        )
        .unwrap();

        let meta = parse_mod_dir(&mod_dir, ModSource::Local, "1.5.4104");
        assert!(meta.warnings.is_empty(), "warnings: {:?}", meta.warnings);
        assert_eq!(meta.package_id, "alice.coolmod");
        assert_eq!(meta.name, "Cool Mod");
        assert_eq!(meta.author, "Alice, Bob");
        assert_eq!(meta.supported_versions, vec!["1.4", "1.5"]);
        assert_eq!(meta.load_after, vec!["brrainz.harmony"]);
        assert_eq!(meta.load_before, vec!["some.othermod"]);
        assert_eq!(meta.force_load_after, vec!["ludeon.rimworld"]);
        assert_eq!(meta.force_load_before, vec!["late.mod"]);
        assert_eq!(meta.incompatible_with, vec!["bad.mod"]);
        assert_eq!(meta.published_file_id.as_deref(), Some("2009463077"));
        assert!(meta
            .preview_image_path
            .as_deref()
            .is_some_and(|p| p.ends_with("Preview.png")));
        assert_eq!(meta.downloaded_at, Some(1700000123));
    }

    #[test]
    fn test_by_version_blocks_merge_only_matching_version() {
        let tmp = TempDir::new().unwrap();
        let mod_dir = tmp.path().join("VersionedMod");
        let about_dir = mod_dir.join("About");
        std::fs::create_dir_all(&about_dir).unwrap();

        std::fs::write(
            about_dir.join("About.xml"),
            r#"<?xml version="1.0" encoding="utf-8"?>
<ModMetaData>
  <name>Versioned Mod</name>
  <author>Dev</author>
  <packageId>Dev.Versioned</packageId>
  <modDependencies>
    <li>
      <packageId>Brrainz.Harmony</packageId>
      <displayName>Harmony</displayName>
      <steamWorkshopUrl>steam://url/CommunityFilePage/2009463077</steamWorkshopUrl>
    </li>
  </modDependencies>
  <modDependenciesByVersion>
    <v1.4>
      <li>
        <packageId>Old.Dep14</packageId>
        <displayName>Old 1.4 Dep</displayName>
      </li>
    </v1.4>
    <v1.5>
      <li>
        <packageId>UnlimitedHugs.HugsLib</packageId>
        <displayName>HugsLib</displayName>
        <downloadUrl>https://example.com/hugslib</downloadUrl>
      </li>
    </v1.5>
  </modDependenciesByVersion>
  <loadAfterByVersion>
    <v1.4>
      <li>Old.LoadAfter</li>
    </v1.4>
    <v1.5>
      <li>Ludeon.RimWorld.Biotech</li>
    </v1.5>
  </loadAfterByVersion>
  <loadBeforeByVersion>
    <1.5>
      <li>After.Me</li>
    </1.5>
  </loadBeforeByVersion>
  <forceLoadAfterByVersion>
    <v1.5>
      <li>Force.BeforeMe</li>
    </v1.5>
  </forceLoadAfterByVersion>
  <forceLoadBeforeByVersion>
    <v1.5>
      <li>Force.AfterMe</li>
    </v1.5>
  </forceLoadBeforeByVersion>
  <incompatibleWithByVersion>
    <v1.5>
      <li>Conflict.Mod15</li>
    </v1.5>
    <v1.4>
      <li>Conflict.Mod14</li>
    </v1.4>
  </incompatibleWithByVersion>
</ModMetaData>"#,
        )
        .unwrap();

        let meta = parse_mod_dir(&mod_dir, ModSource::Local, "1.5.4104 rev435");
        assert!(meta.warnings.is_empty());
        assert_eq!(meta.dependencies.len(), 2);
        assert_eq!(meta.dependencies[0].package_id, "brrainz.harmony");
        assert_eq!(meta.dependencies[1].package_id, "unlimitedhugs.hugslib");
        assert_eq!(
            meta.dependencies[1].download_url.as_deref(),
            Some("https://example.com/hugslib")
        );
        assert_eq!(meta.load_after, vec!["ludeon.rimworld.biotech"]);
        assert_eq!(meta.load_before, vec!["after.me"]);
        assert_eq!(meta.force_load_after, vec!["force.beforeme"]);
        assert_eq!(meta.force_load_before, vec!["force.afterme"]);
        assert_eq!(meta.incompatible_with, vec!["conflict.mod15"]);
    }

    #[test]
    fn test_malformed_xml_and_missing_package_id_never_crash() {
        let tmp = TempDir::new().unwrap();
        let mod_dir = tmp.path().join("Broken Mod!");
        let about_dir = mod_dir.join("About");
        std::fs::create_dir_all(&about_dir).unwrap();

        std::fs::write(
            about_dir.join("About.xml"),
            r#"<ModMetaData>
  <name>Broken XML Mod</name>
  <description>Unclosed tag here <unclosed>
</ModMetaData>"#,
        )
        .unwrap();

        let meta = parse_mod_dir(&mod_dir, ModSource::Local, "1.5");
        assert_eq!(meta.name, "Broken XML Mod");
        assert_eq!(meta.package_id, "unknown.broken_mod");
        assert!(meta.warnings.iter().any(|w| w.code == "MalformedXml"));
        assert!(meta.warnings.iter().any(|w| w.code == "MissingPackageId"));
    }

    #[test]
    fn test_missing_about_xml_synthesizes_fallback_and_workshop_id() {
        let tmp = TempDir::new().unwrap();
        let mod_dir = tmp.path().join("2999999999");
        std::fs::create_dir_all(&mod_dir).unwrap();

        let meta = parse_mod_dir(&mod_dir, ModSource::Workshop, "1.5");
        assert_eq!(meta.package_id, "unknown.2999999999");
        assert_eq!(meta.published_file_id.as_deref(), Some("2999999999"));
        assert!(meta.warnings.iter().any(|w| w.code == "MissingAboutXml"));
    }
}
