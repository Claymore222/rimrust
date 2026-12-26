import { getLocale, useT } from "../../i18n";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  FileSearch,
  FolderOpen,
  Package,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import type { LogEntryLevel } from "../../types/system";

type LogFilter = "all" | LogEntryLevel;

export function LogAnalyzerModal() {
  const t = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isOpen = useProfileStore((s) => s.isLogAnalyzerOpen);
  const setOpen = useProfileStore((s) => s.setLogAnalyzerOpen);
  const logAnalysis = useProfileStore((s) => s.logAnalysis);
  const isAnalyzingLog = useProfileStore((s) => s.isAnalyzingLog);
  const analyzeLog = useProfileStore((s) => s.analyzeLog);

  const focusModByPackageId = useModStore((s) => s.focusModByPackageId);

  const [customLogPath, setCustomLogPath] = useState<string | null>(null);
  const [filter, setFilter] = useState<LogFilter>("all");
  const [query, setQuery] = useState("");
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!logAnalysis && !isAnalyzingLog) {
        void analyzeLog(customLogPath);
      }
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, logAnalysis, isAnalyzingLog, analyzeLog, customLogPath]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setOpen(false);
    };

    dialog.addEventListener("close", handleClose);

    if (!("closedBy" in HTMLDialogElement.prototype)) {
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      return () => {
        dialog.removeEventListener("close", handleClose);
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [setOpen]);

  const filteredEntries = useMemo(() => {
    const entries = logAnalysis?.entries ?? [];
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== "all" && entry.level !== filter) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.detail.toLowerCase().includes(q) ||
        (entry.matchedModName?.toLowerCase().includes(q) ?? false) ||
        (entry.matchedPackageId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [logAnalysis, filter, query]);

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handlePickCustomLog = async () => {
    const picked = await tauriApi.pickLogFile();
    if (!picked) return;
    setCustomLogPath(picked);
    setExpandedKeys(new Set());
    await analyzeLog(picked);
  };

  const handleRefresh = async () => {
    setExpandedKeys(new Set());
    await analyzeLog(customLogPath);
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="log-analyzer-title"
      className="m-auto w-[860px] max-w-[96vw] rounded-xl bg-[#16161d] border border-zinc-800 shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-zinc-200 open:flex flex-col h-[84vh] max-h-[88vh] overflow-hidden"
    >
      {/* Solid Header */}
      <div className="px-5 py-4 bg-[#121218] border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileSearch className="w-4 h-4 text-zinc-400 shrink-0" />
          <div className="min-w-0">
            <h1
              id="log-analyzer-title"
              className="text-sm font-semibold text-zinc-100"
            >
              {t("Player.log Hata Analizcisi")}
            </h1>
            <p
              className="text-[11px] font-mono text-zinc-500 truncate mt-0.5"
              title={logAnalysis?.logPath ?? undefined}
            >
              {logAnalysis?.logPath ?? t("Player.log yolu aranıyor...")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => void handleRefresh()}
            disabled={isAnalyzingLog}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-zinc-400 ${
                isAnalyzingLog ? "animate-spin text-amber-400" : ""
              }`}
            />
            <span>{t("Yenile")}</span>
          </button>

          <button
            type="button"
            onClick={() => void handlePickCustomLog()}
            disabled={isAnalyzingLog}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5 text-zinc-400" />
            <span>{t("Farklı Log Seç")}</span>
          </button>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("Log analizcisini kapat")}
            className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats + Filter Toolbar */}
      <div className="px-5 py-2.5 bg-[#14141b] border-b border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 shrink-0 text-xs">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-1 text-[11px]">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                filter === "all"
                  ? "bg-zinc-800 text-zinc-100 font-medium"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
              }`}
            >
              {t("Tümü ({0})", (logAnalysis?.errorCount ?? 0) +
                (logAnalysis?.warningCount ?? 0))}
            </button>
            <button
              type="button"
              onClick={() => setFilter("error")}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 ${
                filter === "error"
                  ? "bg-rose-500/18 text-rose-200 font-medium"
                  : "text-zinc-400 hover:text-rose-300 hover:bg-zinc-800/50"
              }`}
            >
              <AlertCircle className="w-3 h-3 text-rose-400" />
              {t("Hatalar ({0})", logAnalysis?.errorCount ?? 0)}
            </button>
            <button
              type="button"
              onClick={() => setFilter("warning")}
              className={`px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 ${
                filter === "warning"
                  ? "bg-amber-500/18 text-amber-200 font-medium"
                  : "text-zinc-400 hover:text-amber-300 hover:bg-zinc-800/50"
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-amber-400" />
              {t("Uyarılar ({0})", logAnalysis?.warningCount ?? 0)}
            </button>
          </div>

          {logAnalysis?.exists && (
            <span className="text-[11px] font-mono text-zinc-500">
              {t("{0} satır", logAnalysis.totalLines.toLocaleString(getLocale()))}
            </span>
          )}
        </div>

        <div className="relative w-64 max-w-full">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Hata, stack trace veya mod ara...")}
            className="w-full h-7 pl-8 pr-6 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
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

      {/* Solid Log Entries List */}
      <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-2 bg-[#111116]">
        {isAnalyzingLog ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-zinc-400 text-xs">
            <RefreshCw className="w-5 h-5 animate-spin text-amber-400" />
            <span>{t("Player.log analiz ediliyor...")}</span>
          </div>
        ) : !logAnalysis?.exists ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-center p-6 text-zinc-400 text-xs">
            <FileSearch className="w-8 h-8 text-zinc-600" />
            <p className="font-medium text-zinc-200">
              {t("Player.log dosyası bulunamadı")}
            </p>
            <p className="text-zinc-500 max-w-md leading-relaxed">
              {t("RimWorld henüz çalıştırılmamış olabilir veya yapılandırma yolu farklı bir klasörde olabilir. “Farklı Log Seç” ile manuel dosya seçebilirsiniz.")}
            </p>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-zinc-500 text-xs">
            <CheckCircle2 className="w-7 h-7 text-emerald-500/80" />
            <span>
              {query
                ? t("Arama filtresiyle eşleşen log kaydı bulunamadı.")
                : t("Bu kategoride hata veya uyarı bulunmadı.")}
            </span>
          </div>
        ) : (
          filteredEntries.map((entry, idx) => {
            const key = `${entry.lineNumber}-${idx}`;
            const expanded = expandedKeys.has(key);
            const isError = entry.level === "error";

            return (
              <div
                key={key}
                className={`rounded-lg border overflow-hidden bg-[#16161d] ${
                  isError ? "border-rose-500/25" : "border-amber-500/20"
                }`}
              >
                <div className="px-3.5 py-2.5 flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => toggleExpand(key)}
                    className="flex items-start gap-2 min-w-0 flex-1 text-left"
                  >
                    <span className="mt-0.5 text-zinc-500 shrink-0">
                      {expanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>

                    {isError ? (
                      <AlertCircle className="w-3.5 h-3.5 text-rose-400 mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
                    )}

                    <span className="px-1.5 py-0.5 rounded bg-[#0d0d12] font-mono text-[10px] text-zinc-400 shrink-0">
                      L{entry.lineNumber}
                    </span>

                    <span className="text-xs font-medium text-zinc-100 break-words leading-snug">
                      {entry.title}
                    </span>
                  </button>

                  {entry.matchedPackageId && (
                    <button
                      type="button"
                      onClick={() => {
                        focusModByPackageId(entry.matchedPackageId!);
                        setOpen(false);
                      }}
                      title={t("Modu incele: {0}", entry.matchedPackageId)}
                      className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-[11px] font-medium transition-colors"
                    >
                      <Package className="w-3 h-3" />
                      <span className="max-w-[180px] truncate">
                        {entry.matchedModName ?? entry.matchedPackageId}
                      </span>
                    </button>
                  )}
                </div>

                {expanded && entry.detail && (
                  <pre className="px-4 py-2.5 bg-[#0d0d12] border-t border-zinc-800/80 font-mono text-[11px] text-zinc-300 whitespace-pre-wrap break-all overflow-x-auto max-h-60 select-text">
                    {entry.detail}
                  </pre>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Solid Footer */}
      <div className="px-5 py-3 bg-[#121218] border-t border-zinc-800/80 flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
        >
          {t("Kapat")}
        </button>
      </div>
    </dialog>
  );
}
