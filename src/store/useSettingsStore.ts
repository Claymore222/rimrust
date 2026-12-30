import { create } from "zustand";
import * as tauriApi from "../services/tauriApi";
import type { AppPaths, AppSettings, DetectedPaths } from "../types/settings";
import type { CommunityRulesStatus } from "../types/validation";
import {
  getSystemLanguage,
  normalizeLanguage,
  setActiveLanguage,
  type Language,
} from "../i18n";
import { normalizePkgId } from "../utils/modUtils";

const DEFAULT_SETTINGS: AppSettings = {
  paths: {
    gameDir: null,
    localModsDir: null,
    workshopModsDir: null,
    configDir: null,
  },
  useCommunityRules: true,
  launchArgs: [],
  launchViaSteam: true,
  modColors: {},
  steamcmdPath: null,
  language: null,
};

/** Backend first: messages requested after the switch must already be in the new language. */
async function applyLanguage(language: Language | null): Promise<void> {
  const active = normalizeLanguage(language) ?? getSystemLanguage();
  try {
    await tauriApi.setLanguage(active);
  } catch {
    // Non-fatal: only backend messages stay in the previous language
  }
  setActiveLanguage(active);
}

function cleanPath(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

interface SettingsState {
  settings: AppSettings;
  detectedPaths: DetectedPaths | null;
  communityRulesStatus: CommunityRulesStatus | null;
  isSettingsOpen: boolean;
  isLoading: boolean;
  isUpdatingRules: boolean;
  error: string | null;

  initSettings: () => Promise<AppSettings>;
  runDetectPaths: () => Promise<DetectedPaths | null>;
  updatePaths: (partial: Partial<AppPaths>) => void;
  saveSettings: (nextSettings?: AppSettings) => Promise<void>;
  setLanguage: (language: Language | null) => Promise<void>;
  setModColor: (packageId: string, color: string | null) => Promise<void>;
  toggleCommunityRules: (enabled?: boolean) => Promise<void>;
  refreshCommunityRules: () => Promise<CommunityRulesStatus>;
  setSettingsOpen: (open: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  detectedPaths: null,
  communityRulesStatus: null,
  isSettingsOpen: false,
  isLoading: false,
  isUpdatingRules: false,
  error: null,

  initSettings: async () => {
    set({ isLoading: true, error: null });
    try {
      // Load saved settings + community rules status in parallel first
      const [loadedRes, rulesRes] = await Promise.allSettled([
        tauriApi.loadSettings(),
        tauriApi.getCommunityRulesStatus(),
      ]);

      const loaded: AppSettings =
        loadedRes.status === "fulfilled"
          ? {
              ...DEFAULT_SETTINGS,
              ...loadedRes.value,
              paths: {
                ...DEFAULT_SETTINGS.paths,
                ...loadedRes.value.paths,
              },
              modColors: loadedRes.value.modColors ?? {},
              language: normalizeLanguage(loadedRes.value.language),
            }
          : DEFAULT_SETTINGS;

      await applyLanguage(loaded.language);

      const rulesStatus =
        rulesRes.status === "fulfilled" ? rulesRes.value : null;

      const mergedPaths: AppPaths = {
        gameDir: cleanPath(loaded.paths.gameDir),
        localModsDir: cleanPath(loaded.paths.localModsDir),
        workshopModsDir: cleanPath(loaded.paths.workshopModsDir),
        configDir: cleanPath(loaded.paths.configDir),
      };

      const hasCorePaths = Boolean(mergedPaths.gameDir && mergedPaths.configDir);

      // Fast path: if gameDir & configDir are already configured, return immediately
      // so mod scanning starts without blocking on detectPaths(), and refresh detectedPaths in background.
      if (hasCorePaths) {
        const finalSettings: AppSettings = {
          ...loaded,
          paths: mergedPaths,
          steamcmdPath: cleanPath(loaded.steamcmdPath),
        };

        set({
          settings: finalSettings,
          communityRulesStatus: rulesStatus,
          isLoading: false,
        });

        void tauriApi
          .detectPaths()
          .then((detected) => {
            set({ detectedPaths: detected });
          })
          .catch(() => {
            // Non-fatal background detection failure
          });

        return finalSettings;
      }

      // First-time setup path: await detectPaths() to auto-fill missing paths
      let detected: DetectedPaths | null = null;
      try {
        detected = await tauriApi.detectPaths();
      } catch {
        detected = null;
      }

      let autoFilled = false;
      if (detected) {
        if (!mergedPaths.gameDir && detected.paths.gameDir) {
          mergedPaths.gameDir = detected.paths.gameDir;
          autoFilled = true;
        }
        if (!mergedPaths.localModsDir && detected.paths.localModsDir) {
          mergedPaths.localModsDir = detected.paths.localModsDir;
          autoFilled = true;
        }
        if (!mergedPaths.workshopModsDir && detected.paths.workshopModsDir) {
          mergedPaths.workshopModsDir = detected.paths.workshopModsDir;
          autoFilled = true;
        }
        if (!mergedPaths.configDir && detected.paths.configDir) {
          mergedPaths.configDir = detected.paths.configDir;
          autoFilled = true;
        }
      }

      const finalSettings: AppSettings = {
        ...loaded,
        paths: mergedPaths,
        steamcmdPath: cleanPath(loaded.steamcmdPath),
      };

      set({
        settings: finalSettings,
        detectedPaths: detected,
        communityRulesStatus: rulesStatus,
        isLoading: false,
      });

      if (autoFilled) {
        try {
          await tauriApi.saveSettings(finalSettings);
        } catch {
          // Non-fatal if initial auto-save fails
        }
      }

      return finalSettings;
    } catch (err) {
      const msg = tauriApi.formatError(err);
      set({ isLoading: false, error: msg });
      return get().settings;
    }
  },

  runDetectPaths: async () => {
    try {
      const detected = await tauriApi.detectPaths();
      set({ detectedPaths: detected, error: null });
      return detected;
    } catch (err) {
      set({ error: tauriApi.formatError(err) });
      return null;
    }
  },

  updatePaths: (partial) => {
    set((state) => ({
      settings: {
        ...state.settings,
        paths: {
          ...state.settings.paths,
          ...partial,
        },
      },
    }));
  },

  saveSettings: async (nextSettings) => {
    const toSave = nextSettings ?? get().settings;
    const normalized: AppSettings = {
      ...toSave,
      paths: {
        gameDir: cleanPath(toSave.paths.gameDir),
        localModsDir: cleanPath(toSave.paths.localModsDir),
        workshopModsDir: cleanPath(toSave.paths.workshopModsDir),
        configDir: cleanPath(toSave.paths.configDir),
      },
      steamcmdPath: cleanPath(toSave.steamcmdPath),
    };
    await tauriApi.saveSettings(normalized);
    set({ settings: normalized, error: null });
  },

  setLanguage: async (language) => {
    const nextSettings: AppSettings = { ...get().settings, language };
    set({ settings: nextSettings });
    await applyLanguage(language);
    try {
      await tauriApi.saveSettings(nextSettings);
    } catch (err) {
      set({ error: tauriApi.formatError(err) });
    }
  },

  setModColor: async (packageId, color) => {
    const key = normalizePkgId(packageId);
    const prev = get().settings;
    const nextColors = { ...prev.modColors };
    if (color) {
      nextColors[key] = color;
    } else {
      delete nextColors[key];
    }
    const nextSettings: AppSettings = {
      ...prev,
      modColors: nextColors,
    };
    set({ settings: nextSettings });
    try {
      await tauriApi.saveSettings(nextSettings);
    } catch (err) {
      set({ error: tauriApi.formatError(err) });
    }
  },

  toggleCommunityRules: async (enabled) => {
    const prev = get().settings;
    const nextValue =
      typeof enabled === "boolean" ? enabled : !prev.useCommunityRules;
    const nextSettings: AppSettings = {
      ...prev,
      useCommunityRules: nextValue,
    };
    set({ settings: nextSettings });
    try {
      await tauriApi.saveSettings(nextSettings);
    } catch (err) {
      set({ error: tauriApi.formatError(err) });
    }
  },

  refreshCommunityRules: async () => {
    set({ isUpdatingRules: true, error: null });
    try {
      const status = await tauriApi.updateCommunityRules();
      set({ communityRulesStatus: status, isUpdatingRules: false });
      return status;
    } catch (err) {
      const msg = tauriApi.formatError(err);
      set({ isUpdatingRules: false, error: msg });
      throw err;
    }
  },

  setSettingsOpen: (open) => set({ isSettingsOpen: open }),
}));
