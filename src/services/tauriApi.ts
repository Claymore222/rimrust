import { t, type Language } from "../i18n";
import { getVersion } from "@tauri-apps/api/app";
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { open, save } from "@tauri-apps/plugin-dialog";
import { openPath, openUrl, revealItemInDir } from "@tauri-apps/plugin-opener";
import { relaunch } from "@tauri-apps/plugin-process";
import { check, type Update } from "@tauri-apps/plugin-updater";
import type {
  ModConfigFileInfo,
  ModListSnapshot,
  ToddsPreset,
  ToddsProgressEvent,
  ToddsStatus,
  UserRuleKind,
  UserSortRule,
} from "../types/extras";
import type { AppErrorPayload, ScanResult } from "../types/mod";
import type {
  AppPaths,
  AppSettings,
  DetectedPaths,
  PathExistence,
} from "../types/settings";
import type {
  CatalogSearchResponse,
  CollectionResolveResult,
  DownloadProgressEvent,
  ModUpdateInfo,
  SteamCmdLogEvent,
  SteamCmdStatus,
  WorkshopCatalogStatus,
  WorkshopItemDetectedEvent,
  WorkshopRichDetails,
} from "../types/steamcmd";
import type {
  ImportModListResult,
  LogAnalysisResult,
  ModProfile,
} from "../types/system";
import type {
  CommunityRulesStatus,
  ModIssue,
  SortResult,
} from "../types/validation";

function isAppErrorPayload(err: unknown): err is AppErrorPayload {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    "message" in err &&
    typeof (err as AppErrorPayload).code === "string" &&
    typeof (err as AppErrorPayload).message === "string"
  );
}

export function formatError(err: unknown): string {
  if (isAppErrorPayload(err)) {
    return `[${err.code}] ${err.message}`;
  }
  if (err instanceof Error) {
    return err.message;
  }
  if (typeof err === "string") {
    try {
      const parsed = JSON.parse(err) as unknown;
      if (isAppErrorPayload(parsed)) {
        return `[${parsed.code}] ${parsed.message}`;
      }
    } catch {
      // Plain string error
    }
    return err;
  }
  return t("Beklenmeyen bir hata oluştu.");
}

export function getPreviewImageUrl(
  previewImagePath: string | null,
): string | null {
  if (!previewImagePath) return null;
  const encoded = encodeURIComponent(previewImagePath);
  const isWindows =
    typeof navigator !== "undefined" &&
    navigator.userAgent.includes("Windows");
  if (isWindows) {
    return `http://rimrust.localhost/preview?path=${encoded}`;
  }
  return `rimrust://localhost/preview?path=${encoded}`;
}

export async function detectPaths(): Promise<DetectedPaths> {
  return invoke<DetectedPaths>("detect_paths");
}

export async function inspectGameDir(gameDir: string): Promise<DetectedPaths> {
  return invoke<DetectedPaths>("inspect_game_dir", { gameDir });
}

export async function checkPathsExist(paths: AppPaths): Promise<PathExistence> {
  return invoke<PathExistence>("check_paths_exist", { paths });
}

/** Sets the language of the messages that the backend creates. */
export async function setLanguage(language: Language): Promise<void> {
  return await invoke<void>("set_language", { language });
}

export async function scanMods(paths: AppPaths): Promise<ScanResult> {
  return invoke<ScanResult>("scan_mods", { paths });
}

export async function deleteMod(modUid: string): Promise<string> {
  return invoke<string>("delete_mod", { modUid });
}

export async function saveModsConfig(activeIds: string[]): Promise<void> {
  return invoke<void>("save_mods_config", { activeIds });
}

export async function loadSettings(): Promise<AppSettings> {
  return invoke<AppSettings>("load_settings");
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  return invoke<void>("save_settings", { settings });
}

export async function validateMods(activeIds: string[]): Promise<ModIssue[]> {
  return invoke<ModIssue[]>("validate_mods", { activeIds });
}

export async function sortMods(
  activeIds: string[],
  useCommunityRules: boolean,
): Promise<SortResult> {
  return invoke<SortResult>("sort_mods", { activeIds, useCommunityRules });
}

export async function updateCommunityRules(): Promise<CommunityRulesStatus> {
  return invoke<CommunityRulesStatus>("update_community_rules");
}

export async function getCommunityRulesStatus(): Promise<CommunityRulesStatus> {
  return invoke<CommunityRulesStatus>("get_community_rules_status");
}

