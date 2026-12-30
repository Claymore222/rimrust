import {
  getLanguageLabel,
  getSystemLanguage,
  SUPPORTED_LANGUAGES,
  useT,
  type Language,
  type MessageKey,
} from "../../i18n";
import { RichText } from "../../i18n/RichText";
import {
  AlertCircle,
  ArrowUpDown,
  BookOpenCheck,
  CheckCircle2,
  Download,
  FolderOpen,
  Info,
  Loader2,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useAppUpdateStore } from "../../store/useAppUpdateStore";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import type { AppPaths, AppSettings, PathExistence } from "../../types/settings";
import { formatRelativeTimestamp } from "../../utils/modUtils";

interface SettingsModalProps {
  onSavedAndRescan: (paths: AppPaths) => Promise<void>;
}

interface PathFieldDef {
  key: keyof AppPaths;
  label: MessageKey;
  placeholder: MessageKey;
  optional?: boolean;
}

const PATH_FIELDS: PathFieldDef[] = [
  {
    key: "gameDir",
    label: "RimWorld Oyun Klasörü",
    placeholder:
      "C:\\Program Files\\Epic Games\\RimWorld veya Steam\\...\\RimWorld",
  },
  {
    key: "localModsDir",
    label: "Yerel Modlar Klasörü (Mods)",
    placeholder: "Oyun klasörünü seçtiğinizde otomatik doldurulur (<Oyun>/Mods)",
  },
  {
    key: "configDir",
    label: "Yapılandırma Klasörü (ModsConfig.xml)",
    placeholder:
      "C:\\Users\\...\\AppData\\LocalLow\\Ludeon Studios\\RimWorld by Ludeon Studios\\Config",
  },
  {
    key: "workshopModsDir",
    label: "Steam Workshop Klasörü (294100) — İsteğe Bağlı (Steam)",
    placeholder: "Epic / GOG kullanıyorsanız boş bırakabilirsiniz",
    optional: true,
  },
];

