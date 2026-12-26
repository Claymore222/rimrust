export type IssueSeverity = 'error' | 'warning';

export type IssueKind =
  | 'missingMod'
  | 'missingDependency'
  | 'incompatibleMod'
  | 'versionMismatch'
  | 'loadOrderViolation'
  | 'duplicatePackageId'
  | 'dependencyCycle';

export interface ModIssue {
  kind: IssueKind;
  severity: IssueSeverity;
  packageId: string;
  relatedPackageId: string | null;
  message: string;
}

export interface SortResult {
  sortedIds: string[];
  warnings: string[];
}

export interface CommunityRulesStatus {
  loaded: boolean;
  ruleCount: number;
  updatedAt: number | null;
}