export async function pickDirectory(
  title: string,
  defaultPath?: string | null,
): Promise<string | null> {
  const result = await open({
    title,
    directory: true,
    multiple: false,
    defaultPath: defaultPath ?? undefined,
  });
  return typeof result === "string" ? result : null;
}

export async function openFolder(path: string): Promise<void> {
  await openPath(path);
}

export async function revealFolderItem(path: string): Promise<void> {
  await revealItemInDir(path);
}

export async function openExternalUrl(url: string): Promise<void> {
  await openUrl(url);
}

// --- Phase 4: Steam Workshop & SteamCMD Commands ---

export async function checkSteamCmdStatus(): Promise<SteamCmdStatus> {
  return invoke<SteamCmdStatus>("check_steamcmd_status");
}

export async function setupSteamCmd(): Promise<SteamCmdStatus> {
  return invoke<SteamCmdStatus>("setup_steamcmd");
}

export async function openWorkshopBrowser(
  initialUrl?: string | null,
): Promise<void> {
  return invoke<void>("open_workshop_browser", {
    initialUrl: initialUrl ?? null,
  });
}

export type WorkshopWebviewAction =
  | "back"
  | "forward"
  | "reload"
  | "home"
  | "navigate";

export async function syncWorkshopWebview(params: {
  x: number;
  y: number;
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
  visible: boolean;
  url?: string | null;
}): Promise<void> {
  return invoke<void>("sync_workshop_webview", {
    x: params.x,
    y: params.y,
    width: params.width,
    height: params.height,
    viewportWidth: params.viewportWidth,
    viewportHeight: params.viewportHeight,
    visible: params.visible,
    url: params.url ?? null,
  });
}

export async function workshopWebviewAction(
  action: WorkshopWebviewAction,
  url?: string | null,
): Promise<void> {
  return invoke<void>("workshop_webview_action", {
    action,
    url: url ?? null,
  });
}

export async function resolveCollection(
  input: string,
): Promise<CollectionResolveResult> {
  return invoke<CollectionResolveResult>("resolve_collection", { input });
}

export async function resolveWorkshopItem(
  input: string,
): Promise<WorkshopItemDetectedEvent> {
  return invoke<WorkshopItemDetectedEvent>("resolve_workshop_item", { input });
}

export async function enqueueWorkshopDownloads(
  workshopIds: string[],
): Promise<void> {
  return invoke<void>("enqueue_workshop_downloads", { workshopIds });
}

export async function cancelDownloads(): Promise<void> {
  return invoke<void>("cancel_downloads");
}

export async function checkSteamCmdUpdates(): Promise<ModUpdateInfo[]> {
  return invoke<ModUpdateInfo[]>("check_steamcmd_updates");
}

export async function rollbackModUpdate(workshopId: string): Promise<string> {
  return invoke<string>("rollback_mod_update", { workshopId });
}

// --- Zero-Rate-Limit Local Workshop Catalog ---

export async function getWorkshopCatalogStatus(): Promise<WorkshopCatalogStatus> {
  return invoke<WorkshopCatalogStatus>("get_workshop_catalog_status");
}

export async function updateWorkshopCatalog(): Promise<WorkshopCatalogStatus> {
  return invoke<WorkshopCatalogStatus>("update_workshop_catalog");
}

export async function searchWorkshopCatalog(params: {
  query: string;
  version?: string | null;
  tag?: string | null;
  limit?: number | null;
  offset?: number | null;
}): Promise<CatalogSearchResponse> {
  return invoke<CatalogSearchResponse>("search_workshop_catalog", {
    query: params.query,
    version: params.version ?? null,
    tag: params.tag ?? null,
    limit: params.limit ?? null,
    offset: params.offset ?? null,
  });
}

export async function getWorkshopItemDetails(
  workshopId: string,
): Promise<WorkshopRichDetails> {
  return invoke<WorkshopRichDetails>("get_workshop_item_details", {
    workshopId,
  });
}

// --- Phase 4: Backend Event Subscriptions ---

export async function onWorkshopItemDetected(
  callback: (event: WorkshopItemDetectedEvent) => void,
): Promise<UnlistenFn> {
  return listen<WorkshopItemDetectedEvent>(
    "workshop://item-detected",
    (event) => callback(event.payload),
  );
}

