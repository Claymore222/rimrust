import { create } from "zustand";
import { en } from "./en";

export type Language = "tr" | "en";

/** The Turkish text is the key. Adding a text without an English version is a type error. */
export type MessageKey = keyof typeof en;

type MessageArg = string | number | null | undefined;

export function getSystemLanguage(): Language {
  return navigator.language.toLowerCase().startsWith("tr") ? "tr" : "en";
}

/** The language on screen. The user's choice itself is stored in the app settings. */
export const useLanguageStore = create<{ language: Language }>(() => ({
  language: getSystemLanguage(),
}));

export function setActiveLanguage(language: Language): void {
  useLanguageStore.setState({ language });
  if (typeof document !== "undefined") {
    document.documentElement.lang = language;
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
  return (key: MessageKey, ...args: MessageArg[]): string =>
    formatMessage(language === "en" ? en[key] : key, args);
}

export type Translator = ReturnType<typeof createTranslator>;

const translators: Record<Language, Translator> = {
  tr: createTranslator("tr"),
  en: createTranslator("en"),
};

/** For stores and helpers. Components use `useT`, so that they update on a language change. */
export const t: Translator = (key, ...args) =>
  translators[useLanguageStore.getState().language](key, ...args);

export function useT(): Translator {
  return translators[useLanguageStore((s) => s.language)];
}

/** For dates and numbers. */
export function getLocale(): string {
  return useLanguageStore.getState().language === "tr" ? "tr-TR" : "en-US";
}
