import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ModMetadata, ScanResult } from "../types/mod";

const api = vi.hoisted(() => ({
  scanMods: vi.fn(),
  saveModsConfig: vi.fn(),
  validateMods: vi.fn(),
  deleteMod: vi.fn(),
  sortMods: vi.fn(),
}));

vi.mock("../services/tauriApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../services/tauriApi")>()),
  ...api,
}));

import { selectIsDirty, useModStore } from "./useModStore";

function mod(
  packageId: string,
  source: ModMetadata["source"] = "workshop",
): ModMetadata {
  return {
    uid: `/${source}/${packageId}`,
    packageId,
    name: `Name of ${packageId}`,
    author: "",
    description: "",
    path: `/${source}/${packageId}`,
    source,
    supportedVersions: ["1.6"],
    publishedFileId: source === "workshop" ? "123" : null,
    previewImagePath: null,
    dependencies: [],
    loadAfter: [],
    loadBefore: [],
    forceLoadAfter: [],
    forceLoadBefore: [],
    incompatibleWith: [],
    warnings: [],
    downloadedAt: null,
  };
}

const PATHS = {
  gameDir: "/game",
  localModsDir: null,
  workshopModsDir: null,
  configDir: "/config",
};
const core = mod("ludeon.rimworld", "official");
const a = mod("a.alpha");
const b = mod("b.bravo");
const c = mod("c.charlie");

/** The mocked disk: installed mods and the content of ModsConfig.xml. */
let disk: { mods: ModMetadata[]; activeIds: string[] };

const store = () => useModStore.getState();
const scan = (paths = PATHS) => store().scanMods(paths);
const snapshot = (): ScanResult => ({
  mods: [...disk.mods],
  activeIds: [...disk.activeIds],
  knownExpansions: [],
  gameVersion: "1.6.1",
});

const initialState = useModStore.getState();

beforeEach(() => {
  vi.clearAllMocks();
  useModStore.setState(initialState, true);
  disk = {
    mods: [core, a, b, c],
    activeIds: ["ludeon.rimworld", "a.alpha", "b.bravo"],
  };
  api.scanMods.mockImplementation(async () => snapshot());
  api.saveModsConfig.mockImplementation(async (ids: string[]) => {
    disk.activeIds = [...ids];
  });
  api.validateMods.mockResolvedValue([]);
  api.deleteMod.mockImplementation(async (path: string) => {
    disk.mods = disk.mods.filter((m) => m.path !== path);
  });
});

describe("active mods that are not installed", () => {
  it("writes the same list back when nothing was edited", async () => {
    disk.mods = [core, a, b, mod("dup.mod", "local"), mod("dup.mod")];
    disk.activeIds = [
      "ludeon.rimworld",
      "not.installed",
      "a.alpha",
      "dup.mod_steam",
      "gone.mod_steam",
      "b.bravo",
    ];
    const before = [...disk.activeIds];

    await scan();
    expect(selectIsDirty(store())).toBe(false);
    await store().saveModsConfig();

    expect(api.saveModsConfig).toHaveBeenCalledTimes(1);
    expect(disk.activeIds).toEqual(before);
  });

  it("picks the Workshop copy for _steam and the local copy for the plain ID", async () => {
    disk.mods = [mod("dup.mod", "local"), mod("dup.mod")];
    disk.activeIds = ["dup.mod_steam"];
    await scan();
    expect(store().activeUids).toEqual(["/workshop/dup.mod"]);
    expect(store().getActivePackageIds()).toEqual(["dup.mod"]);

    disk.activeIds = ["dup.mod"];
    await scan();
    expect(store().activeUids).toEqual(["/local/dup.mod"]);
  });

  it("keeps a missing mod out of the installed mods and lets the user remove it", async () => {
    disk.activeIds = ["ludeon.rimworld", "not.installed"];
    await scan();
    const uid = store().activeUids[1];
    expect(store().modsByUid[uid].isMissing).toBe(true);
    expect(store().mods.some((m) => m.uid === uid)).toBe(false);
    expect(store().modsByPackageId["not.installed"]).toBeUndefined();

    store().deactivateUids([uid]);
    await store().saveModsConfig();
    expect(disk.activeIds).toEqual(["ludeon.rimworld"]);
  });

  it("survive sorting, with their exact IDs", async () => {
    disk.mods = [core, a, mod("dup.mod", "local"), mod("dup.mod")];
    disk.activeIds = [
      "gone.mod_steam",
      "dup.mod_steam",
      "a.alpha",
      "not.installed",
      "ludeon.rimworld",
    ];
    api.sortMods.mockImplementation(async (ids: string[]) => ({
      sortedIds: [...ids].reverse(),
      warnings: [],
    }));
    await scan();
    await store().sortMods(true);
    expect(api.sortMods.mock.calls[0][0]).toContain("dup.mod");
    await store().saveModsConfig();
    expect(disk.activeIds).toEqual([
      "ludeon.rimworld",
      "not.installed",
      "a.alpha",
      "dup.mod_steam",
      "gone.mod_steam",
    ]);
  });

  it("puts a mod into its old position once it is installed", async () => {
    disk.mods = [core, b];
    await scan();
    expect(store().modsByUid[store().activeUids[1]].isMissing).toBe(true);

    disk.mods = [core, a, b];
    await scan();
    expect(store().activeUids).toEqual([core.uid, a.uid, b.uid]);
    expect(selectIsDirty(store())).toBe(false);
  });

  it("keeps uninstalled mods of a profile but only counts installed ones", async () => {
    await scan();
    const applied = store().applyActivePackageIds([
      "ludeon.rimworld",
      "x.missing",
      "c.charlie",
    ]);
    expect(applied).toBe(2);
    await store().saveModsConfig();
    expect(disk.activeIds).toEqual([
      "ludeon.rimworld",
      "x.missing",
      "c.charlie",
    ]);
  });
});

