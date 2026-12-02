// --- Save History Snapshots & Diff ---

export interface ModListSnapshot {
  id: string;
  timestamp: number;
  activeIds: string[];
  label: string | null;
}

export interface SnapshotDiff {
  added: string[];
  removed: string[];
  reorderedCount: number;
}

// --- Custom User Sorting Rules ---

export type UserRuleKind = 'loadAfter' | 'loadBefore' | 'loadTop' | 'loadBottom';

export interface UserSortRule {
  id: string;
  packageId: string;
  kind: UserRuleKind;
  targetPackageId: string | null;
  comment: string | null;
}

// --- Mod Config (Mod_*.xml) Cleaner ---

export interface ModConfigFileInfo {
  fileName: string;
  path: string;
  sizeBytes: number;
  modifiedAt: number | null;
  matchedModUid: string | null;
  matchedModName: string | null;
  matchedPackageId: string | null;
  isOrphan: boolean;
}

// --- todds DDS Texture Optimizer ---

export type ToddsPreset = 'high' | 'balanced' | 'fast';

export interface ToddsStatus {
  installed: boolean;
  executablePath: string | null;
}

export interface ToddsProgressEvent {
  running: boolean;
  mode: 'optimize' | 'clean';
  message: string;
  level: 'info' | 'warn' | 'error';
  done: boolean;
  success: boolean;
}
