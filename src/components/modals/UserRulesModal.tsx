import { useT, type MessageKey } from "../../i18n";
import {
  ArrowDownToLine,
  ArrowUpDown,
  ArrowUpToLine,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useModStore } from "../../store/useModStore";
import { useProfileStore } from "../../store/useProfileStore";
import type { UserRuleKind } from "../../types/extras";
import { normalizePkgId } from "../../utils/modUtils";

const RULE_KIND_META: Record<
  UserRuleKind,
  { label: MessageKey; shortLabel: MessageKey; needsTarget: boolean }
> = {
  loadAfter: {
    label: "Şundan Sonra Yükle (loadAfter)",
    shortLabel: "Sonra Yükle",
    needsTarget: true,
  },
  loadBefore: {
    label: "Şundan Önce Yükle (loadBefore)",
    shortLabel: "Önce Yükle",
    needsTarget: true,
  },
  loadTop: {
    label: "En Üste Sabitle (loadTop)",
    shortLabel: "En Üstte",
    needsTarget: false,
  },
  loadBottom: {
    label: "En Alta Sabitle (loadBottom)",
    shortLabel: "En Altta",
    needsTarget: false,
  },
};

export function UserRulesModal() {
  const t = useT();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const isOpen = useProfileStore((s) => s.isUserRulesOpen);
  const initialPkgId = useProfileStore((s) => s.userRulesInitialPkgId);
  const userRules = useProfileStore((s) => s.userRules);
  const isLoading = useProfileStore((s) => s.isLoadingUserRules);
  const isSaving = useProfileStore((s) => s.isSavingUserRule);
  const closeUserRules = useProfileStore((s) => s.closeUserRules);
  const loadUserRules = useProfileStore((s) => s.loadUserRules);
  const addUserRule = useProfileStore((s) => s.addUserRule);
  const removeUserRule = useProfileStore((s) => s.removeUserRule);

  const mods = useModStore((s) => s.mods);
  const modsByPackageId = useModStore((s) => s.modsByPackageId);

  const [sourcePkgId, setSourcePkgId] = useState("");
  const [kind, setKind] = useState<UserRuleKind>("loadAfter");
  const [targetPkgId, setTargetPkgId] = useState("");
  const [comment, setComment] = useState("");

  // Deduplicated, alphabetically sorted mod list by packageId for dropdowns
  const uniqueMods = useMemo(() => {
    const seen = new Set<string>();
    const list: { packageId: string; name: string }[] = [];
    for (const m of mods) {
      const pkg = normalizePkgId(m.packageId);
      if (seen.has(pkg)) continue;
      seen.add(pkg);
      list.push({ packageId: pkg, name: m.name });
    }
    list.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: "base" }),
    );
    return list;
  }, [mods]);

  const resolveModName = (pkgId: string | null): string => {
    if (!pkgId) return "";
    const norm = normalizePkgId(pkgId);
    return modsByPackageId[norm]?.[0]?.name ?? pkgId;
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      void loadUserRules();
      if (initialPkgId) {
        setSourcePkgId(normalizePkgId(initialPkgId));
      } else if (!sourcePkgId && uniqueMods.length > 0) {
        setSourcePkgId(uniqueMods[0].packageId);
      }
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialPkgId, loadUserRules, uniqueMods, sourcePkgId]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      closeUserRules();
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
  }, [closeUserRules]);

  const needsTarget = RULE_KIND_META[kind].needsTarget;
  const canSubmit =
    Boolean(sourcePkgId.trim()) &&
    (!needsTarget ||
      (Boolean(targetPkgId.trim()) &&
        normalizePkgId(targetPkgId) !== normalizePkgId(sourcePkgId)));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit || isSaving) return;

    const ok = await addUserRule({
      packageId: normalizePkgId(sourcePkgId),
      kind,
      targetPackageId: needsTarget ? normalizePkgId(targetPkgId) : null,
      comment: comment.trim() || null,
    });

    if (ok) {
      setTargetPkgId("");
      setComment("");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      aria-labelledby="user-rules-title"
      className="m-auto w-[720px] max-w-[95vw] rounded-xl bg-[#16161d] border border-zinc-800 shadow-[0_24px_80px_rgba(0,0,0,0.85)] text-zinc-200 open:flex flex-col max-h-[88vh] overflow-hidden"
    >
      {/* Solid Header */}
      <div className="px-5 py-4 bg-[#121218] border-b border-zinc-800/80 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2.5">
          <ArrowUpDown className="w-4 h-4 text-zinc-400 shrink-0" />
          <div>
            <h1
              id="user-rules-title"
              className="text-sm font-semibold text-zinc-100"
            >
              {t("Özel Sıralama Kuralları")}
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              {t("Otomatik sıralamada her zaman uygulanacak kişisel yükleme kuralları tanımlayın.")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={closeUserRules}
          aria-label={t("Kapat")}
          className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/70 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="p-5 space-y-5 overflow-y-auto flex-1 min-h-0">
        {/* Add New Rule Form */}
        <section className="space-y-2.5">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            {t("Yeni Kural Ekle")}
          </h2>

          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="rounded-lg bg-[#111116] border border-zinc-800/80 p-3.5 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label
                  htmlFor="rule-source-mod"
                  className="text-xs font-medium text-zinc-300"
                >
                  {t("Kaynak Mod")}
                </label>
                <select
                  id="rule-source-mod"
                  value={sourcePkgId}
                  onChange={(e) => setSourcePkgId(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 outline-none"
                >
                  <option value="">{t("Mod seçin...")}</option>
                  {uniqueMods.map((m) => (
                    <option key={m.packageId} value={m.packageId}>
                      {m.name} ({m.packageId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="rule-kind"
                  className="text-xs font-medium text-zinc-300"
                >
                  {t("Kural Türü")}
                </label>
                <select
                  id="rule-kind"
                  value={kind}
                  onChange={(e) => setKind(e.target.value as UserRuleKind)}
                  className="w-full h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 outline-none"
                >
                  {(Object.keys(RULE_KIND_META) as UserRuleKind[]).map((k) => (
                    <option key={k} value={k}>
                      {t(RULE_KIND_META[k].label)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {needsTarget && (
              <div className="space-y-1">
                <label
                  htmlFor="rule-target-mod"
                  className="text-xs font-medium text-zinc-300"
                >
                  {t("Hedef Mod")}
                </label>
                <select
                  id="rule-target-mod"
                  value={targetPkgId}
                  onChange={(e) => setTargetPkgId(e.target.value)}
                  className="w-full h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 outline-none"
                >
                  <option value="">{t("Hedef mod seçin...")}</option>
                  {uniqueMods
                    .filter((m) => m.packageId !== sourcePkgId)
                    .map((m) => (
                      <option key={m.packageId} value={m.packageId}>
                        {m.name} ({m.packageId})
                      </option>
                    ))}
                </select>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={t("Not (isteğe bağlı — örn. yama çakışması nedeniyle)")}
                className="flex-1 min-w-[200px] h-8 px-2.5 rounded-md bg-[#0d0d12] border border-zinc-800 focus:border-zinc-600 text-xs text-zinc-100 placeholder:text-zinc-600 outline-none"
              />
              <button
                type="submit"
                disabled={!canSubmit || isSaving}
                className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-md text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950 disabled:opacity-40 transition-colors shrink-0"
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Plus className="w-3.5 h-3.5" />
                )}
                <span>{t("Kural Ekle")}</span>
              </button>
            </div>
          </form>
        </section>

        {/* Saved Rules List */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t("Kayıtlı Kurallar ({0})", userRules.length)}
            </h2>
            {isLoading && (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-zinc-500" />
            )}
          </div>

          {userRules.length === 0 ? (
            <div className="rounded-lg bg-[#111116] border border-zinc-800/80 p-6 text-center text-xs text-zinc-500">
              {t("Henüz özel sıralama kuralı tanımlanmadı. Yukarıdan veya herhangi bir moda sağ tıklayıp “Özel Sıralama Kuralı...” seçerek ekleyebilirsiniz.")}
            </div>
          ) : (
            <div className="rounded-lg bg-[#111116] border border-zinc-800/80 divide-y divide-zinc-800/70 max-h-64 overflow-y-auto">
              {userRules.map((rule) => {
                const meta = RULE_KIND_META[rule.kind];
                return (
                  <div
                    key={rule.id}
                    className="px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-zinc-800/30 transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className="font-medium text-zinc-100 truncate">
                          {resolveModName(rule.packageId)}
                        </span>

                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[10px] font-medium shrink-0">
                          {rule.kind === "loadTop" ? (
                            <ArrowUpToLine className="w-2.5 h-2.5" />
                          ) : rule.kind === "loadBottom" ? (
                            <ArrowDownToLine className="w-2.5 h-2.5" />
                          ) : null}
                          {t(meta.shortLabel)}
                        </span>

                        {rule.targetPackageId && (
                          <span className="font-medium text-zinc-200 truncate">
                            {resolveModName(rule.targetPackageId)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-mono truncate">
                        <span>{rule.packageId}</span>
                        {rule.targetPackageId && (
                          <>
                            <span>→</span>
                            <span>{rule.targetPackageId}</span>
                          </>
                        )}
                      </div>

                      {rule.comment && (
                        <p className="text-[11px] text-zinc-400">
                          {rule.comment}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => void removeUserRule(rule.id)}
                      title={t("Kuralı sil")}
                      aria-label={t("Kuralı sil")}
                      className="p-1.5 rounded-md text-zinc-500 hover:text-rose-300 hover:bg-rose-500/12 transition-colors shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Solid Footer */}
      <div className="px-5 py-3 bg-[#121218] border-t border-zinc-800/80 flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={closeUserRules}
          className="px-4 py-1.5 rounded-md text-xs font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
        >
          {t("Kapat")}
        </button>
      </div>
    </dialog>
  );
}
