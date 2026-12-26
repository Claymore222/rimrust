import { useT } from "../../i18n";
import { RichText } from "../../i18n/RichText";
import {
  AlertCircle,
  Ban,
  CheckCircle2,
  Download,
  Eraser,
  FileCog,
  FolderOpen,
  Info,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Sparkles,
  Terminal,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import type {
  ModConfigFileInfo,
  ToddsPreset,
  ToddsStatus,
} from "../../types/extras";

type ToolsTab = "todds" | "configs";
type ConfigFilter = "orphans" | "matched" | "all";
type ToddsScope = "active" | "all";

interface ToddsLogLine {
  id: number;
  message: string;
  level: "info" | "warn" | "error";
}

let toddsLogSeq = 0;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ToolsModal() {
  const t = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  const isOpen = useProfileStore((s) => s.isToolsOpen);
  const initialTab = useProfileStore((s) => s.toolsInitialTab);
  const initialConfigSearch = useProfileStore((s) => s.toolsConfigSearch);
  const closeTools = useProfileStore((s) => s.closeTools);
  const showToast = useModStore((s) => s.showToast);

  const [activeTab, setActiveTab] = useState<ToolsTab>("todds");

  // --- todds State ---
  const [toddsStatus, setToddsStatus] = useState<ToddsStatus | null>(null);
  const [isSettingUpTodds, setIsSettingUpTodds] = useState(false);
  const [scope, setScope] = useState<ToddsScope>("active");
  const [preset, setPreset] = useState<ToddsPreset>("balanced");
  const [isToddsRunning, setIsToddsRunning] = useState(false);
  const [toddsResultState, setToddsResultState] = useState<
    "idle" | "running" | "success" | "error"
  >("idle");
  const [toddsLogs, setToddsLogs] = useState<ToddsLogLine[]>([]);

  // --- Mod Config Cleaner State ---
  const [configs, setConfigs] = useState<ModConfigFileInfo[]>([]);
  const [isScanningConfigs, setIsScanningConfigs] = useState(false);
  const [configFilter, setConfigFilter] = useState<ConfigFilter>("orphans");
  const [configQuery, setConfigQuery] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeletingConfigs, setIsDeletingConfigs] = useState(false);

  const loadToddsStatus = useCallback(async () => {
    try {
      const status = await tauriApi.checkToddsStatus();
      setToddsStatus(status);
    } catch {
      // Ignore transient check failure
    }
  }, []);

  const loadConfigs = useCallback(async () => {
    setIsScanningConfigs(true);
    setConfirmDelete(false);
    try {
      const list = await tauriApi.scanModConfigs();
      setConfigs(list);
      setSelectedFiles(new Set());
    } catch (err) {
      showToast(
        "error",
        t("Config dosyaları taranamadı: {0}", tauriApi.formatError(err)),
        5000,
      );
    } finally {
      setIsScanningConfigs(false);
    }
  }, [showToast, t]);

  // Open/close native <dialog> and initialize tabs/data
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setActiveTab(initialTab);
      if (initialConfigSearch) {
        setConfigQuery(initialConfigSearch);
        setConfigFilter("all");
      } else {
        setConfigQuery("");
        setConfigFilter("orphans");
      }
      setConfirmDelete(false);
      void loadToddsStatus();
      void loadConfigs();
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialTab, initialConfigSearch, loadToddsStatus, loadConfigs]);

  // Subscribe to todds://progress events while modal is mounted
  useEffect(() => {
    let disposed = false;
    let unlisten: (() => void) | null = null;

    void tauriApi
      .onToddsProgress((event) => {
        if (disposed) return;
        setIsToddsRunning(event.running);

        if (event.done) {
          setToddsResultState(event.success ? "success" : "error");
        } else if (event.running) {
          setToddsResultState("running");
        }

        if (event.message) {
          setToddsLogs((prev) => {
            const entry: ToddsLogLine = {
              id: ++toddsLogSeq,
              message: event.message,
              level: event.level,
            };
            return prev.length >= 500
              ? [...prev.slice(prev.length - 499), entry]
              : [...prev, entry];
          });
        }
      })
      .then((fn) => {
        if (disposed) fn();
        else unlisten = fn;
      });

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  useEffect(() => {
    if (activeTab === "todds") {
      consoleEndRef.current?.scrollIntoView({ behavior: "auto" });
    }
  }, [toddsLogs.length, activeTab]);

  // Native dialog close sync + light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      closeTools();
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
  }, [closeTools]);

  // --- todds handlers ---
  const handleSetupTodds = async () => {
    if (isSettingUpTodds) return;
    setIsSettingUpTodds(true);
    try {
      const status = await tauriApi.setupTodds();
      setToddsStatus(status);
      showToast("success", t("todds başarıyla kuruldu."), 3000);
    } catch (err) {
      showToast(
        "error",
        t("todds kurulamadı: {0}", tauriApi.formatError(err)),
        5500,
      );
    } finally {
      setIsSettingUpTodds(false);
    }
  };

  const handleRunOptimize = async () => {
    if (isToddsRunning) return;
    setToddsLogs([]);
    setIsToddsRunning(true);
    setToddsResultState("running");
    try {
      await tauriApi.runToddsOptimize(scope, preset);
    } catch (err) {
      setIsToddsRunning(false);
      setToddsResultState("error");
      showToast(
        "error",
        t("todds başlatılamadı: {0}", tauriApi.formatError(err)),
        5500,
      );
    }
  };

  const handleRunClean = async () => {
    if (isToddsRunning) return;
    setToddsLogs([]);
    setIsToddsRunning(true);
    setToddsResultState("running");
    try {
      await tauriApi.runToddsClean(scope);
    } catch (err) {
      setIsToddsRunning(false);
      setToddsResultState("error");
      showToast(
        "error",
        t("DDS temizleme başlatılamadı: {0}", tauriApi.formatError(err)),
        5500,
      );
    }
  };

  const handleCancelTodds = async () => {
    try {
      await tauriApi.cancelTodds();
      showToast("info", t("todds işlemi iptal edildi."), 2600);
    } catch (err) {
      showToast("error", t("İptal edilemedi: {0}", tauriApi.formatError(err)));
    }
  };

  // --- Config Cleaner derived data & handlers ---
  const configStats = useMemo(() => {
    let orphanCount = 0;
    let matchedCount = 0;
    let orphanBytes = 0;
    let totalBytes = 0;
    for (const c of configs) {
      totalBytes += c.sizeBytes;
      if (c.isOrphan) {
        orphanCount++;
        orphanBytes += c.sizeBytes;
      } else {
        matchedCount++;
      }
    }
    return {
      total: configs.length,
      orphanCount,
      matchedCount,
      orphanBytes,
      totalBytes,
    };
  }, [configs]);

  const filteredConfigs = useMemo(() => {
    const q = configQuery.trim().toLowerCase();
    return configs.filter((c) => {
      if (configFilter === "orphans" && !c.isOrphan) return false;
      if (configFilter === "matched" && c.isOrphan) return false;
      if (!q) return true;
      return (
        c.fileName.toLowerCase().includes(q) ||
        (c.matchedModName?.toLowerCase().includes(q) ?? false) ||
        (c.matchedPackageId?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [configs, configFilter, configQuery]);

  const toggleFileSelection = (fileName: string) => {
    setConfirmDelete(false);
    setSelectedFiles((prev) => {
      const next = new Set(prev);
      if (next.has(fileName)) next.delete(fileName);
      else next.add(fileName);
      return next;
    });
  };

  const handleSelectAllOrphans = () => {
    setConfirmDelete(false);
    const orphanNames = configs
      .filter((c) => c.isOrphan)
      .map((c) => c.fileName);
    setSelectedFiles(new Set(orphanNames));
  };

  const handleDeleteSelectedConfigs = async () => {
    if (selectedFiles.size === 0 || isDeletingConfigs) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setIsDeletingConfigs(true);
    try {
      const names = Array.from(selectedFiles);
      const deletedCount = await tauriApi.deleteModConfigs(names);
      showToast("success", t("{0} config dosyası silindi.", deletedCount), 3000);
      setConfirmDelete(false);
      await loadConfigs();
    } catch (err) {
      showToast(
        "error",
        t("Config dosyaları silinemedi: {0}", tauriApi.formatError(err)),
        5000,
      );
    } finally {
      setIsDeletingConfigs(false);
    }
  };

  const handleRevealConfig = async (path: string) => {
    try {
      await tauriApi.revealFolderItem(path);
    } catch (err) {
      showToast("error", t("Dosya açılamadı: {0}", tauriApi.formatError(err)));
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="tools-modal-title"
      className="m-auto w-[800px] max-w-[96vw] rounded-xl bg-[#16161d] border border-zinc-800 shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-zinc-200 open:flex flex-col h-[84vh] max-h-[88vh] overflow-hidden"
    >
      {/* Solid Header */}
      <div className="px-5 py-4 bg-[#121218] border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <Wrench className="w-4 h-4 text-zinc-400 shrink-0" />
          <div>
            <h1
              id="tools-modal-title"
              className="text-sm font-semibold text-zinc-100"
            >
              {t("RimRust Bakım & Performans Araçları")}
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              {t("DDS doku optimizasyonu ile açılışı hızlandırın veya artık mod ayar dosyalarını temizleyin.")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={closeTools}
          aria-label={t("Araçları kapat")}
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2-Tab Bar */}
      <div className="px-5 py-2 bg-[#14141b] border-b border-zinc-800/80 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setActiveTab("todds")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-colors ${
            activeTab === "todds"
              ? "bg-zinc-800 text-zinc-100 font-medium"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{t("DDS Doku Optimizasyonu (todds)")}</span>
          {isToddsRunning && (
            <Loader2 className="w-3 h-3 text-sky-400 animate-spin" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("configs")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-colors ${
            activeTab === "configs"
              ? "bg-zinc-800 text-zinc-100 font-medium"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
          }`}
        >
          <FileCog className="w-3.5 h-3.5" />
          <span>{t("Artık Config Temizleyici (Mod_*.xml)")}</span>
          {configStats.orphanCount > 0 && (
            <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px]">
              {configStats.orphanCount}
            </span>
          )}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "todds" ? (
        <div className="p-5 space-y-4 overflow-y-auto flex-1 min-h-0 flex flex-col">
          {/* Explainer Card */}
          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 px-3.5 py-2.5 text-xs text-zinc-400 leading-relaxed flex items-start gap-2.5 shrink-0">
            <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <p>
              <RichText
                text={t(
                  "RimWorld her açılışta PNG mod dokularını CPU'da sıkıştırır. {0} ile dokuları bir kez {1} formatına çevirerek ({2} modu ile birlikte) oyun açılışını %50–70 hızlandırabilirsin.",
                )}
                parts={[
                  <code className="font-mono text-zinc-300">todds</code>,
                  <code className="font-mono text-zinc-300">.dds</code>,
                  <strong className="text-zinc-200 font-medium">
                    Graphics Settings+
                  </strong>,
                ]}
              />
            </p>
          </div>

          {/* todds Status + Options Card */}
          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-4 space-y-4 shrink-0">
            {/* Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-zinc-800/80">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-200">
                    {t("todds Durumu")}
                  </span>
                  {toddsStatus?.installed ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/12 text-emerald-300">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      {t("todds Hazır")}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/12 text-amber-300">
                      <AlertCircle className="w-2.5 h-2.5" />
                      {t("todds Kurulu Değil")}
                    </span>
                  )}
                </div>
                {toddsStatus?.executablePath && (
                  <p className="text-[11px] font-mono text-zinc-500 truncate mt-1">
                    {toddsStatus.executablePath}
                  </p>
                )}
              </div>

              {!toddsStatus?.installed && (
                <button
                  type="button"
                  onClick={() => void handleSetupTodds()}
                  disabled={isSettingUpTodds}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-50 transition-colors shrink-0"
                >
                  {isSettingUpTodds ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5" />
                  )}
                  <span>{isSettingUpTodds ? t("Kuruluyor...") : t("todds Kur")}</span>
                </button>
              )}
            </div>

            {/* Scope & Preset Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400">
                  {t("Kapsam")}
                </span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "active", label: t("Aktif Modlar") },
                      { id: "all", label: t("Tüm Modlar") },
                    ] as { id: ToddsScope; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isToddsRunning}
                      onClick={() => setScope(opt.id)}
                      className={`flex-1 px-3 py-1.5 rounded-md text-xs transition-colors ${
                        scope === opt.id
                          ? "bg-zinc-800 text-zinc-100 font-medium"
                          : "bg-[#0d0d12] text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-zinc-400">
                  {t("Kalite Profili")}
                </span>
                <div className="flex items-center gap-1.5">
                  {(
                    [
                      { id: "high", label: t("Yüksek (BC7)") },
                      { id: "balanced", label: t("Dengeli (BC3)") },
                      { id: "fast", label: t("Hızlı (BC1)") },
                    ] as { id: ToddsPreset; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isToddsRunning}
                      onClick={() => setPreset(opt.id)}
                      className={`flex-1 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                        preset === opt.id
                          ? "bg-zinc-800 text-zinc-100 font-medium"
                          : "bg-[#0d0d12] text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/80">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  disabled={!toddsStatus?.installed || isToddsRunning}
                  onClick={() => void handleRunOptimize()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 disabled:opacity-40 transition-colors"
                >
                  {isToddsRunning ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                  <span>{t("DDS'ye Dönüştür")}</span>
                </button>

                <button
                  type="button"
                  disabled={!toddsStatus?.installed || isToddsRunning}
                  onClick={() => void handleRunClean()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40 transition-colors"
                >
                  <Eraser className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{t("DDS Dosyalarını Temizle (Geri Al)")}</span>
                </button>
              </div>

              {isToddsRunning && (
                <button
                  type="button"
                  onClick={() => void handleCancelTodds()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-rose-500/18 hover:bg-rose-500/28 text-rose-200 transition-colors"
                >
                  <Ban className="w-3.5 h-3.5" />
                  <span>{t("İptal Et")}</span>
                </button>
              )}
            </div>
          </div>

          {/* Live Output Console */}
          <div className="flex-1 min-h-[140px] rounded-lg bg-[#0b0b0f] border border-zinc-800/80 flex flex-col overflow-hidden">
            <div className="px-3 py-1.5 bg-[#121218] border-b border-zinc-800/80 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 text-[11px] font-medium text-zinc-300">
                <Terminal className="w-3.5 h-3.5 text-zinc-400" />
                <span>{t("Canlı Çıktı")}</span>
                {toddsResultState === "running" && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[10px]">
                    <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    {t("Çalışıyor...")}
                  </span>
                )}
                {toddsResultState === "success" && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px]">
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    {t("Tamamlandı")}
                  </span>
                )}
                {toddsResultState === "error" && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 text-[10px]">
                    <AlertCircle className="w-2.5 h-2.5" />
                    {t("Hata")}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={toddsLogs.length === 0}
                onClick={() => setToddsLogs([])}
                className="text-[10px] text-zinc-500 hover:text-zinc-200 disabled:opacity-35 transition-colors"
              >
                {t("Temizle")}
              </button>
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed select-text space-y-0.5">
              {toddsLogs.length === 0 ? (
                <div className="text-zinc-600 italic">
                  {t("todds çıktısı işlem başlatıldığında burada canlı olarak görünecek...")}
                </div>
              ) : (
                toddsLogs.map((l) => (
                  <div
                    key={l.id}
                    className={
                      l.level === "error"
                        ? "text-rose-400"
                        : l.level === "warn"
                          ? "text-amber-300"
                          : "text-zinc-300"
                    }
                  >
                    {l.message}
                  </div>
                ))
              )}
              <div ref={consoleEndRef} />
            </div>
          </div>
        </div>
      ) : (
        /* Tab 2: Orphan Mod Config Cleaner */
        <div className="p-5 space-y-3.5 overflow-hidden flex-1 min-h-0 flex flex-col">
          {/* Summary + Bulk Actions Bar */}
          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0 text-xs">
            <div className="flex items-center gap-2 flex-wrap text-zinc-400">
              <span>
                {t("Toplam:")}{" "}
                <strong className="text-zinc-200 font-mono">
                  {configStats.total}
                </strong>{" "}
                ({formatBytes(configStats.totalBytes)})
              </span>
              <span>•</span>
              <span
                className={
                  configStats.orphanCount > 0
                    ? "text-amber-300"
                    : "text-zinc-500"
                }
              >
                {t("Yetim (Kurulu Değil):")}{" "}
                <strong className="font-mono">{configStats.orphanCount}</strong>{" "}
                ({formatBytes(configStats.orphanBytes)})
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => void loadConfigs()}
                disabled={isScanningConfigs}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-zinc-300 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 transition-colors"
              >
                <RefreshCw
                  className={`w-3 h-3 text-zinc-400 ${
                    isScanningConfigs ? "animate-spin text-amber-400" : ""
                  }`}
                />
                <span>{t("Yenile")}</span>
              </button>

              <button
                type="button"
                disabled={configStats.orphanCount === 0}
                onClick={handleSelectAllOrphans}
                className="px-2.5 py-1 rounded-md text-xs text-zinc-200 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 transition-colors"
              >
                {t("Tüm Yetimleri Seç ({0})", configStats.orphanCount)}
              </button>

              {selectedFiles.size > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFiles(new Set());
                    setConfirmDelete(false);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors"
                >
                  {t("Seçimi Temizle")}
                </button>
              )}

              <button
                type="button"
                disabled={selectedFiles.size === 0 || isDeletingConfigs}
                onClick={() => void handleDeleteSelectedConfigs()}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold disabled:opacity-35 transition-colors ${
                  confirmDelete
                    ? "bg-rose-600 hover:bg-rose-500 text-white"
                    : "bg-rose-500/20 hover:bg-rose-500/30 text-rose-200"
                }`}
              >
                {isDeletingConfigs ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>
                  {confirmDelete
                    ? t("Emin misin? ({0} sil)", selectedFiles.size)
                    : t("Seçilenleri Sil ({0})", selectedFiles.size)}
                </span>
              </button>
            </div>
          </div>

          {/* Filter Pills + Search */}
          <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1 text-[11px]">
              {(
                [
                  { id: "orphans", label: t("Yetimler ({0})", configStats.orphanCount) },
                  {
                    id: "matched",
                    label: t("Eşleşenler ({0})", configStats.matchedCount),
                  },
                  { id: "all", label: t("Tümü ({0})", configStats.total) },
                ] as { id: ConfigFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setConfigFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    configFilter === tab.id
                      ? "bg-zinc-800 text-zinc-100 font-medium"
                      : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-60 max-w-full">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={configQuery}
                onChange={(e) => setConfigQuery(e.target.value)}
                placeholder={t("Dosya veya mod adı ara...")}
                className="w-full h-7 pl-8 pr-6 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
              />
              {configQuery && (
                <button
                  type="button"
                  onClick={() => setConfigQuery("")}
                  aria-label={t("Aramayı temizle")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Scrollable Config List */}
          <div className="flex-1 min-h-0 overflow-y-auto rounded-lg bg-[#111116] border border-zinc-800/80 divide-y divide-zinc-800/60">
            {isScanningConfigs ? (
              <div className="h-full flex items-center justify-center gap-2 text-xs text-zinc-400">
                <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                <span>{t("Config klasörü taranıyor...")}</span>
              </div>
            ) : filteredConfigs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center gap-1.5 p-6 text-center text-xs text-zinc-500">
                <CheckCircle2 className="w-6 h-6 text-emerald-500/75" />
                <span>
                  {configFilter === "orphans" && configStats.orphanCount === 0
                    ? t("Artık (yetim) mod config dosyası bulunmadı.")
                    : t("Bu filtreyle eşleşen Mod_*.xml dosyası yok.")}
                </span>
              </div>
            ) : (
              filteredConfigs.map((item) => {
                const checked = selectedFiles.has(item.fileName);
                return (
                  <div
                    key={item.fileName}
                    className={`px-3.5 py-2 flex items-center justify-between gap-3 text-xs transition-colors ${
                      checked ? "bg-amber-500/[0.06]" : "hover:bg-zinc-800/30"
                    }`}
                  >
                    <label className="flex items-center gap-2.5 min-w-0 flex-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFileSelection(item.fileName)}
                        className="accent-amber-500 w-3.5 h-3.5 rounded shrink-0"
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono text-zinc-200 truncate">
                            {item.fileName}
                          </span>
                          <span className="text-[10px] font-mono text-zinc-500 shrink-0">
                            {formatBytes(item.sizeBytes)}
                          </span>
                        </div>

                        <div className="mt-0.5 flex items-center gap-1.5">
                          {item.isOrphan ? (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-medium">
                              {t("Yetim (Kurulu Değil)")}
                            </span>
                          ) : (
                            <span className="text-[11px] text-zinc-400 truncate">
                              {item.matchedModName ?? item.matchedPackageId}
                            </span>
                          )}
                        </div>
                      </div>
                    </label>

                    <button
                      type="button"
                      onClick={() => void handleRevealConfig(item.path)}
                      title={t("Klasörde göster: {0}", item.path)}
                      aria-label={t("{0} dosyasını klasörde göster", item.fileName)}
                      className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/70 transition-colors shrink-0"
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Solid Footer */}
      <div className="px-5 py-3 bg-[#121218] border-t border-zinc-800/80 flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={closeTools}
          className="px-4 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
        >
          {t("Kapat")}
        </button>
      </div>
    </dialog>
  );
}
