import { getLocale, t, type MessageKey } from "../i18n";
import type { ModMetadata, ModSource } from "../types/mod";
import type { ModIssue } from "../types/validation";

export const CORE_PACKAGE_ID = "ludeon.rimworld";

export const OFFICIAL_EXPANSION_IDS = new Set<string>([
  "ludeon.rimworld",
  "ludeon.rimworld.royalty",
  "ludeon.rimworld.ideology",
  "ludeon.rimworld.biotech",
  "ludeon.rimworld.anomaly",
  "ludeon.rimworld.odyssey",
]);

export interface ModTagColor {
  id: string;
  label: MessageKey;
  hex: string;
}

export const MOD_TAG_COLORS: ModTagColor[] = [
  { id: "amber", label: "Altın (Çekirdek)", hex: "#f59e0b" },
  { id: "emerald", label: "Zümrüt (İçerik)", hex: "#10b981" },
  { id: "sky", label: "Mavi (Arayüz / QoL)", hex: "#38bdf8" },
  { id: "violet", label: "Mor (Kütüphane)", hex: "#a78bfa" },
  { id: "rose", label: "Kırmızı (Dikkat)", hex: "#fb7185" },
  { id: "orange", label: "Turuncu (Test)", hex: "#fb923c" },
];

export function normalizePkgId(id: string): string {
  return id.trim().toLowerCase();
}

/**
 * Extracts major.minor (e.g. "1.5.4104 rev4" -> "1.5").
 */
export function normalizeVersion(version: string): string {
  const trimmed = version.trim();
  if (!trimmed) return "";
  const match = trimmed.match(/^v?(\d+\.\d+)/i);
  return match ? match[1] : trimmed;
}

function parseVersionParts(version: string): [number, number] {
  const norm = normalizeVersion(version);
  const match = norm.match(/^(\d+)\.(\d+)/);
  if (!match) return [0, 0];
  return [Number(match[1]), Number(match[2])];
}

/**
 * Returns versions ordered from newest to oldest, optionally capped to `limit` items.
 */
export function getNewestVersions(
  versions: string[],
  limit?: number,
): string[] {
  const sorted = [...versions].sort((a, b) => {
    const [aMaj, aMin] = parseVersionParts(a);
    const [bMaj, bMin] = parseVersionParts(b);
    if (bMaj !== aMaj) return bMaj - aMaj;
    if (bMin !== aMin) return bMin - aMin;
    return b.localeCompare(a);
  });
  return limit !== undefined ? sorted.slice(0, limit) : sorted;
}

export function isVersionCompatible(
  supportedVersions: string[],
  gameVersion: string,
): boolean {
  const target = normalizeVersion(gameVersion);
  if (!target || supportedVersions.length === 0) return true;
  return supportedVersions.some((v) => normalizeVersion(v) === target);
}

export function getSourceLabel(source: ModSource, packageId?: string): string {
  if (source === "official") {
    return packageId && normalizePkgId(packageId) === CORE_PACKAGE_ID
      ? "Core"
      : "DLC";
  }
  if (source === "local") return "Local";
  return "Steam";
}

export function getWorkshopUrl(publishedFileId: string): string {
  return `https://steamcommunity.com/sharedfiles/filedetails/?id=${encodeURIComponent(publishedFileId)}`;
}

export function extractWorkshopIdFromUrl(
  url: string | null | undefined,
): string | null {
  if (!url) return null;
  const queryMatch = url.match(/[?&]id=(\d+)/i);
  if (queryMatch) return queryMatch[1];
  const communityMatch = url.match(/CommunityFilePage\/(\d+)/i);
  if (communityMatch) return communityMatch[1];
  return null;
}

export function getTurkishTranslationSearchUrl(modName: string): string {
  // Strip noisy version tags like [1.5], [1.6], (1.5), [1.4/1.5] for cleaner Workshop search results
  const cleaned = modName
    .replace(/\[(?:\d+\.\d+[^\]]*|continued|fork|temp|updated?)\]/gi, " ")
    .replace(/\((?:\d+\.\d+[^)]*)\)/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  const baseQuery = cleaned || modName.trim();
  return `https://steamcommunity.com/workshop/browse/?appid=294100&searchtext=${encodeURIComponent(`${baseQuery} Turkish`)}`;
}

/**
 * Picks the preferred mod copy when multiple copies share a packageId.
 * Priority: local > workshop > official (official is naturally unique for Ludeon mods).
 */
export function pickPreferredMod(candidates: ModMetadata[]): ModMetadata | null {
  if (candidates.length === 0) return null;
  if (candidates.length === 1) return candidates[0];
  const rank: Record<ModSource, number> = {
    local: 0,
    workshop: 1,
    official: 2,
  };
  return [...candidates].sort((a, b) => rank[a.source] - rank[b.source])[0];
}

export function getIssuesForMod(
  mod: ModMetadata,
  issuesByPkgId: Map<string, ModIssue[]>,
): ModIssue[] {
  return issuesByPkgId.get(normalizePkgId(mod.packageId)) ?? [];
}

export function formatRelativeTimestamp(epochSeconds: number | null): string {
  if (!epochSeconds) return t("Hiç güncellenmedi");
  const ms = epochSeconds > 1e12 ? epochSeconds : epochSeconds * 1000;
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return t("Az önce");
  if (diffSec < 3600) return t("{0} dk önce", Math.floor(diffSec / 60));
  if (diffSec < 86400) return t("{0} sa önce", Math.floor(diffSec / 3600));
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return t("{0} gün önce", days);
  return new Date(ms).toLocaleDateString(getLocale());
}
