import { t } from "../i18n";
import { create } from "zustand";
import * as tauriApi from "../services/tauriApi";
import type { AppUpdateAvailable } from "../services/tauriApi";
import { useModStore } from "./useModStore";

export type AppUpdateStatus =
  | "idle"
  | "checking"
  | "available"
  | "upToDate"
  | "downloading"
  | "installing"
  | "error";

interface AppUpdateState {
  currentVersion: string;
  availableUpdate: AppUpdateAvailable | null;
  status: AppUpdateStatus;
  downloadPercent: number | null;
  downloadedBytes: number;
  totalBytes: number | null;
  errorMessage: string | null;
  dismissedBanner: boolean;
  scrollToUpdateRequested: boolean;

  loadCurrentVersion: () => Promise<string>;
  checkForUpdate: (silent?: boolean) => Promise<AppUpdateAvailable | null>;
  installUpdate: () => Promise<void>;
  dismissBanner: () => void;
  requestScrollToUpdate: () => void;
  clearScrollToUpdate: () => void;
}

export const useAppUpdateStore = create<AppUpdateState>((set, get) => ({
  currentVersion: "0.1.0",
  availableUpdate: null,
  status: "idle",
  downloadPercent: null,
  downloadedBytes: 0,
  totalBytes: null,
  errorMessage: null,
  dismissedBanner: false,
  scrollToUpdateRequested: false,

  loadCurrentVersion: async () => {
    const version = await tauriApi.getAppVersion();
    set({ currentVersion: version });
    return version;
  },

  checkForUpdate: async (silent = false) => {
    const currentStatus = get().status;
    if (
      currentStatus === "checking" ||
      currentStatus === "downloading" ||
      currentStatus === "installing"
    ) {
      return get().availableUpdate;
    }

    set({
      status: silent ? currentStatus : "checking",
      errorMessage: silent ? get().errorMessage : null,
    });

    try {
      const update = await tauriApi.checkAppUpdate();
      if (update) {
        set({
          currentVersion: update.currentVersion || get().currentVersion,
          availableUpdate: update,
          status: "available",
          errorMessage: null,
          dismissedBanner: false,
        });
        if (!silent) {
          useModStore
            .getState()
            .showToast("info", t("Yeni RimRust sürümü mevcut: v{0}", update.version), 3600);
        }
        return update;
      }

      set({
        availableUpdate: null,
        status: silent ? "idle" : "upToDate",
        errorMessage: null,
      });
      if (!silent) {
        useModStore
          .getState()
          .showToast(
            "success",
            t("RimRust güncel (v{0}).", get().currentVersion),
            2800,
          );
      }
      return null;
    } catch (err) {
      if (silent) {
        set({ status: get().availableUpdate ? "available" : "idle" });
        return null;
      }

      const detail = tauriApi.formatError(err);
      const message = t("Güncelleme denetlenemedi: {0}", detail);
      set({
        status: "error",
        errorMessage: message,
      });
      useModStore.getState().showToast("error", message, 5000);
      return null;
    }
  },

  installUpdate: async () => {
    const { status } = get();
    if (status === "downloading" || status === "installing") return;

    set({
      status: "downloading",
      downloadPercent: 0,
      downloadedBytes: 0,
      totalBytes: null,
      errorMessage: null,
    });

    try {
      let downloaded = 0;
      let total: number | null = null;

      await tauriApi.downloadAndInstallAppUpdate((ev) => {
        if (ev.event === "Started") {
          total = ev.contentLength;
          downloaded = 0;
          set({
            status: "downloading",
            totalBytes: total,
            downloadedBytes: 0,
            downloadPercent: total && total > 0 ? 0 : null,
          });
        } else if (ev.event === "Progress") {
          downloaded += ev.chunkLength;
          const pct =
            total && total > 0
              ? Math.min(100, Math.round((downloaded / total) * 100))
              : null;
          set({
            downloadedBytes: downloaded,
            downloadPercent: pct,
          });
        } else if (ev.event === "Finished") {
          set({
            status: "installing",
            downloadPercent: 100,
          });
        }
      });
    } catch (err) {
      const detail = tauriApi.formatError(err);
      const message = t("Güncelleme kurulamadı: {0}", detail);
      set({
        status: "error",
        errorMessage: message,
      });
      useModStore.getState().showToast("error", message, 5500);
    }
  },

  dismissBanner: () => set({ dismissedBanner: true }),
  requestScrollToUpdate: () => set({ scrollToUpdateRequested: true }),
  clearScrollToUpdate: () => set({ scrollToUpdateRequested: false }),
}));
