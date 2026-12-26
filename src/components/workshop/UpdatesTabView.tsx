import { useT } from "../../i18n";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpCircle,
  Ban,
  CheckCircle2,
  Download,
  Eraser,
  ExternalLink,
  HelpCircle,
  History,
  Info,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import {
  formatRelativeTimestamp,
  getWorkshopUrl,
  normalizeVersion,
} from "../../utils/modUtils";

type UpdateFilter =
  | "outdated"
  | "compatible"
  | "incompatible"
  | "backups"
  | "all";

export function UpdatesTabView() {
  const t = useT();
  const updates = useDownloadStore((s) => s.updates);
  const hasCheckedUpdates = useDownloadStore((s) => s.hasCheckedUpdates);
  const isCheckingUpdates = useDownloadStore((s) => s.isCheckingUpdates);
  const isDownloading = useDownloadStore((s) => s.isDownloading);
  const rollingBackId = useDownloadStore((s) => s.rollingBackId);
  const jobs = useDownloadStore((s) => s.jobs);
  const jobOrder = useDownloadStore((s) => s.jobOrder);

  const checkUpdates = useDownloadStore((s) => s.checkUpdates);
  const updateCompatibleOutdated = useDownloadStore(
    (s) => s.updateCompatibleOutdated,
  );
  const updateAllOutdated = useDownloadStore((s) => s.updateAllOutdated);
  const enqueueDownloads = useDownloadStore((s) => s.enqueueDownloads);
  const rollbackMod = useDownloadStore((s) => s.rollbackMod);
  const cancelDownloads = useDownloadStore((s) => s.cancelDownloads);
  const clearCompletedJobs = useDownloadStore((s) => s.clearCompletedJobs);
  const openWorkshopTab = useDownloadStore((s) => s.openWorkshopTab);
  const setActiveTab = useDownloadStore((s) => s.setActiveTab);

  const gameVersion = useModStore((s) => s.gameVersion);
  const scanMods = useModStore((s) => s.scanMods);
  const settingsPaths = useSettingsStore((s) => s.settings.paths);
  const detectedVersion = useSettingsStore(
    (s) => s.detectedPaths?.gameVersion ?? "",
  );

  const [filter, setFilter] = useState<UpdateFilter>("outdated");
  const [query, setQuery] = useState("");

  const displayVersion = normalizeVersion(gameVersion || detectedVersion);
  const versionLabel = displayVersion ? `v${displayVersion}` : t("Mevcut Sürüm");

  const counts = useMemo(() => {
    let outdated = 0;
    let compatible = 0;
    let incompatible = 0;
    let backups = 0;
    for (const u of updates) {
      if (u.updateAvailable) {
        outdated++;
        if (u.compatibility === "compatible") compatible++;
        if (u.compatibility === "incompatible") incompatible++;
      }
      if (u.hasBackup) backups++;
    }
    return {
      outdated,
      compatible,
      incompatible,
      backups,
      total: updates.length,
    };
  }, [updates]);

  const filteredUpdates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return updates
      .filter((u) => {
        if (filter === "outdated" && !u.updateAvailable) return false;
        if (
          filter === "compatible" &&
          !(u.updateAvailable && u.compatibility === "compatible")
        ) {
          return false;
        }
        if (
          filter === "incompatible" &&
          !(u.updateAvailable && u.compatibility === "incompatible")
        ) {
          return false;
        }
        if (filter === "backups" && !u.hasBackup) return false;
        if (!q) return true;
        return (
          u.modName.toLowerCase().includes(q) ||
          u.packageId.toLowerCase().includes(q) ||
          u.workshopId.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        // Outdated compatible first, then outdated incompatible/unknown, then alphabetical
        if (a.updateAvailable !== b.updateAvailable) {
          return a.updateAvailable ? -1 : 1;
        }
        if (a.compatibility !== b.compatibility) {
          const rank = { compatible: 0, unknown: 1, incompatible: 2 };
          return rank[a.compatibility] - rank[b.compatibility];
        }
        return a.modName.localeCompare(b.modName, undefined, {
          sensitivity: "base",
        });
      });
  }, [updates, filter, query]);

  const orderedJobs = useMemo(
    () =>
      jobOrder
        .map((id) => jobs[id])
        .filter((j): j is NonNullable<typeof j> => Boolean(j)),
    [jobOrder, jobs],
  );

  const activeJobs = orderedJobs.filter(
    (j) =>
      j.status === "queued" ||
      j.status === "downloading" ||
      j.status === "installing",
  );
  const completedJobsCount = orderedJobs.length - activeJobs.length;
  const currentRunningJob =
    activeJobs.find(
      (j) => j.status === "downloading" || j.status === "installing",
    ) ?? activeJobs[0];

  const handleRollback = async (workshopId: string) => {
    await rollbackMod(workshopId, async () => {
      await scanMods(settingsPaths);
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0e0e12]">
      {/* Header Bar */}
      <div className="shrink-0 bg-[#131318] border-b border-zinc-800/70 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-sm font-semibold text-zinc-100">
              {t("Mod Güncellemeleri")}
            </h1>
            {displayVersion && (
              <span className="px-2 py-0.5 rounded bg-zinc-800/80 text-[11px] font-mono text-zinc-300">
                RimWorld {versionLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap text-xs text-zinc-500">
            <span>
              <strong className="text-zinc-300 font-mono">
                {counts.outdated}
              </strong>{" "}{t("güncelleme mevcut")}
            </span>
            <span>•</span>
            <span className="text-emerald-400/90">
              <strong className="font-mono">{counts.compatible}</strong>{" "}{t("uyumlu")}
            </span>
            <span>•</span>
            <span
              className={
                counts.incompatible > 0 ? "text-amber-300" : "text-zinc-500"
              }
            >
              <strong className="font-mono">{counts.incompatible}</strong>{" "}{t("riskli / sürüm uyuşmuyor")}
            </span>
            <span>•</span>
            <span>
              <strong className="text-zinc-300 font-mono">
                {counts.backups}
              </strong>{" "}{t("geri alınabilir yedek")}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => void checkUpdates()}
            disabled={isCheckingUpdates}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-zinc-400 ${
                isCheckingUpdates ? "animate-spin text-amber-400" : ""
              }`}
            />
            <span>
              {isCheckingUpdates
                ? t("Denetleniyor...")
                : t("Güncellemeleri Denetle")}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void updateCompatibleOutdated()}
            disabled={counts.compatible === 0 || isDownloading}
            title={t("Yalnızca {0} uyumlu olarak işaretlenmiş modları güvenle günceller", versionLabel)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 disabled:opacity-35 disabled:hover:bg-emerald-600/90 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{t("Uyumluları Güncelle ({0})", counts.compatible)}</span>
          </button>

          {counts.outdated > counts.compatible && (
            <button
              type="button"
              onClick={() => void updateAllOutdated()}
              disabled={isDownloading}
              title={t("Dikkat: Mevcut RimWorld sürüm etiketi olmayan veya belirsiz modları da günceller.")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800/70 hover:bg-amber-500/20 text-zinc-400 hover:text-amber-200 disabled:opacity-40 transition-colors"
            >
              <ArrowUpCircle className="w-3.5 h-3.5" />
              <span>{t("Tümünü Güncelle ({0})", counts.outdated)}</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Search Row */}
      <div className="shrink-0 bg-[#111116] border-b border-zinc-800/70 px-5 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex items-center gap-1 flex-wrap">
          {(
            [
              {
                id: "outdated",
                label: t("Güncelleme Olanlar ({0})", counts.outdated),
              },
              {
                id: "compatible",
                label: t("{0} Uyumlu ({1})", versionLabel, counts.compatible),
              },
              {
                id: "incompatible",
                label: t("Riskli / Uyumsuz ({0})", counts.incompatible),
              },
              {
                id: "backups",
                label: t("Yedeği Olanlar / Geri Al ({0})", counts.backups),
              },
              {
                id: "all",
                label: t("Tümü ({0})", counts.total),
              },
            ] as { id: UpdateFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] transition-colors ${
                filter === tab.id
                  ? "bg-zinc-800 text-zinc-100 font-medium"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-64 max-w-full">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Mod adı, packageId veya ID ara...")}
            className="w-full h-7 pl-8 pr-6 rounded-md bg-[#0e0e12] border border-zinc-800/80 focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={t("Aramayı temizle")}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Live Download Progress Strip */}
      {orderedJobs.length > 0 && (
        <div className="shrink-0 bg-[#141720] border-b border-zinc-800/80 px-5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {isDownloading ? (
              <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin shrink-0" />
            ) : (
              <Download className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            )}

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="font-medium text-zinc-200 truncate">
                  {currentRunningJob
                    ? `${currentRunningJob.title ?? `Mod #${currentRunningJob.workshopId}`} — ${currentRunningJob.message}`
                    : t("{0} indirme işlemi tamamlandı.", completedJobsCount)}
                </span>
                {activeJobs.length > 0 && (
                  <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                    {t("({0} aktif / {1} toplam)", activeJobs.length, orderedJobs.length)}
                  </span>
                )}
              </div>

              {isDownloading && currentRunningJob && (
                <div className="mt-1 h-1 w-full max-w-md rounded-full bg-zinc-800 overflow-hidden">
                  {currentRunningJob.percent !== null ? (
                    <div
                      style={{
                        width: `${Math.min(100, Math.max(0, currentRunningJob.percent))}%`,
                      }}
                      className="h-full bg-sky-400 transition-all duration-200"
                    />
                  ) : (
                    <div className="h-full w-1/3 bg-sky-400/80 animate-pulse rounded-full" />
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("downloads")}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium text-sky-300 hover:text-sky-200 hover:bg-sky-500/12 transition-colors"
            >
              <span>{t("İndirmeler & Konsolu Gör")}</span>
              <ArrowRight className="w-3 h-3" />
            </button>
            {isDownloading && (
              <button
                type="button"
                onClick={() => void cancelDownloads()}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 transition-colors"
              >
                <Ban className="w-3 h-3" />
                <span>{t("İptal Et")}</span>
              </button>
            )}
            {completedJobsCount > 0 && (
              <button
                type="button"
                onClick={clearCompletedJobs}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
              >
                <Eraser className="w-3 h-3" />
                <span>{t("Temizle")}</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Spacious Updates List */}
      <div className="flex-1 min-h-0 overflow-y-auto px-5 py-4">
        {!hasCheckedUpdates && updates.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3 p-8">
            <div className="w-12 h-12 rounded-xl bg-[#16161d] border border-zinc-800 flex items-center justify-center">
              <ArrowUpCircle className="w-6 h-6 text-zinc-500" />
            </div>
            <div className="space-y-1 max-w-md">
              <h2 className="text-sm font-medium text-zinc-200">
                {t("Güncellemeleri kontrol etmeye hazır")}
              </h2>
              <p className="text-xs text-zinc-500 leading-relaxed">
                {t("SteamCMD ile indirilen modlarınızın güncel olup olmadığını ve {0} sürümüyle uyumluluğunu tek tıkla denetleyin.", versionLabel)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => void checkUpdates()}
              disabled={isCheckingUpdates}
              className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-50 transition-colors"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isCheckingUpdates ? "animate-spin" : ""}`}
              />
              <span>
                {isCheckingUpdates
                  ? t("Denetleniyor...")
                  : t("Güncellemeleri Denetle")}
              </span>
            </button>
          </div>
        ) : filteredUpdates.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-2 p-8 text-zinc-500">
            <CheckCircle2 className="w-8 h-8 text-emerald-500/75" />
            <p className="text-sm font-medium text-zinc-300">
              {filter === "outdated" && counts.outdated === 0
                ? t("Tüm takip edilen modlar güncel!")
                : t("Bu filtreyle eşleşen mod bulunamadı.")}
            </p>
            {filter !== "all" && counts.total > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setQuery("");
                }}
                className="text-xs text-amber-400 hover:underline mt-1"
              >
                {t("Tüm takip edilen modları göster ({0})", counts.total)}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2 max-w-6xl mx-auto">
            {filteredUpdates.map((item) => {
              const job = jobs[item.workshopId];
              const jobActive =
                job &&
                (job.status === "queued" ||
                  job.status === "downloading" ||
                  job.status === "installing");
              const isRollingBack = rollingBackId === item.workshopId;

              return (
                <div
                  key={item.workshopId}
                  className="rounded-lg bg-[#131318] border border-zinc-800/75 hover:border-zinc-700/80 px-4 py-3 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4 transition-colors"
                >
                  {/* Left: Mod Info + Version Diff + Dates */}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-zinc-100 truncate">
                        {item.modName}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          openWorkshopTab(getWorkshopUrl(item.workshopId))
                        }
                        title={t("Steam Workshop sekmesinde aç")}
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500 hover:text-sky-300 transition-colors shrink-0"
                      >
                        <span>#{item.workshopId}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </button>
                      <span className="font-mono text-[11px] text-zinc-600 truncate">
                        {item.packageId}
                      </span>
                    </div>

                    {/* Version Comparison Row */}
                    <div className="flex items-center gap-2 flex-wrap text-[11px]">
                      <span className="text-zinc-500">{t("Yerel:")}</span>
                      <div className="flex items-center gap-1 flex-wrap">
                        {item.localSupportedVersions.length > 0 ? (
                          item.localSupportedVersions.map((v) => (
                            <span
                              key={`loc-${v}`}
                              className="px-1.5 py-0.5 rounded bg-zinc-800/70 font-mono text-[10px] text-zinc-400"
                            >
                              {v}
                            </span>
                          ))
                        ) : (
                          <span className="text-zinc-600 italic">—</span>
                        )}
                      </div>

                      <ArrowRight className="w-3 h-3 text-zinc-600 shrink-0" />

                      <span className="text-zinc-500">Workshop:</span>
                      <div className="flex items-center gap-1 flex-wrap">
                        {item.remoteSupportedVersions.length > 0 ? (
                          item.remoteSupportedVersions.map((v) => {
                            const matchesCurrent =
                              Boolean(displayVersion) &&
                              normalizeVersion(v) === displayVersion;
                            return (
                              <span
                                key={`rem-${v}`}
                                className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                                  matchesCurrent
                                    ? "bg-emerald-500/15 text-emerald-300 font-medium"
                                    : item.compatibility === "incompatible"
                                      ? "bg-amber-500/12 text-amber-300"
                                      : "bg-zinc-800/70 text-zinc-400"
                                }`}
                              >
                                {v}
                              </span>
                            );
                          })
                        ) : (
                          <span className="text-zinc-600 italic">{t("Etiket yok")}</span>
                        )}
                      </div>
                    </div>

                    {/* Timestamps */}
                    <div className="flex items-center gap-2.5 flex-wrap text-[11px] text-zinc-500">
                      <span>
                        {t("Yerel: {0}", formatRelativeTimestamp(item.localUpdatedAt))}
                      </span>
                      <span>•</span>
                      <span>
                        Workshop: {formatRelativeTimestamp(item.remoteUpdatedAt)}
                      </span>
                      {item.hasBackup && item.backupCreatedAt && (
                        <>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-zinc-400">
                            <History className="w-3 h-3 text-zinc-500" />
                            {t("Yedek: {0}", formatRelativeTimestamp(item.backupCreatedAt))}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right: Compatibility Badge + Actions */}
                  <div className="flex items-center gap-2.5 shrink-0 flex-wrap justify-end">
                    {/* Compatibility Pill */}
                    {item.compatibility === "compatible" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-emerald-500/12 text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{t("{0} Uyumlu", versionLabel)}</span>
                      </span>
                    ) : item.compatibility === "incompatible" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-rose-500/12 text-rose-300">
                        <AlertTriangle className="w-3 h-3" />
                        <span>{t("{0} Etiketi Yok (Riskli)", versionLabel)}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium bg-zinc-800/80 text-zinc-400">
                        <HelpCircle className="w-3 h-3" />
                        <span>{t("Sürüm Etiketi Belirsiz")}</span>
                      </span>
                    )}

                    {/* Update Action */}
                    {item.updateAvailable ? (
                      jobActive ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-sky-500/15 text-sky-300">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>
                            {job.status === "installing"
                              ? t("Kuruluyor...")
                              : job.percent !== null
                                ? `${Math.round(job.percent)}%`
                                : t("Sırada...")}
                          </span>
                        </span>
                      ) : item.compatibility === "compatible" ? (
                        <button
                          type="button"
                          onClick={() =>
                            void enqueueDownloads([item.workshopId], {
                              [item.workshopId]: item.modName,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 transition-colors"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          <span>{t("Güncelle")}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            void enqueueDownloads([item.workshopId], {
                              [item.workshopId]: item.modName,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-200 transition-colors"
                        >
                          <ArrowUpCircle className="w-3.5 h-3.5" />
                          <span>{t("Yine de Güncelle")}</span>
                        </button>
                      )
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] text-zinc-500">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500/70" />
                        <span>{t("Güncel")}</span>
                      </span>
                    )}

                    {/* Rollback Action */}
                    {item.hasBackup && (
                      <button
                        type="button"
                        disabled={Boolean(rollingBackId) || isDownloading}
                        onClick={() => void handleRollback(item.workshopId)}
                        title={t("Güncelleme öncesi yedeği geri yükle")}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-45 transition-colors"
                      >
                        {isRollingBack ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                        ) : (
                          <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
                        )}
                        <span>
                          {isRollingBack
                            ? t("Geri Yükleniyor...")
                            : t("Eski Sürüme Dön")}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Calm Footer Note */}
      <div className="shrink-0 bg-[#131318] border-t border-zinc-800/70 px-5 py-2 flex items-center gap-2 text-[11px] text-zinc-500">
        <Info className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
        <span>
          {t("Her güncellemeden önce mevcut mod klasörünün otomatik yedeği alınır; bir güncelleme kaydını bozarsa “Eski Sürüme Dön” ile tek tıkla geri yükleyebilirsin.")}
        </span>
      </div>
    </div>
  );
}
