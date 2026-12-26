import { t } from "../i18n";
import { create } from "zustand";
import * as tauriApi from "../services/tauriApi";
import type { ModMetadata, ModSource } from "../types/mod";
import type { AppPaths } from "../types/settings";
import type { ModIssue } from "../types/validation";
import {
  CORE_PACKAGE_ID,
  OFFICIAL_EXPANSION_IDS,
  normalizePkgId,
  pickPreferredMod,
} from "../utils/modUtils";
import {
  buildModIndex,
  remapUids,
  resolveActiveIds,
  toConfigIds,
} from "../utils/activeList";

const MAX_HISTORY = 50;

let validationSeq = 0;
let scanSeq = 0;
let completedSaves = 0;
let toastSeq = 0;
let toastTimer: ReturnType<typeof setTimeout> | null = null;
let focusSeq = 0;

export type ToastType = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  type: ToastType;
  message: string;
}

export type VersionFilter = "all" | "compatible" | "incompatible";

export interface ModState {
  mods: ModMetadata[];
  modsByUid: Record<string, ModMetadata>;
  modsByPackageId: Record<string, ModMetadata[]>;
  activeUids: string[];
  savedActiveUids: string[];
  knownExpansions: string[];
  gameVersion: string;
  /** Config folder of the last scan, undefined before the first one. Unsaved edits are only carried over within the same one. */
  scannedConfigDir: string | null | undefined;

  selectedUid: string | null;
  selectedUids: Set<string>;
  lastSelectedUid: string | null;

  searchInactive: string;
  searchActive: string;
  sourceFilter: "all" | ModSource;
  versionFilter: VersionFilter;
  colorFilter: string | null;

  issues: ModIssue[];
  sortWarnings: string[];
  isIssuesDrawerOpen: boolean;

  historyPast: string[][];
  historyFuture: string[][];

  isScanning: boolean;
  isSaving: boolean;
  isSorting: boolean;
  isDeletingMod: boolean;
  pendingDeleteMod: ModMetadata | null;
  toast: ToastMessage | null;
  focusRequest: { uid: string; seq: number } | null;

  scanMods: (paths: AppPaths) => Promise<void>;
  deleteMod: (uid: string, paths: AppPaths) => Promise<boolean>;
  setPendingDeleteMod: (mod: ModMetadata | null) => void;
  validateActiveMods: () => Promise<void>;
  activateUids: (uids: string[], insertAtIndex?: number) => void;
  deactivateUids: (uids: string[]) => void;
  toggleUid: (uid: string) => void;
  reorderActive: (fromIndex: number, toIndex: number) => void;
  moveActiveBetweenLists: (
    uids: string[],
    targetList: "active" | "inactive",
    insertAtIndex?: number,
  ) => void;
  undo: () => void;
  redo: () => void;
  restoreSaved: () => void;
  clearToCore: () => void;
  sortMods: (useCommunityRules: boolean) => Promise<void>;
  saveModsConfig: () => Promise<boolean>;
  /** Returns how many of the given mods are installed. The others stay listed as missing. */
  applyActivePackageIds: (packageIds: string[], pushToHistory?: boolean) => number;
  /** packageIds of the active mods, without `_steam` suffixes. */
  getActivePackageIds: () => string[];
  /** IDs as written to ModsConfig.xml, with `_steam` suffixes where needed. */
  getActiveConfigIds: () => string[];
  activateByPackageId: (packageId: string) => boolean;
  focusModByPackageId: (packageId: string) => void;
  focusModByUid: (uid: string) => void;

  selectMod: (uid: string | null) => void;
  setSelection: (uids: Set<string>, primaryUid?: string | null) => void;
  handleRowClick: (
    uid: string,
    visibleListUids: string[],
    modifiers: { ctrlKey: boolean; metaKey: boolean; shiftKey: boolean },
  ) => void;

  setSearchInactive: (value: string) => void;
  setSearchActive: (value: string) => void;
  setSourceFilter: (value: "all" | ModSource) => void;
  setVersionFilter: (value: VersionFilter) => void;
  setColorFilter: (value: string | null) => void;
  clearFilters: () => void;

  setIssuesDrawerOpen: (open: boolean) => void;
  showToast: (type: ToastType, message: string, durationMs?: number) => void;
  clearToast: () => void;
}