export function SettingsModal({ onSavedAndRescan }: SettingsModalProps) {
  const t = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const updateSectionRef = useRef<HTMLElement>(null);

  const isOpen = useSettingsStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useSettingsStore((s) => s.setSettingsOpen);
  const settings = useSettingsStore((s) => s.settings);
  const communityRulesStatus = useSettingsStore((s) => s.communityRulesStatus);
  const isUpdatingRules = useSettingsStore((s) => s.isUpdatingRules);
  const runDetectPaths = useSettingsStore((s) => s.runDetectPaths);
  const saveSettings = useSettingsStore((s) => s.saveSettings);
  const setLanguage = useSettingsStore((s) => s.setLanguage);
  const refreshCommunityRules = useSettingsStore(
    (s) => s.refreshCommunityRules,
  );
  const showToast = useModStore((s) => s.showToast);

  const steamCmdStatus = useDownloadStore((s) => s.steamCmdStatus);
  const checkSteamCmdStatus = useDownloadStore((s) => s.checkSteamCmdStatus);
  const openUserRules = useProfileStore((s) => s.openUserRules);

  const currentAppVersion = useAppUpdateStore((s) => s.currentVersion);
  const availableUpdate = useAppUpdateStore((s) => s.availableUpdate);
  const updateStatus = useAppUpdateStore((s) => s.status);
  const downloadPercent = useAppUpdateStore((s) => s.downloadPercent);
  const downloadedBytes = useAppUpdateStore((s) => s.downloadedBytes);
  const totalBytes = useAppUpdateStore((s) => s.totalBytes);
  const updateErrorMessage = useAppUpdateStore((s) => s.errorMessage);
  const scrollToUpdateRequested = useAppUpdateStore(
    (s) => s.scrollToUpdateRequested,
  );
  const checkForUpdate = useAppUpdateStore((s) => s.checkForUpdate);
  const installUpdate = useAppUpdateStore((s) => s.installUpdate);
  const clearScrollToUpdate = useAppUpdateStore((s) => s.clearScrollToUpdate);

  const [draftPaths, setDraftPaths] = useState<AppPaths>(settings.paths);
  const [draftUseCommunityRules, setDraftUseCommunityRules] = useState<boolean>(
    settings.useCommunityRules,
  );
  const [draftLaunchViaSteam, setDraftLaunchViaSteam] = useState<boolean>(
    settings.launchViaSteam,
  );
  const [draftLaunchArgsText, setDraftLaunchArgsText] = useState<string>(
    settings.launchArgs.join(" "),
  );
  const [draftSteamcmdPath, setDraftSteamcmdPath] = useState<string>(
    settings.steamcmdPath ?? "",
  );
  const [pathExistence, setPathExistence] = useState<PathExistence | null>(
    null,
  );
  const [isDetecting, setIsDetecting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync draft form whenever modal opens
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setDraftPaths({ ...settings.paths });
      setDraftUseCommunityRules(settings.useCommunityRules);
      setDraftLaunchViaSteam(settings.launchViaSteam);
      setDraftLaunchArgsText((settings.launchArgs ?? []).join(" "));
      setDraftSteamcmdPath(settings.steamcmdPath ?? "");
      void checkSteamCmdStatus();
      if (!dialog.open) {
        dialog.showModal();
      }
      if (scrollToUpdateRequested) {
        requestAnimationFrame(() => {
          updateSectionRef.current?.scrollIntoView({ behavior: "smooth" });
          clearScrollToUpdate();
        });
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [
    isOpen,
    settings.paths,
    settings.useCommunityRules,
    settings.launchViaSteam,
    settings.launchArgs,
    settings.steamcmdPath,
    checkSteamCmdStatus,
    scrollToUpdateRequested,
    clearScrollToUpdate,
  ]);

  // Real-time debounced disk existence check for all draft paths
  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      const payload: AppPaths = {
        gameDir: draftPaths.gameDir?.trim() || null,
        localModsDir: draftPaths.localModsDir?.trim() || null,
        workshopModsDir: draftPaths.workshopModsDir?.trim() || null,
        configDir: draftPaths.configDir?.trim() || null,
      };
      void tauriApi
        .checkPathsExist(payload)
        .then((res) => {
          if (!cancelled) setPathExistence(res);
        })
        .catch(() => {
          // Ignore transient IPC error
        });
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, draftPaths]);

  // Native close sync + light-dismiss fallback for engines without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      setSettingsOpen(false);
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
  }, [setSettingsOpen]);

  const handleAutoDetect = async () => {
    setIsDetecting(true);
    try {
      const detected = await runDetectPaths();
      if (detected) {
        setDraftPaths((prev) => ({
          gameDir: detected.paths.gameDir ?? prev.gameDir,
          localModsDir: detected.paths.localModsDir ?? prev.localModsDir,
          workshopModsDir:
            detected.paths.workshopModsDir ?? prev.workshopModsDir,
          configDir: detected.paths.configDir ?? prev.configDir,
        }));
        showToast("info", t("RimWorld klasör yolları otomatik algılandı."), 2600);
      } else {
        showToast("error", t("Klasör yolları algılanamadı."));
      }
    } finally {
      setIsDetecting(false);
    }
  };

  const handleBrowse = async (field: PathFieldDef) => {
    try {
      const picked = await tauriApi.pickDirectory(
        t(field.label),
        draftPaths[field.key],
      );
      if (!picked) return;

      if (field.key === "gameDir") {
        setDraftPaths((prev) => ({ ...prev, gameDir: picked }));
        try {
          const inspected = await tauriApi.inspectGameDir(picked);
          setDraftPaths((prev) => ({
            gameDir: picked,
            localModsDir: inspected.paths.localModsDir ?? prev.localModsDir,
            configDir: prev.configDir?.trim()
              ? prev.configDir
              : inspected.paths.configDir,
            workshopModsDir: prev.workshopModsDir?.trim()
              ? prev.workshopModsDir
              : inspected.paths.workshopModsDir,
          }));
          showToast(
            "success",
            t("Mods ve Config yolları otomatik dolduruldu."),
            2800,
          );
        } catch {
          // Keep selected gameDir even if inspect fails
        }
      } else {
        setDraftPaths((prev) => ({ ...prev, [field.key]: picked }));
      }
    } catch (err) {
      showToast("error", t("Klasör seçilemedi: {0}", tauriApi.formatError(err)));
    }
  };

  const handlePickSteamCmd = async () => {
    try {
      const picked = await tauriApi.pickSteamCmdFile(
        draftSteamcmdPath.trim() || steamCmdStatus?.executablePath || null,
      );
      if (picked) {
        setDraftSteamcmdPath(picked);
      }
    } catch (err) {
      showToast(
        "error",
        t("SteamCMD dosyası seçilemedi: {0}", tauriApi.formatError(err)),
      );
    }
  };

  const handleUpdateRules = async () => {
    try {
      const status = await refreshCommunityRules();
      showToast(
        "success",
        t("Topluluk kuralları güncellendi ({0} kural).", status.ruleCount),
        3200,
      );
    } catch (err) {
      showToast(
        "error",
        t("Kurallar güncellenemedi: {0}", tauriApi.formatError(err)),
        5000,
      );
    }
  };

  const handleSaveAndRescan = async () => {
    setIsSaving(true);
    try {
      const parsedArgs =
        draftLaunchArgsText
          .match(/(?:[^\s"]+|"[^"]*")+/g)
          ?.map((arg) => arg.replace(/^"(.*)"$/, "$1").trim())
          .filter(Boolean) ?? [];

      const nextSettings: AppSettings = {
        ...settings,
        paths: {
          gameDir: draftPaths.gameDir?.trim() || null,
          localModsDir: draftPaths.localModsDir?.trim() || null,
          workshopModsDir: draftPaths.workshopModsDir?.trim() || null,
          configDir: draftPaths.configDir?.trim() || null,
        },
        useCommunityRules: draftUseCommunityRules,
        launchViaSteam: draftLaunchViaSteam,
        launchArgs: parsedArgs,
        steamcmdPath: draftSteamcmdPath.trim() || null,
      };
      await saveSettings(nextSettings);
      await Promise.allSettled([runDetectPaths(), checkSteamCmdStatus()]);
      setSettingsOpen(false);
      await onSavedAndRescan(nextSettings.paths);
    } catch (err) {
      showToast("error", t("Ayarlar kaydedilemedi: {0}", tauriApi.formatError(err)));
    } finally {
      setIsSaving(false);
    }
  };

  const getPathBadge = (field: PathFieldDef) => {
    const val = draftPaths[field.key]?.trim();
    if (!val) {
      if (field.optional) {
        return { tone: "neutral" as const, label: t("İsteğe Bağlı") };
      }
      return { tone: "error" as const, label: t("Ayarlanmadı") };
    }
    if (pathExistence) {
      return pathExistence[field.key]
        ? { tone: "ok" as const, label: t("Mevcut") }
        : { tone: "error" as const, label: t("Bulunamadı") };
    }
    return { tone: "neutral" as const, label: t("Kontrol ediliyor...") };
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="settings-modal-title"
      className="m-auto w-[680px] max-w-[94vw] rounded-xl bg-[#16161d] border border-zinc-800 shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-zinc-200 open:flex flex-col max-h-[88vh] overflow-hidden"
    >
      {/* Solid Header */}
      <div className="px-5 py-4 bg-[#121218] border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0">
        <div>
          <h1
            id="settings-modal-title"
            className="text-sm font-semibold text-zinc-100"
          >
            {t("RimRust Ayarları")}
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {t("Oyun klasörlerini, SteamCMD yolunu ve sıralama seçeneklerini yapılandırın.")}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setSettingsOpen(false)}
          aria-label={t("Ayarları kapat")}
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 space-y-5 overflow-y-auto flex-1 min-h-0">
        {/* Language Section */}
        <section className="space-y-3">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("Dil")}
          </h2>
          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 flex items-center justify-between gap-3">
            <label htmlFor="language-select">
              <span className="block text-xs font-medium text-zinc-100">
                {t("Arayüz Dili")}
              </span>
              <span className="block text-[11px] text-zinc-500 mt-0.5">
                {t("Seçtiğin anda uygulanır ve kaydedilir.")}
              </span>
            </label>
            <select
              id="language-select"
              value={settings.language ?? "system"}
              onChange={(e) =>
                void setLanguage(
                  e.target.value === "system"
                    ? null
                    : (e.target.value as Language),
                )
              }
              className="h-8 px-2.5 rounded-md bg-[#0e0e12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-200 outline-none"
            >
              <option value="system">
                {t("Sistem Dili")} ({getLanguageLabel(getSystemLanguage())})
              </option>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Paths Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t("Klasör Yolları")}
            </h2>
            <button
              type="button"
              onClick={() => void handleAutoDetect()}
              disabled={isDetecting}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 transition-colors"
            >
              <Sparkles
                className={`w-3.5 h-3.5 text-zinc-400 ${
                  isDetecting ? "animate-spin text-amber-400" : ""
                }`}
              />
              <span>{isDetecting ? t("Algılanıyor...") : t("Otomatik Algıla")}</span>
            </button>
          </div>

          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 px-3.5 py-2.5 text-xs text-zinc-400 leading-relaxed flex items-start gap-2.5">
            <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <p>
              <RichText
                text={t(
                  "Sadece {0}'nü seçmen yeterli; Yerel Modlar ({1}) ve {2} klasörleri otomatik doldurulur. Epic Games / GOG kullanıyorsan Steam Workshop alanını boş bırakabilirsin.",
                )}
                parts={[
                  <strong className="text-zinc-200 font-medium">
                    {t("RimWorld Oyun Klasörü")}
                  </strong>,
                  <code className="font-mono text-zinc-300">Mods</code>,
                  <code className="font-mono text-zinc-300">Config</code>,
                ]}
              />
            </p>
          </div>

          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-3">
            {PATH_FIELDS.map((field) => {
              const badge = getPathBadge(field);
              return (
                <div key={field.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`path-${field.key}`}
                      className="text-xs font-medium text-zinc-300"
                    >
                      {t(field.label)}
                    </label>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                        badge.tone === "ok"
                          ? "bg-emerald-500/12 text-emerald-300"
                          : badge.tone === "error"
                            ? "bg-rose-500/12 text-rose-300"
                            : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {badge.tone === "ok" ? (
                        <CheckCircle2 className="w-2.5 h-2.5" />
                      ) : badge.tone === "error" ? (
                        <XCircle className="w-2.5 h-2.5" />
                      ) : null}
                      {badge.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      id={`path-${field.key}`}
                      type="text"
                      value={draftPaths[field.key] ?? ""}
                      onChange={(e) =>
                        setDraftPaths((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      placeholder={t(field.placeholder)}
                      className="flex-1 h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleBrowse(field)}
                      className="h-8 px-3 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1.5 text-xs shrink-0 transition-colors"
                    >
                      <FolderOpen className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{t("Seç")}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SteamCMD Custom Path Section */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t("SteamCMD (İsteğe Bağlı)")}
            </h2>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                steamCmdStatus?.installed
                  ? "bg-emerald-500/12 text-emerald-300"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              <Terminal className="w-2.5 h-2.5" />
              {steamCmdStatus?.installed ? t("Hazır") : t("Otomatik bulunamadı")}
            </span>
          </div>

          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-2.5">
            <div className="text-xs text-zinc-400 break-all leading-relaxed">
              {steamCmdStatus?.installed && steamCmdStatus.executablePath ? (
                <span>
                  {t("Algılanan yol:")}{" "}
                  <code className="font-mono text-zinc-200">
                    {steamCmdStatus.executablePath}
                  </code>
                </span>
              ) : (
                <span>
                  <RichText
                    text={t(
                      "Bilgisayarınızda zaten kurulu bir {0} varsa aşağıdan seçebilir veya Workshop panelinden tek tıkla kurabilirsiniz.",
                    )}
                    parts={[
                      <code className="font-mono text-zinc-300">
                        steamcmd.exe
                      </code>,
                    ]}
                  />
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                id="steamcmd-path-input"
                type="text"
                value={draftSteamcmdPath}
                onChange={(e) => setDraftSteamcmdPath(e.target.value)}
                placeholder={t("Örn. C:\\steamcmd\\steamcmd.exe (boşsa otomatik algılanır)")}
                className="flex-1 h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 outline-none"
              />
              <button
                type="button"
                onClick={() => void handlePickSteamCmd()}
                className="h-8 px-3 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 flex items-center gap-1.5 text-xs shrink-0 transition-colors"
              >
                <FolderOpen className="w-3.5 h-3.5 text-zinc-400" />
                <span>{t("Seç")}</span>
              </button>
              {draftSteamcmdPath && (
                <button
                  type="button"
                  onClick={() => setDraftSteamcmdPath("")}
                  title={t("Özel yolu temizle")}
                  className="h-8 px-2.5 rounded-md bg-zinc-800/70 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs shrink-0 transition-colors"
                >
                  {t("Temizle")}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Community Rules Section */}
        <section className="space-y-2.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("Topluluk Sıralama Kuralları")}
          </h2>

          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draftUseCommunityRules}
                onChange={(e) => setDraftUseCommunityRules(e.target.checked)}
                className="mt-0.5 accent-amber-500 w-4 h-4 rounded"
              />
              <div>
                <div className="text-xs font-medium text-zinc-100">
                  {t("Sıralamada Topluluk Kurallarını Kullan")}
                </div>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {t("Modların kendi About.xml kurallarına ek olarak RimSort/RimPy topluluk sıralama veritabanını uygular.")}
                </p>
              </div>
            </label>

            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-zinc-800/80">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <BookOpenCheck
                  className={`w-4 h-4 ${
                    communityRulesStatus?.loaded
                      ? "text-emerald-400"
                      : "text-zinc-500"
                  }`}
                />
                <div>
                  <div className="font-medium">
                    {communityRulesStatus?.loaded
                      ? t("{0} kural yüklü", communityRulesStatus.ruleCount)
                      : t("Yerel kural veritabanı henüz indirilmedi")}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {t("Son güncelleme: {0}", formatRelativeTimestamp(
                      communityRulesStatus?.updatedAt ?? null,
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void handleUpdateRules()}
                disabled={isUpdatingRules}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 transition-colors shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-zinc-400 ${
                    isUpdatingRules ? "animate-spin text-amber-400" : ""
                  }`}
                />
                <span>
                  {isUpdatingRules ? t("Güncelleniyor...") : t("Kuralları Güncelle")}
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-zinc-800/80">
              <div className="text-xs text-zinc-400">
                <RichText
                  text={t(
                    "Kendi özel yükleme sırası kurallarınızı ({0} / {1}) yönetin.",
                  )}
                  parts={[
                    <code className="font-mono text-zinc-300">loadAfter</code>,
                    <code className="font-mono text-zinc-300">loadBefore</code>,
                  ]}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSettingsOpen(false);
                  openUserRules(null);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors shrink-0"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
                <span>{t("Özel Sıralama Kurallarını Yönet")}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Game Launch Settings Section */}
        <section className="space-y-2.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("Oyun Başlatma Ayarları")}
          </h2>

          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-3">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draftLaunchViaSteam}
                onChange={(e) => setDraftLaunchViaSteam(e.target.checked)}
                className="mt-0.5 accent-amber-500 w-4 h-4 rounded"
              />
              <div>
                <div className="text-xs font-medium text-zinc-100">
                  <RichText
                    text={t("Steam üzerinden başlat ({0})")}
                    parts={[
                      <code className="font-mono text-zinc-300 text-[11px]">
                        steam://rungameid/294100
                      </code>,
                    ]}
                  />
                </div>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {t("Epic Games / GOG için kapalı bırakın; RimWorld yürütülebilir dosyası doğrudan başlatılır.")}
                </p>
              </div>
            </label>

            <div className="space-y-1.5 pt-2.5 border-t border-zinc-800/80">
              <label
                htmlFor="launch-args-input"
                className="text-xs font-medium text-zinc-300"
              >
                {t("Başlatma Argümanları (boşlukla ayrılmış)")}
              </label>
              <input
                id="launch-args-input"
                type="text"
                value={draftLaunchArgsText}
                onChange={(e) => setDraftLaunchArgsText(e.target.value)}
                placeholder="-quicktest -savedatafolder=C:\RimWorldSave"
                className="w-full h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs font-mono text-zinc-200 placeholder:text-zinc-600 outline-none"
              />
            </div>
          </div>
        </section>

        {/* App Auto-Updater Section */}
        <section ref={updateSectionRef} className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t("Uygulama Güncellemesi (RimRust v{0})", currentAppVersion)}
            </h2>
            {updateStatus === "upToDate" && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/12 text-emerald-300">
                <CheckCircle2 className="w-2.5 h-2.5" />
                {t("Güncel")}
              </span>
            )}
            {updateStatus === "available" && availableUpdate && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/15 text-emerald-300">
                <Download className="w-2.5 h-2.5" />{t("v{0} mevcut", availableUpdate.version)}
              </span>
            )}
            {updateStatus === "checking" && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-300">
                <Loader2 className="w-2.5 h-2.5 animate-spin" />
                {t("Denetleniyor...")}
              </span>
            )}
            {updateStatus === "error" && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-rose-500/12 text-rose-300">
                <AlertCircle className="w-2.5 h-2.5" />
                {t("Hata")}
              </span>
            )}
          </div>

          <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-zinc-300">
                <div>
                  {t("Yüklü sürüm:")}{" "}
                  <strong className="font-mono text-zinc-100">
                    v{currentAppVersion}
                  </strong>
                </div>
                {availableUpdate && (
                  <div className="text-[11px] text-emerald-300 mt-0.5">
                    {t("Yeni sürüm hazır:")}{" "}
                    <strong className="font-mono">
                      v{availableUpdate.version}
                    </strong>
                    {availableUpdate.date ? ` • ${availableUpdate.date}` : ""}
                  </div>
                )}
                {updateStatus === "error" && updateErrorMessage && (
                  <div className="text-[11px] text-rose-300 mt-0.5">
                    {updateErrorMessage}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => void checkForUpdate(false)}
                disabled={
                  updateStatus === "checking" ||
                  updateStatus === "downloading" ||
                  updateStatus === "installing"
                }
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 transition-colors shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-zinc-400 ${
                    updateStatus === "checking"
                      ? "animate-spin text-amber-400"
                      : ""
                  }`}
                />
                <span>
                  {updateStatus === "checking"
                    ? t("Denetleniyor...")
                    : t("Güncelleme Denetle")}
                </span>
              </button>
            </div>

            {availableUpdate && (
              <div className="space-y-2.5 pt-2.5 border-t border-zinc-800/80">
                {availableUpdate.body && (
                  <div className="rounded-md bg-[#0d0d12] border border-zinc-800/80 p-2.5 text-[11px] text-zinc-300 whitespace-pre-wrap max-h-32 overflow-y-auto leading-relaxed select-text">
                    {availableUpdate.body}
                  </div>
                )}

                {(updateStatus === "downloading" ||
                  updateStatus === "installing") && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span>
                        {updateStatus === "installing"
                          ? t("Kuruluyor ve yeniden başlatılıyor...")
                          : t("Güncelleme indiriliyor...")}
                      </span>
                      <span className="font-mono text-zinc-300 tabular-nums">
                        {downloadPercent !== null
                          ? `${downloadPercent}%`
                          : `${(downloadedBytes / (1024 * 1024)).toFixed(1)} MB`}
                        {totalBytes
                          ? ` (${(downloadedBytes / (1024 * 1024)).toFixed(1)} / ${(totalBytes / (1024 * 1024)).toFixed(1)} MB)`
                          : ""}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-zinc-800 overflow-hidden">
                      {downloadPercent !== null ? (
                        <div
                          style={{ width: `${downloadPercent}%` }}
                          className="h-full bg-emerald-500 transition-all duration-200"
                        />
                      ) : (
                        <div className="h-full w-1/3 bg-emerald-500/80 animate-pulse rounded-full" />
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void installUpdate()}
                    disabled={
                      updateStatus === "downloading" ||
                      updateStatus === "installing"
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-emerald-600/95 hover:bg-emerald-500 text-zinc-950 disabled:opacity-55 transition-colors"
                  >
                    {updateStatus === "downloading" ||
                    updateStatus === "installing" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {updateStatus === "installing"
                        ? t("Yeniden Başlatılıyor...")
                        : updateStatus === "downloading"
                          ? t("İndiriliyor...")
                          : t("İndir ve Yeniden Başlat")}
                    </span>
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/70 text-[11px] text-zinc-500">
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
              <span>
                {t("Güncelleme sırasında ayarların, profillerin, kayıt geçmişin ve mod yedeklerin eksiksiz korunur.")}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Solid Footer */}
      <div className="px-5 py-3 bg-[#121218] border-t border-zinc-800/80 flex items-center justify-end gap-2 shrink-0">
        <button
          type="button"
          onClick={() => setSettingsOpen(false)}
          className="px-3.5 py-1.5 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
        >
          {t("İptal")}
        </button>
        <button
          type="button"
          onClick={() => void handleSaveAndRescan()}
          disabled={isSaving}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-50 transition-colors"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{isSaving ? t("Kaydediliyor...") : t("Kaydet ve Yeniden Tara")}</span>
        </button>
      </div>
    </dialog>
  );
}
