import { t } from "../i18n";
import { create } from "zustand";
import * as tauriApi from "../services/tauriApi";
import type {
  ModListSnapshot,
  UserRuleKind,
  UserSortRule,
} from "../types/extras";
import type {
  ImportModListResult,
  LogAnalysisResult,
  ModProfile,
} from "../types/system";
import { useModStore } from "./useModStore";

interface ProfileState {
  profiles: ModProfile[];
  activeProfileId: string | null;
  isProfilesOpen: boolean;
  isLogAnalyzerOpen: boolean;
  lastImportResult: ImportModListResult | null;
  logAnalysis: LogAnalysisResult | null;

  // Save History Snapshots
  history: ModListSnapshot[];
  isLoadingHistory: boolean;

  // Custom User Sorting Rules
  userRules: UserSortRule[];
  isLoadingUserRules: boolean;
  isSavingUserRule: boolean;
  isUserRulesOpen: boolean;
  userRulesInitialPkgId: string | null;

  // Wave 2 Tools Modal (todds + Mod Config Cleaner)
  isToolsOpen: boolean;
  toolsInitialTab: "todds" | "configs";
  toolsConfigSearch: string;

  isLoadingProfiles: boolean;
  isSavingProfile: boolean;
  isImporting: boolean;
  isExporting: boolean;
  isAnalyzingLog: boolean;
  isLaunchingGame: boolean;

  loadProfiles: () => Promise<ModProfile[]>;
  saveProfile: (
    name: string,
    description: string | null,
    activeIds: string[],
    existingId?: string | null,
  ) => Promise<ModProfile | null>;
  deleteProfile: (id: string) => Promise<boolean>;
  applyProfile: (
    profile: ModProfile,
    applyActiveIdsFn: (packageIds: string[]) => number,
  ) => void;
  importFromFile: (
    applyActiveIdsFn: (packageIds: string[]) => number,
  ) => Promise<ImportModListResult | null>;
  importFromSaveFile: (
    applyActiveIdsFn: (packageIds: string[]) => number,
  ) => Promise<ImportModListResult | null>;
  exportToXml: (activeIds: string[]) => Promise<boolean>;
  copyModList: (
    activeIds: string[],
    format: "text" | "markdown",
  ) => Promise<boolean>;
  launchGame: (
    args?: string[] | null,
    viaSteam?: boolean | null,
  ) => Promise<void>;
  analyzeLog: (customPath?: string | null) => Promise<LogAnalysisResult | null>;

  loadModHistory: () => Promise<ModListSnapshot[]>;
  deleteModHistoryEntry: (id: string) => Promise<boolean>;

  loadUserRules: () => Promise<UserSortRule[]>;
  addUserRule: (params: {
    packageId: string;
    kind: UserRuleKind;
    targetPackageId?: string | null;
    comment?: string | null;
  }) => Promise<boolean>;
  removeUserRule: (id: string) => Promise<boolean>;
  openUserRules: (initialPkgId?: string | null) => void;
  closeUserRules: () => void;

  openTools: (tab?: "todds" | "configs", configSearch?: string) => void;
  closeTools: () => void;

  setProfilesOpen: (open: boolean) => void;
  setLogAnalyzerOpen: (open: boolean) => void;
  clearLastImportResult: () => void;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profiles: [],
  activeProfileId: null,
  isProfilesOpen: false,
  isLogAnalyzerOpen: false,
  lastImportResult: null,
  logAnalysis: null,

  history: [],
  isLoadingHistory: false,

  userRules: [],
  isLoadingUserRules: false,
  isSavingUserRule: false,
  isUserRulesOpen: false,
  userRulesInitialPkgId: null,

  isToolsOpen: false,
  toolsInitialTab: "todds",
  toolsConfigSearch: "",

  isLoadingProfiles: false,
  isSavingProfile: false,
  isImporting: false,
  isExporting: false,
  isAnalyzingLog: false,
  isLaunchingGame: false,