describe("rescanning with unsaved changes", () => {
  it("keeps the edited list and the undo history", async () => {
    await scan();
    store().activateUids([c.uid]);
    store().reorderActive(1, 2);
    const edited = [...store().activeUids];
    const undoSteps = store().historyPast.length;

    await scan();
    expect(store().activeUids).toEqual(edited);
    expect(store().historyPast).toHaveLength(undoSteps);
    expect(selectIsDirty(store())).toBe(true);

    store().undo();
    store().undo();
    expect(store().activeUids).toEqual([core.uid, a.uid, b.uid]);
    expect(selectIsDirty(store())).toBe(false);
  });

  it("keeps edits when no config folder is set", async () => {
    const noConfig = { ...PATHS, configDir: null as unknown as string };
    await scan(noConfig);
    store().activateUids([c.uid]);
    await scan(noConfig);
    expect(store().activeUids).toContain(c.uid);
  });

  it("keeps edits made while the scan is still running", async () => {
    await scan();
    let finish!: (r: ScanResult) => void;
    api.scanMods.mockImplementationOnce(
      () => new Promise<ScanResult>((resolve) => (finish = resolve)),
    );
    const running = scan();
    store().activateUids([c.uid]);
    finish(snapshot());
    await running;
    expect(store().activeUids).toContain(c.uid);
    expect(selectIsDirty(store())).toBe(true);
  });

  it("does not undo a save that finished while the scan was running", async () => {
    await scan();
    let finish!: (r: ScanResult) => void;
    api.scanMods.mockImplementationOnce(
      () => new Promise<ScanResult>((resolve) => (finish = resolve)),
    );
    const staleResult = snapshot();
    const running = scan();
    store().activateUids([c.uid]);
    await store().saveModsConfig();
    finish(staleResult);
    await running;
    expect(store().activeUids).toContain(c.uid);
    expect(selectIsDirty(store())).toBe(false);
  });

  it("loads a list changed outside the app when there are no edits, and can undo it", async () => {
    await scan();
    disk.activeIds = ["ludeon.rimworld", "c.charlie"];
    await scan();
    expect(store().activeUids).toEqual([core.uid, c.uid]);
    expect(selectIsDirty(store())).toBe(false);
    store().undo();
    expect(store().activeUids).toEqual([core.uid, a.uid, b.uid]);
  });

  it("never carries edits over to another config folder", async () => {
    await scan();
    store().activateUids([c.uid]);
    disk.activeIds = ["ludeon.rimworld"];
    await scan({ ...PATHS, configDir: "/other" });
    expect(store().activeUids).toEqual([core.uid]);
    expect(store().historyPast).toHaveLength(0);
    expect(selectIsDirty(store())).toBe(false);
  });

  it("keeps a deleted mod out of the list and leaves the change unsaved", async () => {
    await scan();
    store().activateUids([c.uid]);
    await store().deleteMod(a.uid, PATHS);
    expect(store().activeUids).toEqual([core.uid, b.uid, c.uid]);
    expect(selectIsDirty(store())).toBe(true);
    await store().saveModsConfig();
    expect(disk.activeIds).toEqual(["ludeon.rimworld", "b.bravo", "c.charlie"]);
  });
});
