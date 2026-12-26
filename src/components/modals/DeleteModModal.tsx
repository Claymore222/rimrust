import { useT } from "../../i18n";
import { RichText } from "../../i18n/RichText";
import {
  AlertTriangle,
  ExternalLink,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useModStore } from "../../store/useModStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import { getSourceLabel, getWorkshopUrl } from "../../utils/modUtils";

export function DeleteModModal() {
  const t = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const pendingDeleteMod = useModStore((s) => s.pendingDeleteMod);
  const isDeletingMod = useModStore((s) => s.isDeletingMod);
  const setPendingDeleteMod = useModStore((s) => s.setPendingDeleteMod);
  const deleteMod = useModStore((s) => s.deleteMod);
  const showToast = useModStore((s) => s.showToast);

  const settingsPaths = useSettingsStore((s) => s.settings.paths);

  const isOpen =
    pendingDeleteMod !== null && pendingDeleteMod.source !== "official";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      if (!useModStore.getState().isDeletingMod) {
        setPendingDeleteMod(null);
      }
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
        if (
          pressedOutside &&
          isOutside(e) &&
          !useModStore.getState().isDeletingMod
        ) {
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
  }, [setPendingDeleteMod]);

  const handleConfirmDelete = async () => {
    if (!pendingDeleteMod || isDeletingMod) return;
    await deleteMod(pendingDeleteMod.uid, settingsPaths);
  };

  const handleOpenWorkshop = async () => {
    if (!pendingDeleteMod?.publishedFileId) return;
    try {
      await tauriApi.openExternalUrl(
        getWorkshopUrl(pendingDeleteMod.publishedFileId),
      );
    } catch (err) {
      showToast("error", t("Bağlantı açılamadı: {0}", tauriApi.formatError(err)));
    }
  };

  const isWorkshop = pendingDeleteMod?.source === "workshop";

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="delete-mod-title"
      className="m-auto w-[520px] max-w-[94vw] rounded-xl bg-[#16161d] border border-zinc-800 shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-zinc-200 open:flex flex-col overflow-hidden"
    >
      {/* Solid Header */}
      <div className="px-5 py-4 bg-[#121218] border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <Trash2 className="w-4 h-4 text-rose-400 shrink-0" />
          <h1
            id="delete-mod-title"
            className="text-sm font-semibold text-zinc-100"
          >
            {t("Modu Sil")}
          </h1>
        </div>

        <button
          type="button"
          disabled={isDeletingMod}
          onClick={() => setPendingDeleteMod(null)}
          aria-label={t("Kapat")}
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 disabled:opacity-40 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Body */}
      {pendingDeleteMod && (
        <div className="p-5 space-y-4">
          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-zinc-100 truncate">
                {pendingDeleteMod.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[10px] font-medium uppercase shrink-0">
                {getSourceLabel(
                  pendingDeleteMod.source,
                  pendingDeleteMod.packageId,
                )}
              </span>
            </div>

            <div className="text-xs font-mono text-zinc-400 truncate">
              {pendingDeleteMod.packageId}
            </div>

            <div className="pt-2 border-t border-zinc-800/70 space-y-1">
              <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                {t("Silinecek Klasör")}
              </div>
              <div className="text-[11px] font-mono text-zinc-300 bg-[#0d0d12] border border-zinc-800/80 rounded-md px-2.5 py-1.5 break-all select-text">
                {pendingDeleteMod.path}
              </div>
            </div>
          </div>

          {isWorkshop ? (
            <div className="rounded-lg bg-[#1b1610] border border-amber-500/30 p-3.5 flex items-start gap-2.5 text-xs text-amber-200/95 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p>
                  <RichText
                    text={t(
                      "Bu mod Steam Workshop klasöründe ({0}). Steam aboneliğin devam ediyorsa Steam istemcisi modu tekrar indirebilir; kalıcı kaldırmak için Steam'den abonelikten çıkman gerekir.",
                    )}
                    parts={[
                      <code className="font-mono text-amber-300">294100</code>,
                    ]}
                  />
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-zinc-400 leading-relaxed">
              <RichText
                text={t(
                  "Bu modun klasörü ({0}) ve varsa SteamCMD önbelleği kalıcı olarak silinecek. Bu işlem geri alınamaz.",
                )}
                parts={[
                  <code className="font-mono text-zinc-300">Mods/...</code>,
                ]}
              />
            </p>
          )}
        </div>
      )}

      {/* Solid Footer */}
      <div className="px-5 py-3 bg-[#121218] border-t border-zinc-800/80 flex items-center justify-between gap-2 shrink-0">
        <div>
          {isWorkshop && pendingDeleteMod?.publishedFileId && (
            <button
              type="button"
              onClick={() => void handleOpenWorkshop()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
              <span>{t("Workshop'ta Aç")}</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            autoFocus
            disabled={isDeletingMod}
            onClick={() => setPendingDeleteMod(null)}
            className="px-3.5 py-1.5 rounded-md text-xs font-medium text-zinc-300 hover:text-zinc-100 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 transition-colors"
          >
            {t("İptal")}
          </button>

          <button
            type="button"
            disabled={isDeletingMod}
            onClick={() => void handleConfirmDelete()}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-50 transition-colors"
          >
            {isDeletingMod ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Trash2 className="w-3.5 h-3.5" />
            )}
            <span>
              {isDeletingMod
                ? t("Siliniyor...")
                : isWorkshop
                  ? t("Yine de Klasörü Sil")
                  : t("Kalıcı Olarak Sil")}
            </span>
          </button>
        </div>
      </div>
    </dialog>
  );
}
