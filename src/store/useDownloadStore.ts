import { getLocale, t } from "../i18n";
import { create } from "zustand";
import * as tauriApi from "../services/tauriApi";
import type {
  DownloadItemStatus,
  ModUpdateInfo,
  SteamCmdLogLevel,
  SteamCmdStatus,
  WorkshopCatalogStatus,
  WorkshopItemDetectedEvent,
} from "../types/steamcmd";
import { extractWorkshopIdFromUrl } from "../utils/modUtils";
import { useModStore } from "./useModStore";

const MAX_LOG_LINES = 500;

let logIdSeq = 0;
let hadDoneInCurrentBatch = false;

export type AppTab = "mods" | "workshop" | "updates" | "downloads";
export type WorkshopMode = "catalog" | "browser";
export type CatalogTagFilter = "all" | "Mod" | "Translation" | "Scenario";

export interface DownloadJob {
  workshopId: string;
  title?: string | null;
  status: DownloadItemStatus;
  percent: number | null;
  message: string;
}

export interface SteamCmdLogEntry {
  id: number;
  line: string;
  level: SteamCmdLogLevel;
  ts: number;
}

function isJobActive(status: DownloadItemStatus): boolean {
  return (
    status === "queued" ||
    status === "downloading" ||
    status === "installing"
  );
}

function extractSearchTextFromUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const search = parsed.searchParams.get("searchtext");
    return search?.trim() ? search.trim() : null;
  } catch {
    const m = url.match(/[?&]searchtext=([^&]+)/i);
    if (!m) return null;
    try {
      return decodeURIComponent(m[1].replace(/\+/g, " ")).trim() || null;
    } catch {
      return m[1].trim() || null;
    }
  }
}

interface DownloadState {
  activeTab: AppTab;
  workshopMode: WorkshopMode;
  pendingWorkshopUrl: string | null;
  currentWorkshopUrl: string | null;

  // Local Workshop Catalog (Zero-Rate-Limit)
  catalogStatus: WorkshopCatalogStatus | null;
  isUpdatingCatalog: boolean;
  catalogQuery: string;
  catalogVersion: string;
  catalogVersionInitialized: boolean;
  catalogTag: CatalogTagFilter;
  selectedCatalogId: string | null;

  steamCmdStatus: SteamCmdStatus | null;
  isSettingUpSteamCmd: boolean;
  detectedItem: WorkshopItemDetectedEvent | null;
  jobs: Record<string, DownloadJob>;
  jobOrder: string[];
  batchStartedAt: number | null;
  batchFinishedAt: number | null;
  logs: SteamCmdLogEntry[];
  updates: ModUpdateInfo[];
  hasCheckedUpdates: boolean;
  isCheckingUpdates: boolean;
  rollingBackId: string | null;
  isResolvingInput: boolean;
  isDownloading: boolean;
  isConsoleOpen: boolean;

  initListeners: (onBatchComplete?: () => void) => Promise<() => void>;
  setActiveTab: (tab: AppTab) => void;
  setWorkshopMode: (mode: WorkshopMode) => void;
  openWorkshopTab: (url?: string | null) => void;
  openInWorkshopBrowser: (url?: string | null) => void;
  openInCatalogById: (workshopId: string) => void;
  clearPendingWorkshopUrl: () => void;

  fetchCatalogStatus: () => Promise<WorkshopCatalogStatus | null>;
  updateCatalog: () => Promise<WorkshopCatalogStatus | null>;
  setCatalogQuery: (query: string) => void;
  setCatalogVersion: (version: string) => void;
  initCatalogVersionFromGame: (version: string) => void;
  setCatalogTag: (tag: CatalogTagFilter) => void;
  setSelectedCatalogId: (id: string | null) => void;

  checkSteamCmdStatus: () => Promise<SteamCmdStatus | null>;
  setupSteamCmd: () => Promise<SteamCmdStatus | null>;
  addManualInput: (input: string) => Promise<boolean>;
  enqueueCollection: (input: string) => Promise<boolean>;
  enqueueDownloads: (
    ids: string[],
    titlesById?: Record<string, string | null>,
  ) => Promise<boolean>;
  cancelDownloads: () => Promise<void>;
  clearCompletedJobs: () => void;
  clearLogs: () => void;
  checkUpdates: (silent?: boolean) => Promise<ModUpdateInfo[]>;
  updateCompatibleOutdated: () => Promise<void>;
  updateAllOutdated: () => Promise<void>;
  rollbackMod: (
    workshopId: string,
    onComplete?: () => Promise<void> | void,
  ) => Promise<boolean>;
  toggleConsole: () => void;
  setConsoleOpen: (open: boolean) => void;
}

