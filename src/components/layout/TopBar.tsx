import { useT } from "../../i18n";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpCircle,
  Check,
  ChevronDown,
  Download,
  FolderCog,
  Layers,
  Loader2,
  Package,
  Redo2,
  Settings,
  Store,
  Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAppUpdateStore } from "../../store/useAppUpdateStore";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import { normalizeVersion } from "../../utils/modUtils";

interface TopBarProps {
  onOpenProfiles?: () => void;
}

export function TopBar({ onOpenProfiles }: TopBarProps) {
  const t = useT();
  const gameVersion = useModStore((s) => s.gameVersion);
  const issues = useModStore((s) => s.issues);
  const sortWarnings = useModStore((s) => s.sortWarnings);
  const isIssuesDrawerOpen = useModStore((s) => s.isIssuesDrawerOpen);
  const setIssuesDrawerOpen = useModStore((s) => s.setIssuesDrawerOpen);
  const historyPastCount = useModStore((s) => s.historyPast.length);
  const historyFutureCount = useModStore((s) => s.historyFuture.length);
  const undo = useModStore((s) => s.undo);
  const redo = useModStore((s) => s.redo);
  const applyActivePackageIds = useModStore((s) => s.applyActivePackageIds);

  const settings = useSettingsStore((s) => s.settings);
  const detectedPaths = useSettingsStore((s) => s.detectedPaths);
  const setSettingsOpen = useSettingsStore((s) => s.setSettingsOpen);

  const activeTab = useDownloadStore((s) => s.activeTab);
  const setActiveTab = useDownloadStore((s) => s.setActiveTab);
  const isDownloading = useDownloadStore((s) => s.isDownloading);
  const jobs = useDownloadStore((s) => s.jobs);
  const jobOrder = useDownloadStore((s) => s.jobOrder);
  const updates = useDownloadStore((s) => s.updates);

  const profiles = useProfileStore((s) => s.profiles);
  const activeProfileId = useProfileStore((s) => s.activeProfileId);
  const applyProfile = useProfileStore((s) => s.applyProfile);

  const availableAppUpdate = useAppUpdateStore((s) => s.availableUpdate);
  const dismissedUpdateBanner = useAppUpdateStore((s) => s.dismissedBanner);
  const requestScrollToUpdate = useAppUpdateStore(
    (s) => s.requestScrollToUpdate,
  );

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (activeTab !== "mods") {
      setIsProfileMenuOpen(false);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!isProfileMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target as Node)
      ) {
        setIsProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsProfileMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isProfileMenuOpen]);

  const totalJobsCount = jobOrder.length;
  let doneJobsCount = 0;
  let errorJobsCount = 0;
  for (const id of jobOrder) {
    const j = jobs[id];
    if (!j) continue;
    if (j.status === "done") doneJobsCount++;
    else if (j.status === "error") errorJobsCount++;
  }

  const outdatedCount = updates.filter((u) => u.updateAvailable).length;
  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? null;

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount =
    issues.filter((i) => i.severity === "warning").length + sortWarnings.length;
  const hasIssues = errorCount > 0 || warningCount > 0;

  const pathsReady = Boolean(settings.paths.gameDir && settings.paths.configDir);

  const displayVersion = normalizeVersion(
    gameVersion || detectedPaths?.gameVersion || "",
  );

  return (
    <header className="h-[42px] shrink-0 bg-[#131318] border-b border-zinc-800/70 px-3.5 flex items-center justify-between gap-3">
      {/* Left: Brand + Version + 4-Tab Switcher + Conditional Mods Profile Dropdown */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-semibold text-sm tracking-tight text-zinc-100">
            Rim<span className="text-amber-400">Rust</span>
          </span>
          {displayVersion && (
            <span
              className="px-1.5 py-0.5 rounded bg-zinc-800/70 text-[10px] font-mono text-zinc-400"
              title={t("RimWorld Sürümü: {0}", gameVersion || displayVersion)}
            >
              RimWorld {displayVersion}
            </span>
          )}
        </div>

        <span className="h-3.5 w-px bg-zinc-800/80 shrink-0" />

        {/* Calm 4-Tab Switcher */}
        <nav
          role="tablist"
          aria-label={t("Ana sekmeler")}
          className="flex items-center gap-0.5 bg-[#0e0e12] p-0.5 rounded-md border border-zinc-800/70 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "mods"}
            onClick={() => setActiveTab("mods")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors ${
              activeTab === "mods"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Package className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t("Mod Yöneticisi")}</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "workshop"}
            onClick={() => setActiveTab("workshop")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors ${
              activeTab === "workshop"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Store
              className={`w-3.5 h-3.5 ${
                activeTab === "workshop" ? "text-sky-400" : "text-zinc-400"
              }`}
            />
            <span>Steam Workshop</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "updates"}
            onClick={() => setActiveTab("updates")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors ${
              activeTab === "updates"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <ArrowUpCircle
              className={`w-3.5 h-3.5 ${
                activeTab === "updates" || outdatedCount > 0
                  ? "text-amber-400"
                  : "text-zinc-400"
              }`}
            />
            <span>{t("Güncellemeler")}</span>
            {outdatedCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-mono text-[10px] leading-tight">
                {outdatedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "downloads"}
            onClick={() => setActiveTab("downloads")}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors ${
              activeTab === "downloads"
                ? "bg-zinc-800 text-zinc-100 font-medium"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin" />
            ) : (
              <Download
                className={`w-3.5 h-3.5 ${
                  activeTab === "downloads" ? "text-sky-400" : "text-zinc-400"
                }`}
              />
            )}
            <span>{t("İndirmeler")}</span>
            {isDownloading && totalJobsCount > 0 ? (
              <span className="px-1.5 py-0.2 rounded-full bg-sky-500/20 text-sky-300 font-mono text-[10px] leading-tight tabular-nums">
                {doneJobsCount}/{totalJobsCount}
              </span>
            ) : !isDownloading && errorJobsCount > 0 ? (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-500/20 text-rose-300 font-mono text-[10px] leading-tight">
                {errorJobsCount}
              </span>
            ) : !isDownloading && totalJobsCount > 0 ? (
              <span className="px-1.5 py-0.2 rounded-full bg-zinc-800 text-zinc-400 font-mono text-[10px] leading-tight">
                {totalJobsCount}
              </span>
            ) : null}
          </button>
        </nav>

        {/* Profile Dropdown — shown ONLY on Mod Yöneticisi tab */}
        {activeTab === "mods" && (
          <>
            <span className="h-3.5 w-px bg-zinc-800/80 shrink-0 hidden lg:inline-block" />

            <div
              ref={profileDropdownRef}
              className="relative shrink-0 hidden md:block"
            >
              <button
                type="button"
                onClick={() => setIsProfileMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={isProfileMenuOpen}
                className="flex items-center gap-1.5 px-2 py-1 rounded text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 transition-colors max-w-[170px]"
              >
                <Layers className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">
                  {activeProfile ? activeProfile.name : t("Varsayılan Liste")}
                </span>
                <ChevronDown className="w-3 h-3 text-zinc-500 shrink-0" />
              </button>

              {isProfileMenuOpen && (
                <div
                  role="menu"
                  aria-label={t("Hızlı profil seçici")}
                  className="absolute left-0 top-full mt-1 z-40 w-60 rounded-md bg-[#18181f] border border-zinc-800 shadow-2xl shadow-black/75 py-1 text-xs text-zinc-200"
                >
                  <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500 border-b border-zinc-800/80">
                    {t("Kayıtlı Profiller")}
                  </div>

                  {profiles.length === 0 ? (
                    <div className="px-2.5 py-2 text-[11px] text-zinc-500">
                      {t("Henüz kayıtlı profil yok.")}
                    </div>
                  ) : (
                    <div className="max-h-52 overflow-y-auto py-0.5">
                      {profiles.map((profile) => {
                        const isSelected = profile.id === activeProfileId;
                        return (
                          <button
                            key={profile.id}
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              applyProfile(profile, applyActivePackageIds);
                              setIsProfileMenuOpen(false);
                            }}
                            className="w-full px-2.5 py-1.5 hover:bg-zinc-800/70 flex items-center justify-between gap-2 text-left transition-colors"
                          >
                            <span className="flex items-center gap-1.5 min-w-0">
                              {isSelected ? (
                                <Check className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                              ) : (
                                <span className="w-3.5 shrink-0" />
                              )}
                              <span className="truncate">{profile.name}</span>
                            </span>
                            <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                              {profile.activeIds.length}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {onOpenProfiles && (
                    <div className="border-t border-zinc-800/80 mt-0.5 pt-0.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          onOpenProfiles();
                        }}
                        className="w-full px-2.5 py-1.5 hover:bg-zinc-800/70 text-amber-300/90 font-medium text-left flex items-center gap-1.5 transition-colors"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>{t("Profilleri Yönet...")}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {/* Show subtle amber button ONLY when paths are missing */}
        {!pathsReady && (
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={t("Oyun veya Config klasörü eksik. Ayarlamak için tıklayın.")}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/12 text-amber-300 hover:bg-amber-500/20 transition-colors shrink-0"
          >
            <FolderCog className="w-3.5 h-3.5" />
            <span>{t("Yol Ayarla")}</span>
          </button>
        )}
      </div>

      {/* Right: Mods-only Undo/Redo + Issues, plus always-available Settings */}
      <div className="flex items-center gap-1 shrink-0">
        {activeTab === "mods" && (
          <>
            <button
              type="button"
              onClick={undo}
              disabled={historyPastCount === 0}
              title={t("Geri Al (Ctrl+Z)")}
              aria-label={t("Geri Al")}
              className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={redo}
              disabled={historyFutureCount === 0}
              title={t("Yinele (Ctrl+Y)")}
              aria-label={t("Yinele")}
              className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>

            <span className="h-3.5 w-px bg-zinc-800/80 mx-1 shrink-0" />

            <button
              type="button"
              onClick={() => setIssuesDrawerOpen(!isIssuesDrawerOpen)}
              title={t("Doğrulama Sorunlarını Göster / Gizle")}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors ${
                isIssuesDrawerOpen
                  ? "bg-zinc-800 text-zinc-100"
                  : errorCount > 0
                    ? "bg-rose-500/12 text-rose-300 hover:bg-rose-500/20"
                    : warningCount > 0
                      ? "bg-amber-500/12 text-amber-300 hover:bg-amber-500/20"
                      : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
              }`}
            >
              {hasIssues ? (
                <>
                  {errorCount > 0 && (
                    <span className="flex items-center gap-1 text-rose-400 font-medium">
                      <AlertCircle className="w-3.5 h-3.5" />
                      {errorCount}
                    </span>
                  )}
                  {warningCount > 0 && (
                    <span className="flex items-center gap-1 text-amber-400 font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {warningCount}
                    </span>
                  )}
                  <span className="hidden lg:inline text-zinc-300">{t("{0|Sorun|Sorun}", errorCount + warningCount)}</span>
                </>
              ) : (
                <span className="hidden sm:inline">{t("Sorun Yok")}</span>
              )}
            </button>
          </>
        )}

        {availableAppUpdate && !dismissedUpdateBanner && (
          <button
            type="button"
            onClick={() => {
              requestScrollToUpdate();
              setSettingsOpen(true);
            }}
            title={t("RimRust v{0} indirilebilir — yüklemek için tıklayın", availableAppUpdate.version)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 transition-colors shrink-0"
          >
            <Download className="w-3 h-3" />
            <span>{t("v{0} Hazır", availableAppUpdate.version)}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          title={t("Ayarlar")}
          aria-label={t("Ayarlar")}
          className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 transition-colors"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
