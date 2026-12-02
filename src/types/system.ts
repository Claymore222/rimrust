export interface ModProfile {
  id: string;
  name: string;
  description: string | null;
  activeIds: string[];
  createdAt: number;
  updatedAt: number;
}

export interface MissingModEntry {
  packageId: string;
  workshopId: string | null;
  name: string | null;
}

export type ImportSourceFormat = 'modsConfig' | 'rimpy' | 'unknown';

export interface ImportModListResult {
  activeIds: string[];
  missingMods: MissingModEntry[];
  sourceFormat: ImportSourceFormat;
}

export type LogEntryLevel = 'error' | 'warning';

export interface LogErrorEntry {
  level: LogEntryLevel;
  title: string;
  detail: string;
  lineNumber: number;
  matchedPackageId: string | null;
  matchedModName: string | null;
}

export interface LogAnalysisResult {
  logPath: string | null;
  exists: boolean;
  totalLines: number;
  errorCount: number;
  warningCount: number;
  entries: LogErrorEntry[];
}
