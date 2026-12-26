import { useT, type MessageKey } from "../../i18n";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Clock,
  Download,
  Eraser,
  Loader2,
  Terminal,
  Trash2,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { useDownloadStore } from "../../store/useDownloadStore";
import type { DownloadItemStatus } from "../../types/steamcmd";

const STATUS_META: Record<
  DownloadItemStatus,
  { label: MessageKey; badgeClass: string }
> = {
  queued: {
    label: "Sırada",
    badgeClass: "bg-zinc-800 text-zinc-300",
  },
  downloading: {
    label: "İndiriliyor",
    badgeClass: "bg-sky-500/15 text-sky-300",
  },
  installing: {
    label: "Kuruluyor",
    badgeClass: "bg-amber-500/15 text-amber-300",
  },
  done: {
    label: "Tamamlandı",
    badgeClass: "bg-emerald-500/15 text-emerald-300",
  },
  error: {
    label: "Hata",
    badgeClass: "bg-rose-500/15 text-rose-300",
  },
  cancelled: {
    label: "İptal Edildi",
    badgeClass: "bg-zinc-800/80 text-zinc-400",
  },
};

function StatusIcon({ status }: { status: DownloadItemStatus }) {
  switch (status) {
    case "queued":
      return <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />;
    case "downloading":
      return (
        <Loader2 className="w-3.5 h-3.5 text-sky-400 animate-spin shrink-0" />
      );
    case "installing":
      return (
        <Loader2 className="w-3.5 h-3.5 text-amber-400 animate-spin shrink-0" />
      );
    case "done":
      return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    case "error":
      return <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />;
    case "cancelled":
      return <Ban className="w-3.5 h-3.5 text-zinc-500 shrink-0" />;
  }
}

export function DownloadQueuePanel() {
  const t = useT();
  const jobs = useDownloadStore((s) => s.jobs);
  const jobOrder = useDownloadStore((s) => s.jobOrder);
  const logs = useDownloadStore((s) => s.logs);
  const isDownloading = useDownloadStore((s) => s.isDownloading);
  const isConsoleOpen = useDownloadStore((s) => s.isConsoleOpen);

  const cancelDownloads = useDownloadStore((s) => s.cancelDownloads);
  const clearCompletedJobs = useDownloadStore((s) => s.clearCompletedJobs);
  const clearLogs = useDownloadStore((s) => s.clearLogs);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  const orderedJobs = jobOrder
    .map((id) => jobs[id])
    .filter((j): j is NonNullable<typeof j> => Boolean(j));

  const activeJobsCount = orderedJobs.filter(
    (j) =>
      j.status === "queued" ||
      j.status === "downloading" ||
      j.status === "installing",
  ).length;
  const finishedJobsCount = orderedJobs.length - activeJobsCount;

  useEffect(() => {
    if (isConsoleOpen) {
      consoleEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
  }, [logs.length, isConsoleOpen]);

  if (orderedJobs.length === 0 && !isConsoleOpen) {
    return null;
  }

  return (
    <div className="shrink-0 bg-[#131318] border-t border-zinc-800/70 divide-y divide-zinc-800/70">
      {/* Compact Active Download Queue */}
      {orderedJobs.length > 0 && (
        <div className="flex flex-col min-w-0">
          <div className="px-3.5 py-1.5 bg-[#111116] border-b border-zinc-800/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Download className="w-3.5 h-3.5 text-zinc-400" />
              <span className="font-medium text-zinc-200">{t("İndirme Kuyruğu")}</span>
              <span className="text-[11px] font-mono text-zinc-500">
                {activeJobsCount > 0
                  ? t("{0} aktif / {1}", activeJobsCount, orderedJobs.length)
                  : orderedJobs.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {isDownloading && (
                <button
                  type="button"
                  onClick={() => void cancelDownloads()}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 transition-colors"
                >
                  <Ban className="w-3 h-3" />
                  <span>{t("İptal Et")}</span>
                </button>
              )}

              {finishedJobsCount > 0 && (
                <button
                  type="button"
                  onClick={clearCompletedJobs}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
                >
                  <Eraser className="w-3 h-3" />
                  <span>{t("Tamamlananları Temizle")}</span>
                </button>
              )}
            </div>
          </div>

          <div className="max-h-32 overflow-y-auto divide-y divide-zinc-800/40">
            {orderedJobs.map((job) => {
              const meta = STATUS_META[job.status];
              const isActive =
                job.status === "downloading" || job.status === "installing";
              const pct =
                job.percent !== null
                  ? Math.min(100, Math.max(0, job.percent))
                  : null;

              return (
                <div
                  key={job.workshopId}
                  className="px-3.5 py-1.5 space-y-1 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <StatusIcon status={job.status} />
                      <span className="font-medium text-zinc-200 truncate">
                        {job.title ?? `Workshop #${job.workshopId}`}
                      </span>
                      <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                        #{job.workshopId}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {pct !== null && (
                        <span className="font-mono text-[10px] text-zinc-400 tabular-nums">
                          {Math.round(pct)}%
                        </span>
                      )}
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${meta.badgeClass}`}
                      >
                        {t(meta.label)}
                      </span>
                    </div>
                  </div>

                  {(isActive || job.status === "done") && (
                    <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                      {pct !== null ? (
                        <div
                          style={{ width: `${pct}%` }}
                          className={`h-full transition-all duration-200 ${
                            job.status === "done"
                              ? "bg-emerald-500"
                              : job.status === "installing"
                                ? "bg-amber-400"
                                : "bg-sky-400"
                          }`}
                        />
                      ) : (
                        <div className="h-full w-1/3 bg-sky-400/80 animate-pulse rounded-full" />
                      )}
                    </div>
                  )}

                  {job.message && (
                    <div className="text-[11px] text-zinc-500 truncate">
                      {job.message}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Collapsible SteamCMD Live Console */}
      {isConsoleOpen && (
        <div className="flex flex-col bg-[#0e0e12]">
          <div className="px-3.5 py-1 bg-[#111116] border-b border-zinc-800/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-300">
              <Terminal className="w-3.5 h-3.5 text-zinc-400" />
              <span>{t("SteamCMD Konsolu")}</span>
              <span className="text-[10px] font-mono text-zinc-500">
                {t("({0} satır)", logs.length)}
              </span>
            </div>

            <button
              type="button"
              onClick={clearLogs}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 disabled:opacity-40 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              <span>{t("Temizle")}</span>
            </button>
          </div>

          <div className="h-32 overflow-y-auto px-3.5 py-1.5 font-mono text-[11px] leading-relaxed select-text">
            {logs.length === 0 ? (
              <div className="text-zinc-600 italic">
                {t("SteamCMD çıktısı burada canlı olarak görüntülenecek...")}
              </div>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className={
                    entry.level === "error"
                      ? "text-rose-400"
                      : entry.level === "warn"
                        ? "text-amber-300"
                        : "text-zinc-300"
                  }
                >
                  {entry.line}
                </div>
              ))
            )}
            <div ref={consoleEndRef} />
          </div>
        </div>
      )}
    </div>
  );
}
