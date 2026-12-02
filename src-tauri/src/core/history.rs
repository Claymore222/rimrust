use std::collections::HashSet;
use std::fs::File;
use std::io::Write;
use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::core::mods_config::normalize_active_ids;
use crate::error::AppError;
use crate::models::ModListSnapshot;

pub const MAX_SNAPSHOTS: usize = 20;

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

/// Lists saved mod-list snapshots (newest first). Returns empty vec if history file doesn't exist.
pub fn list_snapshots(history_path: &Path) -> Result<Vec<ModListSnapshot>, AppError> {
    if !history_path.is_file() {
        return Ok(Vec::new());
    }

    let content = std::fs::read_to_string(history_path)?;
    let mut snapshots: Vec<ModListSnapshot> = serde_json::from_str(&content)?;
    snapshots.sort_by(|a, b| b.timestamp.cmp(&a.timestamp));
    Ok(snapshots)
}

/// Records a new mod-list snapshot atomically (capped at `MAX_SNAPSHOTS`, newest first).
/// If the most recent snapshot already has identical `active_ids`, updates its timestamp (and label
/// if provided) in place rather than inserting a duplicate entry.
pub fn record_snapshot(
    history_path: &Path,
    active_ids: &[String],
    label: Option<String>,
) -> Result<ModListSnapshot, AppError> {
    let normalized = normalize_active_ids(active_ids);
    let cleaned_label = label
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());
    let now = current_unix_seconds();

    let mut snapshots = list_snapshots(history_path).unwrap_or_default();

    let saved = if let Some(latest) = snapshots.first_mut() {
        if latest.active_ids == normalized {
            latest.timestamp = now;
            if cleaned_label.is_some() {
                latest.label = cleaned_label;
            }
            latest.clone()
        } else {
            let existing_ids: HashSet<String> = snapshots.iter().map(|s| s.id.clone()).collect();
            let mut seq = 1u64;
            let new_id = loop {
                let candidate = format!("snap-{}-{}", now, seq);
                if !existing_ids.contains(&candidate) {
                    break candidate;
                }
                seq += 1;
            };
            let snap = ModListSnapshot {
                id: new_id,
                timestamp: now,
                active_ids: normalized,
                label: cleaned_label,
            };
            snapshots.insert(0, snap.clone());
            snap
        }
    } else {
        let snap = ModListSnapshot {
            id: format!("snap-{}-1", now),
            timestamp: now,
            active_ids: normalized,
            label: cleaned_label,
        };
        snapshots.push(snap.clone());
        snap
    };

    snapshots.truncate(MAX_SNAPSHOTS);

    let bytes = serde_json::to_vec_pretty(&snapshots)?;
    atomic_write_bytes(history_path, &bytes)?;
    Ok(saved)
}

/// Deletes a snapshot entry by ID and saves atomically.
pub fn delete_snapshot(history_path: &Path, id: &str) -> Result<(), AppError> {
    if !history_path.is_file() {
        return Ok(());
    }

    let mut snapshots = list_snapshots(history_path)?;
    snapshots.retain(|s| s.id != id);
    let bytes = serde_json::to_vec_pretty(&snapshots)?;
    atomic_write_bytes(history_path, &bytes)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use tempfile::TempDir;

    #[test]
    fn test_history_record_dedup_cap_and_delete() {
        let tmp = TempDir::new().unwrap();
        let path = tmp.path().join("history.json");

        assert!(list_snapshots(&path).unwrap().is_empty());

        // Record first snapshot
        let s1 = record_snapshot(
            &path,
            &["Ludeon.RimWorld".to_string(), "Brrainz.Harmony".to_string()],
            Some("Initial".to_string()),
        )
        .unwrap();
        assert_eq!(s1.active_ids, vec!["ludeon.rimworld", "brrainz.harmony"]);
        assert_eq!(list_snapshots(&path).unwrap().len(), 1);

        // Recording identical active_ids deduplicates instead of creating a second entry
        let s1_dup = record_snapshot(
            &path,
            &["ludeon.rimworld".to_string(), "brrainz.harmony".to_string()],
            None,
        )
        .unwrap();
        assert_eq!(s1_dup.id, s1.id);
        assert_eq!(list_snapshots(&path).unwrap().len(), 1);

        // Record 25 distinct snapshots -> capped strictly at MAX_SNAPSHOTS (20)
        for i in 0..25usize {
            record_snapshot(
                &path,
                &["ludeon.rimworld".to_string(), format!("test.mod{}", i)],
                None,
            )
            .unwrap();
        }
        let all = list_snapshots(&path).unwrap();
        assert_eq!(all.len(), MAX_SNAPSHOTS);
        assert_eq!(all[0].active_ids, vec!["ludeon.rimworld", "test.mod24"]);

        // Delete newest snapshot
        let newest_id = all[0].id.clone();
        delete_snapshot(&path, &newest_id).unwrap();
        let after_del = list_snapshots(&path).unwrap();
        assert_eq!(after_del.len(), MAX_SNAPSHOTS - 1);
        assert!(after_del.iter().all(|s| s.id != newest_id));
    }
}