export function selectIsDirty(state: Pick<ModState, "activeUids" | "savedActiveUids">): boolean {
  if (state.activeUids.length !== state.savedActiveUids.length) return true;
  for (let i = 0; i < state.activeUids.length; i++) {
    if (state.activeUids[i] !== state.savedActiveUids[i]) return true;
  }
  return false;
}

function arraysEqual(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function pushHistory(past: string[][], snapshot: string[]): string[][] {
  const next = [...past, [...snapshot]];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

export const useModStore = create<ModState>((set, get) => ({
  mods: [],
  modsByUid: {},
  modsByPackageId: {},
  activeUids: [],
  savedActiveUids: [],
  knownExpansions: [],
  gameVersion: "",
  scannedConfigDir: undefined,

  selectedUid: null,
  selectedUids: new Set<string>(),
  lastSelectedUid: null,

  searchInactive: "",
  searchActive: "",
  sourceFilter: "all",
  versionFilter: "all",
  colorFilter: null,

  issues: [],
  sortWarnings: [],
  isIssuesDrawerOpen: false,

  historyPast: [],
  historyFuture: [],

  isScanning: false,
  isSaving: false,
  isSorting: false,
  isDeletingMod: false,
  pendingDeleteMod: null,
  toast: null,
  focusRequest: null,

  setPendingDeleteMod: (mod) =>
    set({
      pendingDeleteMod:
        mod && mod.source !== "official" && !mod.isMissing ? mod : null,
    }),

  deleteMod: async (uid, paths) => {
    const mod = get().modsByUid[uid];
    if (!mod || mod.isMissing) return false;
    if (mod.source === "official") {
      get().showToast("error", t("Resmi oyun paketleri (Core / DLC) silinemez."), 3500);
      return false;
    }

    const wasActive = get().activeUids.includes(uid);
    const modName = mod.name;

    set({ isDeletingMod: true });
    try {
      await tauriApi.deleteMod(uid);

      // Optimistically strip from active/selected before rescanning
      set((state) => {
        const nextSelectedUids = new Set(state.selectedUids);
        nextSelectedUids.delete(uid);
        return {
          activeUids: state.activeUids.filter((id) => id !== uid),
          historyPast: state.historyPast.map((l) => l.filter((id) => id !== uid)),
          historyFuture: state.historyFuture.map((l) =>
            l.filter((id) => id !== uid),
          ),
          selectedUid: state.selectedUid === uid ? null : state.selectedUid,
          selectedUids: nextSelectedUids,
          pendingDeleteMod: null,
        };
      });

      await get().scanMods(paths);
      set({ isDeletingMod: false });

      get().showToast(
        "success",
        wasActive
          ? t("\"{0}\" silindi. Aktif listeden kaldırıldı (ModsConfig.xml için Ctrl+S).", modName)
          : t("\"{0}\" silindi.", modName),
        4000,
      );
      return true;
    } catch (err) {
      set({ isDeletingMod: false });
      get().showToast("error", t("Mod silinemedi: {0}", tauriApi.formatError(err)), 5500);
      return false;
    }
  },

  showToast: (type, message, durationMs = 4000) => {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    const id = ++toastSeq;
    set({ toast: { id, type, message } });
    toastTimer = setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, durationMs);
  },

  clearToast: () => {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    set({ toast: null });
  },

  scanMods: async (paths) => {
    const seq = ++scanSeq;
    const savesAtStart = completedSaves;
    set({ isScanning: true });
    try {
      const result = await tauriApi.scanMods(paths);
      if (seq !== scanSeq) return; // A newer scan is running and will set the state

      // Read the state only now: the list may have been edited while the scan was running
      const prev = get();
      const index = buildModIndex(result.mods);
      const configDir = paths.configDir ?? null;
      const isSameConfig = prev.scannedConfigDir === configDir;
      const savedMeanwhile = isSameConfig && completedSaves !== savesAtStart;
      const wasDirty = isSameConfig && selectIsDirty(prev);

      const placeholders: Record<string, ModMetadata> = {};
      const carryOver = (uids: string[]): string[] => {
        const mapped = remapUids(uids, prev, index);
        Object.assign(placeholders, mapped.missing);
        return mapped.uids;
      };

      const fromDisk = resolveActiveIds(result.activeIds, index, prev);
      Object.assign(placeholders, fromDisk.missing);

      // If a save finished during the scan, the scan may have read the file from before it
      const savedActiveUids = savedMeanwhile
        ? carryOver(prev.savedActiveUids)
        : fromDisk.uids;

      let activeUids = savedActiveUids;
      let historyPast: string[][] = [];
      let historyFuture: string[][] = [];
      if (isSameConfig) {
        const current = carryOver(prev.activeUids);
        historyPast = prev.historyPast.map(carryOver);
        historyFuture = prev.historyFuture.map(carryOver);
        if (wasDirty) {
          activeUids = current;
        } else if (!arraysEqual(current, activeUids)) {
          // ModsConfig.xml was changed outside RimRust: load it, but let the user undo
          historyPast = pushHistory(historyPast, current);
          historyFuture = [];
        }
      }

      const modsByUid = { ...index.modsByUid, ...placeholders };
      const nextSelected =
        prev.selectedUid && modsByUid[prev.selectedUid]
          ? prev.selectedUid
          : activeUids[0] ?? result.mods[0]?.uid ?? null;

      set({
        mods: result.mods,
        modsByUid,
        modsByPackageId: index.modsByPackageId,
        activeUids,
        savedActiveUids: [...savedActiveUids],
        knownExpansions: result.knownExpansions,
        gameVersion: result.gameVersion,
        scannedConfigDir: configDir,
        selectedUid: nextSelected,
        selectedUids: nextSelected ? new Set([nextSelected]) : new Set(),
        lastSelectedUid: nextSelected,
        historyPast,
        historyFuture,
        sortWarnings: [],
        isScanning: false,
      });

      const missingCount = activeUids.filter(
        (uid) => modsByUid[uid]?.isMissing,
      ).length;
      const notes = [
        t("{0} mod tarandı ({1} aktif).", result.mods.length, activeUids.length - missingCount),
      ];
      if (missingCount > 0) {
        notes.push(t("{0} aktif mod kurulu değil.", missingCount));
      }
      if (wasDirty) {
        notes.push(t("Kaydedilmemiş değişikliklerin korundu."));
      }
      get().showToast("info", notes.join(" "), notes.length > 1 ? 4500 : 2600);

      await get().validateActiveMods();
    } catch (err) {
      if (seq !== scanSeq) return;
      set({ isScanning: false });
      get().showToast("error", t("Tarama hatası: {0}", tauriApi.formatError(err)), 5500);
    }
  },

  validateActiveMods: async () => {
    const seq = ++validationSeq;
    const { activeUids, modsByUid } = get();
    const activeIds = activeUids
      .map((uid) => modsByUid[uid]?.packageId)
      .filter((id): id is string => Boolean(id))
      .map(normalizePkgId);

    if (activeIds.length === 0) {
      if (seq === validationSeq) {
        set({ issues: [] });
      }
      return;
    }

    try {
      const issues = await tauriApi.validateMods(activeIds);
      if (seq === validationSeq) {
        set({ issues });
      }
    } catch {
      // Fail silently if validation IPC fails transiently
    }
  },

  activateUids: (uids, insertAtIndex) => {
    const { activeUids, modsByUid, historyPast } = get();
    const activeSet = new Set(activeUids);
    const toAdd = uids.filter((uid) => modsByUid[uid] && !activeSet.has(uid));
    if (toAdd.length === 0) return;

    const nextActive = [...activeUids];
    if (
      typeof insertAtIndex === "number" &&
      insertAtIndex >= 0 &&
      insertAtIndex <= nextActive.length
    ) {
      nextActive.splice(insertAtIndex, 0, ...toAdd);
    } else {
      nextActive.push(...toAdd);
    }

    set({
      activeUids: nextActive,
      historyPast: pushHistory(historyPast, activeUids),
      historyFuture: [],
    });
    void get().validateActiveMods();
  },

  deactivateUids: (uids) => {
    const { activeUids, historyPast } = get();
    const removeSet = new Set(uids);
    const nextActive = activeUids.filter((uid) => !removeSet.has(uid));
    if (nextActive.length === activeUids.length) return;

    set({
      activeUids: nextActive,
      historyPast: pushHistory(historyPast, activeUids),
      historyFuture: [],
    });
    void get().validateActiveMods();
  },

  toggleUid: (uid) => {
    const { activeUids } = get();
    if (activeUids.includes(uid)) {
      get().deactivateUids([uid]);
    } else {
      get().activateUids([uid]);
    }
  },

  reorderActive: (fromIndex, toIndex) => {
    const { activeUids, historyPast } = get();
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= activeUids.length ||
      toIndex >= activeUids.length
    ) {
      return;
    }
    const nextActive = [...activeUids];
    const [moved] = nextActive.splice(fromIndex, 1);
    nextActive.splice(toIndex, 0, moved);

    set({
      activeUids: nextActive,
      historyPast: pushHistory(historyPast, activeUids),
      historyFuture: [],
    });
    void get().validateActiveMods();
  },

  moveActiveBetweenLists: (uids, targetList, insertAtIndex) => {
    if (targetList === "active") {
      get().activateUids(uids, insertAtIndex);
    } else {
      get().deactivateUids(uids);
    }
  },

  undo: () => {
    const { historyPast, historyFuture, activeUids } = get();
    if (historyPast.length === 0) return;
    const previous = historyPast[historyPast.length - 1];
    const nextPast = historyPast.slice(0, -1);
    set({
      activeUids: previous,
      historyPast: nextPast,
      historyFuture: [[...activeUids], ...historyFuture].slice(0, MAX_HISTORY),
    });
    void get().validateActiveMods();
  },

  redo: () => {
    const { historyPast, historyFuture, activeUids } = get();
    if (historyFuture.length === 0) return;
    const next = historyFuture[0];
    const restFuture = historyFuture.slice(1);
    set({
      activeUids: next,
      historyPast: pushHistory(historyPast, activeUids),
      historyFuture: restFuture,
    });
    void get().validateActiveMods();
  },

  restoreSaved: () => {
    const { savedActiveUids, activeUids, historyPast } = get();
    if (arraysEqual(activeUids, savedActiveUids)) {
      get().showToast("info", t("Zaten son kaydedilen mod listesi yüklü."), 2200);
      return;
    }
    set({
      activeUids: [...savedActiveUids],
      historyPast: pushHistory(historyPast, activeUids),
      historyFuture: [],
      sortWarnings: [],
    });
    get().showToast("info", t("Son kaydedilen sıralama geri yüklendi."), 2500);
    void get().validateActiveMods();
  },

  clearToCore: () => {
    const { modsByPackageId, activeUids, historyPast } = get();
    const coreOrder = [
      "ludeon.rimworld",
      "ludeon.rimworld.royalty",
      "ludeon.rimworld.ideology",
      "ludeon.rimworld.biotech",
      "ludeon.rimworld.anomaly",
      "ludeon.rimworld.odyssey",
    ];
    const nextActive: string[] = [];
    for (const pkg of coreOrder) {
      if (!OFFICIAL_EXPANSION_IDS.has(pkg)) continue;
      const candidates = modsByPackageId[pkg];
      const chosen = candidates ? pickPreferredMod(candidates) : null;
      if (chosen) {
        nextActive.push(chosen.uid);
      }
    }

    if (arraysEqual(activeUids, nextActive)) {
      get().showToast("info", t("Liste zaten yalnızca Core & resmi DLC'lerden oluşuyor."), 2400);
      return;
    }

    set({
      activeUids: nextActive,
      historyPast: pushHistory(historyPast, activeUids),
      historyFuture: [],
      sortWarnings: [],
    });
    get().showToast(
      "info",
      nextActive.length > 0
        ? t("Aktif liste temizlendi ({0} resmi paket bırakıldı).", nextActive.length)
        : t("Aktif mod listesi temizlendi."),
      2800,
    );
    void get().validateActiveMods();
  },

  sortMods: async (useCommunityRules) => {
    const { activeUids, modsByUid, modsByPackageId, historyPast } = get();
    if (activeUids.length <= 1) {
      get().showToast("info", t("Sıralanacak yeterli aktif mod yok."), 2200);
      return;
    }

    set({ isSorting: true });
    try {
      const activeIds = activeUids
        .map((uid) => modsByUid[uid]?.packageId)
        .filter((id): id is string => Boolean(id))
        .map(normalizePkgId);

      const result = await tauriApi.sortMods(activeIds, useCommunityRules);

      // Map sorted packageIds back to exact active UIDs, preserving copy choice
      const activeQueueByPkg = new Map<string, string[]>();
      for (const uid of activeUids) {
        const mod = modsByUid[uid];
        if (!mod) continue;
        const pkg = normalizePkgId(mod.packageId);
        const list = activeQueueByPkg.get(pkg) ?? [];
        list.push(uid);
        activeQueueByPkg.set(pkg, list);
      }

      const nextActive: string[] = [];
      const usedUids = new Set<string>();

      for (const rawId of result.sortedIds) {
        const pkg = normalizePkgId(rawId);
        const queued = activeQueueByPkg.get(pkg);
        if (queued && queued.length > 0) {
          const uid = queued.shift()!;
          if (!usedUids.has(uid)) {
            usedUids.add(uid);
            nextActive.push(uid);
          }
          continue;
        }
        const candidates = (modsByPackageId[pkg] ?? []).filter(
          (c) => !usedUids.has(c.uid),
        );
        const fallback = pickPreferredMod(candidates);
        if (fallback) {
          usedUids.add(fallback.uid);
          nextActive.push(fallback.uid);
        }
      }

      // Preserve any active UID that wasn't returned by sorter just in case
      for (const uid of activeUids) {
        if (!usedUids.has(uid)) {
          usedUids.add(uid);
          nextActive.push(uid);
        }
      }

      const changed = !arraysEqual(activeUids, nextActive);
      set({
        activeUids: nextActive,
        historyPast: changed ? pushHistory(historyPast, activeUids) : historyPast,
        historyFuture: changed ? [] : get().historyFuture,
        sortWarnings: result.warnings,
        isSorting: false,
      });

      if (result.warnings.length > 0) {
        get().showToast(
          "info",
          t("Sıralama tamamlandı ({0} uyarı var).", result.warnings.length),
          4200,
        );
      } else if (changed) {
        get().showToast("success", t("Mod sırası otomatik olarak düzenlendi."), 3000);
      } else {
        get().showToast("info", t("Mod sırası zaten optimal durumda."), 2500);
      }

      await get().validateActiveMods();
    } catch (err) {
      set({ isSorting: false });
      get().showToast("error", t("Sıralama hatası: {0}", tauriApi.formatError(err)), 5500);
    }
  },

  saveModsConfig: async () => {
    const { activeUids } = get();
    const activeIds = get().getActiveConfigIds();
    set({ isSaving: true });
    try {
      // Warn gently if Core isn't present, but still allow saving
      const hasCore = activeIds.includes(CORE_PACKAGE_ID);

      await tauriApi.saveModsConfig(activeIds);
      completedSaves++;
      set({
        savedActiveUids: [...activeUids],
        isSaving: false,
      });

      get().showToast(
        "success",
        hasCore
          ? t("ModsConfig.xml kaydedildi ({0} aktif mod).", activeIds.length)
          : t("ModsConfig.xml kaydedildi (Uyarı: Core aktif değil)."),
        3400,
      );
      return true;
    } catch (err) {
      set({ isSaving: false });
      get().showToast("error", t("Kaydetme hatası: {0}", tauriApi.formatError(err)), 5500);
      return false;
    }
  },

  getActivePackageIds: () => {
    const { activeUids, modsByUid } = get();
    return activeUids
      .map((uid) => modsByUid[uid]?.packageId)
      .filter((id): id is string => Boolean(id))
      .map(normalizePkgId);
  },

  getActiveConfigIds: () => toConfigIds(get().activeUids, get()),

  applyActivePackageIds: (packageIds, pushToHistory = true) => {
    const { modsByUid, activeUids, historyPast } = get();
    const resolved = resolveActiveIds(packageIds, get(), get());
    const nextActive = resolved.uids;

    const changed = !arraysEqual(activeUids, nextActive);
    set({
      modsByUid: { ...modsByUid, ...resolved.missing },
      activeUids: nextActive,
      historyPast:
        pushToHistory && changed
          ? pushHistory(historyPast, activeUids)
          : historyPast,
      historyFuture: pushToHistory && changed ? [] : get().historyFuture,
      sortWarnings: [],
    });

    void get().validateActiveMods();
    return nextActive.length - Object.keys(resolved.missing).length;
  },

  activateByPackageId: (packageId) => {
    const pkg = normalizePkgId(packageId);
    const { modsByPackageId, activeUids } = get();
    const candidates = modsByPackageId[pkg];
    if (!candidates || candidates.length === 0) {
      get().showToast("error", t("Mod kurulu değil: {0}", packageId), 3500);
      return false;
    }
    const activeSet = new Set(activeUids);
    if (candidates.some((c) => activeSet.has(c.uid))) {
      get().showToast("info", t("{0} zaten aktif.", candidates[0].name), 2200);
      return false;
    }
    const chosen = pickPreferredMod(candidates);
    if (!chosen) return false;

    get().activateUids([chosen.uid]);
    get().focusModByUid(chosen.uid);
    get().showToast("success", t("{0} aktif edildi.", chosen.name), 2600);
    return true;
  },

  focusModByPackageId: (packageId) => {
    const pkg = normalizePkgId(packageId);
    const { modsByPackageId, activeUids } = get();
    const candidates = modsByPackageId[pkg];
    if (!candidates || candidates.length === 0) {
      const placeholder = activeUids.find((uid) => {
        const mod = get().modsByUid[uid];
        return mod?.isMissing && mod.packageId === pkg;
      });
      if (placeholder) get().focusModByUid(placeholder);
      return;
    }

    const activeSet = new Set(activeUids);
    const target =
      candidates.find((c) => activeSet.has(c.uid)) ?? pickPreferredMod(candidates);
    if (target) {
      get().focusModByUid(target.uid);
    }
  },

  focusModByUid: (uid) => {
    if (!get().modsByUid[uid]) return;
    set({
      selectedUid: uid,
      selectedUids: new Set([uid]),
      lastSelectedUid: uid,
      focusRequest: { uid, seq: ++focusSeq },
    });
  },

  selectMod: (uid) =>
    set({
      selectedUid: uid,
      selectedUids: uid ? new Set([uid]) : new Set(),
      lastSelectedUid: uid,
    }),

  setSelection: (uids, primaryUid) =>
    set((state) => ({
      selectedUids: uids,
      selectedUid: primaryUid !== undefined ? primaryUid : state.selectedUid,
      lastSelectedUid:
        primaryUid !== undefined ? primaryUid : state.lastSelectedUid,
    })),

  handleRowClick: (uid, visibleListUids, { ctrlKey, metaKey, shiftKey }) => {
    const { selectedUids, lastSelectedUid } = get();
    const toggleKey = ctrlKey || metaKey;

    if (shiftKey && lastSelectedUid) {
      const startIdx = visibleListUids.indexOf(lastSelectedUid);
      const endIdx = visibleListUids.indexOf(uid);
      if (startIdx !== -1 && endIdx !== -1) {
        const [lo, hi] = startIdx < endIdx ? [startIdx, endIdx] : [endIdx, startIdx];
        const next = toggleKey ? new Set(selectedUids) : new Set<string>();
        for (let i = lo; i <= hi; i++) {
          next.add(visibleListUids[i]);
        }
        set({
          selectedUid: uid,
          selectedUids: next,
        });
        return;
      }
    }

    if (toggleKey) {
      const next = new Set(selectedUids);
      if (next.has(uid)) {
        next.delete(uid);
      } else {
        next.add(uid);
      }
      set({
        selectedUid: uid,
        selectedUids: next,
        lastSelectedUid: uid,
      });
      return;
    }

    set({
      selectedUid: uid,
      selectedUids: new Set([uid]),
      lastSelectedUid: uid,
    });
  },

  setSearchInactive: (value) => set({ searchInactive: value }),
  setSearchActive: (value) => set({ searchActive: value }),
  setSourceFilter: (value) => set({ sourceFilter: value }),
  setVersionFilter: (value) => set({ versionFilter: value }),
  setColorFilter: (value) => set({ colorFilter: value }),
  clearFilters: () =>
    set({
      searchInactive: "",
      searchActive: "",
      sourceFilter: "all",
      versionFilter: "all",
      colorFilter: null,
    }),

  setIssuesDrawerOpen: (open) => set({ isIssuesDrawerOpen: open }),
}));
