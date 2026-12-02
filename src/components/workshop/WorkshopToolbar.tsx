import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Home,
  Layers,
  Link2,
  Loader2,
  PackagePlus,
  Plus,
  RotateCw,
  Wrench,
} from "lucide-react";
import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";

export function WorkshopToolbar() {
  const steamCmdStatus = useDownloadStore((s) => s.steamCmdStatus);
  const isSettingUpSteamCmd = useDownloadStore((s) => s.isSettingUpSteamCmd);
  const detectedItem = useDownloadStore((s) => s.detectedItem);
  const isResolvingInput = useDownloadStore((s) => s.isResolvingInput);

  const setupSteamCmd = useDownloadStore((s) => s.setupSteamCmd);
  const addManualInput = useDownloadStore((s) => s.addManualInput);
  const enqueueCollection = useDownloadStore((s) => s.enqueueCollection);
  const enqueueDownloads = useDownloadStore((s) => s.enqueueDownloads);

  const mods = useModStore((s) => s.mods);

  const [manualInput, setManualInput] = useState("");

  const steamCmdInstalled = Boolean(steamCmdStatus?.installed);

  const isDetectedInstalled = useMemo(() => {
    if (!detectedItem || detectedItem.kind === "collection") return false;
    return mods.some((m) => m.publishedFileId === detectedItem.workshopId);
  }, [detectedItem, mods]);

  const handleNav = (action: "back" | "forward" | "reload" | "home") => {
    void tauriApi.workshopWebviewAction(action).catch(() => {
      // Ignore if child webview is still initializing
    });
  };

  const handleManualSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim() || isResolvingInput) return;
    const ok = await addManualInput(manualInput);
    if (ok) {
      setManualInput("");
    }
  };

  const handleQueueDetected = () => {
    if (!detectedItem) return;
    if (detectedItem.kind === "collection") {
      void enqueueCollection(detectedItem.workshopId);
    } else {
      void enqueueDownloads([detectedItem.workshopId], {
        [detectedItem.workshopId]: detectedItem.title,
      });
    }
  };

  const handleQueueDetectedWithDeps = () => {
    if (!detectedItem) return;
    const allIds = [detectedItem.workshopId, ...detectedItem.requiredIds];
    void enqueueDownloads(allIds, {
      [detectedItem.workshopId]: detectedItem.title,
    });
  };

  return (
    <div className="shrink-0 bg-[#131318] border-b border-zinc-800/70">
      {/* Row 1: Browser Nav + SteamCMD Status + Spacious Manual Input */}
      <div className="px-3 py-2 flex items-center justify-between gap-3">
        {/* Left: Mini Browser Controls + SteamCMD Status */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => handleNav("back")}
              title="Geri"
              aria-label="Workshop tarayıcısında geri git"
              className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleNav("forward")}
              title="İleri"
              aria-label="Workshop tarayıcısında ileri git"
              className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleNav("reload")}
              title="Sayfayı Yenile"
              aria-label="Workshop sayfasını yenile"
              className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleNav("home")}
              title="RimWorld Workshop Ana Sayfa"
              aria-label="RimWorld Workshop ana sayfasına dön"
              className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
            >
              <Home className="w-3.5 h-3.5" />
            </button>
          </div>

          <span className="h-3.5 w-px bg-zinc-800/80" />

          {steamCmdInstalled ? (
            <span
              title={steamCmdStatus?.executablePath ?? "SteamCMD kurulu"}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/12 text-emerald-300"
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>SteamCMD Hazır</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => void setupSteamCmd()}
              disabled={isSettingUpSteamCmd}
              title="SteamCMD'yi indir ve otomatik kur"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-60 transition-colors"
            >
              {isSettingUpSteamCmd ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Wrench className="w-3.5 h-3.5" />
              )}
              <span>
                {isSettingUpSteamCmd ? "Kuruluyor..." : "SteamCMD Kur"}
              </span>
            </button>
          )}
        </div>

        {/* Right/Middle: Spacious Manual Workshop URL / ID / Collection Input */}
        <form
          onSubmit={(e) => void handleManualSubmit(e)}
          className="flex items-center gap-1.5 flex-1 min-w-[240px] max-w-2xl"
        >
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Workshop URL, Mod ID veya Koleksiyon ID yapıştırıp Enter'a basın..."
            className="flex-1 h-7 px-2.5 rounded-md bg-[#0e0e12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none min-w-0"
          />
          <button
            type="submit"
            disabled={!manualInput.trim() || isResolvingInput}
            className="h-7 px-2.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium inline-flex items-center gap-1 disabled:opacity-40 transition-colors shrink-0"
          >
            {isResolvingInput ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
            ) : (
              <Plus className="w-3.5 h-3.5 text-zinc-400" />
            )}
            <span>Ekle</span>
          </button>
        </form>
      </div>

      {/* Row 2: Comfortable Live Detected Item Banner with Zero Clipping */}
      {detectedItem && (
        <div className="px-3.5 py-2 min-h-[42px] bg-[#141720] border-t border-zinc-800/80 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
            <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0" />
            <span className="px-1.5 py-0.5 rounded text-[10px] font-medium uppercase tracking-wide bg-sky-500/15 text-sky-300 shrink-0">
              {detectedItem.kind === "collection" ? "Koleksiyon" : "Mod"}
            </span>
            <span
              className="font-medium text-zinc-100 truncate"
              title={
                detectedItem.title ?? `Workshop Öğesi #${detectedItem.workshopId}`
              }
            >
              {detectedItem.title ?? `Workshop Öğesi #${detectedItem.workshopId}`}
            </span>
            <span className="font-mono text-[11px] text-zinc-500 shrink-0">
              #{detectedItem.workshopId}
            </span>
            {isDetectedInstalled && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/15 text-emerald-300 shrink-0">
                <CheckCircle2 className="w-2.5 h-2.5" />
                <span>Kurulu</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
            {detectedItem.kind === "collection" ? (
              <button
                type="button"
                onClick={handleQueueDetected}
                disabled={isResolvingInput}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-55 transition-colors"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Tüm Koleksiyonu Ekle</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleQueueDetected}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 transition-colors"
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  <span>
                    {isDetectedInstalled ? "Yeniden İndir" : "Kuyruğa Ekle"}
                  </span>
                </button>

                {detectedItem.requiredIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handleQueueDetectedWithDeps}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500/90 hover:bg-amber-400 text-zinc-950 transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" />
                    <span>
                      + {detectedItem.requiredIds.length} Bağımlılıkla Ekle
                    </span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