export async function onWorkshopUrlChanged(
  callback: (url: string) => void,
): Promise<UnlistenFn> {
  return listen<{ url: string }>("workshop://url-changed", (event) =>
    callback(event.payload.url),
  );
}

export async function onSteamCmdProgress(
  callback: (event: DownloadProgressEvent) => void,
): Promise<UnlistenFn> {
  return listen<DownloadProgressEvent>("steamcmd://progress", (event) =>
    callback(event.payload),
  );
}

export async function onSteamCmdLog(
  callback: (event: SteamCmdLogEvent) => void,
): Promise<UnlistenFn> {
  return listen<SteamCmdLogEvent>("steamcmd://log", (event) =>
    callback(event.payload),
  );
}

// --- Phase 5: Profiles, Import/Export, Launcher & Log Analyzer ---

export async function listProfiles(): Promise<ModProfile[]> {
  return invoke<ModProfile[]>("list_profiles");
}

export async function saveProfile(params: {
  id?: string | null;
  name: string;
  description?: string | null;
  activeIds: string[];
}): Promise<ModProfile> {
  return invoke<ModProfile>("save_profile", {
    id: params.id ?? null,
    name: params.name,
    description: params.description ?? null,
    activeIds: params.activeIds,
  });
}

export async function deleteProfile(id: string): Promise<void> {
  return invoke<void>("delete_profile", { id });
}

export async function importModList(
  filePath: string,
): Promise<ImportModListResult> {
  return invoke<ImportModListResult>("import_mod_list", { filePath });
}

export async function exportModListXml(
  filePath: string,
  activeIds: string[],
): Promise<void> {
  return invoke<void>("export_mod_list_xml", { filePath, activeIds });
}

export async function formatModListText(
  activeIds: string[],
  format: "text" | "markdown",
): Promise<string> {
  return invoke<string>("format_mod_list_text", { activeIds, format });
}

export async function launchGame(
  args?: string[] | null,
  viaSteam?: boolean | null,
): Promise<void> {
  return invoke<void>("launch_game", {
    args: args ?? null,
    viaSteam: viaSteam ?? null,
  });
}

export async function analyzePlayerLog(
  customPath?: string | null,
): Promise<LogAnalysisResult> {
  return invoke<LogAnalysisResult>("analyze_player_log", {
    customPath: customPath ?? null,
  });
}

export async function pickXmlFile(): Promise<string | null> {
  const result = await open({
    title: t("RimPy / RimSort / ModsConfig XML Seç"),
    multiple: false,
    directory: false,
    filters: [{ name: t("XML Mod Listesi"), extensions: ["xml"] }],
  });
  return typeof result === "string" ? result : null;
}

export async function saveXmlFile(
  defaultName = "RimRust_ModList.xml",
): Promise<string | null> {
  const result = await save({
    title: t("Mod Listesini XML Olarak Kaydet"),
    defaultPath: defaultName,
    filters: [{ name: t("XML Mod Listesi"), extensions: ["xml"] }],
  });
  return typeof result === "string" ? result : null;
}

export async function pickLogFile(): Promise<string | null> {
  const result = await open({
    title: t("Player.log Dosyası Seç"),
    multiple: false,
    directory: false,
    filters: [{ name: t("Log Dosyaları"), extensions: ["log", "txt"] }],
  });
  return typeof result === "string" ? result : null;
}

export async function pickSteamCmdFile(
  defaultPath?: string | null,
): Promise<string | null> {
  const isWindows =
    typeof navigator !== "undefined" &&
    navigator.userAgent.includes("Windows");
  const result = await open({
    title: t("Mevcut SteamCMD Çalıştırılabilir Dosyasını Seç"),
    multiple: false,
    directory: false,
    defaultPath: defaultPath ?? undefined,
    filters: isWindows
      ? [{ name: "SteamCMD (steamcmd.exe)", extensions: ["exe"] }]
      : [{ name: "SteamCMD (steamcmd.sh)", extensions: ["sh"] }],
  });
  return typeof result === "string" ? result : null;
}

// --- Wave 1: .rws Save Importer, Save History & Custom User Sort Rules ---

export async function getSavesDir(): Promise<string | null> {
  return invoke<string | null>("get_saves_dir");
}

export async function pickSaveFile(
  defaultDir?: string | null,
): Promise<string | null> {
  const result = await open({
    title: t("RimWorld Save (.rws) Seç"),
    multiple: false,
    directory: false,
    defaultPath: defaultDir ?? undefined,
    filters: [{ name: "RimWorld Save (.rws)", extensions: ["rws"] }],
  });
  return typeof result === "string" ? result : null;
}

