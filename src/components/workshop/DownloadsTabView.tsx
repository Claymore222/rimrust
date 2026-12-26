import { useT, type MessageKey } from "../../i18n";
import {
  AlertCircle,
  ArrowDownToLine,
  Ban,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eraser,
  Loader2,
  Search,
  Terminal,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import type { DownloadItemStatus } from "../../types/steamcmd";

type QueueFilter = "all" | "active" | "done" | "error";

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
    badgeClass: "bg-sky-500/18 text-sky-300",
  },
  installing: {
    label: "Kuruluyor",
    badgeClass: "bg-amber-500/18 text-amber-300",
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
      return <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />;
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

function formatElapsed(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hrs > 0
    ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}`
    : `${pad(mins)}:${pad(secs)}`;
}

function formatLogTime(ts: number): string {
  const d = new Date(ts);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function DownloadsTabView() {
  const t = useT();
  const jobs = useDownloadStore((s) => s.jobs);
  const jobOrder = useDownloadStore((s) => s.jobOrder);
  const logs = useDownloadStore((s) => s.logs);
  const isDownloading = useDownloadStore((s) => s.isDownloading);
  const batchStartedAt = useDownloadStore((s) => s.batchStartedAt);
  const batchFinishedAt = useDownloadStore((s) => s.batchFinishedAt);

  const cancelDownloads = useDownloadStore((s) => s.cancelDownloads);
  const clearCompletedJobs = useDownloadStore((s) => s.clearCompletedJobs);
  const clearLogs = useDownloadStore((s) => s.clearLogs);
  const setActiveTab = useDownloadStore((s) => s.setActiveTab);

  const showToast = useModStore((s) => s.showToast);

  const [filter, setFilter] = useState<QueueFilter>("all");
  const [query, setQuery] = useState("");
  const [autoScroll, setAutoScroll] = useState(true);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Tick every 1s while downloading to keep elapsed timer live
  useEffect(() => {
    if (!isDownloading) return;
    setNowTick(Date.now());
    const id = setInterval(() => setNowTick(Date.now()), 1000);
    return () => clearInterval(id);
  }, [isDownloading]);

  useEffect(() => {
    if (autoScroll) {
      consoleEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
  }, [logs.length, autoScroll]);

  const orderedJobs = useMemo(
    () =>
      jobOrder
        .map((id) => jobs[id])
        .filter((j): j is NonNullable<typeof j> => Boolean(j)),
    [jobOrder, jobs],
  );

  const stats = useMemo(() => {
    let done = 0;
    let downloading = 0;
    let installing = 0;
    let queued = 0;
    let error = 0;
    let cancelled = 0;

    for (const j of orderedJobs) {
      if (j.status === "done") done++;
      else if (j.status === "downloading") downloading++;
      else if (j.status === "installing") installing++;
      else if (j.status === "queued") queued++;
      else if (j.status === "error") error++;
      else if (j.status === "cancelled") cancelled++;
    }

    const total = orderedJobs.length;
    const finished = done + error + cancelled;
    const activeAndQueued = downloading + installing + queued;
    const overallPct = total > 0 ? Math.round((finished / total) * 100) : 0;

    return {
      total,
      done,
      downloading,
      installing,
      queued,
      error,
      cancelled,
      finished,
      activeAndQueued,
      overallPct,
    };
  }, [orderedJobs]);

  const currentActiveJob = useMemo(
    () =>
      orderedJobs.find(
        (j) => j.status === "installing" || j.status === "downloading",
      ) ?? null,
    [orderedJobs],
  );

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orderedJobs.filter((job) => {
      if (
        filter === "active" &&
        job.status !== "queued" &&
        job.status !== "downloading" &&
        job.status !== "installing"
      ) {
        return false;
      }
      if (filter === "done" && job.status !== "done") return false;
      if (filter === "error" && job.status !== "error") return false;
      if (!q) return true;
      return (
        job.workshopId.toLowerCase().includes(q) ||
        (job.title?.toLowerCase().includes(q) ?? false) ||
        job.message.toLowerCase().includes(q)
      );
    });
  }, [orderedJobs, filter, query]);

  const elapsedMs = batchStartedAt
    ? Math.max(
        0,
        (isDownloading ? nowTick : batchFinishedAt ?? nowTick) - batchStartedAt,
      )
    : null;

  const handleCopyLogs = async () => {
    if (logs.length === 0) return;
    try {
      const text = logs
        .map((l) => `[${formatLogTime(l.ts)}] ${l.line}`)
        .join("\n");
      await navigator.clipboard.writeText(text);
      showToast("success", t("{0} konsol satırı panoya kopyalandı.", logs.length), 2600);
    } catch {
      showToast("error", t("Konsol çıktısı panoya kopyalanamadı."));
    }
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0e0e12]">
      {/* Top Overall Progress Header */}
      <div className="shrink-0 px-4 py-3 bg-[#131318] border-b border-zinc-800/70 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-sm font-semibold text-zinc-100">
                {t("İndirmeler & SteamCMD Konsolu")}
              </h1>
              {elapsedMs !== null && (
                <span
                  title={t("Geçen süre")}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-zinc-800/80 font-mono text-[11px] text-zinc-300 tabular-nums"
                >
                  <Clock className="w-3 h-3 text-zinc-400" />
                  {formatElapsed(elapsedMs)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap text-xs text-zinc-500">
              <span>
                <strong className="text-emerald-400/90 font-mono">
                  {stats.done}
                </strong>{" "}
                / <strong className="text-zinc-300 font-mono">{stats.total}</strong>{" "}{t("tamamlandı")}
              </span>
              <span>•</span>
              <span
                className={
                  stats.downloading + stats.installing > 0
                    ? "text-sky-300"
                    : "text-zinc-500"
                }
              >
                <strong className="font-mono">
                  {stats.downloading + stats.installing}
                </strong>{" "}{t("indiriliyor")}
              </span>
              <span>•</span>
              <span>
                <strong className="text-zinc-300 font-mono">{stats.queued}</strong>{" "}{t("sırada")}
              </span>
              <span>•</span>
              <span className={stats.error > 0 ? "text-rose-400" : "text-zinc-500"}>
                <strong className="font-mono">{stats.error}</strong>{" "}{t("hata")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isDownloading && (
              <button
                type="button"
                onClick={() => void cancelDownloads()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-200 transition-colors"
              >
                <Ban className="w-3.5 h-3.5" />
                <span>{t("İptal Et")}</span>
              </button>
            )}

            {stats.finished > 0 && (
              <button
                type="button"
                onClick={clearCompletedJobs}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
              >
                <Eraser className="w-3.5 h-3.5 text-zinc-400" />
                <span>{t("Tamamlananları Temizle")}</span>
              </button>
            )}
          </div>
        </div>

        {/* Full-Width Overall Progress Bar + Currently Active Mod */}
        {stats.total > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-3 text-[11px]">
              <span className="text-zinc-400 truncate">
                {currentActiveJob ? (
                  <>
                    <span className="text-zinc-500">
                      {currentActiveJob.status === "installing"
                        ? t("Şu an kuruluyor:")
                        : t("Şu an indiriliyor:")}{" "}
                    </span>
                    <strong className="text-zinc-200 font-medium">
                      {currentActiveJob.title ??
                        `Workshop #${currentActiveJob.workshopId}`}
                    </strong>
                  </>
                ) : isDownloading ? (
                  t("SteamCMD hazırlanıyor...")
                ) : (
                  t("İndirme kuyruğu tamamlandı.")
                )}
              </span>

              <span className="font-mono text-zinc-300 tabular-nums shrink-0">
                {stats.overallPct}% ({stats.finished}/{stats.total})
              </span>
            </div>

            <div className="h-1.5 w-full rounded-full bg-zinc-800/90 overflow-hidden">
              <div
                style={{ width: `${stats.overallPct}%` }}
                className={`h-full transition-all duration-300 ${
                  !isDownloading && stats.error === 0
                    ? "bg-emerald-500"
                    : "bg-sky-400"
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {/* 2-Column Side-by-Side Workspace */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT COLUMN (55%): Live Download Queue */}
        <section className="flex-[55] min-w-0 flex flex-col border-r border-zinc-800/70 bg-[#111116]">
          {/* Queue Filter & Search Sub-Header */}
          <div className="shrink-0 px-3.5 py-2 bg-[#131318]/80 border-b border-zinc-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1 flex-wrap">
              {(
                [
                  { id: "all", label: t("Tümü ({0})", stats.total) },
                  {
                    id: "active",
                    label: t("Aktif & Sırada ({0})", stats.activeAndQueued),
                  },
                  { id: "done", label: t("Tamamlandı ({0})", stats.done) },
                  { id: "error", label: t("Hatalı ({0})", stats.error) },
                ] as { id: QueueFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-2 py-1 rounded text-[11px] transition-colors ${
                    filter === tab.id
                      ? "bg-zinc-800 text-zinc-100 font-medium"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-48 max-w-full">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Kuyrukta ara...")}
                className="w-full h-7 pl-7 pr-6 rounded-md bg-[#0e0e12] border border-zinc-800/80 focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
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

          {/* Queue Rows */}
          <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-zinc-800/40">
            {orderedJobs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-2.5 p-8">
                <Download className="w-8 h-8 text-zinc-700" />
                <p className="text-xs font-medium text-zinc-400">
                  {t("Aktif indirme yok")}
                </p>
                <p className="text-[11px] text-zinc-500 max-w-sm leading-relaxed">
                  {t("Steam Workshop veya Güncellemeler sekmesinden mod veya koleksiyon ekleyerek indirmeleri burada canlı takip edebilirsin.")}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab("workshop")}
                    className="px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
                  >
                    {t("Steam Workshop'a Git")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("updates")}
                    className="px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800/60 hover:bg-zinc-800 text-zinc-300 transition-colors"
                  >
                    {t("Güncellemeleri Gör")}
                  </button>
                </div>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="h-full flex items-center justify-center p-6 text-xs text-zinc-500">
                {t("Bu filtreyle eşleşen indirme kaydı yok.")}
              </div>
            ) : (
              filteredJobs.map((job) => {
                const meta = STATUS_META[job.status];
                const isRunning =
                  job.status === "downloading" || job.status === "installing";
                const pct =
                  job.percent !== null
                    ? Math.min(100, Math.max(0, job.percent))
                    : null;

                return (
                  <div
                    key={job.workshopId}
                    className={`px-3.5 py-2.5 space-y-1.5 transition-colors ${
                      job.status === "downloading"
                        ? "bg-sky-500/[0.06]"
                        : job.status === "installing"
                          ? "bg-amber-500/[0.06]"
                          : "hover:bg-zinc-800/25"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <StatusIcon status={job.status} />
                        <span className="text-xs font-medium text-zinc-100 truncate">
                          {job.title ?? `Workshop #${job.workshopId}`}
                        </span>
                        <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                          #{job.workshopId}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {pct !== null && (isRunning || job.status === "done") && (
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

                    {isRunning && (
                      <div className="h-1 w-full rounded-full bg-zinc-800 overflow-hidden">
                        {pct !== null ? (
                          <div
                            style={{ width: `${pct}%` }}
                            className={`h-full transition-all duration-200 ${
                              job.status === "installing"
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
              })
            )}
          </div>
        </section>

        {/* RIGHT COLUMN (45%): Full-Height Live SteamCMD Console */}
        <section className="flex-[45] min-w-[340px] flex flex-col bg-[#0b0b0f]">
          <div className="shrink-0 px-3 py-2 bg-[#131318] border-b border-zinc-800/70 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-200">
              <Terminal className="w-3.5 h-3.5 text-zinc-400" />
              <span>{t("SteamCMD Konsolu")}</span>
              <span className="text-[10px] font-mono text-zinc-500">
                ({logs.length})
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setAutoScroll((v) => !v)}
                title={t("Yeni satır geldiğinde otomatik aşağı kaydır")}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] transition-colors ${
                  autoScroll
                    ? "bg-zinc-800 text-zinc-200"
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50"
                }`}
              >
                <ArrowDownToLine className="w-3 h-3" />
                <span>{t("Oto-Kaydır")}</span>
              </button>

              <button
                type="button"
                disabled={logs.length === 0}
                onClick={() => void handleCopyLogs()}
                title={t("Konsol çıktısını panoya kopyala")}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-35 transition-colors"
              >
                <Copy className="w-3 h-3" />
                <span>{t("Kopyala")}</span>
              </button>

              <button
                type="button"
                disabled={logs.length === 0}
                onClick={clearLogs}
                title={t("Konsolu temizle")}
                className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-35 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>{t("Temizle")}</span>
              </button>
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed select-text space-y-0.5">
            {logs.length === 0 ? (
              <div className="text-zinc-600 italic">
                {t("SteamCMD çıktısı indirme başladığında burada canlı olarak görüntülenecek...")}
              </div>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-start gap-2 break-words"
                >
                  <span className="text-zinc-600 shrink-0 select-none tabular-nums">
                    {formatLogTime(entry.ts)}
                  </span>
                  <span
                    className={
                      entry.level === "error"
                        ? "text-rose-400"
                        : entry.level === "warn"
                          ? "text-amber-300"
                          : "text-zinc-300"
                    }
                  >
                    {entry.line}
                  </span>
                </div>
              ))
            )}
            <div ref={consoleEndRef} />
          </div>
        </section>
      </div>
    </div>
  );
}
