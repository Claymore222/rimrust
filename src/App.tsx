import { Suspense, lazy, useCallback, useEffect, useRef } from "react";
import { StatusBar } from "./components/layout/StatusBar";
import { TopBar } from "./components/layout/TopBar";
import { ActionSidebar } from "./components/mods/ActionSidebar";
import { IssuesDrawer } from "./components/mods/IssuesDrawer";
import { ModDetailsPanel } from "./components/mods/ModDetailsPanel";
import { ModListsPanel } from "./components/mods/ModListsPanel";
import { useLanguageStore } from "./i18n";
import * as tauriApi from "./services/tauriApi";
import { useAppUpdateStore } from "./store/useAppUpdateStore";
import { useDownloadStore } from "./store/useDownloadStore";
import { useModStore } from "./store/useModStore";
import { useProfileStore } from "./store/useProfileStore";
import { useSettingsStore } from "./store/useSettingsStore";
import type { AppPaths } from "./types/settings";

// Lazy-loaded secondary tabs (kept out of initial startup bundle)
const WorkshopTabView = lazy(() =>
  import("./components/workshop/WorkshopTabView").then((m) => ({
    default: m.WorkshopTabView,
  })),
);
const UpdatesTabView = lazy(() =>
  import("./components/workshop/UpdatesTabView").then((m) => ({
    default: m.UpdatesTabView,
  })),
);
const DownloadsTabView = lazy(() =>
  import("./components/workshop/DownloadsTabView").then((m) => ({
    default: m.DownloadsTabView,
  })),
);

