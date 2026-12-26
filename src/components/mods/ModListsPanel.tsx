import { useT } from "../../i18n";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  pointerWithin,
  rectIntersection,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  FilterX,
  Search,
  X,
} from "lucide-react";
import type { MouseEvent, RefObject } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useModStore, type VersionFilter } from "../../store/useModStore";
import { useSettingsStore } from "../../store/useSettingsStore";
import type { ModMetadata, ModSource } from "../../types/mod";
import type { ModIssue } from "../../types/validation";
import {
  MOD_TAG_COLORS,
  isVersionCompatible,
  normalizePkgId,
} from "../../utils/modUtils";
import {
  ModContextMenu,
  type ContextMenuState,
} from "./ModContextMenu";
import { MOD_ROW_HEIGHT, ModRow } from "./ModRow";

interface ModListsPanelProps {
  inactiveSearchRef: RefObject<HTMLInputElement | null>;
}

const CONTAINER_INACTIVE = "container-inactive";
const CONTAINER_ACTIVE = "container-active";

const dualPaneCollision: CollisionDetection = (args) => {
  const sourceList = args.active.data.current?.list as
    | "active"
    | "inactive"
    | undefined;

  const pointerHits = pointerWithin(args);

  if (pointerHits.length > 0) {
    const inactiveContainer = pointerHits.find(
      (c) => c.id === CONTAINER_INACTIVE,
    );
    const activeContainer = pointerHits.find((c) => c.id === CONTAINER_ACTIVE);

    // Dragging active -> inactive: drop anywhere on the Inactive column
    if (sourceList === "active" && inactiveContainer) {
      return [inactiveContainer];
    }

    // Dragging inactive -> active: insert at hovered active row, or append via container
    if (sourceList === "inactive" && activeContainer) {
      const hoveredActiveRow = pointerHits.find(
        (c) =>
          c.id !== CONTAINER_ACTIVE &&
          c.id !== CONTAINER_INACTIVE &&
          c.data?.droppableContainer?.data?.current?.list === "active",
      );
      return hoveredActiveRow ? [hoveredActiveRow] : [activeContainer];
    }

    // Reordering within active column: prefer hovered active row, else closest active row
    if (sourceList === "active" && activeContainer) {
      const hoveredActiveRow = pointerHits.find(
        (c) =>
          c.id !== CONTAINER_ACTIVE &&
          c.id !== CONTAINER_INACTIVE &&
          c.data?.droppableContainer?.data?.current?.list === "active",
      );
      if (hoveredActiveRow) return [hoveredActiveRow];

      const activeRowContainers = args.droppableContainers.filter(
        (dc) => dc.data.current?.list === "active" && dc.id !== CONTAINER_ACTIVE,
      );
      if (activeRowContainers.length > 0) {
        const closestActive = closestCenter({
          ...args,
          droppableContainers: activeRowContainers,
        });
        if (closestActive.length > 0) return closestActive;
      }
      return [activeContainer];
    }

    const itemHit = pointerHits.find(
      (c) => c.id !== CONTAINER_ACTIVE && c.id !== CONTAINER_INACTIVE,
    );
    return itemHit ? [itemHit] : pointerHits;
  }

  return rectIntersection(args);
};

interface DraggableInactiveRowProps {
  mod: ModMetadata;
  isSelected: boolean;
  isPrimarySelected: boolean;
  colorHex: string | null;
  gameVersion: string;
  issues: ModIssue[];
  onClick: (e: MouseEvent<HTMLDivElement>) => void;
  onDoubleClick: (e: MouseEvent<HTMLDivElement>) => void;
  onContextMenu: (e: MouseEvent<HTMLDivElement>) => void;
}

function DraggableInactiveRow({
  mod,
  isSelected,
  isPrimarySelected,
  colorHex,
  gameVersion,
  issues,
  onClick,
  onDoubleClick,
  onContextMenu,
}: DraggableInactiveRowProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: mod.uid,
    data: { list: "inactive", uid: mod.uid },
  });

  return (
    <ModRow
      mod={mod}
      listType="inactive"
      isSelected={isSelected}
      isPrimarySelected={isPrimarySelected}
      colorHex={colorHex}
      gameVersion={gameVersion}
      issues={issues}
      isDragging={isDragging}
      dragRef={setNodeRef}
      dragAttributes={attributes}
      dragListeners={listeners}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    />
  );
}

