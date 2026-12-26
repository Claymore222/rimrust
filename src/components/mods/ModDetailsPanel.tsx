import { useLanguageStore, useT } from "../../i18n";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderOpen,
  ImageOff,
  Languages,
  Link2,
  Package,
  PlusCircle,
  Power,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import * as tauriApi from "../../services/tauriApi";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import {
  getSourceLabel,
  getTurkishTranslationSearchUrl,
  getWorkshopUrl,
  isVersionCompatible,
  normalizePkgId,
  normalizeVersion,
} from "../../utils/modUtils";

export function ModDetailsPanel() {
  const t = useT();
  const language = useLanguageStore((s) => s.language);
  const selectedUid = useModStore((s) => s.selectedUid);
  const modsByUid = useModStore((s) => s.modsByUid);
  const modsByPackageId = useModStore((s) => s.modsByPackageId);
  const activeUids = useModStore((s) => s.activeUids);
  const gameVersion = useModStore((s) => s.gameVersion);
  const issues = useModStore((s) => s.issues);
  const toggleUid = useModStore((s) => s.toggleUid);
  const setPendingDeleteMod = useModStore((s) => s.setPendingDeleteMod);
  const activateByPackageId = useModStore((s) => s.activateByPackageId);
  const focusModByPackageId = useModStore((s) => s.focusModByPackageId);
  const showToast = useModStore((s) => s.showToast);

  const openWorkshopTab = useDownloadStore((s) => s.openWorkshopTab);
  const modColors = useSettingsStore((s) => s.settings.modColors);

  const [imgFailed, setImgFailed] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const mod = selectedUid ? modsByUid[selectedUid] ?? null : null;

  useEffect(() => {
    setImgFailed(false);
    setCopiedId(false);
  }, [mod?.uid]);

  const activePackageIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const uid of activeUids) {
      const m = modsByUid[uid];
      if (m && !m.isMissing) set.add(normalizePkgId(m.packageId));
    }
    return set;
  }, [activeUids, modsByUid]);

  const isInstalled = !mod?.isMissing;
  const isActive = mod ? activeUids.includes(mod.uid) : false;

  const modIssues = useMemo(() => {
    if (!mod) return [];
    const pkg = normalizePkgId(mod.packageId);
    return issues.filter((i) => normalizePkgId(i.packageId) === pkg);
  }, [mod, issues]);

  if (!mod) {
    return (
      <aside className="w-[310px] xl:w-[332px] shrink-0 bg-[#131318] border-r border-zinc-800/70 flex flex-col items-center justify-center p-6 text-center">
        <Package className="w-8 h-8 text-zinc-700 mb-2.5" />
        <p className="text-xs font-medium text-zinc-400">{t("Mod seçilmedi")}</p>
        <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
          {t("Detaylarını, bağımlılıklarını ve önizlemesini görmek için listeden bir mod seçin.")}
        </p>
      </aside>
    );
  }

  const previewUrl = tauriApi.getPreviewImageUrl(mod.previewImagePath);
  const colorHex = modColors[normalizePkgId(mod.packageId)] ?? null;
  const targetVer = normalizeVersion(gameVersion);
  const compatible = isVersionCompatible(mod.supportedVersions, gameVersion);

  const handleCopyPkgId = async () => {
    try {
      await navigator.clipboard.writeText(mod.packageId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1600);
    } catch {
      showToast("error", t("Panoya kopyalanamadı."));
    }
  };

  const handleOpenFolder = async () => {
    try {
      await tauriApi.openFolder(mod.path);
    } catch (err) {
      showToast("error", t("Klasör açılamadı: {0}", tauriApi.formatError(err)));
    }
  };

  const handleOpenUrl = async (url: string) => {
    try {
      await tauriApi.openExternalUrl(url);
    } catch (err) {
      showToast("error", t("Bağlantı açılamadı: {0}", tauriApi.formatError(err)));
    }
  };

  return (
    <aside className="w-[310px] xl:w-[332px] shrink-0 bg-[#131318] border-r border-zinc-800/70 flex flex-col min-h-0 overflow-hidden">
      {/* Preview Image */}
      <div className="relative aspect-video w-full bg-[#0e0e12] border-b border-zinc-800/70 shrink-0 overflow-hidden flex items-center justify-center">
        {previewUrl && !imgFailed ? (
          <img
            src={previewUrl}
            alt={t("{0} önizleme", mod.name)}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-zinc-600 gap-1.5">
            <ImageOff className="w-6 h-6" />
            <span className="text-[11px]">{t("Önizleme görseli yok")}</span>
          </div>
        )}

        <div className="absolute top-2 left-2 flex items-center gap-1.5">
          <span
            className={`px-1.5 py-0.5 rounded text-[10px] font-medium backdrop-blur-sm ${
              isActive
                ? "bg-emerald-950/80 text-emerald-300"
                : "bg-zinc-950/80 text-zinc-400"
            }`}
          >
            {isActive ? t("Aktif") : t("Pasif")}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-zinc-950/75 text-zinc-300 backdrop-blur-sm">
            {isInstalled
              ? getSourceLabel(mod.source, mod.packageId)
              : t("Eksik")}
          </span>
        </div>

        {colorHex && (
          <span
            title={t("Renk etiketi")}
            style={{ backgroundColor: colorHex }}
            className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full ring-2 ring-zinc-950/80"
          />
        )}
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5">
        {/* Title & Author & Quick Actions */}
        <div>
          <h2 className="text-sm font-semibold text-zinc-100 leading-snug break-words select-text">
            {mod.name}
          </h2>
          <p className="text-[11px] text-zinc-500 mt-0.5 select-text">
            {t("Geliştirici:")}{" "}
            <span className="text-zinc-300">{mod.author || t("Bilinmiyor")}</span>
          </p>

          <div className="mt-2.5 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => toggleUid(mod.uid)}
              className={`flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                isActive
                  ? "bg-zinc-800/80 hover:bg-rose-500/15 text-zinc-200 hover:text-rose-200"
                  : "bg-emerald-600/85 hover:bg-emerald-500 text-zinc-950 font-semibold"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{isActive ? t("Pasif Yap") : t("Aktif Et")}</span>
            </button>

            {isInstalled && (
              <button
                type="button"
                onClick={() => void handleOpenFolder()}
                title={mod.path}
                className="p-1.5 rounded-md bg-zinc-800/70 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
                aria-label={t("Mod klasörünü aç")}
              >
                <FolderOpen className="w-3.5 h-3.5" />
              </button>
            )}

            {mod.publishedFileId && (
              <button
                type="button"
                onClick={() =>
                  void handleOpenUrl(getWorkshopUrl(mod.publishedFileId!))
                }
                title={`Steam Workshop #${mod.publishedFileId}`}
                className="p-1.5 rounded-md bg-zinc-800/70 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors"
                aria-label={t("Steam Workshop sayfasını aç")}
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}

            {language === "tr" && mod.source !== "official" && (
              <button
                type="button"
                onClick={() =>
                  openWorkshopTab(getTurkishTranslationSearchUrl(mod.name))
                }
                title={t("Steam Workshop'ta bu mod için Türkçe çeviri ara")}
                aria-label={t("Workshop'ta TR Çeviri Ara")}
                className="p-1.5 rounded-md bg-zinc-800/70 hover:bg-zinc-800 text-zinc-400 hover:text-sky-300 transition-colors"
              >
                <Languages className="w-3.5 h-3.5" />
              </button>
            )}

            {isInstalled && mod.source !== "official" && (
              <button
                type="button"
                onClick={() => setPendingDeleteMod(mod)}
                title={t("Modu Sil...")}
                aria-label={t("Modu Sil")}
                className="p-1.5 rounded-md bg-zinc-800/70 hover:bg-rose-500/15 text-zinc-400 hover:text-rose-300 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Metadata Block */}
        <div className="rounded-md bg-[#0e0e12]/70 px-2.5 py-2 space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-zinc-500 shrink-0">Package ID</span>
            <button
              type="button"
              onClick={() => void handleCopyPkgId()}
              title={t("Kopyalamak için tıklayın")}
              className="flex items-center gap-1 min-w-0 font-mono text-zinc-300 hover:text-amber-300 transition-colors"
            >
              <span className="truncate">{mod.packageId}</span>
              {copiedId ? (
                <Check className="w-3 h-3 text-emerald-400 shrink-0" />
              ) : (
                <Copy className="w-3 h-3 text-zinc-500 shrink-0" />
              )}
            </button>
          </div>

          {mod.publishedFileId && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-500 shrink-0">Workshop ID</span>
              <button
                type="button"
                onClick={() =>
                  void handleOpenUrl(getWorkshopUrl(mod.publishedFileId!))
                }
                className="flex items-center gap-1 font-mono text-zinc-300 hover:text-sky-300 hover:underline"
              >
                <span>{mod.publishedFileId}</span>
                <ExternalLink className="w-3 h-3 text-zinc-500" />
              </button>
            </div>
          )}

          {/* Supported Versions */}
          <div className="flex items-start justify-between gap-2 pt-0.5">
            <span className="text-zinc-500 shrink-0 pt-0.5">{t("Sürümler")}</span>
            <div className="flex flex-wrap justify-end gap-1">
              {mod.supportedVersions.length > 0 ? (
                mod.supportedVersions.map((ver) => {
                  const matches =
                    Boolean(targetVer) && normalizeVersion(ver) === targetVer;
                  return (
                    <span
                      key={ver}
                      className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                        matches
                          ? "bg-emerald-500/15 text-emerald-300 font-medium"
                          : "bg-zinc-800/60 text-zinc-500"
                      }`}
                    >
                      {ver}
                    </span>
                  );
                })
              ) : (
                <span className="text-zinc-500 italic">{t("Belirtilmemiş")}</span>
              )}
            </div>
          </div>

          {!compatible && targetVer && (
            <div className="pt-1 flex items-center gap-1.5 text-[10px] text-amber-300/90">
              <AlertTriangle className="w-3 h-3 shrink-0" />
              <span>{t("RimWorld v{0} sürümü listelenmiyor.", targetVer)}</span>
            </div>
          )}
        </div>

        {/* Active Issues + Parse Warnings */}
        {(modIssues.length > 0 || mod.warnings.length > 0) && (
          <div className="space-y-1.5">
            <h3 className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              {t("Uyarılar & Sorunlar")}
            </h3>
            <div className="space-y-1">
              {modIssues.map((issue, idx) => (
                <div
                  key={`${issue.kind}-${issue.relatedPackageId ?? idx}`}
                  className={`p-2 rounded-md text-[11px] flex items-start gap-1.5 ${
                    issue.severity === "error"
                      ? "bg-rose-500/10 text-rose-200"
                      : "bg-amber-500/10 text-amber-200"
                  }`}
                >
                  {issue.severity === "error" ? (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <span className="leading-snug">{issue.message}</span>
                </div>
              ))}
              {mod.warnings.map((w, idx) => (
                <div
                  key={`${w.code}-${idx}`}
                  className="p-2 rounded-md bg-amber-500/8 text-amber-200/90 text-[11px] flex items-start gap-1.5"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    <span className="font-mono text-[10px] text-amber-400 mr-1">
                      [{w.code}]
                    </span>
                    {w.message}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Dependencies */}
        {mod.dependencies.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 flex items-center gap-1">
              <Link2 className="w-3 h-3" />
              <span>{t("Bağımlılıklar ({0})", mod.dependencies.length)}</span>
            </h3>
            <div className="space-y-1">
              {mod.dependencies.map((dep) => {
                const depPkg = normalizePkgId(dep.packageId);
                const depActive = activePackageIdSet.has(depPkg);
                const depInstalled = Boolean(modsByPackageId[depPkg]?.length);
                const depName =
                  modsByPackageId[depPkg]?.[0]?.name ||
                  dep.displayName ||
                  dep.packageId;
                const externalLink = dep.steamWorkshopUrl || dep.downloadUrl;

                return (
                  <div
                    key={dep.packageId}
                    className={`px-2 py-1.5 rounded-md text-[11px] flex items-center justify-between gap-2 ${
                      depActive
                        ? "bg-emerald-500/8 text-zinc-300"
                        : depInstalled
                          ? "bg-amber-500/10 text-amber-200"
                          : "bg-rose-500/10 text-rose-200"
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!depInstalled}
                      onClick={() => focusModByPackageId(dep.packageId)}
                      className="flex items-center gap-1.5 min-w-0 text-left enabled:hover:underline disabled:cursor-default"
                      title={dep.packageId}
                    >
                      {depActive ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400/90 shrink-0" />
                      ) : (
                        <AlertCircle
                          className={`w-3.5 h-3.5 shrink-0 ${
                            depInstalled ? "text-amber-400" : "text-rose-400"
                          }`}
                        />
                      )}
                      <span className="truncate">{depName}</span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {!depActive && depInstalled && (
                        <button
                          type="button"
                          onClick={() => activateByPackageId(dep.packageId)}
                          className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-[10px] transition-colors"
                        >
                          <PlusCircle className="w-2.5 h-2.5" />
                          <span>{t("Aktif Et")}</span>
                        </button>
                      )}
                      {!depInstalled && externalLink && (
                        <button
                          type="button"
                          onClick={() => void handleOpenUrl(externalLink)}
                          className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-[10px] transition-colors"
                          title={t("İndirme sayfasını aç")}
                        >
                          <ExternalLink className="w-2.5 h-2.5" />
                          <span>{t("Aç")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Incompatible Mods */}
        {mod.incompatibleWith.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-rose-400/80" />
              <span>{t("Uyumsuz Modlar ({0})", mod.incompatibleWith.length)}</span>
            </h3>
            <div className="flex flex-wrap gap-1">
              {mod.incompatibleWith.map((incompId) => {
                const pkg = normalizePkgId(incompId);
                const conflictActive = activePackageIdSet.has(pkg);
                const installed = modsByPackageId[pkg]?.[0];
                return (
                  <button
                    key={incompId}
                    type="button"
                    disabled={!installed}
                    onClick={() => focusModByPackageId(incompId)}
                    title={incompId}
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono max-w-full truncate ${
                      conflictActive
                        ? "bg-rose-500/20 text-rose-200 font-semibold"
                        : "bg-[#0e0e12] text-zinc-500"
                    }`}
                  >
                    {installed ? installed.name : incompId}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Description */}
        <div className="space-y-1.5">
          <h3 className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            {t("Açıklama")}
          </h3>
          <div className="rounded-md bg-[#0e0e12]/60 p-2.5 text-xs text-zinc-300/90 leading-relaxed whitespace-pre-wrap break-words select-text">
            {mod.description?.trim()
              ? mod.description.trim()
              : isInstalled
                ? t("Bu mod için açıklama bulunmuyor.")
                : t("Bu mod aktif listende ama kurulu değil. Kurunca aynı sırada yerini alır. Artık istemiyorsan Pasif Yap ile listeden çıkarabilirsin.")}
          </div>
        </div>
      </div>
    </aside>
  );
}
