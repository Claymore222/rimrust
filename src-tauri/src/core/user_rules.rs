use crate::tr;
use std::collections::HashSet;
use std::fs::File;
use std::io::Write;
use std::path::Path;
use std::time::{SystemTime, UNIX_EPOCH};

use crate::error::AppError;
use crate::models::{UserRuleKind, UserSortRule};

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

/// Loads all custom user sorting rules from `rules_path`. Returns empty vec if file doesn't exist.
pub fn load_user_rules(rules_path: &Path) -> Result<Vec<UserSortRule>, AppError> {
    if !rules_path.is_file() {
        return Ok(Vec::new());
    }

    let content = std::fs::read_to_string(rules_path)?;
    let mut rules: Vec<UserSortRule> = serde_json::from_str(&content)?;
    for rule in &mut rules {
        rule.package_id = rule.package_id.trim().to_lowercase();
        rule.target_package_id = rule
            .target_package_id
            .as_deref()
            .map(|s| s.trim().to_lowercase())
            .filter(|s| !s.is_empty());
    }
    Ok(rules)
}

/// Validates, normalizes, deduplicates, and atomically persists a custom user sorting rule.
pub fn save_user_rule(rules_path: &Path, rule: UserSortRule) -> Result<Vec<UserSortRule>, AppError> {
    let package_id = rule.package_id.trim().to_lowercase();
    if package_id.is_empty() {
        return Err(AppError::InvalidInput(
            tr!("Kuralın packageId alanı boş olamaz", "Rule packageId cannot be empty"),
        ));
    }

    let target_package_id = match rule.kind {
        UserRuleKind::LoadAfter | UserRuleKind::LoadBefore => {
            let target = rule
                .target_package_id
                .as_deref()
                .map(|s| s.trim().to_lowercase())
                .filter(|s| !s.is_empty())
                .ok_or_else(|| {
                    AppError::InvalidInput(
                        tr!(
                            "LoadAfter ve LoadBefore kuralları için hedef mod gerekli",
                            "LoadAfter and LoadBefore rules require a targetPackageId",
                        ),
                    )
                })?;
            if target == package_id {
                return Err(AppError::InvalidInput(
                    tr!(
                        "Bir modun kuralı kendisini hedef alamaz",
                        "A mod cannot have a sorting rule referencing itself",
                    ),
                ));
            }
            Some(target)
        }
        UserRuleKind::LoadTop | UserRuleKind::LoadBottom => None,
    };

    let comment = rule
        .comment
        .map(|s| s.trim().to_string())
        .filter(|s| !s.is_empty());

    let mut rules = load_user_rules(rules_path)?;

    // If an identical rule already exists (same package_id, kind, target_package_id), update its comment in place
    if let Some(existing) = rules.iter_mut().find(|r| {
        r.package_id == package_id
            && r.kind == rule.kind
            && r.target_package_id == target_package_id
    }) {
        existing.comment = comment;
    } else if !rule.id.trim().is_empty()
        && rules.iter().any(|r| r.id == rule.id.trim())
    {
        if let Some(existing) = rules.iter_mut().find(|r| r.id == rule.id.trim()) {
            existing.package_id = package_id;
            existing.kind = rule.kind;
            existing.target_package_id = target_package_id;
            existing.comment = comment;
        }
    } else {
        let now = current_unix_seconds();
        let existing_ids: HashSet<String> = rules.iter().map(|r| r.id.clone()).collect();
        let new_id = if !rule.id.trim().is_empty() && !existing_ids.contains(rule.id.trim()) {
            rule.id.trim().to_string()
        } else {
            let mut seq = 1u64;
            loop {
                let candidate = format!("rule-{}-{}", now, seq);
                if !existing_ids.contains(&candidate) {
                    break candidate;
                }
                seq += 1;
            }
        };

        rules.push(UserSortRule {
            id: new_id,
            package_id,
            kind: rule.kind,
            target_package_id,
            comment,
        });
    }

    let bytes = serde_json::to_vec_pretty(&rules)?;
    atomic_write_bytes(rules_path, &bytes)?;
    Ok(rules)
}

/// Deletes a custom user sorting rule by ID and saves atomically.
pub fn delete_user_rule(rules_path: &Path, id: &str) -> Result<Vec<UserSortRule>, AppError> {
    if !rules_path.is_file() {
        return Ok(Vec::new());
    }

    let mut rules = load_user_rules(rules_path)?;
    rules.retain(|r| r.id != id);
    let bytes = serde_json::to_vec_pretty(&rules)?;
    atomic_write_bytes(rules_path, &bytes)?;
    Ok(rules)
}