interface SortableActiveRowProps {
  mod: ModMetadata;
  loadIndex: number;
  isSelected: boolean;
  isPrimarySelected: boolean;
  colorHex: string | null;
  gameVersion: string;
  issues: ModIssue[];
  onClick: (e: MouseEvent<HTMLDivElement>) => void;
  onDoubleClick: (e: MouseEvent<HTMLDivElement>) => void;
  onContextMenu: (e: MouseEvent<HTMLDivElement>) => void;
}

function SortableActiveRow({
  mod,
  loadIndex,
  isSelected,
  isPrimarySelected,
  colorHex,
  gameVersion,
  issues,
  onClick,
  onDoubleClick,
  onContextMenu,
}: SortableActiveRowProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: mod.uid,
    data: { list: "active", uid: mod.uid },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  return (
    <ModRow
      mod={mod}
      listType="active"
      loadIndex={loadIndex}
      isSelected={isSelected}
      isPrimarySelected={isPrimarySelected}
      colorHex={colorHex}
      gameVersion={gameVersion}
      issues={issues}
      isDragging={isDragging}
      style={style}
      dragRef={setNodeRef}
      dragAttributes={attributes}
      dragListeners={listeners}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    />
  );
}

export function ModListsPanel({ inactiveSearchRef }: ModListsPanelProps) {
  const t = useT();
  const mods = useModStore((s) => s.mods);
  const modsByUid = useModStore((s) => s.modsByUid);
  const activeUids = useModStore((s) => s.activeUids);
  const gameVersion = useModStore((s) => s.gameVersion);
  const selectedUid = useModStore((s) => s.selectedUid);
  const selectedUids = useModStore((s) => s.selectedUids);
  const issues = useModStore((s) => s.issues);
  const focusRequest = useModStore((s) => s.focusRequest);

  const searchInactive = useModStore((s) => s.searchInactive);
  const searchActive = useModStore((s) => s.searchActive);
  const sourceFilter = useModStore((s) => s.sourceFilter);
  const versionFilter = useModStore((s) => s.versionFilter);
  const colorFilter = useModStore((s) => s.colorFilter);

  const setSearchInactive = useModStore((s) => s.setSearchInactive);
  const setSearchActive = useModStore((s) => s.setSearchActive);
  const setSourceFilter = useModStore((s) => s.setSourceFilter);
  const setVersionFilter = useModStore((s) => s.setVersionFilter);
  const setColorFilter = useModStore((s) => s.setColorFilter);
  const clearFilters = useModStore((s) => s.clearFilters);

  const handleRowClick = useModStore((s) => s.handleRowClick);
  const toggleUid = useModStore((s) => s.toggleUid);
  const activateUids = useModStore((s) => s.activateUids);
  const deactivateUids = useModStore((s) => s.deactivateUids);
  const reorderActive = useModStore((s) => s.reorderActive);

  const modColors = useSettingsStore((s) => s.settings.modColors);

  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [draggingFrom, setDraggingFrom] = useState<"active" | "inactive" | null>(
    null,
  );
  const [overList, setOverList] = useState<"active" | "inactive" | null>(null);
  const [contextMenu, setContextMenu] = useState<ContextMenuState | null>(null);

  const inactiveScrollRef = useRef<HTMLDivElement>(null);
  const activeScrollRef = useRef<HTMLDivElement>(null);

  const activeSet = useMemo(() => new Set(activeUids), [activeUids]);

  const activeIndexByUid = useMemo(() => {
    const map = new Map<string, number>();
    activeUids.forEach((uid, i) => map.set(uid, i));
    return map;
  }, [activeUids]);

  const issuesByPkgId = useMemo(() => {
    const map = new Map<string, ModIssue[]>();
    for (const issue of issues) {
      const pkg = normalizePkgId(issue.packageId);
      const list = map.get(pkg);
      if (list) list.push(issue);
      else map.set(pkg, [issue]);
    }
    return map;
  }, [issues]);

  const matchesSharedFilters = useCallback(
    (mod: ModMetadata) => {
      if (mod.isMissing && (sourceFilter !== "all" || versionFilter !== "all")) {
        return false;
      }
      if (sourceFilter !== "all" && mod.source !== sourceFilter) return false;
      if (versionFilter !== "all") {
        const compat = isVersionCompatible(mod.supportedVersions, gameVersion);
        if (versionFilter === "compatible" && !compat) return false;
        if (versionFilter === "incompatible" && compat) return false;
      }
      if (colorFilter) {
        const assigned = modColors[normalizePkgId(mod.packageId)] ?? null;
        if (assigned !== colorFilter) return false;
      }
      return true;
    },
    [sourceFilter, versionFilter, colorFilter, gameVersion, modColors],
  );

  const allInactiveMods = useMemo(() => {
    return mods
      .filter((m) => !activeSet.has(m.uid))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
  }, [mods, activeSet]);

  const filteredInactiveUids = useMemo(() => {
    const q = searchInactive.trim().toLowerCase();
    return allInactiveMods
      .filter((mod) => {
        if (!matchesSharedFilters(mod)) return false;
        if (!q) return true;
        return (
          mod.name.toLowerCase().includes(q) ||
          mod.packageId.toLowerCase().includes(q) ||
          mod.author.toLowerCase().includes(q)
        );
      })
      .map((m) => m.uid);
  }, [allInactiveMods, searchInactive, matchesSharedFilters]);

  const filteredActiveUids = useMemo(() => {
    const q = searchActive.trim().toLowerCase();
    return activeUids.filter((uid) => {
      const mod = modsByUid[uid];
      if (!mod) return false;
      if (!matchesSharedFilters(mod)) return false;
      if (!q) return true;
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.packageId.toLowerCase().includes(q) ||
        mod.author.toLowerCase().includes(q)
      );
    });
  }, [activeUids, modsByUid, searchActive, matchesSharedFilters]);

  const inactiveVirtualizer = useVirtualizer({
    count: filteredInactiveUids.length,
    getScrollElement: () => inactiveScrollRef.current,
    estimateSize: () => MOD_ROW_HEIGHT,
    overscan: 12,
    getItemKey: (index) => filteredInactiveUids[index],
  });

  const activeVirtualizer = useVirtualizer({
    count: filteredActiveUids.length,
    getScrollElement: () => activeScrollRef.current,
    estimateSize: () => MOD_ROW_HEIGHT,
    overscan: 12,
    getItemKey: (index) => filteredActiveUids[index],
  });

  // Scroll to focused mod when triggered from IssuesDrawer or DetailsPanel
  useEffect(() => {
    if (!focusRequest) return;
    const { uid } = focusRequest;
    const activeIdx = filteredActiveUids.indexOf(uid);
    if (activeIdx !== -1) {
      activeVirtualizer.scrollToIndex(activeIdx, { align: "center" });
      return;
    }
    const inactiveIdx = filteredInactiveUids.indexOf(uid);
    if (inactiveIdx !== -1) {
      inactiveVirtualizer.scrollToIndex(inactiveIdx, { align: "center" });
    }
  }, [
    focusRequest,
    filteredActiveUids,
    filteredInactiveUids,
    activeVirtualizer,
    inactiveVirtualizer,
  ]);

  const { setNodeRef: setInactiveDropRef, isOver: isOverInactive } = useDroppable(
    {
      id: CONTAINER_INACTIVE,
      data: { list: "inactive" },
    },
  );

  const { setNodeRef: setActiveDropRef, isOver: isOverActive } = useDroppable({
    id: CONTAINER_ACTIVE,
    data: { list: "active" },
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const getDraggedUids = useCallback(
    (uid: string, list: "active" | "inactive"): string[] => {
      if (selectedUids.has(uid) && selectedUids.size > 1) {
        if (list === "active") {
          return activeUids.filter((id) => selectedUids.has(id));
        }
        return filteredInactiveUids.filter((id) => selectedUids.has(id));
      }
      return [uid];
    },
    [selectedUids, activeUids, filteredInactiveUids],
  );

  const handleDragStart = (event: DragStartEvent) => {
    const uid = String(event.active.id);
    const list =
      (event.active.data.current?.list as "active" | "inactive" | undefined) ??
      (activeSet.has(uid) ? "active" : "inactive");
    setDraggingUid(uid);
    setDraggingFrom(list);
    setOverList(null);
    setContextMenu(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    if (!over) {
      setOverList(null);
      return;
    }
    const overId = String(over.id);
    const targetList: "active" | "inactive" =
      overId === CONTAINER_ACTIVE
        ? "active"
        : overId === CONTAINER_INACTIVE
          ? "inactive"
          : (over.data.current?.list as "active" | "inactive" | undefined) ??
            (activeSet.has(overId) ? "active" : "inactive");
    setOverList(targetList);
  };

  const handleDragCancel = () => {
    setDraggingUid(null);
    setDraggingFrom(null);
    setOverList(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    const sourceList = draggingFrom;
    setDraggingUid(null);
    setDraggingFrom(null);
    setOverList(null);

    if (!over || !sourceList) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const targetList: "active" | "inactive" =
      overId === CONTAINER_ACTIVE
        ? "active"
        : overId === CONTAINER_INACTIVE
          ? "inactive"
          : (over.data.current?.list as "active" | "inactive" | undefined) ??
            (activeSet.has(overId) ? "active" : "inactive");

    if (sourceList === "inactive" && targetList === "active") {
      const uidsToActivate = getDraggedUids(activeId, "inactive");
      const targetIndex =
        overId !== CONTAINER_ACTIVE ? activeIndexByUid.get(overId) : undefined;
      activateUids(uidsToActivate, targetIndex);
      return;
    }

    if (sourceList === "active" && targetList === "inactive") {
      const uidsToDeactivate = getDraggedUids(activeId, "active");
      deactivateUids(uidsToDeactivate);
      return;
    }

    if (sourceList === "active" && targetList === "active") {
      if (activeId === overId || overId === CONTAINER_ACTIVE) return;
      const fromIdx = activeIndexByUid.get(activeId);
      const toIdx = activeIndexByUid.get(overId);
      if (fromIdx !== undefined && toIdx !== undefined && fromIdx !== toIdx) {
        reorderActive(fromIdx, toIdx);
      }
    }
  };

  // Bulk move buttons helpers
  const selectedInactiveUids = useMemo(
    () => filteredInactiveUids.filter((uid) => selectedUids.has(uid)),
    [filteredInactiveUids, selectedUids],
  );
  const selectedActiveUids = useMemo(
    () => activeUids.filter((uid) => selectedUids.has(uid)),
    [activeUids, selectedUids],
  );

  const singleSelectedActiveIndex =
    selectedActiveUids.length === 1
      ? activeIndexByUid.get(selectedActiveUids[0]) ?? -1
      : -1;

  const hasAnyFilter =
    Boolean(searchInactive) ||
    Boolean(searchActive) ||
    sourceFilter !== "all" ||
    versionFilter !== "all" ||
    Boolean(colorFilter);

  const draggingMod = draggingUid ? modsByUid[draggingUid] ?? null : null;
  const draggingOverlayCount =
    draggingUid && draggingFrom
      ? getDraggedUids(draggingUid, draggingFrom).length
      : 1;

  const openContextMenu = useCallback(
    (e: MouseEvent<HTMLDivElement>, mod: ModMetadata, isActive: boolean) => {
      e.preventDefault();
      if (!selectedUids.has(mod.uid)) {
        useModStore.getState().selectMod(mod.uid);
      }
      setContextMenu({
        mod,
        isActive,
        x: e.clientX,
        y: e.clientY,
      });
    },
    [selectedUids],
  );

  return (
    <section className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#111116] overflow-hidden">
      {/* Calm Low-Profile Filter Bar */}
      <div className="shrink-0 px-3 py-1.5 bg-[#131318] border-b border-zinc-800/70 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Source Filter */}
          <div
            role="group"
            aria-label={t("Kaynak filtresi")}
            className="flex items-center gap-0.5"
          >
            {(
              [
                { id: "all", label: t("Tümü") },
                { id: "official", label: t("Resmi") },
                { id: "local", label: t("Yerel") },
                { id: "workshop", label: "Steam" },
              ] as { id: "all" | ModSource; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSourceFilter(opt.id)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  sourceFilter === opt.id
                    ? "bg-zinc-800 text-zinc-100 font-medium"
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="h-3 w-px bg-zinc-800/80" />

          {/* Compatibility Filter */}
          <div
            role="group"
            aria-label={t("Sürüm uyumluluğu filtresi")}
            className="flex items-center gap-0.5"
          >
            {(
              [
                { id: "all", label: t("Tüm Sürümler") },
                { id: "compatible", label: t("Uyumlu") },
                { id: "incompatible", label: t("Uyumsuz") },
              ] as { id: VersionFilter; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setVersionFilter(opt.id)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  versionFilter === opt.id
                    ? "bg-zinc-800 text-zinc-100 font-medium"
                    : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <span className="h-3 w-px bg-zinc-800/80" />

          {/* Color Tag Filter */}
          <div className="flex items-center gap-1.5">
            {MOD_TAG_COLORS.map((c) => {
              const active = colorFilter === c.hex;
              return (
                <button
                  key={c.id}
                  type="button"
                  title={t("Renk filtresi: {0}", t(c.label))}
                  aria-label={t("Renk filtresi: {0}", t(c.label))}
                  onClick={() => setColorFilter(active ? null : c.hex)}
                  style={{ backgroundColor: c.hex }}
                  className={`w-3 h-3 rounded-full transition-all hover:scale-110 ${
                    active
                      ? "ring-2 ring-zinc-200 ring-offset-1 ring-offset-[#131318] scale-110 opacity-100"
                      : "opacity-45 hover:opacity-85"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={clearFilters}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 transition-colors"
          >
            <FilterX className="w-3 h-3" />
            <span>{t("Temizle")}</span>
          </button>
        )}
      </div>

      {/* Dual Pane + Middle Action Rail */}
      <DndContext
        sensors={sensors}
        collisionDetection={dualPaneCollision}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <div className="flex-1 min-h-0 flex overflow-hidden">
          {/* LEFT PANE: INACTIVE MODS — stable droppable ref on entire column */}
          <div
            ref={setInactiveDropRef}
            className={`flex-1 min-w-0 flex flex-col border-r border-zinc-800/70 transition-colors ${
              draggingFrom === "active" &&
              (isOverInactive || overList === "inactive")
                ? "bg-rose-500/[0.06] ring-1 ring-inset ring-rose-500/35"
                : ""
            }`}
          >
            <div className="shrink-0 px-2.5 py-2 bg-[#131318]/60 border-b border-zinc-800/70 space-y-1.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    {t("Pasif Modlar")}
                  </h2>
                  {draggingFrom === "active" && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                        isOverInactive || overList === "inactive"
                          ? "bg-rose-500/20 text-rose-200"
                          : "bg-zinc-800/70 text-zinc-400"
                      }`}
                    >
                      {t("Buraya bırak → Pasif Yap")}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-mono text-zinc-500 shrink-0">
                  {filteredInactiveUids.length === allInactiveMods.length
                    ? allInactiveMods.length
                    : `${filteredInactiveUids.length} / ${allInactiveMods.length}`}
                </span>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={inactiveSearchRef}
                  type="text"
                  value={searchInactive}
                  onChange={(e) => setSearchInactive(e.target.value)}
                  placeholder={t("Pasif modlarda ara... (Ctrl+F)")}
                  className="w-full h-7 pl-8 pr-6 rounded-md bg-[#0e0e12] border border-zinc-800/70 focus:border-zinc-700 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
                />
                {searchInactive && (
                  <button
                    type="button"
                    onClick={() => setSearchInactive("")}
                    aria-label={t("Aramayı temizle")}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div
              ref={inactiveScrollRef}
              role="listbox"
              aria-label={t("Pasif modlar listesi")}
              aria-multiselectable="true"
              className="flex-1 min-h-0 overflow-y-auto relative"
            >
              {filteredInactiveUids.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center p-6 text-center text-xs text-zinc-500">
                  <p>{t("Gösterilecek pasif mod yok.")}</p>
                </div>
              ) : (
                <div
                  style={{
                    height: `${inactiveVirtualizer.getTotalSize()}px`,
                    width: "100%",
                    position: "relative",
                  }}
                >
                  {inactiveVirtualizer.getVirtualItems().map((vRow) => {
                    const uid = filteredInactiveUids[vRow.index];
                    const mod = modsByUid[uid];
                    if (!mod) return null;
                    const pkg = normalizePkgId(mod.packageId);
                    return (
                      <div
                        key={uid}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: `${MOD_ROW_HEIGHT}px`,
                          transform: `translateY(${vRow.start}px)`,
                        }}
                      >
                        <DraggableInactiveRow
                          mod={mod}
                          isSelected={selectedUids.has(uid)}
                          isPrimarySelected={selectedUid === uid}
                          colorHex={modColors[pkg] ?? null}
                          gameVersion={gameVersion}
                          issues={issuesByPkgId.get(pkg) ?? []}
                          onClick={(e) =>
                            handleRowClick(uid, filteredInactiveUids, {
                              ctrlKey: e.ctrlKey,
                              metaKey: e.metaKey,
                              shiftKey: e.shiftKey,
                            })
                          }
                          onDoubleClick={() => toggleUid(uid)}
                          onContextMenu={(e) => openContextMenu(e, mod, false)}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* MIDDLE TRANSFER RAIL */}
          <div className="w-8 shrink-0 bg-[#131318]/40 border-r border-zinc-800/70 flex flex-col items-center justify-center gap-1 px-0.5">
            <button
              type="button"
              disabled={selectedInactiveUids.length === 0}
              onClick={() => activateUids(selectedInactiveUids)}
              title={t("Seçili modları aktif et ({0})", selectedInactiveUids.length)}
              aria-label={t("Seçili modları aktif et")}
              className="w-6 h-6 rounded text-zinc-400 hover:bg-zinc-800 hover:text-emerald-400 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-zinc-400 flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              disabled={selectedActiveUids.length === 0}
              onClick={() => deactivateUids(selectedActiveUids)}
              title={t("Seçili modları pasif yap ({0})", selectedActiveUids.length)}
              aria-label={t("Seçili modları pasif yap")}
              className="w-6 h-6 rounded text-zinc-400 hover:bg-zinc-800 hover:text-rose-400 disabled:opacity-25 disabled:hover:bg-transparent disabled:hover:text-zinc-400 flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="w-3.5 h-px bg-zinc-800/70 my-1" />

            <button
              type="button"
              disabled={singleSelectedActiveIndex <= 0}
              onClick={() =>
                reorderActive(
                  singleSelectedActiveIndex,
                  singleSelectedActiveIndex - 1,
                )
              }
              title={t("Aktif modu yukarı taşı")}
              aria-label={t("Aktif modu yukarı taşı")}
              className="w-6 h-6 rounded text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-25 disabled:hover:bg-transparent flex items-center justify-center transition-colors"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={
                singleSelectedActiveIndex === -1 ||
                singleSelectedActiveIndex >= activeUids.length - 1
              }
              onClick={() =>
                reorderActive(
                  singleSelectedActiveIndex,
                  singleSelectedActiveIndex + 1,
                )
              }
              title={t("Aktif modu aşağı taşı")}
              aria-label={t("Aktif modu aşağı taşı")}
              className="w-6 h-6 rounded text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 disabled:opacity-25 disabled:hover:bg-transparent flex items-center justify-center transition-colors"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* RIGHT PANE: ACTIVE MODS — stable droppable ref on entire column */}
          <div
            ref={setActiveDropRef}
            className={`flex-1 min-w-0 flex flex-col transition-colors ${
              draggingFrom === "inactive" &&
              (isOverActive || overList === "active")
                ? "bg-emerald-500/[0.06] ring-1 ring-inset ring-emerald-500/35"
                : ""
            }`}
          >
            <div className="shrink-0 px-2.5 py-2 bg-[#131318]/60 border-b border-zinc-800/70 space-y-1.5">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex items-center gap-2 min-w-0">
                  <h2 className="text-[11px] font-semibold text-emerald-400/90 uppercase tracking-wider">
                    {t("Aktif Modlar")}
                  </h2>
                  {draggingFrom === "inactive" && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium transition-colors ${
                        isOverActive || overList === "active"
                          ? "bg-emerald-500/20 text-emerald-200"
                          : "bg-zinc-800/70 text-zinc-400"
                      }`}
                    >
                      {t("Buraya bırak → Aktif Et")}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-mono text-emerald-400/80 shrink-0">
                  {filteredActiveUids.length === activeUids.length
                    ? activeUids.length
                    : `${filteredActiveUids.length} / ${activeUids.length}`}
                </span>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchActive}
                  onChange={(e) => setSearchActive(e.target.value)}
                  placeholder={t("Aktif modlarda ara...")}
                  className="w-full h-7 pl-8 pr-6 rounded-md bg-[#0e0e12] border border-zinc-800/70 focus:border-zinc-700 text-xs text-zinc-200 placeholder:text-zinc-600 outline-none"
                />
                {searchActive && (
                  <button
                    type="button"
                    onClick={() => setSearchActive("")}
                    aria-label={t("Aramayı temizle")}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <SortableContext
              items={filteredActiveUids}
              strategy={verticalListSortingStrategy}
            >
              <div
                ref={activeScrollRef}
                role="listbox"
                aria-label={t("Aktif modlar listesi")}
                aria-multiselectable="true"
                className="flex-1 min-h-0 overflow-y-auto relative"
              >
                {filteredActiveUids.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center p-6 text-center text-xs text-zinc-500">
                    <p>
                      {activeUids.length === 0
                        ? t("Aktif mod yok. Çift tıklayarak veya sürükleyerek ekleyin.")
                        : t("Filtreyle eşleşen aktif mod bulunamadı.")}
                    </p>
                  </div>
                ) : (
                  <div
                    style={{
                      height: `${activeVirtualizer.getTotalSize()}px`,
                      width: "100%",
                      position: "relative",
                    }}
                  >
                    {activeVirtualizer.getVirtualItems().map((vRow) => {
                      const uid = filteredActiveUids[vRow.index];
                      const mod = modsByUid[uid];
                      if (!mod) return null;
                      const pkg = normalizePkgId(mod.packageId);
                      const trueLoadIndex = activeIndexByUid.get(uid) ?? vRow.index;
                      return (
                        <div
                          key={uid}
                          style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: `${MOD_ROW_HEIGHT}px`,
                            transform: `translateY(${vRow.start}px)`,
                          }}
                        >
                          <SortableActiveRow
                            mod={mod}
                            loadIndex={trueLoadIndex}
                            isSelected={selectedUids.has(uid)}
                            isPrimarySelected={selectedUid === uid}
                            colorHex={modColors[pkg] ?? null}
                            gameVersion={gameVersion}
                            issues={issuesByPkgId.get(pkg) ?? []}
                            onClick={(e) =>
                              handleRowClick(uid, filteredActiveUids, {
                                ctrlKey: e.ctrlKey,
                                metaKey: e.metaKey,
                                shiftKey: e.shiftKey,
                              })
                            }
                            onDoubleClick={() => toggleUid(uid)}
                            onContextMenu={(e) => openContextMenu(e, mod, true)}
                          />
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </SortableContext>
          </div>
        </div>

        {/* DragOverlay keeps dragged row rendered even when virtualizer unmounts source */}
        <DragOverlay dropAnimation={null}>
          {draggingMod && draggingFrom ? (
            <div className="w-[320px] pointer-events-none">
              <ModRow
                mod={draggingMod}
                listType={draggingFrom}
                loadIndex={
                  draggingFrom === "active"
                    ? activeIndexByUid.get(draggingMod.uid)
                    : undefined
                }
                isSelected
                isPrimarySelected
                isOverlay
                overlayCount={draggingOverlayCount}
                colorHex={
                  modColors[normalizePkgId(draggingMod.packageId)] ?? null
                }
                gameVersion={gameVersion}
                issues={
                  issuesByPkgId.get(normalizePkgId(draggingMod.packageId)) ?? []
                }
              />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <ModContextMenu
        menu={contextMenu}
        onClose={() => setContextMenu(null)}
      />
    </section>
  );
}
