import { create } from "zustand";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { ptBR } from "./ptBR";
import { ru } from "./ru";
import { zhCN } from "./zhCN";

export type Language =
  | "tr"
  | "en"
  | "es"
  | "pt-BR"
  | "de"
  | "fr"
  | "ru"
  | "zh-CN";

/** The Turkish text is the key. Adding a text without translations is a type error. */
export type MessageKey = keyof typeof en;

export interface LanguageOption {
  code: Language;
  label: string;
  locale: string;
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: "tr", label: "Türkçe", locale: "tr-TR" },
  { code: "en", label: "English", locale: "en-US" },
  { code: "es", label: "Español", locale: "es-ES" },
  { code: "pt-BR", label: "Português (Brasil)", locale: "pt-BR" },
  { code: "de", label: "Deutsch", locale: "de-DE" },
  { code: "fr", label: "Français", locale: "fr-FR" },
  { code: "ru", label: "Русский", locale: "ru-RU" },
  { code: "zh-CN", label: "简体中文", locale: "zh-CN" },
] as const;

const LOCALE_BY_LANGUAGE: Record<Language, string> = {
  tr: "tr-TR",
  en: "en-US",
  es: "es-ES",
  "pt-BR": "pt-BR",
  de: "de-DE",
  fr: "fr-FR",
  ru: "ru-RU",
  "zh-CN": "zh-CN",
};

const LABEL_BY_LANGUAGE: Record<Language, string> = {
  tr: "Türkçe",
  en: "English",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  de: "Deutsch",
  fr: "Français",
  ru: "Русский",
  "zh-CN": "简体中文",
};

const DICTIONARIES: Record<Exclude<Language, "tr">, Record<MessageKey, string>> =
  {
    en,
    es,
    "pt-BR": ptBR,
    de,
    fr,
    ru,
    "zh-CN": zhCN,
  };

const SPANISH_REGIONS = new Set([
  "ES",
  "MX",
  "AR",
  "CO",
  "CL",
  "PE",
  "VE",
  "EC",
  "UY",
  "PY",
  "BO",
  "CR",
  "GT",
  "DO",
  "PA",
  "SV",
  "HN",
  "NI",
  "CU",
  "PR",
]);
const PORTUGUESE_REGIONS = new Set(["BR", "PT"]);
const GERMAN_REGIONS = new Set(["DE", "AT", "CH", "LI"]);
const FRENCH_REGIONS = new Set(["FR", "BE", "LU", "MC"]);
const RUSSIAN_REGIONS = new Set(["RU", "BY", "KZ", "KG"]);
const CHINESE_REGIONS = new Set(["CN", "SG", "TW", "HK", "MO"]);

type MessageArg = string | number | null | undefined;

function matchPrimaryLanguage(tag: string): Language | null {
  const primary = tag.trim().replace(/_/g, "-").toLowerCase().split("-")[0];
  switch (primary) {
    case "tr":
      return "tr";
    case "en":
      return "en";
    case "es":
      return "es";
    case "pt":
      return "pt-BR";
    case "de":
      return "de";
    case "fr":
      return "fr";
    case "ru":
      return "ru";
    case "zh":
      return "zh-CN";
    default:
      return null;
  }
}

function matchRegionSubtag(tag: string): Language | null {
  const parts = tag.trim().replace(/_/g, "-").split("-").slice(1);
  const region = parts.find((p) => /^[a-zA-Z]{2}$/.test(p))?.toUpperCase();
  if (!region) return null;
  if (region === "TR") return "tr";
  if (PORTUGUESE_REGIONS.has(region)) return "pt-BR";
  if (SPANISH_REGIONS.has(region)) return "es";
  if (GERMAN_REGIONS.has(region)) return "de";
  if (FRENCH_REGIONS.has(region)) return "fr";
  if (RUSSIAN_REGIONS.has(region)) return "ru";
  if (CHINESE_REGIONS.has(region)) return "zh-CN";
  return null;
}

/** Normalizes a stored language code to a supported Language (or null if unrecognized). */
export function normalizeLanguage(
  raw: string | null | undefined,
): Language | null {
  if (!raw) return null;
  return matchPrimaryLanguage(raw);
}

/**
 * Resolves the best supported UI language from an ordered list of BCP-47 locale tags.
 * Checks primary language subtags first, then falls back to region subtags (e.g. `ca-ES` -> `es`),
 * and defaults to English.
 */
export function detectLanguageFromLocales(
  locales: readonly string[],
): Language {
  for (const tag of locales) {
    const byLang = matchPrimaryLanguage(tag);
    if (byLang) return byLang;
  }
  for (const tag of locales) {
    const byRegion = matchRegionSubtag(tag);
    if (byRegion) return byRegion;
  }
  return "en";
}

export function getSystemLanguage(): Language {
  const candidates: string[] = [];
  if (typeof navigator !== "undefined") {
    if (Array.isArray(navigator.languages)) {
      candidates.push(...navigator.languages);
    }
    if (navigator.language) {
      candidates.push(navigator.language);
    }
  }
  try {
    const intlLocale = Intl.DateTimeFormat().resolvedOptions().locale;
    if (intlLocale) candidates.push(intlLocale);
  } catch {
    // Ignore Intl failure in stripped environments
  }
  return detectLanguageFromLocales(candidates);
}

export function getLanguageLabel(language: Language): string {
  return LABEL_BY_LANGUAGE[language];
}

/** The language on screen. The user's choice itself is stored in the app settings. */
export const useLanguageStore = create<{ language: Language }>(() => ({
  language: getSystemLanguage(),
}));

export function setActiveLanguage(language: Language): void {
  useLanguageStore.setState({ language });
  if (typeof document !== "undefined") {
    document.documentElement.lang = LOCALE_BY_LANGUAGE[language];
  }
}

/** Fills in `{0}`, `{1}`... and picks a plural form with `{0|mod|mods}`. */
export function formatMessage(template: string, args: MessageArg[]): string {
  return template.replace(
    /\{(\d+)(?:\|([^|}]*)\|([^}]*))?\}/g,
    (match, index: string, one?: string, other?: string) => {
      if (Number(index) >= args.length) return match;
      const arg = args[Number(index)];
      if (one !== undefined && other !== undefined) {
        return String(arg) === "1" ? one : other;
      }
      return String(arg ?? "");
    },
  );
}

function createTranslator(language: Language) {
  return (key: MessageKey, ...args: MessageArg[]): string => {
    const template = language === "tr" ? key : DICTIONARIES[language][key] ?? en[key];
    return formatMessage(template, args);
  };
}

export type Translator = ReturnType<typeof createTranslator>;

const translators: Record<Language, Translator> = {
  tr: createTranslator("tr"),
  en: createTranslator("en"),
  es: createTranslator("es"),
  "pt-BR": createTranslator("pt-BR"),
  de: createTranslator("de"),
  fr: createTranslator("fr"),
  ru: createTranslator("ru"),
  "zh-CN": createTranslator("zh-CN"),
};

/** For stores and helpers. Components use `useT`, so that they update on a language change. */
export const t: Translator = (key, ...args) =>
  translators[useLanguageStore.getState().language](key, ...args);

export function useT(): Translator {
  return translators[useLanguageStore((s) => s.language)];
}

/** For dates and numbers. */
export function getLocale(): string {
  return LOCALE_BY_LANGUAGE[useLanguageStore.getState().language];
}
