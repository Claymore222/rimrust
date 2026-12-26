import type { ModMetadata } from "../types/mod";
import { normalizePkgId, pickPreferredMod } from "./modUtils";

/**
 * RimWorld writes a Workshop mod as `<packageId>_steam` in ModsConfig.xml when a local copy with
 * the same packageId is also installed. The plain ID then means the local copy.
 */
const STEAM_SUFFIX = "_steam";
const MISSING_UID_PREFIX = "missing:";

export interface ModIndex {
  modsByUid: Record<string, ModMetadata>;
  modsByPackageId: Record<string, ModMetadata[]>;
}

export interface ResolvedList {
  uids: string[];
  /** Placeholders for entries that are not installed, keyed by UID. */
  missing: Record<string, ModMetadata>;
}

export function buildModIndex(mods: ModMetadata[]): ModIndex {
  const modsByUid: Record<string, ModMetadata> = {};
  const modsByPackageId: Record<string, ModMetadata[]> = {};
  for (const mod of mods) {
    modsByUid[mod.uid] = mod;
    (modsByPackageId[normalizePkgId(mod.packageId)] ??= []).push(mod);
  }
  return { modsByUid, modsByPackageId };
}

/** Drops the `_steam` suffix, unless an installed mod really has that packageId. */
export function toBasePackageId(
  rawId: string,
  modsByPackageId: Record<string, ModMetadata[]>,
): string {
  const id = normalizePkgId(rawId);
  if (modsByPackageId[id]?.length || !id.endsWith(STEAM_SUFFIX)) return id;
  return id.slice(0, -STEAM_SUFFIX.length);
}

function findCandidates(rawId: string, index: ModIndex): ModMetadata[] {
  const id = normalizePkgId(rawId);
  const base = toBasePackageId(id, index.modsByPackageId);
  const candidates = index.modsByPackageId[base] ?? [];
  if (base === id) return candidates;
  const workshop = candidates.filter((m) => m.source === "workshop");
  return workshop.length > 0 ? workshop : candidates;
}

function createMissingMod(
  rawId: string,
  known: ModMetadata | undefined,
): ModMetadata {
  const configId = normalizePkgId(rawId);
  const packageId = toBasePackageId(configId, {});
  return {
    uid: `${MISSING_UID_PREFIX}${configId}`,
    packageId,
    name: known?.name || packageId,
    author: known?.author ?? "",
    description: "",
    path: "",
    source: configId === packageId ? "local" : "workshop",
    supportedVersions: [],
    publishedFileId: known?.publishedFileId ?? null,
    previewImagePath: null,
    dependencies: [],
    loadAfter: [],
    loadBefore: [],
    forceLoadAfter: [],
    forceLoadBefore: [],
    incompatibleWith: [],
    warnings: [],
    downloadedAt: null,
    isMissing: true,
    configId,
  };
}

/** The ID a mod must have in ModsConfig.xml so that the game loads this exact copy. */
function toConfigId(mod: ModMetadata, index: ModIndex): string {
  if (mod.isMissing) return mod.configId ?? normalizePkgId(mod.packageId);
  const id = normalizePkgId(mod.packageId);
  const hasOtherSource = (index.modsByPackageId[id] ?? []).some(
    (m) => m.source !== "workshop",
  );
  return mod.source === "workshop" && hasOtherSource
    ? `${id}${STEAM_SUFFIX}`
    : id;
}

/** Converts active UIDs to ModsConfig.xml IDs, in order. Uninstalled entries are kept. */
export function toConfigIds(uids: string[], index: ModIndex): string[] {
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const uid of uids) {
    const mod = index.modsByUid[uid];
    if (!mod) continue;
    const configId = toConfigId(mod, index);
    // Two installed copies of one mod must never be loaded together: the first one wins.
    const key = mod.isMissing ? configId : normalizePkgId(mod.packageId);
    if (seen.has(key)) continue;
    seen.add(key);
    ids.push(configId);
  }
  return ids;
}

function resolveInto(
  rawId: string,
  index: ModIndex,
  used: Set<string>,
  known: ModMetadata | undefined,
  out: ResolvedList,
): void {
  const candidates = findCandidates(rawId, index);
  if (candidates.length === 0) {
    const placeholder = createMissingMod(rawId, known);
    if (used.has(placeholder.uid)) return;
    used.add(placeholder.uid);
    out.missing[placeholder.uid] = placeholder;
    out.uids.push(placeholder.uid);
    return;
  }
  const chosen = pickPreferredMod(candidates.filter((m) => !used.has(m.uid)));
  if (!chosen) return; // Duplicate entry, every installed copy is already listed
  used.add(chosen.uid);
  out.uids.push(chosen.uid);
}

/**
 * Maps package IDs from ModsConfig.xml, a profile or an import to installed mods. IDs that are not
 * installed keep their position as placeholders. `previous` only supplies names for them.
 */
export function resolveActiveIds(
  rawIds: string[],
  index: ModIndex,
  previous?: ModIndex,
): ResolvedList {
  const used = new Set<string>();
  const out: ResolvedList = { uids: [], missing: {} };
  for (const rawId of rawIds) {
    if (!rawId.trim()) continue;
    const known = previous
      ? (previous.modsByUid[`${MISSING_UID_PREFIX}${normalizePkgId(rawId)}`] ??
        findCandidates(rawId, previous)[0])
      : undefined;
    resolveInto(rawId, index, used, known, out);
  }
  return out;
}

/**
 * Carries a list of UIDs over to a new scan: installed mods stay, mods that disappeared become
 * placeholders, and placeholders whose mod is now installed become that mod.
 */
export function remapUids(
  uids: string[],
  previous: ModIndex,
  next: ModIndex,
): ResolvedList {
  const used = new Set(uids.filter((uid) => next.modsByUid[uid]));
  const out: ResolvedList = { uids: [], missing: {} };
  for (const uid of uids) {
    if (next.modsByUid[uid]) {
      out.uids.push(uid);
      continue;
    }
    const mod = previous.modsByUid[uid];
    if (mod) resolveInto(toConfigId(mod, previous), next, used, mod, out);
  }
  return out;
}
