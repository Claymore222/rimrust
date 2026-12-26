import { useT } from "../../i18n";
import {
  ArrowDownUp,
  FileSearch,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Wrench,
} from "lucide-react";
import { selectIsDirty, useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import { useSettingsStore } from "../../store/useSettingsStore";

interface ActionSidebarProps {
  onRefresh: () => void;
  onOpenProfiles?: () => void;
  onOpenLogAnalyzer?: () => void;
  onOpenTools?: () => void;
  onLaunchGame?: () => void;
}

export function ActionSidebar({
  onRefresh,
  onOpenProfiles,
  onOpenLogAnalyzer,
  onOpenTools,
  onLaunchGame,
}: ActionSidebarProps) {
  const t = useT();
  const isDirty = useModStore(selectIsDirty);
  const isScanning = useModStore((s) => s.isScanning);
  const isSaving = useModStore((s) => s.isSaving);
  const isSorting = useModStore((s) => s.isSorting);
  const activeCount = useModStore((s) => s.activeUids.length);
  const sortMods = useModStore((s) => s.sortMods);
  const saveModsConfig = useModStore((s) => s.saveModsConfig);
  const restoreSaved = useModStore((s) => s.restoreSaved);
  const clearToCore = useModStore((s) => s.clearToCore);

  const useCommunityRules = useSettingsStore(
    (s) => s.settings.useCommunityRules,
  );

  const profilesCount = useProfileStore((s) => s.profiles.length);
  const isLaunchingGame = useProfileStore((s) => s.isLaunchingGame);

  return (
    <aside className="w-[164px] shrink-0 bg-[#131318] border-l border-zinc-800/70 px-2.5 py-3 flex flex-col justify-between gap-3">
      <div className="space-y-1">
        <div className="px-2 pb-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
          {t("Liste")}
        </div>

        {/* Save — primary amber ONLY when dirty */}
        <button
          type="button"
          onClick={() => void saveModsConfig()}
          disabled={isSaving}
          title={t("ModsConfig.xml dosyasına kaydet (Ctrl+S)")}
          className={`w-full flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors disabled:opacity-50 ${
            isDirty
              ? "bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold"
              : "bg-zinc-800/70 hover:bg-zinc-800 text-zinc-200"
          }`}
        >
          <span className="flex items-center gap-2">
            <Save
              className={`w-3.5 h-3.5 shrink-0 ${
                isDirty ? "text-zinc-950" : "text-zinc-400"
              }`}
            />
            <span>{isSaving ? t("Kaydediliyor") : t("Kaydet")}</span>
          </span>
          <span
            className={`text-[10px] font-mono ${
              isDirty ? "text-zinc-950/70" : "text-zinc-500"
            }`}
          >
            Ctrl+S
          </span>
        </button>

        <button
          type="button"
          onClick={() => void sortMods(useCommunityRules)}
          disabled={isSorting || activeCount <= 1}
          title={
            useCommunityRules
              ? t("Bağımlılıklar + Topluluk Kuralları ile otomatik sırala")
              : t("Sadece mod About.xml kuralları ile otomatik sırala")
          }
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-35 disabled:hover:bg-transparent transition-colors"
        >
          <ArrowDownUp
            className={`w-3.5 h-3.5 text-zinc-400 shrink-0 ${
              isSorting ? "animate-pulse text-amber-400" : ""
            }`}
          />
          <span>{isSorting ? t("Sıralanıyor...") : t("Sırala")}</span>
        </button>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isScanning}
          title={t("Mod klasörlerini yeniden tara")}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-45 disabled:hover:bg-transparent transition-colors"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-zinc-400 shrink-0 ${
              isScanning ? "animate-spin text-amber-400" : ""
            }`}
          />
          <span>{t("Yenile")}</span>
        </button>

        <button
          type="button"
          onClick={restoreSaved}
          disabled={!isDirty}
          title={t("Son kaydedilen ModsConfig.xml durumuna geri dön")}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span>{t("Geri Yükle")}</span>
        </button>

        <button
          type="button"
          onClick={clearToCore}
          disabled={activeCount === 0}
          title={t("Yalnızca Core ve resmi DLC'leri aktif bırak")}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-400 hover:text-rose-300 hover:bg-rose-500/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5 shrink-0" />
          <span>{t("Temizle")}</span>
        </button>

        <div className="my-2.5 border-t border-zinc-800/60" />

        <div className="px-2 pb-1 text-[10px] font-medium uppercase tracking-wider text-zinc-500">
          {t("Araçlar")}
        </div>

        <button
          type="button"
          onClick={onOpenProfiles}
          disabled={!onOpenProfiles}
          title={t("Mod Profilleri ve RimPy XML İçe/Dışa Aktarma")}
          className="w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-md text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-40 transition-colors"
        >
          <span className="flex items-center gap-2">
            <Layers className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>{t("Profiller")}</span>
          </span>
          {profilesCount > 0 && (
            <span className="text-[10px] font-mono text-zinc-500">
              {profilesCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenLogAnalyzer}
          disabled={!onOpenLogAnalyzer}
          title={t("Player.log Hata Analizcisi")}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-40 transition-colors"
        >
          <FileSearch className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span>{t("Log İncele")}</span>
        </button>

        <button
          type="button"
          onClick={onOpenTools}
          disabled={!onOpenTools}
          title={t("DDS Doku Optimizasyonu (todds) ve Artık Config Temizleyici")}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800/60 disabled:opacity-40 transition-colors"
        >
          <Wrench className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span>{t("Araçlar")}</span>
        </button>
      </div>

      {/* Bottom: Single Clean Launch Game Action */}
      <div className="pt-2.5 border-t border-zinc-800/60">
        <button
          type="button"
          onClick={onLaunchGame}
          disabled={!onLaunchGame || isLaunchingGame}
          title={t("RimWorld'ü başlat")}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLaunchingGame ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current shrink-0" />
          )}
          <span>{isLaunchingGame ? t("Başlatılıyor...") : t("Oyunu Başlat")}</span>
        </button>
      </div>
    </aside>
  );
}
