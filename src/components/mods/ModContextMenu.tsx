import { useLanguageStore, useT } from "../../i18n";
import {
  ArrowUpDown,
  Check,
  Copy,
  ExternalLink,
  FileCog,
  FolderOpen,
  Languages,
  Palette,
  Power,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import type { ModMetadata } from "../../types/mod";
import {
  MOD_TAG_COLORS,
  getTurkishTranslationSearchUrl,
  getWorkshopUrl,
  normalizePkgId,
} from "../../utils/modUtils";

export interface ContextMenuState {
  mod: ModMetadata;
  isActive: boolean;
  x: number;
  y: number;
}

interface ModContextMenuProps {
  menu: ContextMenuState | null;
  onClose: () => void;
}

export function ModContextMenu({ menu, onClose }: ModContextMenuProps) {
  const t = useT();
  const language = useLanguageStore((s) => s.language);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number }>({
    left: menu?.x ?? 0,
    top: menu?.y ?? 0,
  });

  const toggleUid = useModStore((s) => s.toggleUid);
  const setPendingDeleteMod = useModStore((s) => s.setPendingDeleteMod);
  const showToast = useModStore((s) => s.showToast);
  const openWorkshopTab = useDownloadStore((s) => s.openWorkshopTab);
  const openUserRules = useProfileStore((s) => s.openUserRules);
  const openTools = useProfileStore((s) => s.openTools);
  const modColors = useSettingsStore((s) => s.settings.modColors);
  const setModColor = useSettingsStore((s) => s.setModColor);

  useLayoutEffect(() => {
    if (!menu) return;
    const el = menuRef.current;
    const width = el?.offsetWidth ?? 232;
    const height = el?.offsetHeight ?? 240;
    const padding = 8;
    const left = Math.min(
      Math.max(padding, menu.x),
      window.innerWidth - width - padding,
    );
    const top = Math.min(
      Math.max(padding, menu.y),
      window.innerHeight - height - padding,
    );
    setPos({ left, top });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", onClose);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", onClose);
    };
  }, [menu, onClose]);

  if (!menu) return null;

  const { mod, isActive } = menu;
  const isInstalled = !mod.isMissing;
  const currentColor = modColors[normalizePkgId(mod.packageId)] ?? null;

  const handleOpenFolder = async () => {
    onClose();
    try {
      await tauriApi.openFolder(mod.path);
    } catch (err) {
      showToast("error", t("Klasör açılamadı: {0}", tauriApi.formatError(err)));
    }
  };

  const handleOpenWorkshop = async () => {
    if (!mod.publishedFileId) return;
    onClose();
    try {
      await tauriApi.openExternalUrl(getWorkshopUrl(mod.publishedFileId));
    } catch (err) {
      showToast("error", t("Bağlantı açılamadı: {0}", tauriApi.formatError(err)));
    }
  };

  const handleCopyPackageId = async () => {
    onClose();
    try {
      await navigator.clipboard.writeText(mod.packageId);
      showToast("info", t("Kopyalandı: {0}", mod.packageId), 2000);
    } catch {
      showToast("error", t("Panoya kopyalanamadı."));
    }
  };

  const handleToggleActive = () => {
    onClose();
    toggleUid(mod.uid);
  };

  const handleSelectColor = (hex: string | null) => {
    onClose();
    void setModColor(mod.packageId, hex);
  };

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label={t("{0} işlemleri", mod.name)}
      style={{ left: pos.left, top: pos.top }}
      className="fixed z-50 w-56 rounded-md bg-zinc-900 border border-zinc-700/90 shadow-2xl shadow-black/70 py-1 text-xs text-zinc-200"
    >
      <div className="px-2.5 py-1.5 border-b border-zinc-800">
        <div className="font-semibold text-zinc-100 truncate">{mod.name}</div>
        <div className="text-[10px] font-mono text-zinc-500 truncate">
          {mod.packageId}
        </div>
      </div>

      <div className="py-1">
        <button
          type="button"
          role="menuitem"
          onClick={handleToggleActive}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-zinc-800 text-left transition-colors"
        >
          <Power
            className={`w-3.5 h-3.5 shrink-0 ${
              isActive ? "text-rose-400" : "text-emerald-400"
            }`}
          />
          <span>{isActive ? t("Pasif Yap") : t("Aktif Et")}</span>
        </button>

        {isInstalled && (
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleOpenFolder()}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-zinc-800 text-left transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{t("Mod Klasörünü Aç")}</span>
          </button>
        )}

        {mod.publishedFileId && (
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleOpenWorkshop()}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-zinc-800 text-left transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{t("Steam Workshop'ta Aç")}</span>
          </button>
        )}

        <button
          type="button"
          role="menuitem"
          onClick={() => void handleCopyPackageId()}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-zinc-800 text-left transition-colors"
        >
          <Copy className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span>{t("packageId Kopyala")}</span>
        </button>

        {language === "tr" && (
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              openWorkshopTab(getTurkishTranslationSearchUrl(mod.name));
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-zinc-800 text-left transition-colors"
          >
            <Languages className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>{t("Workshop'ta TR Çeviri Ara")}</span>
          </button>
        )}

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            openUserRules(mod.packageId);
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-zinc-800 text-left transition-colors"
        >
          <ArrowUpDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{t("Özel Sıralama Kuralı...")}</span>
        </button>

        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            openTools("configs", mod.name);
          }}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-zinc-800 text-left transition-colors"
        >
          <FileCog className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span>{t("Mod Ayar Dosyaları (Config)")}</span>
        </button>
      </div>

      <div className="border-t border-zinc-800 px-2.5 py-2">
        <div className="flex items-center gap-1.5 text-[10px] font-medium text-zinc-400 mb-1.5">
          <Palette className="w-3 h-3" />
          <span>{t("Renk Etiketi Ata")}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {MOD_TAG_COLORS.map((c) => {
            const selected = currentColor === c.hex;
            return (
              <button
                key={c.id}
                type="button"
                title={t(c.label)}
                aria-label={t(c.label)}
                onClick={() => handleSelectColor(c.hex)}
                style={{ backgroundColor: c.hex }}
                className={`w-5 h-5 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                  selected ? "ring-2 ring-white ring-offset-1 ring-offset-zinc-900" : ""
                }`}
              >
                {selected && <Check className="w-3 h-3 text-zinc-950 stroke-[3]" />}
              </button>
            );
          })}
          <button
            type="button"
            title={t("Renk etiketini temizle")}
            aria-label={t("Renk etiketini temizle")}
            onClick={() => handleSelectColor(null)}
            className={`w-5 h-5 rounded-full border border-zinc-700 bg-zinc-950 hover:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-100 transition-colors ${
              !currentColor ? "opacity-50" : ""
            }`}
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {isInstalled && mod.source !== "official" && (
        <div className="border-t border-zinc-800 py-1">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onClose();
              setPendingDeleteMod(mod);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-zinc-300 hover:bg-rose-500/15 hover:text-rose-200 text-left transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400 shrink-0" />
            <span>{t("Modu Sil...")}</span>
          </button>
        </div>
      )}
    </div>
  );
}
