import { afterEach, describe, expect, it } from "vitest";
import {
  detectLanguageFromLocales,
  formatMessage,
  normalizeLanguage,
  setActiveLanguage,
  SUPPORTED_LANGUAGES,
  t,
  type MessageKey,
} from ".";
import { de } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { ptBR } from "./ptBR";
import { ru } from "./ru";
import { zhCN } from "./zhCN";

afterEach(() => setActiveLanguage("tr"));

const placeholders = (text: string) =>
  [...new Set([...text.matchAll(/\{(\d+)/g)].map((m) => m[1]))].sort();

const ALL_DICTIONARIES: ReadonlyArray<
  readonly [string, Record<MessageKey, string>]
> = [
  ["en", en],
  ["es", es],
  ["pt-BR", ptBR],
  ["de", de],
  ["fr", fr],
  ["ru", ru],
  ["zh-CN", zhCN],
];

const EXPECTED_KEYS = Object.keys(en).sort();

describe("translations", () => {
  it("cover every key with non-empty strings across all languages", () => {
    for (const [code, dict] of ALL_DICTIONARIES) {
      expect(Object.keys(dict).sort(), `${code} keys`).toEqual(EXPECTED_KEYS);
      const empty = Object.entries(dict).filter(
        ([, val]) => val.trim().length === 0,
      );
      expect(empty, `${code} empty values`).toEqual([]);
    }
  });

  it("use the same placeholders in every language", () => {
    for (const [code, dict] of ALL_DICTIONARIES) {
      const different = Object.entries(dict).filter(
        ([tr, text]) => placeholders(tr).join() !== placeholders(text).join(),
      );
      expect(different, `${code} placeholder mismatch`).toEqual([]);
    }
  });

  it("leave no Turkish letters in the English texts", () => {
    const turkish = Object.values(en).filter((text) =>
      /[çğıöşüİ]/i.test(text.replace(/i/gi, "")),
    );
    expect(turkish).toEqual([]);
  });

  it("follow the active language across all supported languages", () => {
    const key: MessageKey = "{0} mod";
    setActiveLanguage("tr");
    expect(t(key, 2)).toBe("2 mod");
    setActiveLanguage("en");
    expect(t(key, 2)).toBe("2 mods");
    expect(t(key, 1)).toBe("1 mod");
    for (const { code } of SUPPORTED_LANGUAGES) {
      setActiveLanguage(code);
      expect(t("Ayarlar").length).toBeGreaterThan(0);
    }
  });

  it("detect language automatically from system locale and region", () => {
    expect(detectLanguageFromLocales(["tr-TR"])).toBe("tr");
    expect(detectLanguageFromLocales(["en-US"])).toBe("en");
    expect(detectLanguageFromLocales(["es-MX"])).toBe("es");
    expect(detectLanguageFromLocales(["pt-BR"])).toBe("pt-BR");
    expect(detectLanguageFromLocales(["pt-PT"])).toBe("pt-BR");
    expect(detectLanguageFromLocales(["de-AT"])).toBe("de");
    expect(detectLanguageFromLocales(["fr-CA"])).toBe("fr");
    expect(detectLanguageFromLocales(["ru-RU"])).toBe("ru");
    expect(detectLanguageFromLocales(["zh-Hans-CN"])).toBe("zh-CN");

    // Region-based fallback when primary language is unsupported
    expect(detectLanguageFromLocales(["ca-ES"])).toBe("es");
    expect(detectLanguageFromLocales(["gl-BR"])).toBe("pt-BR");
    expect(detectLanguageFromLocales(["gsw-CH"])).toBe("de");
    expect(detectLanguageFromLocales(["uk-RU"])).toBe("ru");

    // Preference order & English fallback
    expect(detectLanguageFromLocales(["ja-JP", "pt-BR"])).toBe("pt-BR");
    expect(detectLanguageFromLocales(["ja-JP", "ko-KR"])).toBe("en");
    expect(detectLanguageFromLocales([])).toBe("en");
  });

  it("normalizes stored language codes safely", () => {
    expect(normalizeLanguage("pt_BR")).toBe("pt-BR");
    expect(normalizeLanguage("zh-cn")).toBe("zh-CN");
    expect(normalizeLanguage("es-ES")).toBe("es");
    expect(normalizeLanguage("unknown")).toBeNull();
    expect(normalizeLanguage(null)).toBeNull();
  });

  it("insert values as they are", () => {
    expect(formatMessage("{0}: {1}", ["{1}", "$&"])).toBe("{1}: $&");
    expect(formatMessage("[{0}]", [null])).toBe("[]");
    expect(formatMessage("a {0} b", [])).toBe("a {0} b");
  });
});
