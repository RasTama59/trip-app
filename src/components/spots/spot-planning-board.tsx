"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useI18n } from "@/components/i18n/locale-provider";
import { SpotIconBadge } from "@/components/spots/spot-icon-badge";
import { getSpotsForCanvasColumn } from "@/lib/spot-order";
import {
  formatSpotCategoryLabel,
  formatSpotEntryTypeLabel,
  formatSpotPriceLabel,
  formatSpotTimeRange,
  formatSpotTitle,
} from "@/lib/spot-formatters";
import { getSpotAccentTone } from "@/lib/spot-appearance";
import { DEFAULT_SPOT_DAY_TAG, type Spot } from "@/types";
import type { TripBoardColumn } from "@/lib/trip-day-tags";

type SpotMoveTarget = {
  nextDayTag: Spot["dayTag"];
  insertIndex: number;
};

type SpotPlanningBoardProps = {
  columns: ReadonlyArray<TripBoardColumn>;
  spots: ReadonlyArray<Spot>;
  movingSpotId?: Spot["id"] | null;
  onMoveSpot: (spot: Spot, target: SpotMoveTarget) => Promise<void>;
};

const BOARD_AUTO_SCROLL_EDGE_PX = 112;
const BOARD_AUTO_SCROLL_MAX_STEP = 28;
const BOARD_AUTO_SCROLL_IDLE_MS = 400;

