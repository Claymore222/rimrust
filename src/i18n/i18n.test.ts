import { afterEach, describe, expect, it } from "vitest";
import { formatMessage, setActiveLanguage, t, type MessageKey } from ".";
import { en } from "./en";

afterEach(() => setActiveLanguage("tr"));

const placeholders = (text: string) =>
  [...new Set([...text.matchAll(/\{(\d+)/g)].map((m) => m[1]))].sort();

describe("translations", () => {
  it("use the same placeholders in both languages", () => {
    const different = Object.entries(en).filter(
      ([tr, text]) => placeholders(tr).join() !== placeholders(text).join(),
    );
    expect(different).toEqual([]);
  });

  it("leave no Turkish letters in the English texts", () => {
    const turkish = Object.values(en).filter((text) => /[çğıöşüİ]/i.test(text.replace(/i/gi, "")));
    expect(turkish).toEqual([]);
  });

  it("follow the active language", () => {
    const key: MessageKey = "{0} mod";
    setActiveLanguage("tr");
    expect(t(key, 2)).toBe("2 mod");
    setActiveLanguage("en");
    expect(t(key, 2)).toBe("2 mods");
    expect(t(key, 1)).toBe("1 mod");
  });

  it("insert values as they are", () => {
    expect(formatMessage("{0}: {1}", ["{1}", "$&"])).toBe("{1}: $&");
    expect(formatMessage("[{0}]", [null])).toBe("[]");
    expect(formatMessage("a {0} b", [])).toBe("a {0} b");
  });
});
