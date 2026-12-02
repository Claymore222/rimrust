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

// --- Zero-Rate-Limit Local Workshop Catalog (RimSort SteamDB + Cached Steam API) ---

export interface WorkshopCatalogStatus {
  loaded: boolean;
  modCount: number;
  updatedAt: number | null;
  dbVersion: number | null;
}

export interface CatalogModDependency {
  id: string;
  name: string;
  isOfficialDlc: boolean;
}

export interface CatalogModEntry {
  workshopId: string;
  name: string;
  packageId: string | null;
  authors: string | null;
  gameVersions: string[];
  tags: string[];
  dependencies: CatalogModDependency[];
}

export interface CatalogSearchResponse {
  totalMatches: number;
  items: CatalogModEntry[];
}

export interface WorkshopRichDetails {
  workshopId: string;
  kind: WorkshopItemKind;
  title: string | null;
  description: string | null;
  previewUrl: string | null;
  fileSize: number | null;
  subscriptions: number | null;
  favorited: number | null;
  views: number | null;
  timeCreated: number | null;
  timeUpdated: number | null;
  supportedVersions: string[];
  requiredIds: string[];
  url: string;
}