  loadProfiles: async () => {
    set({ isLoadingProfiles: true });
    try {
      const profiles = await tauriApi.listProfiles();
      set({ profiles, isLoadingProfiles: false });
      return profiles;
    } catch (err) {
      set({ isLoadingProfiles: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Profiller yüklenemedi: {0}", tauriApi.formatError(err)),
          4500,
        );
      return [];
    }
  },

  saveProfile: async (name, description, activeIds, existingId) => {
    const trimmedName = name.trim();
    if (!trimmedName) return null;

    set({ isSavingProfile: true });
    try {
      const saved = await tauriApi.saveProfile({
        id: existingId ?? null,
        name: trimmedName,
        description: description?.trim() ? description.trim() : null,
        activeIds,
      });

      set((state) => {
        const exists = state.profiles.some((p) => p.id === saved.id);
        const nextProfiles = exists
          ? state.profiles.map((p) => (p.id === saved.id ? saved : p))
          : [saved, ...state.profiles];
        return {
          profiles: nextProfiles,
          activeProfileId: saved.id,
          isSavingProfile: false,
        };
      });

      useModStore
        .getState()
        .showToast(
          "success",
          existingId
            ? t("\"{0}\" profili güncellendi ({1} mod).", saved.name, saved.activeIds.length)
            : t("\"{0}\" profili kaydedildi ({1} mod).", saved.name, saved.activeIds.length),
          3000,
        );
      return saved;
    } catch (err) {
      set({ isSavingProfile: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Profil kaydedilemedi: {0}", tauriApi.formatError(err)),
          5000,
        );
      return null;
    }
  },

  deleteProfile: async (id) => {
    const target = get().profiles.find((p) => p.id === id);
    try {
      await tauriApi.deleteProfile(id);
      set((state) => ({
        profiles: state.profiles.filter((p) => p.id !== id),
        activeProfileId:
          state.activeProfileId === id ? null : state.activeProfileId,
      }));
      useModStore
        .getState()
        .showToast(
          "info",
          target ? t("\"{0}\" profili silindi.", target.name) : t("Profil silindi."),
          2600,
        );
      return true;
    } catch (err) {
      useModStore
        .getState()
        .showToast(
          "error",
          t("Profil silinemedi: {0}", tauriApi.formatError(err)),
          4500,
        );
      return false;
    }
  },

  applyProfile: (profile, applyActiveIdsFn) => {
    const appliedCount = applyActiveIdsFn(profile.activeIds);
    set({ activeProfileId: profile.id });
    const missingCount = Math.max(0, profile.activeIds.length - appliedCount);
    useModStore
      .getState()
      .showToast(
        missingCount > 0 ? "info" : "success",
        missingCount > 0
          ? t("\"{0}\" yüklendi ({1} aktif, {2} kurulu değil).", profile.name, appliedCount, missingCount)
          : t("\"{0}\" profili yüklendi ({1} mod).", profile.name, appliedCount),
        3400,
      );
  },

  importFromFile: async (applyActiveIdsFn) => {
    try {
      const filePath = await tauriApi.pickXmlFile();
      if (!filePath) return null;

      set({ isImporting: true });
      const result = await tauriApi.importModList(filePath);
      const appliedCount = applyActiveIdsFn(result.activeIds);

      set({
        lastImportResult: result,
        activeProfileId: null,
        isImporting: false,
      });

      const formatLabel =
        result.sourceFormat === "rimpy"
          ? "RimPy/RimSort"
          : result.sourceFormat === "modsConfig"
            ? "ModsConfig.xml"
            : "XML";

      useModStore
        .getState()
        .showToast(
          result.missingMods.length > 0 ? "info" : "success",
          result.missingMods.length > 0
            ? t("{0} içe aktarıldı ({1} aktif, {2} eksik mod).", formatLabel, appliedCount, result.missingMods.length)
            : t("{0} listesi içe aktarıldı ({1} aktif mod).", formatLabel, appliedCount),
          4000,
        );

      return result;
    } catch (err) {
      set({ isImporting: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("İçe aktarma hatası: {0}", tauriApi.formatError(err)),
          5000,
        );
      return null;
    }
  },

  importFromSaveFile: async (applyActiveIdsFn) => {
    try {
      let defaultDir: string | null = null;
      try {
        defaultDir = await tauriApi.getSavesDir();
      } catch {
        // Proceed without default directory
      }

      const filePath = await tauriApi.pickSaveFile(defaultDir);
      if (!filePath) return null;

      set({ isImporting: true });
      const result = await tauriApi.importModList(filePath);
      const appliedCount = applyActiveIdsFn(result.activeIds);

      set({
        lastImportResult: result,
        activeProfileId: null,
        isImporting: false,
      });

      useModStore
        .getState()
        .showToast(
          result.missingMods.length > 0 ? "info" : "success",
          result.missingMods.length > 0
            ? t("Save (.rws) mod listesi yüklendi ({0} aktif, {1} eksik mod).", appliedCount, result.missingMods.length)
            : t("Save (.rws) mod listesi yüklendi ({0} aktif mod).", appliedCount),
          4000,
        );

      return result;
    } catch (err) {
      set({ isImporting: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Save dosyası okunamadı: {0}", tauriApi.formatError(err)),
          5000,
        );
      return null;
    }
  },

  exportToXml: async (activeIds) => {
    try {
      const filePath = await tauriApi.saveXmlFile("RimRust_ModList.xml");
      if (!filePath) return false;

      set({ isExporting: true });
      await tauriApi.exportModListXml(filePath, activeIds);
      set({ isExporting: false });

      useModStore
        .getState()
        .showToast(
          "success",
          t("Mod listesi XML olarak dışa aktarıldı ({0} mod).", activeIds.length),
          3200,
        );
      return true;
    } catch (err) {
      set({ isExporting: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Dışa aktarma hatası: {0}", tauriApi.formatError(err)),
          5000,
        );
      return false;
    }
  },

  copyModList: async (activeIds, format) => {
    try {
      const text = await tauriApi.formatModListText(activeIds, format);
      await navigator.clipboard.writeText(text);
      useModStore
        .getState()
        .showToast(
          "success",
          format === "markdown"
            ? t("Mod listesi Markdown olarak panoya kopyalandı ({0} mod).", activeIds.length)
            : t("Mod listesi metin olarak panoya kopyalandı ({0} mod).", activeIds.length),
          2800,
        );
      return true;
    } catch (err) {
      useModStore
        .getState()
        .showToast(
          "error",
          t("Kopyalama hatası: {0}", tauriApi.formatError(err)),
          4500,
        );
      return false;
    }
  },

  launchGame: async (args, viaSteam) => {
    if (get().isLaunchingGame) return;
    set({ isLaunchingGame: true });
    try {
      await tauriApi.launchGame(args ?? null, viaSteam ?? null);
      useModStore
        .getState()
        .showToast("success", t("RimWorld başlatılıyor..."), 3000);
    } catch (err) {
      useModStore
        .getState()
        .showToast(
          "error",
          t("Oyun başlatılamadı: {0}", tauriApi.formatError(err)),
          5500,
        );
    } finally {
      set({ isLaunchingGame: false });
    }
  },

  analyzeLog: async (customPath) => {
    set({ isAnalyzingLog: true });
    try {
      const result = await tauriApi.analyzePlayerLog(customPath ?? null);
      set({ logAnalysis: result, isAnalyzingLog: false });
      return result;
    } catch (err) {
      set({ isAnalyzingLog: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Log analiz edilemedi: {0}", tauriApi.formatError(err)),
          5000,
        );
      return null;
    }
  },

  loadModHistory: async () => {
    set({ isLoadingHistory: true });
    try {
      const history = await tauriApi.listModHistory();
      set({ history, isLoadingHistory: false });
      return history;
    } catch (err) {
      set({ isLoadingHistory: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Kayıt geçmişi yüklenemedi: {0}", tauriApi.formatError(err)),
          4500,
        );
      return [];
    }
  },

  deleteModHistoryEntry: async (id) => {
    try {
      await tauriApi.deleteModHistoryEntry(id);
      set((state) => ({
        history: state.history.filter((h) => h.id !== id),
      }));
      useModStore.getState().showToast("info", t("Geçmiş kaydı silindi."), 2200);
      return true;
    } catch (err) {
      useModStore
        .getState()
        .showToast(
          "error",
          t("Geçmiş kaydı silinemedi: {0}", tauriApi.formatError(err)),
          4500,
        );
      return false;
    }
  },

  loadUserRules: async () => {
    set({ isLoadingUserRules: true });
    try {
      const rules = await tauriApi.listUserRules();
      set({ userRules: rules, isLoadingUserRules: false });
      return rules;
    } catch (err) {
      set({ isLoadingUserRules: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Özel sıralama kuralları yüklenemedi: {0}", tauriApi.formatError(err)),
          4500,
        );
      return [];
    }
  },

  addUserRule: async (params) => {
    set({ isSavingUserRule: true });
    try {
      const rules = await tauriApi.saveUserRule(params);
      set({ userRules: rules, isSavingUserRule: false });
      useModStore
        .getState()
        .showToast("success", t("Özel sıralama kuralı eklendi."), 2600);
      return true;
    } catch (err) {
      set({ isSavingUserRule: false });
      useModStore
        .getState()
        .showToast(
          "error",
          t("Kural eklenemedi: {0}", tauriApi.formatError(err)),
          5000,
        );
      return false;
    }
  },

  removeUserRule: async (id) => {
    try {
      const rules = await tauriApi.deleteUserRule(id);
      set({ userRules: rules });
      useModStore
        .getState()
        .showToast("info", t("Özel sıralama kuralı silindi."), 2200);
      return true;
    } catch (err) {
      useModStore
        .getState()
        .showToast(
          "error",
          t("Kural silinemedi: {0}", tauriApi.formatError(err)),
          4500,
        );
      return false;
    }
  },

  openUserRules: (initialPkgId = null) =>
    set({
      isUserRulesOpen: true,
      userRulesInitialPkgId: initialPkgId ?? null,
    }),

  closeUserRules: () =>
    set({
      isUserRulesOpen: false,
      userRulesInitialPkgId: null,
    }),

  openTools: (tab = "todds", configSearch = "") =>
    set({
      isToolsOpen: true,
      toolsInitialTab: tab,
      toolsConfigSearch: configSearch,
    }),

  closeTools: () =>
    set({
      isToolsOpen: false,
      toolsConfigSearch: "",
    }),

  setProfilesOpen: (open) => set({ isProfilesOpen: open }),
  setLogAnalyzerOpen: (open) => set({ isLogAnalyzerOpen: open }),
  clearLastImportResult: () => set({ lastImportResult: null }),
}));
