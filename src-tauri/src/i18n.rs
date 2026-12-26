//! Language of the messages that are created in the backend and shown in the UI.
//!
//! Errors about the app's own internals (poisoned locks, crashed workers) are English only.

use std::sync::atomic::{AtomicBool, Ordering};

static IS_TURKISH: AtomicBool = AtomicBool::new(false);

/// Every language other than `tr` falls back to English.
pub fn set_language(language: &str) {
    IS_TURKISH.store(is_turkish_code(language), Ordering::Relaxed);
}

pub fn is_turkish() -> bool {
    IS_TURKISH.load(Ordering::Relaxed)
}

fn is_turkish_code(language: &str) -> bool {
    language.trim().to_lowercase().starts_with("tr")
}

/// `tr!("Turkish {}", "English {}", args...)`: a `format!` in the current language.
#[macro_export]
macro_rules! tr {
    ($tr:literal, $en:literal $(, $arg:expr)* $(,)?) => {
        if $crate::i18n::is_turkish() {
            format!($tr $(, $arg)*)
        } else {
            format!($en $(, $arg)*)
        }
    };
}

#[cfg(test)]
mod tests {
    use super::*;

    // The language is global and tests run in parallel, so no test may switch it.
    #[test]
    fn only_turkish_codes_select_turkish() {
        assert!(is_turkish_code("tr"));
        assert!(is_turkish_code(" tr-TR "));
        assert!(!is_turkish_code("en"));
        assert!(!is_turkish_code(""));
    }

    #[test]
    fn messages_are_english_by_default() {
        assert_eq!(tr!("{} mod silindi", "{} mods deleted", 3), "3 mods deleted");
    }
}
