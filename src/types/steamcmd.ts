export interface SteamCmdStatus {
  installed: boolean;
  executablePath: string | null;
  stagingDir: string | null;
}

export type WorkshopItemKind = 'mod' | 'collection' | 'unknown';

export interface WorkshopItemDetectedEvent {
  workshopId: string;
  kind: WorkshopItemKind;
  title: string | null;
  url: string;
  requiredIds: string[];
}

export interface CollectionResolveResult {
  collectionId: string;
  title: string | null;
  itemIds: string[];
}

export type DownloadItemStatus =
  | 'queued'
  | 'downloading'
  | 'installing'
  | 'done'
  | 'error'
  | 'cancelled';

export interface DownloadProgressEvent {
  workshopId: string;
  status: DownloadItemStatus;
  percent: number | null;
  message: string;
}

export type SteamCmdLogLevel = 'info' | 'warn' | 'error';

export interface SteamCmdLogEvent {
  line: string;
  level: SteamCmdLogLevel;
}

export type UpdateCompatibility = 'compatible' | 'incompatible' | 'unknown';

export interface ModUpdateInfo {
  workshopId: string;
  modUid: string;
  packageId: string;
  modName: string;
  localUpdatedAt: number | null;
  remoteUpdatedAt: number;
  updateAvailable: boolean;
  localSupportedVersions: string[];
  remoteSupportedVersions: string[];
  compatibility: UpdateCompatibility;
  hasBackup: boolean;
  backupCreatedAt: number | null;
}
