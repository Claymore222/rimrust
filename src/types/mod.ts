export type ModSource = 'official' | 'local' | 'workshop';

export interface ModDependency {
  packageId: string;
  displayName: string | null;
  steamWorkshopUrl: string | null;
  downloadUrl: string | null;
}

export interface ModParseWarning {
  code: string;
  message: string;
}

export interface ModMetadata {
  uid: string;
  packageId: string;
  name: string;
  author: string;
  description: string;
  path: string;
  source: ModSource;
  supportedVersions: string[];
  publishedFileId: string | null;
  previewImagePath: string | null;
  dependencies: ModDependency[];
  loadAfter: string[];
  loadBefore: string[];
  forceLoadAfter: string[];
  forceLoadBefore: string[];
  incompatibleWith: string[];
  warnings: ModParseWarning[];
  downloadedAt: number | null;
}

export interface ScanResult {
  mods: ModMetadata[];
  activeIds: string[];
  knownExpansions: string[];
  gameVersion: string;
}

export interface AppErrorPayload {
  code: string;
  message: string;
}
