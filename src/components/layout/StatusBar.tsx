import { useT } from "../../i18n";
import {
  AlertCircle,
  BookOpenCheck,
  CheckCircle2,
  CircleDot,
  Info,
  X,
} from "lucide-react";
import { selectIsDirty, useModStore } from "../../store/useModStore";
import { useSettingsStore } from "../../store/useSettingsStore";

export function StatusBar() {
  const t = useT();
  const totalCount = useModStore((s) => s.mods.length);
  const listedCount = useModStore((s) => s.activeUids.length);
  const missingCount = useModStore(
    (s) => s.activeUids.filter((uid) => s.modsByUid[uid]?.isMissing).length,
  );
  const isDirty = useModStore(selectIsDirty);
  const isScanning = useModStore((s) => s.isScanning);
  const isSaving = useModStore((s) => s.isSaving);
  const isSorting = useModStore((s) => s.isSorting);
  const toast = useModStore((s) => s.toast);
  const clearToast = useModStore((s) => s.clearToast);

  const useCommunityRules = useSettingsStore(
    (s) => s.settings.useCommunityRules,
  );
  const communityRulesStatus = useSettingsStore((s) => s.communityRulesStatus);
  const setSettingsOpen = useSettingsStore((s) => s.setSettingsOpen);

  const activeCount = listedCount - missingCount;
  const inactiveCount = Math.max(0, totalCount - activeCount);

  return (
    <footer className="h-7 shrink-0 bg-[#131318] border-t border-zinc-800/70 px-3.5 flex items-center justify-between gap-3 text-[11px] text-zinc-500">
      {/* Left counters + dirty badge */}
      <div className="flex items-center gap-3 shrink-0">
        <span>
          {t("Toplam")}{" "}<strong className="text-zinc-300 font-mono">{totalCount}</strong>
        </span>
        <span>
          {t("Aktif")}{" "}
          <strong className="text-emerald-400/90 font-mono">{activeCount}</strong>
        </span>
        <span>
          {t("Pasif")}{" "}<strong className="text-zinc-400 font-mono">{inactiveCount}</strong>
        </span>
        {missingCount > 0 && (
          <span>
            {t("Eksik")}{" "}
            <strong className="text-rose-300 font-mono">{missingCount}</strong>
          </span>
        )}

        {isDirty && (
          <span className="flex items-center gap-1 text-amber-300/90 font-medium">
            <CircleDot className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
            {t("Kaydedilmedi")}
          </span>
        )}

        {(isScanning || isSaving || isSorting) && (
          <span className="text-amber-300/90 animate-pulse">
            {isScanning
              ? t("Taranıyor...")
              : isSorting
                ? t("Sıralanıyor...")
                : t("Kaydediliyor...")}
          </span>
        )}
      </div>

      {/* Center: Inline Toast Notification */}
      <div className="flex-1 flex items-center justify-center min-w-0">
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded max-w-full ${
              toast.type === "error"
                ? "bg-rose-500/15 text-rose-200"
                : toast.type === "success"
                  ? "bg-emerald-500/12 text-emerald-200"
                  : "bg-zinc-800/80 text-zinc-200"
            }`}
          >
            {toast.type === "error" ? (
              <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
            ) : toast.type === "success" ? (
              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
            ) : (
              <Info className="w-3 h-3 text-zinc-400 shrink-0" />
            )}
            <span className="truncate">{toast.message}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label={t("Bildirimi kapat")}
              className="ml-1 text-zinc-400 hover:text-zinc-100 shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Right: Calm Community Rules status */}
      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="flex items-center gap-1.5 px-1.5 py-0.5 rounded hover:bg-zinc-800/60 text-zinc-400 hover:text-zinc-200 transition-colors shrink-0"
        title={t("Topluluk Sıralama Kurallarını yönetmek için tıklayın")}
      >
        <BookOpenCheck
          className={`w-3 h-3 ${
            useCommunityRules && communityRulesStatus?.loaded
              ? "text-emerald-400/80"
              : "text-zinc-500"
          }`}
        />
        <span>
          {!useCommunityRules
            ? t("Kurallar Kapalı")
            : communityRulesStatus?.loaded
              ? t("Kurallar: {0}", communityRulesStatus.ruleCount)
              : t("Kural Yok")}
        </span>
      </button>
    </footer>
  );
}
