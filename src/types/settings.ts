import type { Language } from "../i18n";

export interface AppPaths {
  gameDir: string | null;
  localModsDir: string | null;
  workshopModsDir: string | null;
  configDir: string | null;
}

export interface PathExistence {
  gameDir: boolean;
  localModsDir: boolean;
  workshopModsDir: boolean;
  configDir: boolean;
}

export interface DetectedPaths {
  paths: AppPaths;
  steamRoot: string | null;
  gameVersion: string | null;
  exists: PathExistence;
}

export interface ModsConfigData {
  version: string;
  activeMods: string[];
  knownExpansions: string[];
}

export interface AppSettings {
  paths: AppPaths;
  useCommunityRules: boolean;
  launchArgs: string[];
  launchViaSteam: boolean;
  modColors: Record<string, string>;
  steamcmdPath?: string | null;
  /** null follows the system language. */
  language: Language | null;
}
