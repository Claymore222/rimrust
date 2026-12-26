import { getLocale, useT } from "../../i18n";
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCopy,
  Download,
  FileCode2,
  FileDown,
  FileUp,
  FolderCheck,
  HardDriveDownload,
  History,
  Layers,
  Loader2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toBasePackageId } from "../../utils/activeList";
import { useDownloadStore } from "../../store/useDownloadStore";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import { formatRelativeTimestamp, normalizePkgId } from "../../utils/modUtils";

type ProfilesModalTab = "profiles" | "history";

function formatSnapshotDate(ts: number): string {
  const ms = ts > 1e12 ? ts : ts * 1000;
  return new Date(ms).toLocaleString(getLocale(), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ProfilesModal() {
  const t = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isOpen = useProfileStore((s) => s.isProfilesOpen);
  const setOpen = useProfileStore((s) => s.setProfilesOpen);
  const profiles = useProfileStore((s) => s.profiles);
  const activeProfileId = useProfileStore((s) => s.activeProfileId);
  const lastImportResult = useProfileStore((s) => s.lastImportResult);
  const history = useProfileStore((s) => s.history);
  const isLoadingProfiles = useProfileStore((s) => s.isLoadingProfiles);
  const isLoadingHistory = useProfileStore((s) => s.isLoadingHistory);
  const isSavingProfile = useProfileStore((s) => s.isSavingProfile);
  const isImporting = useProfileStore((s) => s.isImporting);
  const isExporting = useProfileStore((s) => s.isExporting);

  const loadProfiles = useProfileStore((s) => s.loadProfiles);
  const loadModHistory = useProfileStore((s) => s.loadModHistory);
  const deleteModHistoryEntry = useProfileStore((s) => s.deleteModHistoryEntry);
  const saveProfile = useProfileStore((s) => s.saveProfile);
  const deleteProfile = useProfileStore((s) => s.deleteProfile);
  const applyProfile = useProfileStore((s) => s.applyProfile);
  const importFromFile = useProfileStore((s) => s.importFromFile);
  const importFromSaveFile = useProfileStore((s) => s.importFromSaveFile);
  const exportToXml = useProfileStore((s) => s.exportToXml);
  const copyModList = useProfileStore((s) => s.copyModList);
  const clearLastImportResult = useProfileStore((s) => s.clearLastImportResult);

  const activeUids = useModStore((s) => s.activeUids);
  const modsByUid = useModStore((s) => s.modsByUid);
  const modsByPackageId = useModStore((s) => s.modsByPackageId);
  const getActivePackageIds = useModStore((s) => s.getActivePackageIds);
  const getActiveConfigIds = useModStore((s) => s.getActiveConfigIds);
  const applyActivePackageIds = useModStore((s) => s.applyActivePackageIds);
  const showToast = useModStore((s) => s.showToast);

  const enqueueDownloads = useDownloadStore((s) => s.enqueueDownloads);
  const setActiveTab = useDownloadStore((s) => s.setActiveTab);

  const [modalTab, setModalTab] = useState<ProfilesModalTab>("profiles");
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [expandedHistoryIds, setExpandedHistoryIds] = useState<Set<string>>(
    new Set(),
  );

  const activeCount = activeUids.length;

  const currentActivePkgSet = useMemo(() => {
    const set = new Set<string>();
    for (const uid of activeUids) {
      const m = modsByUid[uid];
      if (m) set.add(normalizePkgId(m.packageId));
    }
    return set;
  }, [activeUids, modsByUid]);

  const resolveModName = (pkgId: string): string => {
    const norm = normalizePkgId(pkgId);
    return modsByPackageId[norm]?.[0]?.name ?? pkgId;
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      void loadProfiles();
      void loadModHistory();
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, loadProfiles, loadModHistory]);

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

  const handleCreateProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || isSavingProfile) return;
    const saved = await saveProfile(
      newName,
      newDesc || null,
      getActiveConfigIds(),
    );
    if (saved) {
      setNewName("");
      setNewDesc("");
    }
  };

  const downloadableMissing = (lastImportResult?.missingMods ?? []).filter(
    (m): m is typeof m & { workshopId: string } => Boolean(m.workshopId),
  );

  const handleDownloadMissing = async () => {
    if (downloadableMissing.length === 0) return;
    const titles: Record<string, string | null> = {};
    for (const m of downloadableMissing) {
      titles[m.workshopId] = m.name ?? m.packageId;
    }
    setOpen(false);
    setActiveTab("downloads");
    await enqueueDownloads(
      downloadableMissing.map((m) => m.workshopId),
      titles,
    );
  };

  const toggleExpandHistory = (id: string) => {
    setExpandedHistoryIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="profiles-modal-title"
      className="m-auto w-[760px] max-w-[95vw] rounded-xl bg-[#16161d] border border-zinc-800 shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-zinc-200 open:flex flex-col max-h-[88vh] overflow-hidden"
    >
      {/* Solid Header */}
      <div className="px-5 py-4 bg-[#121218] border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <Layers className="w-4 h-4 text-zinc-400 shrink-0" />
          <div>
            <h1
              id="profiles-modal-title"
              className="text-sm font-semibold text-zinc-100"
            >
              {t("Mod Profilleri, İçe Aktarma & Kayıt Geçmişi")}
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              {t("Profilleri yönetin, RimPy XML veya RimWorld Save (.rws) içe aktarın ya da eski kayıtlara dönün.")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t("Profilleri kapat")}
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 2-Tab Bar */}
      <div className="px-5 py-2 bg-[#14141b] border-b border-zinc-800/80 flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setModalTab("profiles")}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-colors ${
            modalTab === "profiles"
              ? "bg-zinc-800 text-zinc-100 font-medium"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{t("Profiller & İçe Aktar")}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setModalTab("history");
            void loadModHistory();
          }}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-colors ${
            modalTab === "history"
              ? "bg-zinc-800 text-zinc-100 font-medium"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40"
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>{t("Kayıt Geçmişi (Diff)")}</span>
          {history.length > 0 && (
            <span className="px-1.5 py-0.2 rounded bg-zinc-900 text-[10px] font-mono text-zinc-400">
              {history.length}
            </span>
          )}
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 space-y-5 overflow-y-auto flex-1 min-h-0">
        {modalTab === "profiles" ? (
          <>
            {/* Create New Profile Form */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t("Yeni Profil Kaydet")}
                </h2>
                <span className="text-xs text-zinc-500">
                  {t("Mevcut aktif liste:")}{" "}
                  <strong className="text-zinc-200 font-mono">
                    {activeCount}
                  </strong>{" "}{t("mod")}
                </span>
              </div>

              <form
                onSubmit={(e) => void handleCreateProfile(e)}
                className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-2.5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder={t("Profil adı (örn. Ortaçağ 1.6, Combat Extended)")}
                    className="h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none"
                  />
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder={t("Açıklama (isteğe bağlı)")}
                    className="h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newName.trim() || isSavingProfile}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-40 transition-colors"
                  >
                    {isSavingProfile ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>{t("Mevcut Listeyi Profil Olarak Kaydet")}</span>
                  </button>
                </div>
              </form>
            </section>

            {/* Saved Profiles List */}
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t("Kayıtlı Profiller ({0})", profiles.length)}
                </h2>
                <button
                  type="button"
                  onClick={() => void loadProfiles()}
                  disabled={isLoadingProfiles}
                  className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${isLoadingProfiles ? "animate-spin" : ""}`}
                  />
                  <span>{t("Yenile")}</span>
                </button>
              </div>

              {profiles.length === 0 ? (
                <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-6 text-center text-xs text-zinc-500">
                  {t("Henüz kayıtlı profil yok. Yukarıdan mevcut mod listenizi profil olarak kaydedebilirsiniz.")}
                </div>
              ) : (
                <div className="rounded-lg bg-[#111116] border border-zinc-800/80 divide-y divide-zinc-800/70 max-h-52 overflow-y-auto">
                  {profiles.map((profile) => {
                    const isCurrent = activeProfileId === profile.id;
                    return (
                      <div
                        key={profile.id}
                        className={`px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 ${
                          isCurrent
                            ? "bg-amber-500/[0.06]"
                            : "hover:bg-zinc-800/35"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-zinc-100 truncate">
                              {profile.name}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-zinc-800 font-mono text-[10px] text-zinc-400 shrink-0">
                              {t("{0} mod", profile.activeIds.length)}
                            </span>
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-medium shrink-0">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                {t("Seçili")}
                              </span>
                            )}
                          </div>
                          {profile.description && (
                            <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                              {profile.description}
                            </p>
                          )}
                          <div className="text-[10px] text-zinc-500 mt-0.5">
                            {t("Güncellendi: {0}", formatRelativeTimestamp(profile.updatedAt))}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              applyProfile(profile, applyActivePackageIds);
                              setOpen(false);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 transition-colors"
                          >
                            <FolderCheck className="w-3.5 h-3.5" />
                            <span>{t("Yükle")}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              void saveProfile(
                                profile.name,
                                profile.description,
                                getActiveConfigIds(),
                                profile.id,
                              )
                            }
                            title={t("Bu profili mevcut aktif mod listesiyle güncelle")}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
                          >
                            <Save className="w-3.5 h-3.5 text-zinc-400" />
                            <span>{t("Üzerine Kaydet")}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void deleteProfile(profile.id)}
                            title={t("Profili sil")}
                            aria-label={t("{0} profilini sil", profile.name)}
                            className="p-1.5 rounded-md text-zinc-500 hover:text-rose-300 hover:bg-rose-500/12 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* RimPy / RimSort / Save (.rws) Import & Export */}
            <section className="space-y-2.5">
              <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                {t("İçe & Dışa Aktarma (XML / Save .rws)")}
              </h2>

              <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() => void importFromFile(applyActivePackageIds)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-45 transition-colors"
                  >
                    {isImporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    ) : (
                      <FileUp className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                    <span>{t("RimPy / XML İçe Aktar")}</span>
                  </button>

                  <button
                    type="button"
                    disabled={isImporting}
                    onClick={() =>
                      void importFromSaveFile(applyActivePackageIds)
                    }
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-45 transition-colors"
                  >
                    {isImporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                    ) : (
                      <HardDriveDownload className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span>{t("Save (.rws) Dosyasından Çek")}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1 border-t border-zinc-800/70">
                  <button
                    type="button"
                    disabled={isExporting || activeCount === 0}
                    onClick={() => void exportToXml(getActivePackageIds())}
                    className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800/70 hover:bg-zinc-800 text-zinc-300 disabled:opacity-40 transition-colors"
                  >
                    {isExporting ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    ) : (
                      <FileDown className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                    <span>{t("XML Dışa Aktar")}</span>
                  </button>

                  <button
                    type="button"
                    disabled={activeCount === 0}
                    onClick={() =>
                      void copyModList(getActivePackageIds(), "text")
                    }
                    className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800/70 hover:bg-zinc-800 text-zinc-300 disabled:opacity-40 transition-colors"
                  >
                    <ClipboardCopy className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{t("Metin Kopyala")}</span>
                  </button>

                  <button
                    type="button"
                    disabled={activeCount === 0}
                    onClick={() =>
                      void copyModList(getActivePackageIds(), "markdown")
                    }
                    className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-zinc-800/70 hover:bg-zinc-800 text-zinc-300 disabled:opacity-40 transition-colors"
                  >
                    <FileCode2 className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Markdown</span>
                  </button>
                </div>

                {/* Missing Mods Summary Box after Import */}
                {lastImportResult && lastImportResult.missingMods.length > 0 && (
                  <div className="rounded-lg bg-[#181410] border border-amber-500/30 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs font-medium text-amber-200">
                        {t("İçe aktarılan listede kurulu olmayan {0} mod bulundu", lastImportResult.missingMods.length)}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {downloadableMissing.length > 0 && (
                          <button
                            type="button"
                            onClick={() => void handleDownloadMissing()}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 transition-colors"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>
                              {t("Eksik Modları İndir ({0})", downloadableMissing.length)}
                            </span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={clearLastImportResult}
                          aria-label={t("Eksik mod özetini kapat")}
                          className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="max-h-32 overflow-y-auto divide-y divide-zinc-800/70 rounded-md bg-[#0d0d12] border border-zinc-800 text-[11px]">
                      {lastImportResult.missingMods.map((m) => (
                        <div
                          key={`${m.packageId}-${m.workshopId ?? "none"}`}
                          className="px-2.5 py-1.5 flex items-center justify-between gap-2"
                        >
                          <span className="text-zinc-200 truncate">
                            {m.name ? `${m.name} ` : ""}
                            <span className="font-mono text-zinc-500">
                              ({m.packageId})
                            </span>
                          </span>
                          {m.workshopId ? (
                            <span className="font-mono text-[10px] text-zinc-400 shrink-0">
                              #{m.workshopId}
                            </span>
                          ) : (
                            <span className="text-[10px] text-zinc-600 shrink-0">
                              {t("Workshop ID yok")}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          /* Save History & Diff Tab */
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t("ModsConfig.xml Kayıt Geçmişi ({0})", history.length)}
                </h2>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  {t("Her kaydetmede otomatik anlık görüntü alınır. Mevcut listenle farkını inceleyip tek tıkla dönebilirsin.")}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadModHistory()}
                disabled={isLoadingHistory}
                className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
              >
                <RefreshCw
                  className={`w-3 h-3 ${isLoadingHistory ? "animate-spin" : ""}`}
                />
                <span>{t("Yenile")}</span>
              </button>
            </div>

            {history.length === 0 ? (
              <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-8 text-center text-xs text-zinc-500">
                {t("Henüz kayıt geçmişi yok. Mod listeni kaydettiğinde (Ctrl+S) anlık görüntüler burada görünecek.")}
              </div>
            ) : (
              <div className="space-y-2">
                {history.map((snap) => {
                  const snapNormIds = snap.activeIds.map((id) =>
                    toBasePackageId(id, modsByPackageId),
                  );
                  const snapSet = new Set(snapNormIds);

                  // Diff if user restores this snapshot:
                  const willAdd = snapNormIds.filter(
                    (id) => !currentActivePkgSet.has(id),
                  );
                  const willRemove = Array.from(currentActivePkgSet).filter(
                    (id) => !snapSet.has(id),
                  );
                  const expanded = expandedHistoryIds.has(snap.id);
                  const hasDiff = willAdd.length > 0 || willRemove.length > 0;

                  return (
                    <div
                      key={snap.id}
                      className="rounded-lg bg-[#111116] border border-zinc-800/80 overflow-hidden"
                    >
                      <div className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleExpandHistory(snap.id)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left"
                        >
                          <span className="text-zinc-500 shrink-0">
                            {expanded ? (
                              <ChevronDown className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5" />
                            )}
                          </span>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-medium text-zinc-100">
                                {snap.label ?? formatSnapshotDate(snap.timestamp)}
                              </span>
                              <span className="px-1.5 py-0.5 rounded bg-zinc-800 font-mono text-[10px] text-zinc-400">
                                {t("{0} mod", snap.activeIds.length)}
                              </span>
                              {hasDiff ? (
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono">
                                  {willAdd.length > 0 && (
                                    <span className="text-emerald-400">
                                      {t("+{0} eklenir", willAdd.length)}
                                    </span>
                                  )}
                                  {willRemove.length > 0 && (
                                    <span className="text-rose-400">
                                      {t("-{0} çıkarılır", willRemove.length)}
                                    </span>
                                  )}
                                </span>
                              ) : (
                                <span className="text-[11px] text-zinc-500">
                                  {t("Mevcut liste ile aynı")}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-zinc-500 mt-0.5">
                              {formatSnapshotDate(snap.timestamp)} (
                              {formatRelativeTimestamp(snap.timestamp)})
                            </div>
                          </div>
                        </button>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              const applied = applyActivePackageIds(
                                snap.activeIds,
                              );
                              showToast(
                                "success",
                                t("Geçmiş liste yüklendi ({0} mod). Kaydetmek için Ctrl+S.", applied),
                                3400,
                              );
                              setOpen(false);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-600/90 hover:bg-emerald-500 text-zinc-950 transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                            <span>{t("Bu Listeye Dön")}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void deleteModHistoryEntry(snap.id)}
                            title={t("Bu geçmiş kaydını sil")}
                            aria-label={t("Geçmiş kaydını sil")}
                            className="p-1.5 rounded-md text-zinc-500 hover:text-rose-300 hover:bg-rose-500/12 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {expanded && (
                        <div className="px-4 py-2.5 bg-[#0d0d12] border-t border-zinc-800/80 space-y-2 text-[11px]">
                          {!hasDiff ? (
                            <div className="text-zinc-500">
                              {t("Bu anlık görüntü şu anki aktif mod listenle aynı modları içeriyor.")}
                            </div>
                          ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              {willAdd.length > 0 && (
                                <div className="space-y-1">
                                  <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                                    {t("Geri Dönünce Eklenecek ({0})", willAdd.length)}
                                  </div>
                                  <ul className="space-y-0.5 max-h-36 overflow-y-auto">
                                    {willAdd.map((pkg) => (
                                      <li
                                        key={`add-${pkg}`}
                                        className="text-emerald-200/90 truncate"
                                        title={pkg}
                                      >
                                        + {resolveModName(pkg)}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {willRemove.length > 0 && (
                                <div className="space-y-1">
                                  <div className="text-[10px] font-semibold uppercase tracking-wider text-rose-400">
                                    {t("Geri Dönünce Çıkarılacak ({0})", willRemove.length)}
                                  </div>
                                  <ul className="space-y-0.5 max-h-36 overflow-y-auto">
                                    {willRemove.map((pkg) => (
                                      <li
                                        key={`rem-${pkg}`}
                                        className="text-rose-200/90 truncate"
                                        title={pkg}
                                      >
                                        - {resolveModName(pkg)}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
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