export async function listModHistory(): Promise<ModListSnapshot[]> {
  return invoke<ModListSnapshot[]>("list_mod_history");
}

export async function deleteModHistoryEntry(id: string): Promise<void> {
  return invoke<void>("delete_mod_history_entry", { id });
}

export async function listUserRules(): Promise<UserSortRule[]> {
  return invoke<UserSortRule[]>("list_user_rules");
}

export async function saveUserRule(params: {
  packageId: string;
  kind: UserRuleKind;
  targetPackageId?: string | null;
  comment?: string | null;
}): Promise<UserSortRule[]> {
  return invoke<UserSortRule[]>("save_user_rule", {
    packageId: params.packageId,
    kind: params.kind,
    targetPackageId: params.targetPackageId ?? null,
    comment: params.comment ?? null,
  });
}

export async function deleteUserRule(id: string): Promise<UserSortRule[]> {
  return invoke<UserSortRule[]>("delete_user_rule", { id });
}

// --- Wave 2: Mod Config Cleaner & todds DDS Optimizer ---

export async function scanModConfigs(): Promise<ModConfigFileInfo[]> {
  return invoke<ModConfigFileInfo[]>("scan_mod_configs");
}

export async function deleteModConfigs(fileNames: string[]): Promise<number> {
  return invoke<number>("delete_mod_configs", { fileNames });
}

export async function checkToddsStatus(): Promise<ToddsStatus> {
  return invoke<ToddsStatus>("check_todds_status");
}

export async function setupTodds(): Promise<ToddsStatus> {
  return invoke<ToddsStatus>("setup_todds");
}

export async function runToddsOptimize(
  scope: "active" | "all",
  preset: ToddsPreset,
): Promise<void> {
  return invoke<void>("run_todds_optimize", { scope, preset });
}

export async function runToddsClean(scope: "active" | "all"): Promise<void> {
  return invoke<void>("run_todds_clean", { scope });
}

export async function cancelTodds(): Promise<void> {
  return invoke<void>("cancel_todds");
}

export async function onToddsProgress(
  callback: (event: ToddsProgressEvent) => void,
): Promise<UnlistenFn> {
  return listen<ToddsProgressEvent>("todds://progress", (event) =>
    callback(event.payload),
  );
}

// --- In-App Auto-Updater (Tauri Updater + Process Plugins) ---

export interface AppUpdateAvailable {
  version: string;
  currentVersion: string;
  date: string | null;
  body: string | null;
}

export type AppUpdateDownloadEvent =
  | { event: "Started"; contentLength: number | null }
  | { event: "Progress"; chunkLength: number }
  | { event: "Finished" };

let pendingUpdateHandle: Update | null = null;

export async function getAppVersion(): Promise<string> {
  try {
    return await getVersion();
  } catch {
    return "0.1.0";
  }
}

export async function checkAppUpdate(): Promise<AppUpdateAvailable | null> {
  if (pendingUpdateHandle) {
    const prev = pendingUpdateHandle;
    pendingUpdateHandle = null;
    await prev.close().catch(() => {
      // Ignore cleanup error
    });
  }

  const update = await check();
  if (!update) {
    return null;
  }

  pendingUpdateHandle = update;
  return {
    version: update.version,
    currentVersion: update.currentVersion,
    date: update.date ?? null,
    body: update.body ?? null,
  };
}

export async function downloadAndInstallAppUpdate(
  onProgress: (ev: AppUpdateDownloadEvent) => void,
): Promise<void> {
  if (!pendingUpdateHandle) {
    const update = await check();
    if (!update) {
      throw new Error(t("İndirilebilir yeni bir güncelleme bulunamadı."));
    }
    pendingUpdateHandle = update;
  }

  const handle = pendingUpdateHandle;
  await handle.downloadAndInstall((event) => {
    if (event.event === "Started") {
      onProgress({
        event: "Started",
        contentLength: event.data.contentLength ?? null,
      });
    } else if (event.event === "Progress") {
      onProgress({
        event: "Progress",
        chunkLength: event.data.chunkLength,
      });
    } else if (event.event === "Finished") {
      onProgress({ event: "Finished" });
    }
  });

  pendingUpdateHandle = null;
  await relaunch();
}
