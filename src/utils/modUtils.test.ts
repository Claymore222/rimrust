import { describe, expect, it } from "vitest";
import { getNewestVersions, normalizeVersion } from "./modUtils";

describe("version utilities", () => {
  it("normalizes major.minor with or without v prefix", () => {
    expect(normalizeVersion("1.6")).toBe("1.6");
    expect(normalizeVersion("v1.5.4104 rev4")).toBe("1.5");
    expect(normalizeVersion("V1.4")).toBe("1.4");
    expect(normalizeVersion("")).toBe("");
  });

  it("returns the newest versions first without mutating input", () => {
    const ascending = ["1.0", "1.1", "1.2", "1.3", "1.4", "1.5", "1.6"];
    expect(getNewestVersions(ascending, 3)).toEqual(["1.6", "1.5", "1.4"]);
    expect(ascending).toEqual(["1.0", "1.1", "1.2", "1.3", "1.4", "1.5", "1.6"]);
  });

  it("compares version numbers numerically rather than lexicographically", () => {
    expect(getNewestVersions(["1.2", "1.10", "1.9", "1.5"], 3)).toEqual([
      "1.10",
      "1.9",
      "1.5",
    ]);
  });

  it("returns all sorted versions when limit is omitted or larger than input", () => {
    expect(getNewestVersions(["1.4", "1.6", "1.5"])).toEqual([
      "1.6",
      "1.5",
      "1.4",
    ]);
    expect(getNewestVersions(["1.5"], 3)).toEqual(["1.5"]);
    expect(getNewestVersions([], 3)).toEqual([]);
  });
});