function getSpotHostLabel(url: string): string | null {
  if (url.trim().length === 0) {
    return null;
  }

  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function getAutoScrollStep(distanceToEdge: number): number {
  const clampedDistance = Math.max(
    0,
    Math.min(distanceToEdge, BOARD_AUTO_SCROLL_EDGE_PX),
  );
  const intensity = 1 - clampedDistance / BOARD_AUTO_SCROLL_EDGE_PX;

  return Math.max(8, Math.round(8 + intensity * BOARD_AUTO_SCROLL_MAX_STEP));
}

export function SpotPlanningBoard({
  columns,
  spots,
  movingSpotId = null,
  onMoveSpot,
}: SpotPlanningBoardProps) {
  const { locale, t } = useI18n();
  const [draggingSpotId, setDraggingSpotId] = useState<Spot["id"] | null>(null);
  const [activeDropTarget, setActiveDropTarget] = useState<{
    columnValue: string;
    insertIndex: number;
  } | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const autoScrollFrameRef = useRef<number | null>(null);
  const autoScrollVelocityRef = useRef(0);
  const lastDragActivityAtRef = useRef(0);

  const spotMap = useMemo(
    () => new Map(spots.map((spot) => [spot.id, spot])),
    [spots],
  );

  const stopAutoScroll = useCallback(() => {
    if (autoScrollFrameRef.current !== null) {
      cancelAnimationFrame(autoScrollFrameRef.current);
      autoScrollFrameRef.current = null;
    }

    autoScrollVelocityRef.current = 0;
  }, []);

  const startAutoScroll = useCallback(() => {
    if (autoScrollFrameRef.current !== null) {
      return;
    }

    const tick = () => {
      const scrollContainer = scrollContainerRef.current;

      if (
        !scrollContainer ||
        !draggingSpotId ||
        autoScrollVelocityRef.current === 0
      ) {
        stopAutoScroll();
        return;
      }

      if (Date.now() - lastDragActivityAtRef.current > BOARD_AUTO_SCROLL_IDLE_MS) {
        stopAutoScroll();
        return;
      }

      const previousScrollLeft = scrollContainer.scrollLeft;
      scrollContainer.scrollLeft += autoScrollVelocityRef.current;

      if (scrollContainer.scrollLeft === previousScrollLeft) {
        stopAutoScroll();
        return;
      }

      autoScrollFrameRef.current = requestAnimationFrame(tick);
    };

    autoScrollFrameRef.current = requestAnimationFrame(tick);
  }, [draggingSpotId, stopAutoScroll]);

  const updateAutoScroll = useCallback(
    (clientX: number) => {
      const scrollContainer = scrollContainerRef.current;

      if (!scrollContainer || !draggingSpotId) {
        stopAutoScroll();
        return;
      }

      lastDragActivityAtRef.current = Date.now();

      const rect = scrollContainer.getBoundingClientRect();
      const distanceFromLeftEdge = clientX - rect.left;
      const distanceFromRightEdge = rect.right - clientX;
      let nextVelocity = 0;

      if (distanceFromLeftEdge <= BOARD_AUTO_SCROLL_EDGE_PX) {
        nextVelocity = -getAutoScrollStep(distanceFromLeftEdge);
      } else if (distanceFromRightEdge <= BOARD_AUTO_SCROLL_EDGE_PX) {
        nextVelocity = getAutoScrollStep(distanceFromRightEdge);
      }

      autoScrollVelocityRef.current = nextVelocity;

      if (nextVelocity === 0) {
        stopAutoScroll();
        return;
      }

      startAutoScroll();
    },
    [draggingSpotId, startAutoScroll, stopAutoScroll],
  );

  useEffect(() => {
    if (!draggingSpotId) {
      stopAutoScroll();
    }
  }, [draggingSpotId, stopAutoScroll]);

  useEffect(() => stopAutoScroll, [stopAutoScroll]);

  const handleDrop = async (targetColumnValue: string, insertIndex: number) => {
    stopAutoScroll();

    if (!draggingSpotId) {
      return;
    }

    const draggingSpot = spotMap.get(draggingSpotId);

    if (!draggingSpot) {
      setDraggingSpotId(null);
      setActiveDropTarget(null);
      return;
    }

    const nextDayTag =
      targetColumnValue === DEFAULT_SPOT_DAY_TAG
        ? DEFAULT_SPOT_DAY_TAG
        : targetColumnValue;

    await onMoveSpot(draggingSpot, {
      nextDayTag,
      insertIndex,
    });
    setDraggingSpotId(null);
    setActiveDropTarget(null);
  };

  const renderDropSlot = (columnValue: string, insertIndex: number) => {
    const isDragging = draggingSpotId !== null;
    const isActive =
      activeDropTarget?.columnValue === columnValue &&
      activeDropTarget.insertIndex === insertIndex;

    return (
      <div
        onDragOver={(event) => {
          if (!draggingSpotId) {
            return;
          }

          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          setActiveDropTarget({
            columnValue,
            insertIndex,
          });
        }}
        onDrop={(event) => {
          event.preventDefault();
          void handleDrop(columnValue, insertIndex);
        }}
        className={[
          "rounded-[18px] border border-dashed transition-all",
          isDragging ? "min-h-7 sm:min-h-8" : "min-h-2",
          isActive
            ? "border-accent bg-accent-soft/80 shadow-sm shadow-black/5"
            : isDragging
              ? "border-line bg-white/55"
              : "border-transparent bg-transparent",
        ].join(" ")}
      >
        {isActive ? (
          <div className="flex min-h-7 items-center justify-center px-3 text-[11px] font-semibold tracking-[0.08em] text-accent-strong sm:min-h-8">
            {t("spotBoard.dropHere")}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <span className="status-pill" data-tone="accent">
          {t("spotBoard.pill.timeline")}
        </span>
        <span className="status-pill" data-tone="neutral">
          {t("spotBoard.pill.mix")}
        </span>
        <span className="status-pill" data-tone="neutral">
          {t("spotBoard.pill.drag")}
        </span>
      </div>

      <p className="text-sm leading-7 text-muted">
        {t("spotBoard.autoScrollHint")}
      </p>

      <div
        ref={scrollContainerRef}
        onDragOverCapture={(event) => {
          if (!draggingSpotId) {
            return;
          }

          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          updateAutoScroll(event.clientX);
        }}
        onDropCapture={() => {
          stopAutoScroll();
        }}
        className="-mx-2 overflow-x-auto px-2 pb-4"
      >
        <div className="flex min-w-max gap-5">
          {columns.map((column) => {
            const columnSpots = getSpotsForCanvasColumn(spots, column.value);
            const isColumnActive = activeDropTarget?.columnValue === column.value;

            return (
              <section
                key={column.value}
                className={[
                  "w-[340px] shrink-0 rounded-[32px] border bg-white/56 p-5 transition sm:w-[390px] sm:p-6 xl:w-[430px]",
                  isColumnActive
                    ? "border-accent bg-accent-soft/60"
                    : "border-line",
                ].join(" ")}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-foreground">
                      {column.label}
                    </p>
                    <p className="mt-1 text-xs font-medium text-muted">
                      {column.dateLabel ??
                        (column.isUnscheduled
                          ? t("spotBoard.unscheduledDescription")
                          : t("spotBoard.scheduledDescription"))}
                    </p>
                  </div>
                  <span className="status-pill" data-tone="neutral">
                    {columnSpots.length}
                    {locale === "ja" ? t("spotBoard.countSuffix") : ""}
                  </span>
                </div>

                <div className="mt-5 min-h-[360px] space-y-3">
                  {columnSpots.length === 0 ? (
                    <div
                      onDragOver={(event) => {
                        if (!draggingSpotId) {
                          return;
                        }

                        event.preventDefault();
                        event.dataTransfer.dropEffect = "move";
                        setActiveDropTarget({
                          columnValue: column.value,
                          insertIndex: 0,
                        });
                      }}
                      onDrop={(event) => {
                        event.preventDefault();
                        void handleDrop(column.value, 0);
                      }}
                      className={[
                        "flex min-h-[280px] items-center justify-center rounded-[24px] border border-dashed px-6 py-8 text-center text-sm leading-7 transition",
                        isColumnActive
                          ? "border-accent bg-white/85 text-accent-strong"
                          : "border-line bg-white/55 text-muted",
                      ].join(" ")}
                    >
                      <div className="space-y-2">
                        <p className="font-semibold">
                          {isColumnActive
                            ? t("spotBoard.dropHere")
                            : t("spotBoard.emptyColumn")}
                        </p>
                        <p className="text-xs leading-6 text-muted">
                          {t("spotBoard.insertHint")}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      {renderDropSlot(column.value, 0)}

                      {columnSpots.map((spot, index) => {
                        const hostLabel = getSpotHostLabel(spot.url);
                        const accentTone = getSpotAccentTone(
                          spot.accentColor,
                          spot.entryType,
                          spot.category,
                        );

                        return (
                          <Fragment key={`${spot.id}:${spot.updatedAt}`}>
                            <article
                              draggable={movingSpotId !== spot.id}
                              onDragStart={(event) => {
                                event.dataTransfer.effectAllowed = "move";
                                event.dataTransfer.setData("text/plain", spot.id);
                                lastDragActivityAtRef.current = Date.now();
                                setDraggingSpotId(spot.id);
                              }}
                              onDragEnd={() => {
                                stopAutoScroll();
                                setDraggingSpotId(null);
                                setActiveDropTarget(null);
                              }}
                              className={[
                                "rounded-[26px] border px-5 py-5 shadow-sm shadow-black/5 transition sm:px-5 sm:py-5",
                                accentTone.card,
                                draggingSpotId === spot.id ? "opacity-60" : "",
                                movingSpotId === spot.id
                                  ? "pointer-events-none opacity-60"
                                  : "cursor-grab active:cursor-grabbing",
                                spot.favorite
                                  ? "ring-1 ring-[rgba(141,106,31,0.18)]"
                                  : "",
                              ].join(" ")}
                            >
                              <div className="flex items-start gap-3">
                                <SpotIconBadge
                                  icon={spot.icon}
                                  accentColor={spot.accentColor}
                                  entryType={spot.entryType}
                                  category={spot.category}
                                  size="sm"
                                />

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    {spot.customLabel.trim().length > 0 ? (
                                      <span
                                        className={[
                                          "status-pill border",
                                          accentTone.chip,
                                        ].join(" ")}
                                      >
                                        {spot.customLabel.trim()}
                                      </span>
                                    ) : null}
                                    <span className="status-pill" data-tone="accent">
                                      {formatSpotEntryTypeLabel(
                                        spot.entryType,
                                        locale,
                                      )}
                                    </span>
                                    <span className="status-pill" data-tone="neutral">
                                      {formatSpotTimeRange(
                                        spot.startTime,
                                        spot.endTime,
                                        locale,
                                      )}
                                    </span>
                                    {spot.price !== null ? (
                                      <span
                                        className="status-pill"
                                        data-tone="warning"
                                      >
                                        {formatSpotPriceLabel(spot.price, locale)}
                                      </span>
                                    ) : null}
                                    {spot.favorite ? (
                                      <span
                                        className="status-pill"
                                        data-tone="warning"
                                      >
                                        {t("spotBoard.favorite")}
                                      </span>
                                    ) : null}
                                    {spot.visited ? (
                                      <span
                                        className="status-pill"
                                        data-tone="success"
                                      >
                                        {t("spotBoard.visited")}
                                      </span>
                                    ) : null}
                                  </div>

                                  <p className="mt-3 text-base font-semibold leading-7 text-foreground">
                                    {formatSpotTitle(spot.title, locale)}
                                  </p>

                                  {spot.memo.trim().length > 0 ? (
                                    <p className="mt-2 text-sm leading-7 text-muted">
                                      {spot.memo.trim()}
                                    </p>
                                  ) : null}

                                  <div className="mt-3 flex flex-wrap items-center gap-2">
                                    <span className="status-pill" data-tone="neutral">
                                      {formatSpotCategoryLabel(spot.category, locale)}
                                    </span>
                                    {hostLabel ? (
                                      <span
                                        className="status-pill"
                                        data-tone="neutral"
                                      >
                                        {hostLabel}
                                      </span>
                                    ) : null}
                                  </div>
                                </div>
                              </div>
                            </article>
                            {renderDropSlot(column.value, index + 1)}
                          </Fragment>
                        );
                      })}
                    </>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
