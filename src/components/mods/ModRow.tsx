import { useT } from "../../i18n";
import type { DraggableAttributes } from "@dnd-kit/core";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import { AlertCircle, AlertTriangle, GripVertical } from "lucide-react";
import type { CSSProperties, MouseEvent } from "react";
import { memo } from "react";
import type { ModMetadata } from "../../types/mod";
import type { ModIssue } from "../../types/validation";
import { getSourceLabel, isVersionCompatible } from "../../utils/modUtils";

export const MOD_ROW_HEIGHT = 34;

export interface ModRowProps {
  mod: ModMetadata;
  listType: "active" | "inactive";
  loadIndex?: number;
  isSelected: boolean;
  isPrimarySelected: boolean;
  colorHex: string | null;
  gameVersion: string;
  issues: ModIssue[];
  isDragging?: boolean;
  isOverlay?: boolean;
  overlayCount?: number;
  style?: CSSProperties;
  dragRef?: (node: HTMLElement | null) => void;
  dragAttributes?: DraggableAttributes;
  dragListeners?: SyntheticListenerMap;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
  onDoubleClick?: (e: MouseEvent<HTMLDivElement>) => void;
  onContextMenu?: (e: MouseEvent<HTMLDivElement>) => void;
}

export const ModRow = memo(function ModRow({
  mod,
  listType,
  loadIndex,
  isSelected,
  isPrimarySelected,
  colorHex,
  gameVersion,
  issues,
  isDragging = false,
  isOverlay = false,
  overlayCount = 1,
  style,
  dragRef,
  dragAttributes,
  dragListeners,
  onClick,
  onDoubleClick,
  onContextMenu,
}: ModRowProps) {
  const t = useT();
  const isMissing = Boolean(mod.isMissing);
  const versionCompatible = isVersionCompatible(
    mod.supportedVersions,
    gameVersion,
  );
  const hasErrors = issues.some((i) => i.severity === "error");
  const hasWarnings =
    issues.some((i) => i.severity === "warning") ||
    mod.warnings.length > 0 ||
    !versionCompatible;

  const tooltipLines: string[] = [];
  if (!versionCompatible) {
    tooltipLines.push(
      t("Sürüm uyumsuz (Desteklenen: {0})", mod.supportedVersions.join(", ") || t("Belirtilmemiş")),
    );
  }
  for (const issue of issues) {
    tooltipLines.push(issue.message);
  }
  for (const w of mod.warnings) {
    tooltipLines.push(t("About.xml uyarısı: {0}", w.message));
  }
  const statusTooltip = tooltipLines.join("\n");

  const sourceLabel = isMissing
    ? t("Eksik")
    : getSourceLabel(mod.source, mod.packageId);

  return (
    <div
      ref={dragRef}
      style={style}
      {...dragAttributes}
      {...dragListeners}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
      role="option"
      aria-selected={isSelected}
      className={`group h-[34px] px-2.5 flex items-center gap-1.5 border-b border-zinc-800/40 cursor-grab active:cursor-grabbing transition-colors relative select-none ${
        isOverlay
          ? "bg-[#1a1a22] border border-amber-500/50 rounded shadow-2xl shadow-black/75 cursor-grabbing"
          : isDragging
            ? "opacity-30 bg-[#111116]"
            : isSelected
              ? isPrimarySelected
                ? "bg-amber-500/14 text-zinc-50"
                : "bg-amber-500/9 text-zinc-100"
              : "hover:bg-zinc-800/45 text-zinc-200"
      }`}
    >
      {/* Left color tag stripe */}
      {colorHex && (
        <span
          aria-hidden="true"
          style={{ backgroundColor: colorHex }}
          className="absolute left-0 top-0 bottom-0 w-[3px] opacity-85"
        />
      )}

      {/* Drag handle — visible on hover for BOTH inactive and active rows */}
      <span
        aria-hidden="true"
        className={`shrink-0 flex items-center justify-center transition-colors ${
          listType === "active"
            ? "text-zinc-600 group-hover:text-zinc-300"
            : "text-zinc-700/60 group-hover:text-zinc-300"
        }`}
      >
        <GripVertical className="w-3.5 h-3.5" />
      </span>

      {/* Load order index for active list */}
      {listType === "active" && typeof loadIndex === "number" && (
        <span className="w-6 shrink-0 text-right font-mono text-[10px] text-zinc-500 tabular-nums">
          {loadIndex + 1}
        </span>
      )}

      {/* Mod name */}
      <span
        className={`flex-1 min-w-0 truncate text-xs ${
          isPrimarySelected ? "font-medium" : "font-normal"
        } ${
          hasErrors
            ? "text-rose-200"
            : !versionCompatible
              ? "text-amber-200/85"
              : ""
        }`}
        title={`${mod.name} (${mod.packageId})`}
      >
        {mod.name}
      </span>

      {/* Multi-drag badge in DragOverlay */}
      {isOverlay && overlayCount > 1 && (
        <span className="px-1.5 py-0.5 rounded bg-amber-500 text-zinc-950 font-semibold text-[10px] shrink-0">
          +{overlayCount - 1}
        </span>
      )}

      {/* Status indicator icon */}
      {(hasErrors || hasWarnings) && (
        <span
          title={statusTooltip}
          className="shrink-0 flex items-center justify-center"
        >
          {hasErrors ? (
            <AlertCircle className="w-3.5 h-3.5 text-rose-400/90" />
          ) : (
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400/85" />
          )}
        </span>
      )}

      {/* Low-contrast calm source tag */}
      <span className={`shrink-0 px-1.5 py-0.5 rounded text-[9px] font-medium uppercase tracking-wide leading-none ${
          isMissing
            ? "bg-rose-500/20 text-rose-200"
            : "bg-zinc-800/60 text-zinc-400"
        }`}>
        {sourceLabel}
      </span>
    </div>
  );
});