export const useDownloadStore = create<DownloadState>((set, get) => ({
  activeTab: "mods",
  workshopMode: "catalog",
  pendingWorkshopUrl: null,
  currentWorkshopUrl: null,

  catalogStatus: null,
  isUpdatingCatalog: false,
  catalogQuery: "",
  catalogVersion: "all",
  catalogVersionInitialized: false,
  catalogTag: "all",
  selectedCatalogId: null,

  steamCmdStatus: null,
  isSettingUpSteamCmd: false,
  detectedItem: null,
  jobs: {},
  jobOrder: [],
  batchStartedAt: null,
  batchFinishedAt: null,
  logs: [],
  updates: [],
  hasCheckedUpdates: false,
  isCheckingUpdates: false,
  rollingBackId: null,
  isResolvingInput: false,
  isDownloading: false,
  isConsoleOpen: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setWorkshopMode: (mode) => set({ workshopMode: mode }),

  openWorkshopTab: (url) => {
    const trimmed = url?.trim() ?? "";
    if (!trimmed) {
      set({ activeTab: "workshop" });
      return;
    }

    const catalogLoaded = Boolean(get().catalogStatus?.loaded);
    const searchText = extractSearchTextFromUrl(trimmed);
    if (searchText && catalogLoaded) {
      set({
        activeTab: "workshop",
        workshopMode: "catalog",
        catalogQuery: searchText,
        catalogVersion: "all",
        catalogVersionInitialized: true,
        catalogTag: "all",
        pendingWorkshopUrl: null,
      });
      return;
    }

    const workshopId = extractWorkshopIdFromUrl(trimmed);
    if (workshopId && catalogLoaded) {
      set({
        activeTab: "workshop",
        workshopMode: "catalog",
        selectedCatalogId: workshopId,
        pendingWorkshopUrl: null,
      });
      return;
    }

    set({
      activeTab: "workshop",
      workshopMode: "browser",
      pendingWorkshopUrl: trimmed,
    });
  },

  openInWorkshopBrowser: (url) =>
    set({
      activeTab: "workshop",
      workshopMode: "browser",
      pendingWorkshopUrl: url?.trim() ? url.trim() : null,
    }),

  openInCatalogById: (workshopId) =>
    set({
      activeTab: "workshop",
      workshopMode: "catalog",
      selectedCatalogId: workshopId.trim() || null,
    }),

  clearPendingWorkshopUrl: () => set({ pendingWorkshopUrl: null }),

  fetchCatalogStatus: async () => {
    try {
      const status = await tauriApi.getWorkshopCatalogStatus();
      set({ catalogStatus: status });
      return status;
    } catch {
      return null;
    }
  },

  updateCatalog: async () => {
    if (get().isUpdatingCatalog) return get().catalogStatus;
    set({ isUpdatingCatalog: true });
    useModStore
      .getState()
      .showToast(
        "info",
        t("RimWorld Mod Kataloğu indiriliyor (~6 MB)..."),
        4000,
      );
    try {
      const status = await tauriApi.updateWorkshopCatalog();
      set({ catalogStatus: status, isUpdatingCatalog: false });
      useModStore
        .getState()
        .showToast(
          "success",
          t("Katalog hazır ({0} mod).", status.modCount.toLocaleString(getLocale())),
          3400,
        );
      return status;
    } catch (err) {
      set({ isUpdatingCatalog: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Katalog güncellenemedi: {0}", tauriApi.formatError(err)),
          5500,
        );
      return null;
    }
  },

  setCatalogQuery: (query) => set({ catalogQuery: query }),
  setCatalogVersion: (version) =>
    set({ catalogVersion: version, catalogVersionInitialized: true }),
  initCatalogVersionFromGame: (version) => {
    if (get().catalogVersionInitialized) return;
    const allowed = new Set(["1.6", "1.5", "1.4"]);
    set({
      catalogVersion: allowed.has(version) ? version : "all",
      catalogVersionInitialized: true,
    });
  },
  setCatalogTag: (tag) => set({ catalogTag: tag }),
  setSelectedCatalogId: (id) => set({ selectedCatalogId: id }),

  initListeners: async (onBatchComplete) => {
    const unlisteners = await Promise.all([
      tauriApi.onWorkshopItemDetected((payload) => {
        set({ detectedItem: payload });
      }),

      tauriApi.onWorkshopUrlChanged((url) => {
        const isItemPage = /(?:sharedfiles|workshop)\/filedetails/i.test(url);
        set((state) => ({
          currentWorkshopUrl: url,
          detectedItem: isItemPage ? state.detectedItem : null,
        }));
      }),

      tauriApi.onSteamCmdProgress((payload) => {
        const state = get();
        const wasDownloading = state.isDownloading;
        const prevJob = state.jobs[payload.workshopId];
        const nextJob: DownloadJob = {
          workshopId: payload.workshopId,
          title: prevJob?.title ?? null,
          status: payload.status,
          percent:
            payload.status === "done"
              ? 100
              : payload.percent ?? prevJob?.percent ?? null,
          message: payload.message,
        };

        const nextJobs = {
          ...state.jobs,
          [payload.workshopId]: nextJob,
        };
        const nextOrder = state.jobOrder.includes(payload.workshopId)
          ? state.jobOrder
          : [...state.jobOrder, payload.workshopId];

        if (payload.status === "done") {
          hadDoneInCurrentBatch = true;
        }

        const stillDownloading = Object.values(nextJobs).some((j) =>
          isJobActive(j.status),
        );

        const nextUpdates =
          payload.status === "done"
            ? state.updates.map((u) =>
                u.workshopId === payload.workshopId
                  ? {
                      ...u,
                      updateAvailable: false,
                      hasBackup: true,
                      backupCreatedAt: Math.floor(Date.now() / 1000),
                    }
                  : u,
              )
            : state.updates;

        const batchJustFinished = wasDownloading && !stillDownloading;

        set({
          jobs: nextJobs,
          jobOrder: nextOrder,
          isDownloading: stillDownloading,
          batchStartedAt:
            state.batchStartedAt ?? (stillDownloading ? Date.now() : null),
          batchFinishedAt: batchJustFinished
            ? Date.now()
            : stillDownloading
              ? null
              : state.batchFinishedAt,
          updates: nextUpdates,
        });

        if (batchJustFinished && hadDoneInCurrentBatch) {
          hadDoneInCurrentBatch = false;
          useModStore
            .getState()
            .showToast(
              "success",
              t("Workshop indirme işlemi tamamlandı. Mod listesi yenileniyor..."),
              3200,
            );
          onBatchComplete?.();
        }
      }),

      tauriApi.onSteamCmdLog((payload) => {
        set((state) => {
          const entry: SteamCmdLogEntry = {
            id: ++logIdSeq,
            line: payload.line,
            level: payload.level,
            ts: Date.now(),
          };
          const nextLogs =
            state.logs.length >= MAX_LOG_LINES
              ? [...state.logs.slice(state.logs.length - MAX_LOG_LINES + 1), entry]
              : [...state.logs, entry];
          return { logs: nextLogs };
        });
      }),
    ]);

    return () => {
      for (const unlisten of unlisteners) {
        unlisten();
      }
    };
  },

  checkSteamCmdStatus: async () => {
    try {
      const status = await tauriApi.checkSteamCmdStatus();
      set({ steamCmdStatus: status });
      return status;
    } catch {
      return null;
    }
  },

  setupSteamCmd: async () => {
    if (get().isSettingUpSteamCmd) return get().steamCmdStatus;
    set({ isSettingUpSteamCmd: true });
    useModStore
      .getState()
      .showToast("info", t("SteamCMD indiriliyor ve kuruluyor..."), 4000);
    try {
      const status = await tauriApi.setupSteamCmd();
      set({ steamCmdStatus: status, isSettingUpSteamCmd: false });
      useModStore
        .getState()
        .showToast("success", t("SteamCMD başarıyla kuruldu."), 3000);
      return status;
    } catch (err) {
      set({ isSettingUpSteamCmd: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("SteamCMD kurulumu başarısız: {0}", tauriApi.formatError(err)),
          5500,
        );
      return null;
    }
  },

  enqueueCollection: async (input) => {
    const trimmed = input.trim();
    if (!trimmed) return false;
    set({ isResolvingInput: true });
    try {
      const resolved = await tauriApi.resolveCollection(trimmed);
      set({ isResolvingInput: false });
      if (resolved.itemIds.length === 0) {
        useModStore
          .getState()
          .showToast("info", t("Koleksiyonda indirilebilir öğe bulunamadı."), 3000);
        return false;
      }
      useModStore
        .getState()
        .showToast(
          "info",
          t("{0}: {1} mod kuyruğa ekleniyor...", resolved.title ?? t("Koleksiyon #{0}", resolved.collectionId), resolved.itemIds.length),
          3200,
        );
      return await get().enqueueDownloads(resolved.itemIds);
    } catch (err) {
      set({ isResolvingInput: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Koleksiyon çözümlenemedi: {0}", tauriApi.formatError(err)),
          5000,
        );
      return false;
    }
  },

  addManualInput: async (input) => {
    const trimmed = input.trim();
    if (!trimmed) return false;
    set({ isResolvingInput: true });
    try {
      const resolved = await tauriApi.resolveWorkshopItem(trimmed);
      set({
        detectedItem: resolved,
        isResolvingInput: false,
      });

      if (resolved.kind === "collection") {
        return await get().enqueueCollection(resolved.workshopId);
      }

      return await get().enqueueDownloads([resolved.workshopId], {
        [resolved.workshopId]: resolved.title,
      });
    } catch (err) {
      set({ isResolvingInput: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Workshop öğesi çözümlenemedi: {0}", tauriApi.formatError(err)),
          5000,
        );
      return false;
    }
  },

  enqueueDownloads: async (ids, titlesById) => {
    const uniqueIds = Array.from(
      new Set(ids.map((id) => id.trim()).filter(Boolean)),
    );
    if (uniqueIds.length === 0) return false;

    let status = get().steamCmdStatus;
    if (!status) {
      status = await get().checkSteamCmdStatus();
    }
    if (!status?.installed) {
      status = await get().setupSteamCmd();
      if (!status?.installed) {
        return false;
      }
    }

    set((state) => {
      const nextJobs = { ...state.jobs };
      const nextOrder = [...state.jobOrder];

      for (const id of uniqueIds) {
        const existingTitle = nextJobs[id]?.title ?? null;
        nextJobs[id] = {
          workshopId: id,
          title: titlesById?.[id] ?? existingTitle,
          status: "queued",
          percent: null,
          message: t("Sırada bekleniyor..."),
        };
        if (!nextOrder.includes(id)) {
          nextOrder.push(id);
        }
      }

      return {
        jobs: nextJobs,
        jobOrder: nextOrder,
        isDownloading: true,
        batchStartedAt: state.isDownloading
          ? state.batchStartedAt ?? Date.now()
          : Date.now(),
        batchFinishedAt: null,
      };
    });

    try {
      await tauriApi.enqueueWorkshopDownloads(uniqueIds);
      return true;
    } catch (err) {
      const errMsg = tauriApi.formatError(err);
      set((state) => {
        const nextJobs = { ...state.jobs };
        for (const id of uniqueIds) {
          if (nextJobs[id]?.status === "queued") {
            nextJobs[id] = {
              ...nextJobs[id],
              status: "error",
              message: errMsg,
            };
          }
        }
        const stillDownloading = Object.values(nextJobs).some((j) =>
          isJobActive(j.status),
        );
        return {
          jobs: nextJobs,
          isDownloading: stillDownloading,
          batchFinishedAt: stillDownloading ? null : Date.now(),
        };
      });
      useModStore
        .getState()
        .showToast("error", t("İndirme başlatılamadı: {0}", errMsg), 5500);
      return false;
    }
  },

  cancelDownloads: async () => {
    try {
      await tauriApi.cancelDownloads();
      hadDoneInCurrentBatch = false;
      set((state) => {
        const nextJobs = { ...state.jobs };
        for (const id of Object.keys(nextJobs)) {
          if (isJobActive(nextJobs[id].status)) {
            nextJobs[id] = {
              ...nextJobs[id],
              status: "cancelled",
              message: t("Kullanıcı tarafından iptal edildi."),
            };
          }
        }
        return {
          jobs: nextJobs,
          isDownloading: false,
          batchFinishedAt: Date.now(),
        };
      });
      useModStore
        .getState()
        .showToast("info", t("İndirme kuyruğu iptal edildi."), 2600);
    } catch (err) {
      useModStore
        .getState()
        .showToast(
          "error",
          t("İptal edilemedi: {0}", tauriApi.formatError(err)),
          4500,
        );
    }
  },

  clearCompletedJobs: () => {
    set((state) => {
      const nextJobs: Record<string, DownloadJob> = {};
      const nextOrder: string[] = [];
      for (const id of state.jobOrder) {
        const job = state.jobs[id];
        if (job && isJobActive(job.status)) {
          nextJobs[id] = job;
          nextOrder.push(id);
        }
      }
      return {
        jobs: nextJobs,
        jobOrder: nextOrder,
        batchStartedAt: nextOrder.length === 0 ? null : state.batchStartedAt,
        batchFinishedAt: nextOrder.length === 0 ? null : state.batchFinishedAt,
      };
    });
  },

  clearLogs: () => set({ logs: [] }),

  checkUpdates: async (silent = false) => {
    if (get().isCheckingUpdates) return get().updates;
    set({ isCheckingUpdates: true });
    try {
      const results = await tauriApi.checkSteamCmdUpdates();
      set({
        updates: results,
        hasCheckedUpdates: true,
        isCheckingUpdates: false,
      });
      if (!silent) {
        const outdatedCount = results.filter((u) => u.updateAvailable).length;
        if (outdatedCount > 0) {
          useModStore
            .getState()
            .showToast(
              "info",
              t("{0} mod için güncelleme mevcut.", outdatedCount),
              3600,
            );
        } else {
          useModStore
            .getState()
            .showToast("success", t("Tüm takip edilen modlar güncel."), 2800);
        }
      }
      return results;
    } catch (err) {
      set({ isCheckingUpdates: false });
      if (!silent) {
        useModStore
          .getState()
          .showToast(
            "error",
            t("Güncelleme kontrolü başarısız: {0}", tauriApi.formatError(err)),
            5000,
          );
      }
      return [];
    }
  },

  updateCompatibleOutdated: async () => {
    const compatibleOutdated = get().updates.filter(
      (u) => u.updateAvailable && u.compatibility === "compatible",
    );
    if (compatibleOutdated.length === 0) return;
    const titles: Record<string, string | null> = {};
    for (const u of compatibleOutdated) {
      titles[u.workshopId] = u.modName;
    }
    set({ activeTab: "downloads" });
    await get().enqueueDownloads(
      compatibleOutdated.map((u) => u.workshopId),
      titles,
    );
  },

  updateAllOutdated: async () => {
    const outdated = get().updates.filter((u) => u.updateAvailable);
    if (outdated.length === 0) return;
    const titles: Record<string, string | null> = {};
    for (const u of outdated) {
      titles[u.workshopId] = u.modName;
    }
    set({ activeTab: "downloads" });
    await get().enqueueDownloads(
      outdated.map((u) => u.workshopId),
      titles,
    );
  },

  rollbackMod: async (workshopId, onComplete) => {
    if (get().rollingBackId) return false;
    const target = get().updates.find((u) => u.workshopId === workshopId);
    set({ rollingBackId: workshopId });
    try {
      await tauriApi.rollbackModUpdate(workshopId);
      set({ rollingBackId: null });
      useModStore
        .getState()
        .showToast(
          "success",
          target
            ? t("\"{0}\" eski sürümüne geri yüklendi.", target.modName)
            : t("Mod #{0} eski sürümüne geri yüklendi.", workshopId),
          3600,
        );
      await onComplete?.();
      await get().checkUpdates(true);
      return true;
    } catch (err) {
      set({ rollingBackId: null });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Geri yükleme başarısız: {0}", tauriApi.formatError(err)),
          5500,
        );
      return false;
    }
  },

  toggleConsole: () =>
    set((state) => ({ isConsoleOpen: !state.isConsoleOpen })),
  setConsoleOpen: (open) => set({ isConsoleOpen: open }),
}));
