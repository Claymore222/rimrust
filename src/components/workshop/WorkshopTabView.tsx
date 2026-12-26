import { useT } from "../../i18n";
import { ArrowRight, Globe, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import { WorkshopCatalogView } from "./WorkshopCatalogView";
import { WorkshopToolbar } from "./WorkshopToolbar";

export function WorkshopTabView() {
  const t = useT();
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const rafIdRef = useRef<number | null>(null);
  const followUpRafRef = useRef<number | null>(null);

  const activeTab = useDownloadStore((s) => s.activeTab);
  const workshopMode = useDownloadStore((s) => s.workshopMode);
  const pendingWorkshopUrl = useDownloadStore((s) => s.pendingWorkshopUrl);
  const clearPendingWorkshopUrl = useDownloadStore(
    (s) => s.clearPendingWorkshopUrl,
  );
  const fetchCatalogStatus = useDownloadStore((s) => s.fetchCatalogStatus);
  const detectedItem = useDownloadStore((s) => s.detectedItem);
  const isDownloading = useDownloadStore((s) => s.isDownloading);
  const jobs = useDownloadStore((s) => s.jobs);
  const jobOrder = useDownloadStore((s) => s.jobOrder);
  const setActiveTab = useDownloadStore((s) => s.setActiveTab);

  const isSettingsOpen = useSettingsStore((s) => s.isSettingsOpen);
  const isProfilesOpen = useProfileStore((s) => s.isProfilesOpen);
  const isLogAnalyzerOpen = useProfileStore((s) => s.isLogAnalyzerOpen);
  const isUserRulesOpen = useProfileStore((s) => s.isUserRulesOpen);
  const isToolsOpen = useProfileStore((s) => s.isToolsOpen);
  const isDeleteModOpen = useModStore((s) => s.pendingDeleteMod !== null);

  const anyModalOpen =
    isSettingsOpen ||
    isProfilesOpen ||
    isLogAnalyzerOpen ||
    isUserRulesOpen ||
    isToolsOpen ||
    isDeleteModOpen;

  // CRITICAL: Only show native child WebView2 in "browser" mode when no modal is open
  const shouldShowWebview =
    activeTab === "workshop" && workshopMode === "browser" && !anyModalOpen;

  // Fetch local catalog status on mount
  useEffect(() => {
    void fetchCatalogStatus();
  }, [fetchCatalogStatus]);

  let activeDownloadsCount = 0;
  let doneDownloadsCount = 0;
  for (const id of jobOrder) {
    const j = jobs[id];
    if (!j) continue;
    if (
      j.status === "queued" ||
      j.status === "downloading" ||
      j.status === "installing"
    ) {
      activeDownloadsCount++;
    } else if (j.status === "done") {
      doneDownloadsCount++;
    }
  }
  const showSlimDownloadStrip = isDownloading || activeDownloadsCount > 0;

  const cancelPendingFrames = useCallback(() => {
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (followUpRafRef.current !== null) {
      cancelAnimationFrame(followUpRafRef.current);
      followUpRafRef.current = null;
    }
  }, []);

  const syncBoundsNow = useCallback(() => {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (!shouldShowWebview) {
      void tauriApi
        .syncWorkshopWebview({
          x: 0,
          y: 0,
          width: 0,
          height: 0,
          viewportWidth,
          viewportHeight,
          visible: false,
        })
        .catch(() => {
          // Ignore transient IPC error during unmount
        });
      return;
    }

    const el = viewportRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nextUrl = useDownloadStore.getState().pendingWorkshopUrl;
    if (nextUrl) {
      clearPendingWorkshopUrl();
    }

    void tauriApi
      .syncWorkshopWebview({
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
        viewportWidth,
        viewportHeight,
        visible: true,
        url: nextUrl,
      })
      .catch(() => {
        // Ignore transient IPC error while window resizes
      });
  }, [shouldShowWebview, clearPendingWorkshopUrl]);

  const scheduleSync = useCallback(
    (withFollowUpFrame = false) => {
      cancelPendingFrames();
      rafIdRef.current = requestAnimationFrame(() => {
        rafIdRef.current = null;
        syncBoundsNow();
        if (withFollowUpFrame) {
          followUpRafRef.current = requestAnimationFrame(() => {
            followUpRafRef.current = null;
            syncBoundsNow();
          });
        }
      });
    },
    [cancelPendingFrames, syncBoundsNow],
  );

  // Immediately hide when in catalog mode, modal opens, or tab leaves; otherwise sync on layout changes
  useEffect(() => {
    if (!shouldShowWebview) {
      cancelPendingFrames();
      syncBoundsNow();
      return;
    }
    scheduleSync(true);
  }, [
    shouldShowWebview,
    pendingWorkshopUrl,
    detectedItem,
    showSlimDownloadStrip,
    cancelPendingFrames,
    syncBoundsNow,
    scheduleSync,
  ]);

  // Observe both viewport AND parent container size changes + window resize (only relevant in browser mode)
  useEffect(() => {
    if (workshopMode !== "browser") return;
    const viewportEl = viewportRef.current;
    const containerEl = containerRef.current;
    if (!viewportEl && !containerEl) return;

    const handleResize = () => scheduleSync(false);
    const observer = new ResizeObserver(handleResize);
    if (viewportEl) observer.observe(viewportEl);
    if (containerEl) observer.observe(containerEl);

    window.addEventListener("resize", handleResize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [workshopMode, scheduleSync]);

  // Always hide native child WebView cleanly on unmount
  useEffect(() => {
    return () => {
      cancelPendingFrames();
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
          // Ignore on teardown
        });
    };
  }, [cancelPendingFrames]);

  return (
    <div
      ref={containerRef}
      className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0e0e12]"
    >
      <WorkshopToolbar />

      {workshopMode === "catalog" ? (
        <WorkshopCatalogView />
      ) : (
        /* Maximum-Height Embedded Native Child WebView Viewport */
        <div
          ref={viewportRef}
          className="flex-1 min-h-0 relative bg-[#0e0e12] flex items-center justify-center overflow-hidden"
        >
          <div className="flex flex-col items-center gap-2 text-center px-6 select-none">
            <Globe className="w-7 h-7 text-zinc-700" />
            <p className="text-xs text-zinc-500">
              {anyModalOpen
                ? t("Pencere kapatıldığında Steam Workshop görünümü devam edecek.")
                : t("Steam Workshop yükleniyor...")}
            </p>
          </div>
        </div>
      )}

      {/* Slim 1-line Bottom Status Strip ONLY while downloads are active */}
      {showSlimDownloadStrip && (
        <div className="h-8 shrink-0 px-3 bg-[#131318] border-t border-zinc-800/70 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0 text-zinc-300">
            <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin shrink-0" />
            <span className="truncate">
              {t("İndiriliyor:")}{" "}
              <strong className="font-mono text-zinc-100">
                {doneDownloadsCount} / {jobOrder.length}
              </strong>{" "}{t("tamamlandı")}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("downloads")}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-[11px] font-medium text-sky-300 hover:text-sky-200 hover:bg-sky-500/12 transition-colors shrink-0"
          >
            <span>{t("İndirmeler & Konsolu Gör")}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
}