// Lazy-loaded modals (zero DOM/hook overhead until opened)
const SettingsModal = lazy(() =>
  import("./components/modals/SettingsModal").then((m) => ({
    default: m.SettingsModal,
  })),
);
const ProfilesModal = lazy(() =>
  import("./components/modals/ProfilesModal").then((m) => ({
    default: m.ProfilesModal,
  })),
);
const LogAnalyzerModal = lazy(() =>
  import("./components/modals/LogAnalyzerModal").then((m) => ({
    default: m.LogAnalyzerModal,
  })),
);
const UserRulesModal = lazy(() =>
  import("./components/modals/UserRulesModal").then((m) => ({
    default: m.UserRulesModal,
  })),
);
const ToolsModal = lazy(() =>
  import("./components/modals/ToolsModal").then((m) => ({
    default: m.ToolsModal,
  })),
);
const DeleteModModal = lazy(() =>
  import("./components/modals/DeleteModModal").then((m) => ({
    default: m.DeleteModModal,
  })),
);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function App() {
  const inactiveSearchRef = useRef<HTMLInputElement>(null);

  const initSettings = useSettingsStore((s) => s.initSettings);
  const settings = useSettingsStore((s) => s.settings);
  const isSettingsOpen = useSettingsStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useSettingsStore((s) => s.setSettingsOpen);

  const scanMods = useModStore((s) => s.scanMods);
  const saveModsConfig = useModStore((s) => s.saveModsConfig);
  const undo = useModStore((s) => s.undo);
  const redo = useModStore((s) => s.redo);
  const isDeleteModOpen = useModStore((s) => s.pendingDeleteMod !== null);

  const activeTab = useDownloadStore((s) => s.activeTab);
  const workshopMode = useDownloadStore((s) => s.workshopMode);
  const initDownloadListeners = useDownloadStore((s) => s.initListeners);
  const checkSteamCmdStatus = useDownloadStore((s) => s.checkSteamCmdStatus);
  const fetchCatalogStatus = useDownloadStore((s) => s.fetchCatalogStatus);

  const loadAppVersion = useAppUpdateStore((s) => s.loadCurrentVersion);
  const checkAppUpdate = useAppUpdateStore((s) => s.checkForUpdate);

  const loadProfiles = useProfileStore((s) => s.loadProfiles);
  const isProfilesOpen = useProfileStore((s) => s.isProfilesOpen);
  const isLogAnalyzerOpen = useProfileStore((s) => s.isLogAnalyzerOpen);
  const isUserRulesOpen = useProfileStore((s) => s.isUserRulesOpen);
  const isToolsOpen = useProfileStore((s) => s.isToolsOpen);
  const setProfilesOpen = useProfileStore((s) => s.setProfilesOpen);
  const setLogAnalyzerOpen = useProfileStore((s) => s.setLogAnalyzerOpen);
  const openTools = useProfileStore((s) => s.openTools);
  const launchGame = useProfileStore((s) => s.launchGame);

  // Parallel startup bootstrap: load profiles & SteamCMD status without blocking initial mod scan
  useEffect(() => {
    let cancelled = false;

    void loadProfiles();
    void checkSteamCmdStatus();
    void fetchCatalogStatus();
    void loadAppVersion();

    const updateTimer = setTimeout(() => {
      if (!cancelled) {
        void checkAppUpdate(true);
      }
    }, 2500);

    const bootstrap = async () => {
      const resolved = await initSettings();
      if (cancelled) return;
      const { gameDir, localModsDir, workshopModsDir, configDir } =
        resolved.paths;
      if (gameDir || localModsDir || workshopModsDir || configDir) {
        await scanMods(resolved.paths);
      } else {
        setSettingsOpen(true);
      }
    };
    void bootstrap();

    return () => {
      cancelled = true;
      clearTimeout(updateTimer);
    };
  }, [
    initSettings,
    loadProfiles,
    checkSteamCmdStatus,
    fetchCatalogStatus,
    loadAppVersion,
    checkAppUpdate,
    scanMods,
    setSettingsOpen,
  ]);

  // Issue and About.xml warning texts come from the backend: scan again in the new language
  useEffect(
    () =>
      useLanguageStore.subscribe((state, prev) => {
        if (state.language === prev.language) return;
        const { mods, scanMods: rescan } = useModStore.getState();
        if (mods.length > 0) {
          void rescan(useSettingsStore.getState().settings.paths);
        }
      }),
    [],
  );

  // Subscribe to Steam Workshop / SteamCMD backend events
  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | null = null;

    void initDownloadListeners(() => {
      const latestPaths = useSettingsStore.getState().settings.paths;
      void useModStore.getState().scanMods(latestPaths);
    }).then((unlisten) => {
      if (disposed) {
        unlisten();
      } else {
        cleanup = unlisten;
      }
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [initDownloadListeners]);

  // Safety guard: guarantee native child Workshop WebView is hidden whenever off browser mode or modal opens
  useEffect(() => {
    const anyModalOpen =
      isSettingsOpen ||
      isProfilesOpen ||
      isLogAnalyzerOpen ||
      isUserRulesOpen ||
      isToolsOpen ||
      isDeleteModOpen;
    if (activeTab !== "workshop" || workshopMode !== "browser" || anyModalOpen) {
      void tauriApi
        .syncWorkshopWebview({
          x: 0,
          y: 0,
          width: 0,
          height: 0,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
          visible: false,
        })
        .catch(() => {
          // Ignore if webview hasn't been created yet
        });
    }
  }, [
    activeTab,
    workshopMode,
    isSettingsOpen,
    isProfilesOpen,
    isLogAnalyzerOpen,
    isUserRulesOpen,
    isToolsOpen,
    isDeleteModOpen,
  ]);

  const handleRefresh = useCallback(() => {
    void scanMods(settings.paths);
  }, [scanMods, settings.paths]);

  const handleSavedAndRescan = useCallback(
    async (paths: AppPaths) => {
      await scanMods(paths);
    },
    [scanMods],
  );

  const handleOpenProfiles = useCallback(() => {
    setProfilesOpen(true);
  }, [setProfilesOpen]);

  const handleOpenLogAnalyzer = useCallback(() => {
    setLogAnalyzerOpen(true);
  }, [setLogAnalyzerOpen]);

  const handleOpenTools = useCallback(() => {
    openTools("todds");
  }, [openTools]);

  const handleLaunchGame = useCallback(() => {
    void launchGame(settings.launchArgs, settings.launchViaSteam);
  }, [launchGame, settings.launchArgs, settings.launchViaSteam]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const modKey = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (modKey && key === "s") {
        e.preventDefault();
        void saveModsConfig();
        return;
      }

      if (modKey && key === "f") {
        if (useDownloadStore.getState().activeTab === "mods") {
          e.preventDefault();
          inactiveSearchRef.current?.focus();
          inactiveSearchRef.current?.select();
        }
        return;
      }

      if (modKey && !isEditableElement(e.target)) {
        if (key === "z" && !e.shiftKey) {
          e.preventDefault();
          undo();
          return;
        }
        if (key === "y" || (key === "z" && e.shiftKey)) {
          e.preventDefault();
          redo();
          return;
        }
      }

      if (e.key === "Escape") {
        const anyModalOpen =
          useSettingsStore.getState().isSettingsOpen ||
          useProfileStore.getState().isProfilesOpen ||
          useProfileStore.getState().isLogAnalyzerOpen ||
          useProfileStore.getState().isUserRulesOpen ||
          useProfileStore.getState().isToolsOpen ||
          useModStore.getState().pendingDeleteMod !== null;
        if (!anyModalOpen && useModStore.getState().isIssuesDrawerOpen) {
          useModStore.getState().setIssuesDrawerOpen(false);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [saveModsConfig, undo, redo]);

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0e0e12] text-zinc-200 overflow-hidden">
      <TopBar onOpenProfiles={handleOpenProfiles} />

      {activeTab === "mods" ? (
        <>
          <main className="flex-1 min-h-0 flex overflow-hidden">
            <ModDetailsPanel />
            <ModListsPanel inactiveSearchRef={inactiveSearchRef} />
            <ActionSidebar
              onRefresh={handleRefresh}
              onOpenProfiles={handleOpenProfiles}
              onOpenLogAnalyzer={handleOpenLogAnalyzer}
              onOpenTools={handleOpenTools}
              onLaunchGame={handleLaunchGame}
            />
          </main>
          <IssuesDrawer />
        </>
      ) : (
        <main className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <Suspense fallback={null}>
            {activeTab === "workshop" ? (
              <WorkshopTabView />
            ) : activeTab === "updates" ? (
              <UpdatesTabView />
            ) : (
              <DownloadsTabView />
            )}
          </Suspense>
        </main>
      )}

      <StatusBar />

      {/* Conditionally mounted lazy modals — zero DOM/hook cost at startup */}
      <Suspense fallback={null}>
        {isSettingsOpen && (
          <SettingsModal onSavedAndRescan={handleSavedAndRescan} />
        )}
        {isProfilesOpen && <ProfilesModal />}
        {isLogAnalyzerOpen && <LogAnalyzerModal />}
        {isUserRulesOpen && <UserRulesModal />}
        {isToolsOpen && <ToolsModal />}
        {isDeleteModOpen && <DeleteModModal />}
      </Suspense>
    </div>
  );
}
