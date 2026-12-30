import { useT, type MessageKey } from "../../i18n";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Download,
  PlusCircle,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import type { IssueKind, ModIssue } from "../../types/validation";
import { extractWorkshopIdFromUrl, normalizePkgId } from "../../utils/modUtils";

const ISSUE_KIND_LABELS: Record<IssueKind, MessageKey> = {
  missingMod: "Kurulu Değil",
  missingDependency: "Eksik Bağımlılık",
  incompatibleMod: "Uyumsuz Mod",
  versionMismatch: "Sürüm Uyumsuz",
  loadOrderViolation: "Sıralama Hatası",
  duplicatePackageId: "Çift PackageId",
  dependencyCycle: "Bağımlılık Döngüsü",
};

type SeverityFilter = "all" | "error" | "warning";

interface DownloadableDepInfo {
  workshopId: string;
  title: string;
}

export function IssuesDrawer() {
  const t = useT();
  const isOpen = useModStore((s) => s.isIssuesDrawerOpen);
  const setOpen = useModStore((s) => s.setIssuesDrawerOpen);
  const issues = useModStore((s) => s.issues);
  const sortWarnings = useModStore((s) => s.sortWarnings);
  const modsByPackageId = useModStore((s) => s.modsByPackageId);
  const modsByUid = useModStore((s) => s.modsByUid);
  const activeUids = useModStore((s) => s.activeUids);
  const focusModByPackageId = useModStore((s) => s.focusModByPackageId);
  const activateByPackageId = useModStore((s) => s.activateByPackageId);
  const deactivateUids = useModStore((s) => s.deactivateUids);

  const enqueueDownloads = useDownloadStore((s) => s.enqueueDownloads);
  const setActiveTab = useDownloadStore((s) => s.setActiveTab);

  const [filter, setFilter] = useState<SeverityFilter>("all");

  const activePackageIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const uid of activeUids) {
      const m = modsByUid[uid];
      if (m && !m.isMissing) set.add(normalizePkgId(m.packageId));
    }
    return set;
  }, [activeUids, modsByUid]);

  const missingUids = useMemo(
    () => activeUids.filter((uid) => modsByUid[uid]?.isMissing),
    [activeUids, modsByUid],
  );

  // Resolve Workshop ID for a missing dependency issue by inspecting the requiring mod's About.xml dependencies
  const findDownloadableDep = useMemo(() => {
    return (issue: ModIssue): DownloadableDepInfo | null => {
      if (issue.kind === "missingMod") {
        const mod = missingUids
          .map((uid) => modsByUid[uid])
          .find((m) => m.packageId === normalizePkgId(issue.packageId));
        return mod?.publishedFileId
          ? { workshopId: mod.publishedFileId, title: mod.name }
          : null;
      }
      if (issue.kind !== "missingDependency" || !issue.relatedPackageId) {
        return null;
      }
      const relatedPkg = normalizePkgId(issue.relatedPackageId);
      if (modsByPackageId[relatedPkg]?.length) {
        return null; // Already installed locally — user should activate instead
      }

      const requiringMods =
        modsByPackageId[normalizePkgId(issue.packageId)] ?? [];
      for (const reqMod of requiringMods) {
        const dep = reqMod.dependencies.find(
          (d) => normalizePkgId(d.packageId) === relatedPkg,
        );
        if (!dep) continue;
        const wsId =
          extractWorkshopIdFromUrl(dep.steamWorkshopUrl) ??
          extractWorkshopIdFromUrl(dep.downloadUrl);
        if (wsId) {
          return {
            workshopId: wsId,
            title: dep.displayName || dep.packageId,
          };
        }
      }
      return null;
    };
  }, [missingUids, modsByUid, modsByPackageId]);

  const allDownloadableMissing = useMemo(() => {
    const map = new Map<string, string>();
    for (const issue of issues) {
      const info = findDownloadableDep(issue);
      if (info && !map.has(info.workshopId)) {
        map.set(info.workshopId, info.title);
      }
    }
    return map;
  }, [issues, findDownloadableDep]);

  const errorCount = useMemo(
    () => issues.filter((i) => i.severity === "error").length,
    [issues],
  );
  const warningCount = useMemo(
    () =>
      issues.filter((i) => i.severity === "warning").length +
      sortWarnings.length,
    [issues, sortWarnings],
  );

  const filteredIssues = useMemo(() => {
    const base =
      filter === "all" ? issues : issues.filter((i) => i.severity === filter);
    return [...base].sort((a, b) => {
      if (a.severity === b.severity) return 0;
      return a.severity === "error" ? -1 : 1;
    });
  }, [issues, filter]);

  const showSortWarnings = filter === "all" || filter === "warning";

  const handleDownloadSingle = async (info: DownloadableDepInfo) => {
    setActiveTab("downloads");
    await enqueueDownloads([info.workshopId], {
      [info.workshopId]: info.title,
    });
  };

  const handleDownloadAllMissing = async () => {
    if (allDownloadableMissing.size === 0) return;
    const ids = Array.from(allDownloadableMissing.keys());
    const titles: Record<string, string | null> = {};
    for (const [id, title] of allDownloadableMissing.entries()) {
      titles[id] = title;
    }
    setActiveTab("downloads");
    await enqueueDownloads(ids, titles);
  };

  if (!isOpen) return null;

  return (
    <section
      aria-label={t("Doğrulama sorunları paneli")}
      className="h-52 shrink-0 bg-[#131318] border-t border-zinc-800/80 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="h-9 shrink-0 px-3.5 bg-[#131318] border-b border-zinc-800/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <h3 className="text-xs font-semibold text-zinc-200 shrink-0">
            {t("Doğrulama & Sıralama Sorunları")}
          </h3>

          <div className="flex items-center gap-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-2 py-0.5 rounded transition-colors ${
                filter === "all"
                  ? "bg-zinc-800 text-zinc-100 font-medium"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {t("Tümü ({0})", errorCount + warningCount)}
            </button>
            <button
              type="button"
              onClick={() => setFilter("error")}
              className={`px-2 py-0.5 rounded transition-colors ${
                filter === "error"
                  ? "bg-rose-500/18 text-rose-300 font-medium"
                  : "text-zinc-400 hover:text-rose-300"
              }`}
            >
              {t("Hatalar ({0})", errorCount)}
            </button>
            <button
              type="button"
              onClick={() => setFilter("warning")}
              className={`px-2 py-0.5 rounded transition-colors ${
                filter === "warning"
                  ? "bg-amber-500/18 text-amber-300 font-medium"
                  : "text-zinc-400 hover:text-amber-300"
              }`}
            >
              {t("Uyarılar ({0})", warningCount)}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {missingUids.length > 0 && (
            <button
              type="button"
              onClick={() => deactivateUids(missingUids)}
              title={t("Kurulu olmayan modları aktif listeden çıkar")}
              className="px-2.5 py-1 rounded text-[11px] font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              {t("Kurulu Olmayanları Çıkar ({0})", missingUids.length)}
            </button>
          )}

          {allDownloadableMissing.size >= 2 && (
            <button
              type="button"
              onClick={() => void handleDownloadAllMissing()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 transition-colors"
            >
              <Download className="w-3 h-3" />
              <span>
                {t("Tüm Eksikleri İndir ({0})", allDownloadableMissing.size)}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("Sorunlar panelini kapat")}
            className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-zinc-800/50 bg-[#111116]">
        {filteredIssues.length === 0 &&
        (!showSortWarnings || sortWarnings.length === 0) ? (
          <div className="h-full flex flex-col items-center justify-center gap-1.5 text-zinc-500 text-xs">
            <CheckCircle2 className="w-6 h-6 text-emerald-500/80" />
            <span>{t("Aktif mod listesinde bu kategoride sorun bulunmadı.")}</span>
          </div>
        ) : (
          <>
            {filteredIssues.map((issue, idx) => {
              const modPkg = normalizePkgId(issue.packageId);
              const modName =
                modsByPackageId[modPkg]?.[0]?.name ??
                missingUids
                  .map((uid) => modsByUid[uid])
                  .find((m) => m.packageId === modPkg)?.name ??
                issue.packageId;

              const relatedPkg = issue.relatedPackageId
                ? normalizePkgId(issue.relatedPackageId)
                : null;
              const canQuickActivate =
                issue.kind === "missingDependency" &&
                relatedPkg !== null &&
                Boolean(modsByPackageId[relatedPkg]?.length) &&
                !activePackageIdSet.has(relatedPkg);

              const downloadableDep = !canQuickActivate
                ? findDownloadableDep(issue)
                : null;

              return (
                <div
                  key={`${issue.kind}-${issue.packageId}-${issue.relatedPackageId ?? idx}`}
                  onClick={() => focusModByPackageId(issue.packageId)}
                  className="px-3.5 py-1.5 flex items-center justify-between gap-3 hover:bg-zinc-800/45 cursor-pointer transition-colors text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {issue.severity === "error" ? (
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}

                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium shrink-0 ${
                        issue.severity === "error"
                          ? "bg-rose-500/15 text-rose-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {t(ISSUE_KIND_LABELS[issue.kind])}
                    </span>

                    <span className="font-medium text-zinc-200 shrink-0 max-w-[200px] truncate">
                      {modName}
                    </span>

                    <span className="text-zinc-400 truncate">
                      {issue.message}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {canQuickActivate && issue.relatedPackageId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          activateByPackageId(issue.relatedPackageId!);
                        }}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-[11px] transition-colors"
                      >
                        <PlusCircle className="w-3 h-3" />
                        <span>{t("Aktif Et")}</span>
                      </button>
                    )}

                    {downloadableDep && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleDownloadSingle(downloadableDep);
                        }}
                        title={t("SteamCMD ile indir (#{0})", downloadableDep.workshopId)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 font-medium text-[11px] transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        <span>{t("İndir (SteamCMD)")}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {showSortWarnings &&
              sortWarnings.map((warning, idx) => (
                <div
                  key={`sort-warn-${idx}`}
                  className="px-3.5 py-1.5 flex items-center gap-2 text-xs text-amber-200 bg-amber-500/[0.05]"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/15 text-amber-300 shrink-0">
                    {t("Sıralama Uyarısı")}
                  </span>
                  <span className="text-zinc-300 truncate" title={warning}>
                    {warning}
                  </span>
                </div>
              ))}
          </>
        )}
      </div>
    </section>
  );
}
