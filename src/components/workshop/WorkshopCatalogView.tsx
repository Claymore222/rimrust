import { getLocale, t, useT } from "../../i18n";
import {
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Download,
  Globe,
  HardDrive,
  ImageOff,
  Link2,
  Loader2,
  Package,
  PackagePlus,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as tauriApi from "../../services/tauriApi";
import {
  useDownloadStore,
  type CatalogTagFilter,
} from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import type {
  CatalogModEntry,
  WorkshopRichDetails,
} from "../../types/steamcmd";
import {
  formatRelativeTimestamp,
  getNewestVersions,
  getWorkshopUrl,
  normalizeVersion,
} from "../../utils/modUtils";

const PAGE_SIZE = 60;

function cleanSteamBbCode(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\[img\][\s\S]*?\[\/img\]/gi, "")
    .replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, "$2 ($1)")
    .replace(/\[h[1-3]\]([\s\S]*?)\[\/h[1-3]\]/gi, "\n$1\n")
    .replace(/\[\*\]/gi, "\n• ")
    .replace(/\[hr\]\[\/hr\]|\[hr\]/gi, "\n────────\n")
    .replace(
      /\[\/?(?:b|i|u|strike|spoiler|code|quote|list|olist|table|tr|th|td|noparse)(?:=[^\]]*)?\]/gi,
      "",
    )
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function formatFileSizeMb(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatSubscribers(n: number | null): string | null {
  if (n === null || n === undefined) return null;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return t("{0}B", (n / 1_000).toFixed(1));
  return String(n);
}

export function WorkshopCatalogView() {
  const t = useT();
  const catalogStatus = useDownloadStore((s) => s.catalogStatus);
  const isUpdatingCatalog = useDownloadStore((s) => s.isUpdatingCatalog);
  const catalogQuery = useDownloadStore((s) => s.catalogQuery);
  const catalogVersion = useDownloadStore((s) => s.catalogVersion);
  const catalogTag = useDownloadStore((s) => s.catalogTag);
  const selectedCatalogId = useDownloadStore((s) => s.selectedCatalogId);

  const updateCatalog = useDownloadStore((s) => s.updateCatalog);
  const setWorkshopMode = useDownloadStore((s) => s.setWorkshopMode);
  const setCatalogQuery = useDownloadStore((s) => s.setCatalogQuery);
  const setCatalogVersion = useDownloadStore((s) => s.setCatalogVersion);
  const initCatalogVersionFromGame = useDownloadStore(
    (s) => s.initCatalogVersionFromGame,
  );
  const setCatalogTag = useDownloadStore((s) => s.setCatalogTag);
  const setSelectedCatalogId = useDownloadStore((s) => s.setSelectedCatalogId);
  const enqueueDownloads = useDownloadStore((s) => s.enqueueDownloads);
  const openInWorkshopBrowser = useDownloadStore(
    (s) => s.openInWorkshopBrowser,
  );

  const mods = useModStore((s) => s.mods);
  const gameVersion = useModStore((s) => s.gameVersion);
  const showToast = useModStore((s) => s.showToast);
  const detectedVersion = useSettingsStore(
    (s) => s.detectedPaths?.gameVersion ?? "",
  );

  const [items, setItems] = useState<CatalogModEntry[]>([]);
  const [totalMatches, setTotalMatches] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [selectedDetails, setSelectedDetails] =
    useState<WorkshopRichDetails | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [previewImgError, setPreviewImgError] = useState(false);

  const searchSeqRef = useRef(0);
  const detailSeqRef = useRef(0);

  const normGameVer = normalizeVersion(gameVersion || detectedVersion);

  // Initialize version filter once from the user's current RimWorld version
  useEffect(() => {
    if (normGameVer) {
      initCatalogVersionFromGame(normGameVer);
    }
  }, [normGameVer, initCatalogVersionFromGame]);

  const installedWorkshopIds = useMemo(() => {
    const set = new Set<string>();
    for (const m of mods) {
      if (m.publishedFileId) set.add(m.publishedFileId);
    }
    return set;
  }, [mods]);

  const installedOfficialNames = useMemo(() => {
    const set = new Set<string>();
    for (const m of mods) {
      if (m.source === "official") {
        set.add(m.name.toLowerCase());
        set.add(m.packageId.toLowerCase());
      }
    }
    return set;
  }, [mods]);

  // Debounced live catalog search (~120ms)
  useEffect(() => {
    if (!catalogStatus?.loaded) return;

    let cancelled = false;
    const seq = ++searchSeqRef.current;

    const timer = setTimeout(() => {
      setIsSearching(true);
      void tauriApi
        .searchWorkshopCatalog({
          query: catalogQuery,
          version: catalogVersion === "all" ? null : catalogVersion,
          tag: catalogTag === "all" ? null : catalogTag,
          limit: PAGE_SIZE,
          offset: 0,
        })
        .then((res) => {
          if (cancelled || seq !== searchSeqRef.current) return;
          setItems(res.items);
          setTotalMatches(res.totalMatches);
          setIsSearching(false);
          // Auto-select first result if nothing selected
          if (
            !useDownloadStore.getState().selectedCatalogId &&
            res.items.length > 0
          ) {
            setSelectedCatalogId(res.items[0].workshopId);
          }
        })
        .catch(() => {
          if (cancelled || seq !== searchSeqRef.current) return;
          setIsSearching(false);
        });
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    catalogStatus?.loaded,
    catalogStatus?.updatedAt,
    catalogQuery,
    catalogVersion,
    catalogTag,
    setSelectedCatalogId,
  ]);

  const handleLoadMore = useCallback(async () => {
    if (isLoadingMore || !catalogStatus?.loaded) return;
    setIsLoadingMore(true);
    try {
      const res = await tauriApi.searchWorkshopCatalog({
        query: catalogQuery,
        version: catalogVersion === "all" ? null : catalogVersion,
        tag: catalogTag === "all" ? null : catalogTag,
        limit: PAGE_SIZE,
        offset: items.length,
      });
      setItems((prev) => {
        const existing = new Set(prev.map((p) => p.workshopId));
        const appended = res.items.filter((i) => !existing.has(i.workshopId));
        return [...prev, ...appended];
      });
      setTotalMatches(res.totalMatches);
    } finally {
      setIsLoadingMore(false);
    }
  }, [
    isLoadingMore,
    catalogStatus?.loaded,
    catalogQuery,
    catalogVersion,
    catalogTag,
    items.length,
  ]);

  // Fetch cached Steam API rich details whenever selectedCatalogId changes
  useEffect(() => {
    if (!selectedCatalogId) {
      setSelectedDetails(null);
      setIsLoadingDetails(false);
      return;
    }

    let cancelled = false;
    const seq = ++detailSeqRef.current;
    setPreviewImgError(false);
    setIsLoadingDetails(true);

    void tauriApi
      .getWorkshopItemDetails(selectedCatalogId)
      .then((details) => {
        if (cancelled || seq !== detailSeqRef.current) return;
        setSelectedDetails(details);
        setIsLoadingDetails(false);
      })
      .catch(() => {
        if (cancelled || seq !== detailSeqRef.current) return;
        setSelectedDetails(null);
        setIsLoadingDetails(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCatalogId]);

  const selectedEntry = useMemo(
    () => items.find((i) => i.workshopId === selectedCatalogId) ?? null,
    [items, selectedCatalogId],
  );

  // Merge non-DLC workshop dependencies from catalog entry + live API details
  const selectedWorkshopDeps = useMemo(() => {
    const map = new Map<string, string>();
    if (selectedEntry) {
      for (const dep of selectedEntry.dependencies) {
        if (!dep.isOfficialDlc && dep.id) {
          map.set(dep.id, dep.name);
        }
      }
    }
    if (selectedDetails) {
      for (const reqId of selectedDetails.requiredIds) {
        if (reqId && !map.has(reqId)) {
          map.set(reqId, `Workshop #${reqId}`);
        }
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [selectedEntry, selectedDetails]);

  const officialDlcDeps = useMemo(
    () => selectedEntry?.dependencies.filter((d) => d.isOfficialDlc) ?? [],
    [selectedEntry],
  );

  const handleCopyWorkshopId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      showToast("info", t("Workshop ID kopyalandı: #{0}", id), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  // --- Onboarding state when local catalog isn't downloaded yet ---
  if (!catalogStatus?.loaded) {
    return (
      <div className="flex-1 min-h-0 flex items-center justify-center p-6 bg-[#0e0e12]">
        <div className="w-full max-w-lg rounded-xl bg-[#16161d] border border-zinc-800 p-6 text-center space-y-4 shadow-2xl shadow-black/50">
          <div className="w-12 h-12 rounded-xl bg-amber-500/12 border border-amber-500/25 flex items-center justify-center mx-auto">
            <Database className="w-6 h-6 text-amber-400" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-zinc-100">
              {t("Limitsiz RimWorld Mod Kataloğu (45.000+ Mod)")}
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed">
              {t("Steam'e giriş yapmadan ve 429 hız sınırına takılmadan tüm RimWorld Workshop modlarını milisaniyeler içinde ara ve SteamCMD ile tek tıkla indir. (~6 MB tek seferlik önbellek indirilir.)")}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              disabled={isUpdatingCatalog}
              onClick={() => void updateCatalog()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-55 transition-colors"
            >
              {isUpdatingCatalog ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>
                {isUpdatingCatalog
                  ? t("Katalog İndiriliyor...")
                  : t("Kataloğu İndir ve Başlat")}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWorkshopMode("browser")}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{t("Veya Web Tarayıcı Moduna Geç")}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const selectedIsInstalled = selectedCatalogId
    ? installedWorkshopIds.has(selectedCatalogId)
    : false;
  const selectedTitle =
    selectedDetails?.title ??
    selectedEntry?.name ??
    (selectedCatalogId ? `Workshop #${selectedCatalogId}` : "");
  const selectedVersions =
    selectedDetails?.supportedVersions?.length
      ? selectedDetails.supportedVersions
      : selectedEntry?.gameVersions ?? [];
  const cleanedDescription = cleanSteamBbCode(selectedDetails?.description);
  const fileSizeLabel = formatFileSizeMb(selectedDetails?.fileSize ?? null);
  const subsLabel = formatSubscribers(selectedDetails?.subscriptions ?? null);

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden bg-[#0e0e12]">
      {/* Filter Bar */}
      <div className="shrink-0 px-3 py-2 bg-[#131318] border-b border-zinc-800/70 flex flex-wrap items-center justify-between gap-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
          {/* Live Search Box */}
          <div className="relative flex-1 min-w-[230px] max-w-md">
            <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={catalogQuery}
              onChange={(e) => setCatalogQuery(e.target.value)}
              placeholder={t("45.000+ modda anında ara... (ad, yapımcı, packageId, Turkish)")}
              className="w-full h-7 pl-8 pr-6 rounded-md bg-[#0e0e12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
            />
            {catalogQuery && (
              <button
                type="button"
                onClick={() => setCatalogQuery("")}
                aria-label={t("Aramayı temizle")}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Version Pills */}
          <div
            role="group"
            aria-label={t("Sürüm filtresi")}
            className="flex items-center gap-0.5 text-[11px]"
          >
            {(["all", "1.6", "1.5", "1.4"] as const).map((ver) => (
              <button
                key={ver}
                type="button"
                onClick={() => setCatalogVersion(ver)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  catalogVersion === ver
                    ? "bg-zinc-800 text-zinc-100 font-medium"
                    : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40"
                }`}
              >
                {ver === "all" ? t("Tümü") : ver}
              </button>
            ))}
          </div>

          <span className="h-3.5 w-px bg-zinc-800/80 hidden sm:inline-block" />

          {/* Type / Tag Pills */}
          <div
            role="group"
            aria-label={t("Kategori filtresi")}
            className="flex items-center gap-0.5 text-[11px]"
          >
            {(
              [
                { id: "all", label: t("Tümü") },
                { id: "Mod", label: "Mod" },
                { id: "Translation", label: t("Çeviri") },
                { id: "Scenario", label: t("Senaryo") },
              ] as { id: CatalogTagFilter; label: string }[]
            ).map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => setCatalogTag(tag.id)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  catalogTag === tag.id
                    ? "bg-zinc-800 text-zinc-100 font-medium"
                    : "text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/40"
                }`}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Match Count + Refresh Catalog */}
        <div className="flex items-center gap-2 shrink-0 text-[11px] text-zinc-500">
          <span className="font-mono tabular-nums">
            {isSearching
              ? t("Aranıyor...")
              : t("{0} sonuç", totalMatches.toLocaleString(getLocale()))}
          </span>

          <button
            type="button"
            disabled={isUpdatingCatalog}
            onClick={() => void updateCatalog()}
            title={t("Kataloğu Güncelle ({0} mod • Son güncelleme: {1})", catalogStatus.modCount.toLocaleString(getLocale()), formatRelativeTimestamp(catalogStatus.updatedAt))}
            aria-label={t("Kataloğu Güncelle")}
            className="p-1.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 disabled:opacity-45 transition-colors"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                isUpdatingCatalog ? "animate-spin text-amber-400" : ""
              }`}
            />
          </button>
        </div>
      </div>

      {/* 2-Column Split: Results List + Rich Inspector */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Left Column: Mod Search Results */}
        <div className="flex-1 min-w-0 overflow-y-auto divide-y divide-zinc-800/40 bg-[#111116]">
          {items.length === 0 && !isSearching ? (
            <div className="h-full flex flex-col items-center justify-center gap-2 p-8 text-center text-xs text-zinc-500">
              <Search className="w-7 h-7 text-zinc-700" />
              <p className="text-zinc-400 font-medium">{t("Sonuç bulunamadı")}</p>
              <p className="max-w-xs leading-relaxed">
                {t("Farklı bir anahtar kelime deneyin veya sürüm/kategori filtresini “Tümü” yapın.")}
              </p>
            </div>
          ) : (
            <>
              {items.map((item) => {
                const isSelected = item.workshopId === selectedCatalogId;
                const isInstalled = installedWorkshopIds.has(item.workshopId);
                const workshopDepCount = item.dependencies.filter(
                  (d) => !d.isOfficialDlc,
                ).length;

                return (
                  <div
                    key={item.workshopId}
                    onClick={() => setSelectedCatalogId(item.workshopId)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedCatalogId(item.workshopId);
                      }
                    }}
                    className={`group px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-amber-500/[0.11]"
                        : "hover:bg-zinc-800/40"
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-xs truncate ${
                            isSelected
                              ? "font-semibold text-zinc-50"
                              : "font-medium text-zinc-200"
                          }`}
                        >
                          {item.name}
                        </span>
                        {isInstalled && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-medium shrink-0">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            {t("Kurulu")}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-zinc-500 min-w-0">
                        {item.authors && (
                          <span className="truncate max-w-[160px] text-zinc-400">
                            {item.authors}
                          </span>
                        )}
                        {item.packageId && (
                          <span className="font-mono text-[10px] text-zinc-500 truncate">
                            {item.packageId}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Right badges + Quick Download button */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {workshopDepCount > 0 && (
                        <span
                          title={t("{0} Workshop bağımlılığı", workshopDepCount)}
                          className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-zinc-800/70 text-[10px] font-mono text-zinc-400"
                        >
                          <Link2 className="w-2.5 h-2.5" />
                          {workshopDepCount}
                        </span>
                      )}

                      <div className="hidden md:flex items-center gap-1">
                        {getNewestVersions(item.gameVersions, 3).map((ver) => {
                          const matchesCurrent =
                            Boolean(normGameVer) &&
                            normalizeVersion(ver) === normGameVer;
                          return (
                            <span
                              key={ver}
                              className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                                matchesCurrent
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-zinc-800/70 text-zinc-500"
                              }`}
                            >
                              {ver}
                            </span>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void enqueueDownloads([item.workshopId], {
                            [item.workshopId]: item.name,
                          });
                        }}
                        title={
                          isInstalled
                            ? t("{0} — Yeniden İndir", item.name)
                            : t("{0} — Kuyruğa Ekle", item.name)
                        }
                        aria-label={t("{0} indir", item.name)}
                        className="p-1.5 rounded-md text-zinc-500 group-hover:text-zinc-200 hover:bg-emerald-600/90 hover:text-zinc-950 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {items.length < totalMatches && (
                <div className="p-3 flex justify-center">
                  <button
                    type="button"
                    disabled={isLoadingMore}
                    onClick={() => void handleLoadMore()}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-50 transition-colors"
                  >
                    {isLoadingMore && (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    )}
                    <span>
                      {t("Daha Fazla Yükle ({0} / {1})", items.length, totalMatches.toLocaleString(getLocale()))}
                    </span>
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Rich Mod Preview Inspector */}
        <aside className="w-[370px] xl:w-[410px] shrink-0 bg-[#131318] border-l border-zinc-800/70 flex flex-col min-h-0 overflow-hidden">
          {!selectedCatalogId ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-xs text-zinc-500 gap-2">
              <Package className="w-8 h-8 text-zinc-700" />
              <p className="font-medium text-zinc-400">{t("Önizleme için mod seç")}</p>
              <p className="text-[11px] text-zinc-500 max-w-xs leading-relaxed">
                {t("Soldaki listeden herhangi bir moda tıklayarak kapak görselini, bağımlılıklarını ve açıklamasını anında görüntüle.")}
              </p>
            </div>
          ) : (
            <>
              {/* Preview Thumbnail */}
              <div className="relative aspect-video w-full bg-[#0e0e12] border-b border-zinc-800/70 shrink-0 overflow-hidden flex items-center justify-center">
                {selectedDetails?.previewUrl && !previewImgError ? (
                  <img
                    src={selectedDetails.previewUrl}
                    alt={t("{0} önizleme", selectedTitle)}
                    onError={() => setPreviewImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : isLoadingDetails ? (
                  <div className="flex flex-col items-center gap-1.5 text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                    <span className="text-[11px]">{t("Detaylar yükleniyor...")}</span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 text-zinc-600">
                    <ImageOff className="w-6 h-6" />
                    <span className="text-[11px]">{t("Önizleme görseli yok")}</span>
                  </div>
                )}

                {selectedIsInstalled && (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-950/85 text-emerald-300 backdrop-blur-sm">
                    <CheckCircle2 className="w-3 h-3" />
                    {t("Kurulu")}
                  </span>
                )}
              </div>

              {/* Scrollable Inspector Body */}
              <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3.5">
                {/* Title, Author, Workshop ID */}
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-zinc-100 leading-snug break-words select-text">
                    {selectedTitle}
                  </h3>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                    <span className="truncate">
                      {selectedEntry?.authors
                        ? t("Yapımcı: {0}", selectedEntry.authors)
                        : "Steam Workshop"}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyWorkshopId(selectedCatalogId)}
                      title={t("Workshop ID kopyala")}
                      className="inline-flex items-center gap-1 font-mono text-zinc-400 hover:text-amber-300 shrink-0 transition-colors"
                    >
                      <span>#{selectedCatalogId}</span>
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      void enqueueDownloads([selectedCatalogId], {
                        [selectedCatalogId]: selectedTitle,
                      })
                    }
                    className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 transition-colors"
                  >
                    <PackagePlus className="w-3.5 h-3.5" />
                    <span>
                      {selectedIsInstalled ? t("Yeniden İndir") : t("Kuyruğa Ekle")}
                    </span>
                  </button>

                  {selectedWorkshopDeps.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        const titles: Record<string, string | null> = {
                          [selectedCatalogId]: selectedTitle,
                        };
                        for (const d of selectedWorkshopDeps) {
                          titles[d.id] = d.name;
                        }
                        void enqueueDownloads(
                          [
                            selectedCatalogId,
                            ...selectedWorkshopDeps.map((d) => d.id),
                          ],
                          titles,
                        );
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500/90 hover:bg-amber-400 text-zinc-950 transition-colors"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>
                        {t("+ {0} Bağımlılıkla Ekle", selectedWorkshopDeps.length)}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      openInWorkshopBrowser(getWorkshopUrl(selectedCatalogId))
                    }
                    title={t("Yorumlar ve tartışmalar için Web Tarayıcı modunda aç")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs text-zinc-300 bg-zinc-800/80 hover:bg-zinc-700 transition-colors"
                  >
                    <Globe className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{t("Web'de Aç")}</span>
                  </button>
                </div>

                {/* Stats & Versions */}
                <div className="rounded-md bg-[#0e0e12]/75 px-2.5 py-2 space-y-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-3 text-zinc-400">
                    {fileSizeLabel && (
                      <span className="inline-flex items-center gap-1">
                        <HardDrive className="w-3 h-3 text-zinc-500" />
                        {fileSizeLabel}
                      </span>
                    )}
                    {subsLabel && (
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3 h-3 text-zinc-500" />
                        {t("{0} abone", subsLabel)}
                      </span>
                    )}
                    {selectedDetails?.timeUpdated && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-zinc-500" />
                        {formatRelativeTimestamp(selectedDetails.timeUpdated)}
                      </span>
                    )}
                  </div>

                  {selectedVersions.length > 0 && (
                    <div className="flex items-center gap-1 flex-wrap pt-1 border-t border-zinc-800/70">
                      <span className="text-zinc-500 mr-1">{t("Sürümler:")}</span>
                      {getNewestVersions(selectedVersions).map((ver) => {
                        const matches =
                          Boolean(normGameVer) &&
                          normalizeVersion(ver) === normGameVer;
                        return (
                          <span
                            key={ver}
                            className={`px-1.5 py-0.5 rounded font-mono text-[10px] ${
                              matches
                                ? "bg-emerald-500/15 text-emerald-300 font-medium"
                                : "bg-zinc-800/70 text-zinc-400"
                            }`}
                          >
                            {ver}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Dependencies List */}
                {(officialDlcDeps.length > 0 ||
                  selectedWorkshopDeps.length > 0) && (
                  <div className="space-y-1.5">
                    <h4 className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                      <Link2 className="w-3 h-3" />
                      <span>
                        {t("Bağımlılıklar ({0})", officialDlcDeps.length + selectedWorkshopDeps.length)}
                      </span>
                    </h4>
                    <div className="space-y-1">
                      {officialDlcDeps.map((dlc) => {
                        const hasDlc = installedOfficialNames.has(
                          dlc.name.toLowerCase(),
                        );
                        return (
                          <div
                            key={`dlc-${dlc.id}`}
                            className="px-2 py-1 rounded bg-[#0e0e12]/70 text-[11px] flex items-center justify-between gap-2"
                          >
                            <span className="text-zinc-300 truncate">
                              {dlc.name}
                            </span>
                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] shrink-0 ${
                                hasDlc
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "bg-amber-500/15 text-amber-300"
                              }`}
                            >
                              {hasDlc ? t("DLC Kurulu") : t("Resmi DLC")}
                            </span>
                          </div>
                        );
                      })}

                      {selectedWorkshopDeps.map((dep) => {
                        const depInstalled = installedWorkshopIds.has(dep.id);
                        return (
                          <div
                            key={`ws-${dep.id}`}
                            className="px-2 py-1 rounded bg-[#0e0e12]/70 text-[11px] flex items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedCatalogId(dep.id)}
                              className="text-zinc-300 hover:text-amber-300 hover:underline truncate text-left"
                            >
                              {dep.name}
                            </button>
                            {depInstalled ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-400 shrink-0">
                                <CheckCircle2 className="w-3 h-3" />
                                {t("Kurulu")}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  void enqueueDownloads([dep.id], {
                                    [dep.id]: dep.name,
                                  })
                                }
                                className="px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-emerald-600/90 hover:text-zinc-950 text-zinc-300 text-[10px] transition-colors shrink-0"
                              >
                                {t("İndir")}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Cleaned Description */}
                <div className="space-y-1.5">
                  <h4 className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
                    {t("Açıklama")}
                  </h4>
                  <div className="rounded-md bg-[#0e0e12]/65 p-2.5 text-xs text-zinc-300/90 leading-relaxed whitespace-pre-wrap break-words select-text">
                    {isLoadingDetails && !cleanedDescription
                      ? t("Açıklama yükleniyor...")
                      : cleanedDescription ||
                        t("Bu mod için Steam Workshop açıklaması bulunamadı.")}
                  </div>
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
