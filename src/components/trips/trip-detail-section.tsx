"use client";

import Link from "next/link";
import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import { EmptyState } from "@/components/common/empty-state";
import { FeedbackBanner } from "@/components/common/feedback-banner";
import { PageHero } from "@/components/common/page-hero";
import { useI18n } from "@/components/i18n/locale-provider";
import { SpotEditorList } from "@/components/spots/spot-editor-list";
import { SpotFilterPanel } from "@/components/spots/spot-filter-panel";
import { SpotPlanningBoard } from "@/components/spots/spot-planning-board";
import { SpotQuickAddForm } from "@/components/spots/spot-quick-add-form";
import { TripPreparationPanel } from "@/components/trips/trip-preparation-panel";
import { TripTimelinePreview } from "@/components/trips/trip-timeline-preview";
import { useSpotFilters } from "@/hooks/use-spot-filters";
import {
  bulkUpdateSpotOrder,
  createEntityId,
  createSpot,
  deleteSpot,
  getSpotsByTripId,
  getTripById,
  importTripDocument,
  isAppDatabaseError,
  updateTrip,
  updateSpot,
} from "@/lib/db";
import { validateSpotInput } from "@/lib/spot-input";
import {
  buildLocalizedSpotAccentColorOptions,
  getDefaultSpotAccentColor,
} from "@/lib/spot-appearance";
import {
  buildLocalizedSpotCategoryOptions,
  buildLocalizedSpotEntryTypeOptions,
  formatSpotDayTagLabel,
  formatSpotPriceLabel,
  formatSpotTimeRange,
  formatSpotTitle,
} from "@/lib/spot-formatters";
import {
  getSpotsForCanvasColumn,
  normalizeSpotDayTag,
  sortSpotsForCanvas,
} from "@/lib/spot-order";
import {
  buildLocalizedSpotIconOptions,
  getDefaultSpotIcon,
} from "@/lib/spot-icons";
import {
  buildLocalizedSpotTemplates,
  type SpotTemplate,
} from "@/lib/spot-templates";
import { buildTripDaySummaries } from "@/lib/trip-day-summary";
import { buildTripBoardColumns } from "@/lib/trip-day-tags";
import {
  isTripImportValidationError,
  parseTripImportJson,
} from "@/lib/trip-import";
import {
  buildTripExportDocument,
  buildTripItineraryHtml,
  createTripExportFileName,
  createTripItineraryFileName,
  downloadTripExport,
  downloadTripItinerary,
} from "@/lib/trip-export";
import {
  formatTripDateRange,
  formatTripDestinationWithLocale,
  formatTripUpdatedAt,
} from "@/lib/trip-formatters";
import {
  DEFAULT_SPOT_CATEGORY,
  DEFAULT_SPOT_DAY_TAG,
  DEFAULT_SPOT_ENTRY_TYPE,
  type Spot,
  type Trip,
  type TripId,
  type TripPackingItem,
  type UpdateTripInput,
  type UpdateSpotInput,
} from "@/types";

type TripDetailSectionProps = {
  tripId: TripId;
};

type LoadState = "loading" | "ready" | "empty" | "error";

type FeedbackMessage = {
  kind: "success" | "error";
  message: string;
};

type ImportFeedback = FeedbackMessage & {
  importedTripId?: TripId;
};

type DetailPanelProps = {
  title: string;
  description: string;
  children?: ReactNode;
};

function getErrorMessage(error: unknown, fallbackMessage: string): string {
  if (isAppDatabaseError(error)) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return fallbackMessage;
}

function getImportErrorMessage(error: unknown, fallbackMessage: string): string {
  if (isTripImportValidationError(error)) {
    return error.message;
  }

  return getErrorMessage(error, fallbackMessage);
}

function DetailPanel({ title, description, children }: DetailPanelProps) {
  return (
    <section className="panel-card px-6 py-6 sm:px-8 sm:py-8">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-muted sm:text-base">
        {description}
      </p>
      <div className="mt-5 rounded-[24px] border border-dashed border-line bg-background/70 p-4 sm:p-6">
        {children}
      </div>
    </section>
  );
}

function DetailLoadingState() {
  return (
    <div className="space-y-6">
      <div className="page-hero px-6 py-7 sm:px-8 sm:py-9">
        <div className="h-4 w-24 rounded-full bg-background" />
        <div className="mt-5 h-10 w-2/3 rounded-full bg-background" />
        <div className="mt-4 h-5 w-1/2 rounded-full bg-background" />
        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="stat-card px-4 py-4">
              <div className="h-3 w-14 rounded-full bg-white/85" />
              <div className="mt-3 h-4 w-20 rounded-full bg-white/85" />
            </div>
          ))}
        </div>
      </div>

      {[0, 1, 2, 3].map((item) => (
        <div key={item} className="panel-card px-6 py-6 sm:px-8 sm:py-8">
          <div className="h-6 w-40 rounded-full bg-background" />
          <div className="mt-4 h-4 w-2/3 rounded-full bg-background" />
          <div className="mt-5 h-24 rounded-[24px] bg-background" />
        </div>
      ))}
    </div>
  );
}

export function TripDetailSection({ tripId }: TripDetailSectionProps) {
  const { locale, t } = useI18n();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [spotEntryTypeValue, setSpotEntryTypeValue] = useState<Spot["entryType"]>(
    DEFAULT_SPOT_ENTRY_TYPE,
  );
  const [spotTitleValue, setSpotTitleValue] = useState("");
  const [spotUrlValue, setSpotUrlValue] = useState("");
  const [spotMemoValue, setSpotMemoValue] = useState("");
  const [spotCategoryValue, setSpotCategoryValue] = useState<Spot["category"]>(
    DEFAULT_SPOT_CATEGORY,
  );
  const [spotIconValue, setSpotIconValue] = useState<NonNullable<Spot["icon"]>>(
    getDefaultSpotIcon(DEFAULT_SPOT_ENTRY_TYPE, DEFAULT_SPOT_CATEGORY),
  );
  const [spotAccentColorValue, setSpotAccentColorValue] = useState<
    NonNullable<Spot["accentColor"]>
  >(
    getDefaultSpotAccentColor(DEFAULT_SPOT_ENTRY_TYPE, DEFAULT_SPOT_CATEGORY),
  );
  const [spotCustomLabelValue, setSpotCustomLabelValue] = useState("");
  const [spotDayTagValue, setSpotDayTagValue] = useState<
    NonNullable<Spot["dayTag"]>
  >(DEFAULT_SPOT_DAY_TAG);
  const [spotStartTimeValue, setSpotStartTimeValue] = useState("");
  const [spotEndTimeValue, setSpotEndTimeValue] = useState("");
  const [spotPriceValue, setSpotPriceValue] = useState("");
  const [spotInputErrorMessage, setSpotInputErrorMessage] = useState<string | null>(
    null,
  );
  const [canvasFeedback, setCanvasFeedback] = useState<FeedbackMessage | null>(
    null,
  );
  const [isAddingSpot, setIsAddingSpot] = useState(false);
  const [movingSpotId, setMovingSpotId] = useState<Spot["id"] | null>(null);
  const [exportingKind, setExportingKind] = useState<"json" | "itinerary" | null>(
    null,
  );
  const [isImporting, setIsImporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<FeedbackMessage | null>(
    null,
  );
  const [importFeedback, setImportFeedback] = useState<ImportFeedback | null>(
    null,
  );
  const [selectedImportFile, setSelectedImportFile] = useState<File | null>(null);
  const primaryInputRef = useRef<HTMLInputElement>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  const localizedCategoryOptions = useMemo(
    () => buildLocalizedSpotCategoryOptions(locale),
    [locale],
  );
  const localizedIconOptions = useMemo(
    () => buildLocalizedSpotIconOptions(locale),
    [locale],
  );
  const localizedAccentColorOptions = useMemo(
    () => buildLocalizedSpotAccentColorOptions(locale),
    [locale],
  );
  const localizedEntryTypeOptions = useMemo(
    () => buildLocalizedSpotEntryTypeOptions(locale),
    [locale],
  );
  const localizedSpotTemplates = useMemo(
    () => buildLocalizedSpotTemplates(locale),
    [locale],
  );
  const countFormatter = useMemo(
    () => new Intl.NumberFormat(locale === "ja" ? "ja-JP" : "en-US"),
    [locale],
  );

  const {
    filterState,
    entryTypeOptions,
    categoryOptions,
    dayTagOptions,
    filteredSpots,
    hasActiveFilters,
    resetFilters,
    setEntryType,
    setCategory,
    setDayTag,
    setFavoriteOnly,
    setKeyword,
    setUnvisitedOnly,
  } = useSpotFilters(spots, locale);

  const boardColumns = useMemo(() => {
    if (!trip) {
      return [
        {
          value: DEFAULT_SPOT_DAY_TAG,
          label: formatSpotDayTagLabel(DEFAULT_SPOT_DAY_TAG, locale),
          isUnscheduled: true,
        },
      ];
    }

    return buildTripBoardColumns(trip, spots, locale);
  }, [locale, spots, trip]);

  const dayTagSelectOptions = useMemo(
    () =>
      boardColumns.map((column) => ({
        value: column.value,
        label: column.dateLabel
          ? `${column.label} (${column.dateLabel})`
          : column.label,
      })),
    [boardColumns],
  );

  const daySummaries = useMemo(
    () => buildTripDaySummaries(boardColumns, spots),
    [boardColumns, spots],
  );

  const overlapMessagesBySpotId = useMemo(() => {
    const overlapMessageMap = new Map<Spot["id"], string[]>();

    for (const summary of daySummaries) {
      for (const overlapPair of summary.overlapPairs) {
        const leftMessage = t("spotEditor.overlapMessage", {
          title: formatSpotTitle(overlapPair.rightSpot.title, locale),
          time: formatSpotTimeRange(
            overlapPair.rightSpot.startTime,
            overlapPair.rightSpot.endTime,
            locale,
          ),
        });
        const rightMessage = t("spotEditor.overlapMessage", {
          title: formatSpotTitle(overlapPair.leftSpot.title, locale),
          time: formatSpotTimeRange(
            overlapPair.leftSpot.startTime,
            overlapPair.leftSpot.endTime,
            locale,
          ),
        });

        overlapMessageMap.set(overlapPair.leftSpot.id, [
          ...(overlapMessageMap.get(overlapPair.leftSpot.id) ?? []),
          leftMessage,
        ]);
        overlapMessageMap.set(overlapPair.rightSpot.id, [
          ...(overlapMessageMap.get(overlapPair.rightSpot.id) ?? []),
          rightMessage,
        ]);
      }
    }

    return new Map(
      Array.from(overlapMessageMap.entries()).map(([spotId, messages]) => [
        spotId,
        Array.from(new Set(messages)),
      ]),
    );
  }, [daySummaries, locale, t]);

  const timedSpotCount = useMemo(
    () =>
      spots.filter((spot) => spot.startTime !== null || spot.endTime !== null).length,
    [spots],
  );
  const moveSpotCount = useMemo(
    () => spots.filter((spot) => spot.entryType === "move").length,
    [spots],
  );
  const plannedSpotCount = useMemo(
    () => spots.filter((spot) => spot.entryType === "plan").length,
    [spots],
  );
  const pricedSpotCount = useMemo(
    () => spots.filter((spot) => spot.price !== null).length,
    [spots],
  );
  const estimatedPriceTotal = useMemo(
    () => spots.reduce((totalPrice, spot) => totalPrice + (spot.price ?? 0), 0),
    [spots],
  );

  const clearImportSelection = useCallback(() => {
    setSelectedImportFile(null);

    if (importFileInputRef.current) {
      importFileInputRef.current.value = "";
    }
  }, []);

  const clearQuickAddFields = useCallback(() => {
    setSpotTitleValue("");
    setSpotUrlValue("");
    setSpotMemoValue("");
    setSpotStartTimeValue("");
    setSpotEndTimeValue("");
    setSpotPriceValue("");
    setSpotIconValue(getDefaultSpotIcon(spotEntryTypeValue, spotCategoryValue));
    setSpotAccentColorValue(
      getDefaultSpotAccentColor(spotEntryTypeValue, spotCategoryValue),
    );
    setSpotCustomLabelValue("");
  }, [spotCategoryValue, spotEntryTypeValue]);

  const focusPrimaryInput = useCallback(() => {
    requestAnimationFrame(() => {
      primaryInputRef.current?.focus();
    });
  }, []);

  const handleApplyTemplate = useCallback(
    (template: SpotTemplate) => {
      setSpotEntryTypeValue(template.entryType);
      setSpotTitleValue(template.title);
      setSpotMemoValue(template.memo);
      setSpotCategoryValue(template.category);
      setSpotIconValue(template.icon);
      setSpotAccentColorValue(template.accentColor);
      setSpotCustomLabelValue(template.customLabel);
      setSpotInputErrorMessage(null);
      focusPrimaryInput();
    },
    [focusPrimaryInput],
  );

  const loadTripDetail = useCallback(
    async (showLoading: boolean) => {
      if (showLoading) {
        setLoadState("loading");
        setErrorMessage(null);
        setExportFeedback(null);
        setImportFeedback(null);
        setCanvasFeedback(null);
      }

      try {
        const [nextTrip, nextSpots] = await Promise.all([
          getTripById(tripId),
          getSpotsByTripId(tripId),
        ]);

        startTransition(() => {
          setTrip(nextTrip);
          setSpots(nextTrip ? nextSpots : []);
          setErrorMessage(null);
          setLoadState(nextTrip ? "ready" : "empty");
        });
      } catch (error) {
        startTransition(() => {
          setTrip(null);
          setSpots([]);
          setErrorMessage(getErrorMessage(error, t("tripDetail.error.load")));
          setLoadState("error");
        });
      }
    },
    [t, tripId],
  );

  useEffect(() => {
    void loadTripDetail(true);
  }, [loadTripDetail]);

  const handleAddSpot = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!trip) {
      setSpotInputErrorMessage(t("tripDetail.error.tripMissingAdd"));
      return;
    }

    const validationResult = validateSpotInput(
      {
        entryType: spotEntryTypeValue,
        title: spotTitleValue,
        url: spotUrlValue,
        startTime: spotStartTimeValue,
        endTime: spotEndTimeValue,
        price: spotPriceValue,
      },
      locale,
    );

    if (!validationResult.isValid) {
      setSpotInputErrorMessage(validationResult.message);
      return;
    }

    setIsAddingSpot(true);

    try {
      const nextSpot = await createSpot({
        tripId: trip.id,
        entryType: validationResult.normalizedEntryType,
        icon: spotIconValue,
        accentColor: spotAccentColorValue,
        customLabel: spotCustomLabelValue,
        url: validationResult.normalizedUrl,
        title: validationResult.normalizedTitle,
        memo: spotMemoValue.trim(),
        category: spotCategoryValue,
        dayTag: spotDayTagValue,
        startTime: validationResult.normalizedStartTime,
        endTime: validationResult.normalizedEndTime,
        price: validationResult.normalizedPrice,
        visited: false,
        favorite: false,
      });

      startTransition(() => {
        setSpots((currentSpots) => [...currentSpots, nextSpot]);
        setTrip((currentTrip) =>
          currentTrip
            ? {
                ...currentTrip,
                updatedAt: nextSpot.updatedAt,
              }
            : currentTrip,
        );
        clearQuickAddFields();
        setSpotInputErrorMessage(null);
        setCanvasFeedback(null);
      });

      focusPrimaryInput();
    } catch (error) {
      setSpotInputErrorMessage(getErrorMessage(error, t("tripDetail.error.add")));
    } finally {
      setIsAddingSpot(false);
    }
  };

  const handleSaveSpot = useCallback(
    async (spotId: Spot["id"], updates: UpdateSpotInput) => {
      try {
        const nextSpot = await updateSpot(spotId, updates);

        if (!nextSpot) {
          throw new Error(t("tripDetail.error.updateMissing"));
        }

        startTransition(() => {
          setSpots((currentSpots) =>
            currentSpots.map((currentSpot) =>
              currentSpot.id === nextSpot.id ? nextSpot : currentSpot,
            ),
          );
          setTrip((currentTrip) =>
            currentTrip
              ? {
                  ...currentTrip,
                  updatedAt: nextSpot.updatedAt,
                }
              : currentTrip,
          );
        });
      } catch (error) {
        throw new Error(getErrorMessage(error, t("tripDetail.error.save")));
      }
    },
    [t],
  );

  const commitTripUpdates = useCallback(
    async (updates: UpdateTripInput) => {
      if (!trip) {
        throw new Error(t("tripDetail.error.load"));
      }

      const nextTrip = await updateTrip(trip.id, updates);

      if (!nextTrip) {
        throw new Error(t("tripDetail.error.updateMissing"));
      }

      startTransition(() => {
        setTrip(nextTrip);
      });

      return nextTrip;
    },
    [t, trip],
  );

  const handleMoveSpotToDay = useCallback(
    async (
      spot: Spot,
      target: {
        nextDayTag: Spot["dayTag"];
        insertIndex: number;
      },
    ) => {
      if (!trip) {
        setCanvasFeedback({
          kind: "error",
          message: t("tripDetail.error.move"),
        });
        return;
      }

      setMovingSpotId(spot.id);
      setCanvasFeedback(null);

      try {
        const currentDayTag = normalizeSpotDayTag(spot.dayTag);
        const nextDayTag = normalizeSpotDayTag(target.nextDayTag);
        const currentColumnSpots = getSpotsForCanvasColumn(spots, currentDayTag);
        const targetColumnSpots = getSpotsForCanvasColumn(spots, nextDayTag);
        const currentIndex = currentColumnSpots.findIndex(
          (currentSpot) => currentSpot.id === spot.id,
        );

        if (currentIndex < 0) {
          throw new Error(t("tripDetail.error.moveMissing"));
        }

        const targetColumnWithoutDragging = targetColumnSpots.filter(
          (currentSpot) => currentSpot.id !== spot.id,
        );
        let nextInsertIndex = Math.max(
          0,
          Math.min(target.insertIndex, targetColumnWithoutDragging.length),
        );

        if (currentDayTag === nextDayTag && currentIndex < target.insertIndex) {
          nextInsertIndex = Math.max(0, nextInsertIndex - 1);
        }

        const nextTargetColumnIds = [
          ...targetColumnWithoutDragging.slice(0, nextInsertIndex).map((currentSpot) => currentSpot.id),
          spot.id,
          ...targetColumnWithoutDragging.slice(nextInsertIndex).map((currentSpot) => currentSpot.id),
        ];

        const nextOrderedIds = boardColumns.flatMap((column) => {
          const columnValue = column.value;

          if (columnValue === nextDayTag) {
            return nextTargetColumnIds;
          }

          return getSpotsForCanvasColumn(spots, columnValue)
            .filter((currentSpot) => currentSpot.id !== spot.id)
            .map((currentSpot) => currentSpot.id);
        });

        const currentOrderedIds = boardColumns.flatMap((column) =>
          getSpotsForCanvasColumn(spots, column.value).map((currentSpot) => currentSpot.id),
        );

        const hasPositionChanged =
          nextOrderedIds.length !== currentOrderedIds.length ||
          nextOrderedIds.some((spotId, index) => spotId !== currentOrderedIds[index]);
        const hasDayTagChanged = currentDayTag !== nextDayTag;

        if (!hasPositionChanged && !hasDayTagChanged) {
          return;
        }

        if (hasDayTagChanged) {
          const movedSpot = await updateSpot(spot.id, {
            dayTag: target.nextDayTag,
          });

          if (!movedSpot) {
            throw new Error(t("tripDetail.error.moveMissing"));
          }
        }

        const nextSpots = await bulkUpdateSpotOrder(
          trip.id,
          nextOrderedIds.map((spotId, index) => ({
            id: spotId,
            sortOrder: index,
          })),
        );
        const nextTrip = await getTripById(trip.id);

        startTransition(() => {
          setSpots(sortSpotsForCanvas(nextSpots));
          setTrip((currentTrip) => nextTrip ?? currentTrip);
        });
      } catch (error) {
        setCanvasFeedback({
          kind: "error",
          message: getErrorMessage(error, t("tripDetail.error.move")),
        });
      } finally {
        setMovingSpotId(null);
      }
    },
    [boardColumns, spots, t, trip],
  );

  const handleAddPackingItem = useCallback(
    async (label: string) => {
      if (!trip) {
        throw new Error(t("tripDetail.error.load"));
      }

      const nextPackingItem: TripPackingItem = {
        id: createEntityId(),
        label: label.trim(),
        checked: false,
      };

      await commitTripUpdates({
        packingItems: [...trip.packingItems, nextPackingItem],
      });
    },
    [commitTripUpdates, t, trip],
  );

  const handleTogglePackingItem = useCallback(
    async (packingItemId: TripPackingItem["id"], checked: boolean) => {
      if (!trip) {
        throw new Error(t("tripDetail.error.load"));
      }

      await commitTripUpdates({
        packingItems: trip.packingItems.map((packingItem) =>
          packingItem.id === packingItemId
            ? {
                ...packingItem,
                checked,
              }
            : packingItem,
        ),
      });
    },
    [commitTripUpdates, t, trip],
  );

  const handleDeletePackingItem = useCallback(
    async (packingItemId: TripPackingItem["id"]) => {
      if (!trip) {
        throw new Error(t("tripDetail.error.load"));
      }

      await commitTripUpdates({
        packingItems: trip.packingItems.filter(
          (packingItem) => packingItem.id !== packingItemId,
        ),
      });
    },
    [commitTripUpdates, t, trip],
  );

  const handleSaveReservationMemo = useCallback(
    async (reservationMemo: string) => {
      await commitTripUpdates({
        reservationMemo: reservationMemo.trim(),
      });
    },
    [commitTripUpdates],
  );

  const handleDeleteSpot = useCallback(
    async (spotToDelete: Spot) => {
      try {
        const deletionResult = await deleteSpot(spotToDelete.id);

        if (!deletionResult) {
          throw new Error(t("tripDetail.error.deleteMissing"));
        }

        startTransition(() => {
          setSpots((currentSpots) =>
            currentSpots.filter((currentSpot) => currentSpot.id !== spotToDelete.id),
          );
          setTrip((currentTrip) =>
            currentTrip
              ? {
                  ...currentTrip,
                  updatedAt: deletionResult.updatedAt,
                }
              : currentTrip,
          );
        });
      } catch (error) {
        throw new Error(getErrorMessage(error, t("tripDetail.error.delete")));
      }
    },
    [t],
  );

  const handleExportTrip = useCallback(() => {
    if (!trip) {
      setExportFeedback({
        kind: "error",
        message: t("tripDetail.export.missingTrip"),
      });
      return;
    }

    setExportingKind("json");

    try {
      const documentData = buildTripExportDocument(trip, spots);
      const fileName = createTripExportFileName(trip);

      downloadTripExport(documentData, fileName);

      setExportFeedback({
        kind: "success",
        message: t("tripDetail.export.downloaded", { fileName }),
      });
    } catch (error) {
      setExportFeedback({
        kind: "error",
        message: getErrorMessage(error, t("tripDetail.export.failed")),
      });
    } finally {
      setExportingKind(null);
    }
  }, [spots, t, trip]);

  const handleExportItinerary = useCallback(() => {
    if (!trip) {
      setExportFeedback({
        kind: "error",
        message: t("tripDetail.export.missingTrip"),
      });
      return;
    }

    setExportingKind("itinerary");

    try {
      const htmlText = buildTripItineraryHtml(trip, spots, locale);
      const fileName = createTripItineraryFileName(trip);

      downloadTripItinerary(htmlText, fileName);

      setExportFeedback({
        kind: "success",
        message: t("tripDetail.export.itineraryDownloaded", { fileName }),
      });
    } catch (error) {
      setExportFeedback({
        kind: "error",
        message: getErrorMessage(error, t("tripDetail.export.itineraryFailed")),
      });
    } finally {
      setExportingKind(null);
    }
  }, [locale, spots, t, trip]);

  const handleImportFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;
    setSelectedImportFile(nextFile);
    setImportFeedback(null);
  };

  const handleImportTrip = useCallback(async () => {
    if (!selectedImportFile) {
      setImportFeedback({
        kind: "error",
        message: t("tripDetail.import.pickFile"),
      });
      return;
    }

    setIsImporting(true);
    setImportFeedback(null);

    try {
      const jsonText = await selectedImportFile.text();
      const documentData = parseTripImportJson(jsonText, locale);
      const importedResult = await importTripDocument(documentData);

      setImportFeedback({
        kind: "success",
        message: t("tripDetail.import.success", {
          title: importedResult.trip.title,
        }),
        importedTripId: importedResult.trip.id,
      });
      clearImportSelection();
    } catch (error) {
      setImportFeedback({
        kind: "error",
        message: getImportErrorMessage(error, t("tripDetail.import.failed")),
      });
    } finally {
      setIsImporting(false);
    }
  }, [clearImportSelection, locale, selectedImportFile, t]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <Link href="/plans" className="btn btn-secondary self-start">
        {t("tripDetail.backToPlans")}
      </Link>

      {loadState === "loading" ? <DetailLoadingState /> : null}

      {loadState === "error" ? (
        <FeedbackBanner
          tone="error"
          title={t("tripDetail.loadFailedTitle")}
          message={errorMessage ?? t("tripDetail.error.load")}
          action={
            <button
              type="button"
              onClick={() => {
                void loadTripDetail(true);
              }}
              className="btn btn-secondary"
            >
              {t("tripDetail.retry")}
            </button>
          }
        />
      ) : null}

      {loadState === "empty" ? (
        <EmptyState
          title={t("tripDetail.emptyTitle")}
          description={t("tripDetail.emptyDescription")}
          actionHref="/plans"
          actionLabel={t("tripDetail.backToPlans")}
        />
      ) : null}

      {loadState === "ready" && trip ? (
        <>
          <PageHero
            eyebrow={t("tripDetail.hero.eyebrow")}
            title={trip.title}
            description={t("tripDetail.hero.description", {
              destination: formatTripDestinationWithLocale(trip.destination, locale),
            })}
            aside={
              <div className="subtle-card px-5 py-5">
                <p className="text-sm font-semibold text-foreground">
                  {t("tripDetail.summary.title")}
                </p>
                <div className="mt-4 space-y-3 text-sm leading-7 text-muted">
                  <div className="flex items-center justify-between gap-4">
                    <span>{t("tripDetail.summary.moves")}</span>
                    <span className="font-semibold text-foreground">
                      {countFormatter.format(moveSpotCount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>{t("tripDetail.summary.plans")}</span>
                    <span className="font-semibold text-foreground">
                      {countFormatter.format(plannedSpotCount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>{t("tripDetail.summary.priced")}</span>
                    <span className="font-semibold text-foreground">
                      {countFormatter.format(pricedSpotCount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>{t("tripDetail.summary.estimated")}</span>
                    <span className="font-semibold text-foreground">
                      {pricedSpotCount > 0
                        ? formatSpotPriceLabel(estimatedPriceTotal, locale)
                        : t("format.spot.priceUnset")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <span>{t("tripDetail.summary.updated")}</span>
                    <span className="font-semibold text-foreground">
                      {formatTripUpdatedAt(trip.updatedAt, locale)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleExportItinerary}
                  disabled={exportingKind !== null}
                  className="btn btn-primary mt-5 w-full"
                >
                  {exportingKind === "itinerary"
                    ? t("tripDetail.export.itineraryLoading")
                    : t("tripDetail.export.itineraryIdle")}
                </button>
                <button
                  type="button"
                  onClick={handleExportTrip}
                  disabled={exportingKind !== null}
                  className="btn btn-secondary mt-3 w-full"
                >
                  {exportingKind === "json"
                    ? t("tripDetail.export.loading")
                    : t("tripDetail.export.idle")}
                </button>
                {exportFeedback ? (
                  <FeedbackBanner
                    tone={exportFeedback.kind === "success" ? "success" : "error"}
                    message={exportFeedback.message}
                    className="mt-3"
                  />
                ) : null}
              </div>
            }
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <span className="status-pill" data-tone="accent">
                  {t("tripDetail.hero.badge.mix")}
                </span>
                <span className="status-pill" data-tone="neutral">
                  {t("tripDetail.hero.badge.time")}
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="stat-card px-4 py-4">
                  <p className="text-xs font-medium tracking-[0.14em] text-muted">
                    {t("tripDetail.stat.dates")}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    {formatTripDateRange(trip.startDate, trip.endDate, locale)}
                  </p>
                </div>
                <div className="stat-card px-4 py-4">
                  <p className="text-xs font-medium tracking-[0.14em] text-muted">
                    {t("tripDetail.stat.destination")}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    {formatTripDestinationWithLocale(trip.destination, locale)}
                  </p>
                </div>
                <div className="stat-card px-4 py-4">
                  <p className="text-xs font-medium tracking-[0.14em] text-muted">
                    {t("tripDetail.stat.pieces")}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    {countFormatter.format(spots.length)}
                  </p>
                </div>
                <div className="stat-card px-4 py-4">
                  <p className="text-xs font-medium tracking-[0.14em] text-muted">
                    {t("tripDetail.stat.timed")}
                  </p>
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    {countFormatter.format(timedSpotCount)}
                  </p>
                </div>
              </div>
            </div>
          </PageHero>

          <DetailPanel
            title={t("tripDetail.panel.prep.title")}
            description={t("tripDetail.panel.prep.description")}
          >
            <TripPreparationPanel
              key={`${trip.id}:${trip.updatedAt}`}
              trip={trip}
              onAddPackingItem={handleAddPackingItem}
              onTogglePackingItem={handleTogglePackingItem}
              onDeletePackingItem={handleDeletePackingItem}
              onSaveReservationMemo={handleSaveReservationMemo}
            />
          </DetailPanel>

          <DetailPanel
            title={t("tripDetail.panel.add.title")}
            description={t("tripDetail.panel.add.description")}
          >
            <SpotQuickAddForm
              primaryInputRef={primaryInputRef}
              entryTypeValue={spotEntryTypeValue}
              titleValue={spotTitleValue}
              urlValue={spotUrlValue}
              memoValue={spotMemoValue}
              categoryValue={spotCategoryValue}
              iconValue={spotIconValue}
              accentColorValue={spotAccentColorValue}
              customLabelValue={spotCustomLabelValue}
              dayTagValue={spotDayTagValue}
              startTimeValue={spotStartTimeValue}
              endTimeValue={spotEndTimeValue}
              priceValue={spotPriceValue}
              entryTypeOptions={localizedEntryTypeOptions}
              categoryOptions={localizedCategoryOptions}
              iconOptions={localizedIconOptions}
              accentColorOptions={localizedAccentColorOptions}
              dayTagOptions={dayTagSelectOptions}
              templates={localizedSpotTemplates}
              errorMessage={spotInputErrorMessage}
              isSubmitting={isAddingSpot}
              onEntryTypeChange={(value) => {
                const nextEntryType = value as Spot["entryType"];
                const currentDefaultIcon = getDefaultSpotIcon(
                  spotEntryTypeValue,
                  spotCategoryValue,
                );
                const currentDefaultAccentColor = getDefaultSpotAccentColor(
                  spotEntryTypeValue,
                  spotCategoryValue,
                );
                setSpotEntryTypeValue(value as Spot["entryType"]);
                setSpotIconValue((currentIcon) =>
                  currentIcon === currentDefaultIcon
                    ? getDefaultSpotIcon(nextEntryType, spotCategoryValue)
                    : currentIcon,
                );
                setSpotAccentColorValue((currentAccentColor) =>
                  currentAccentColor === currentDefaultAccentColor
                    ? getDefaultSpotAccentColor(nextEntryType, spotCategoryValue)
                    : currentAccentColor,
                );
                setSpotInputErrorMessage(null);
                focusPrimaryInput();
              }}
              onTitleChange={(value) => {
                setSpotTitleValue(value);
                setSpotInputErrorMessage(null);
              }}
              onUrlChange={(value) => {
                setSpotUrlValue(value);
                setSpotInputErrorMessage(null);
              }}
              onMemoChange={setSpotMemoValue}
              onCategoryChange={(value) => {
                const nextCategory = value as Spot["category"];
                const currentDefaultIcon = getDefaultSpotIcon(
                  spotEntryTypeValue,
                  spotCategoryValue,
                );
                const currentDefaultAccentColor = getDefaultSpotAccentColor(
                  spotEntryTypeValue,
                  spotCategoryValue,
                );
                setSpotCategoryValue(nextCategory);
                setSpotIconValue((currentIcon) =>
                  currentIcon === currentDefaultIcon
                    ? getDefaultSpotIcon(spotEntryTypeValue, nextCategory)
                    : currentIcon,
                );
                setSpotAccentColorValue((currentAccentColor) =>
                  currentAccentColor === currentDefaultAccentColor
                    ? getDefaultSpotAccentColor(spotEntryTypeValue, nextCategory)
                    : currentAccentColor,
                );
              }}
              onIconChange={(value) => {
                setSpotIconValue(value as NonNullable<Spot["icon"]>);
              }}
              onAccentColorChange={(value) => {
                setSpotAccentColorValue(
                  value as NonNullable<Spot["accentColor"]>,
                );
              }}
              onCustomLabelChange={(value) => {
                setSpotCustomLabelValue(value);
              }}
              onDayTagChange={(value) => {
                setSpotDayTagValue(value as NonNullable<Spot["dayTag"]>);
              }}
              onStartTimeChange={(value) => {
                setSpotStartTimeValue(value);
                setSpotInputErrorMessage(null);
              }}
              onEndTimeChange={(value) => {
                setSpotEndTimeValue(value);
                setSpotInputErrorMessage(null);
              }}
              onPriceChange={(value) => {
                setSpotPriceValue(value);
                setSpotInputErrorMessage(null);
              }}
              onApplyTemplate={handleApplyTemplate}
              onSubmit={handleAddSpot}
            />
          </DetailPanel>

          <DetailPanel
            title={t("tripDetail.panel.board.title")}
            description={t("tripDetail.panel.board.description")}
          >
            <div className="space-y-4 xl:-mx-2">
              {canvasFeedback ? (
                <FeedbackBanner
                  tone={canvasFeedback.kind === "success" ? "success" : "error"}
                  message={canvasFeedback.message}
                />
              ) : null}
              <SpotPlanningBoard
                columns={boardColumns}
                spots={spots}
                movingSpotId={movingSpotId}
                onMoveSpot={handleMoveSpotToDay}
              />
            </div>
          </DetailPanel>

          <DetailPanel
            title={t("tripDetail.panel.map.title")}
            description={t("tripDetail.panel.map.description")}
          >
            <TripTimelinePreview trip={trip} spots={spots} />
          </DetailPanel>

          <DetailPanel
            title={t("tripDetail.panel.list.title")}
            description={t("tripDetail.panel.list.description", {
              count: countFormatter.format(spots.length),
            })}
          >
            <div className="space-y-5">
              <SpotFilterPanel
                filterState={filterState}
                entryTypeOptions={entryTypeOptions}
                categoryOptions={categoryOptions}
                dayTagOptions={dayTagOptions}
                resultCount={filteredSpots.length}
                totalCount={spots.length}
                hasActiveFilters={hasActiveFilters}
                isDisabled={spots.length === 0}
                onKeywordChange={setKeyword}
                onEntryTypeChange={setEntryType}
                onCategoryChange={setCategory}
                onDayTagChange={setDayTag}
                onFavoriteOnlyChange={setFavoriteOnly}
                onUnvisitedOnlyChange={setUnvisitedOnly}
                onReset={resetFilters}
              />

              {spots.length === 0 ? (
                <EmptyState
                  title={t("tripDetail.emptyPieces.title")}
                  description={t("tripDetail.emptyPieces.description")}
                />
              ) : filteredSpots.length === 0 ? (
                <EmptyState
                  title={t("tripDetail.emptyFilter.title")}
                  description={t("tripDetail.emptyFilter.description")}
                />
              ) : (
                <SpotEditorList
                  spots={filteredSpots}
                  dayTagOptions={dayTagSelectOptions}
                  overlapMessagesBySpotId={overlapMessagesBySpotId}
                  onSaveSpot={handleSaveSpot}
                  onDeleteSpot={handleDeleteSpot}
                />
              )}
            </div>
          </DetailPanel>

          <DetailPanel
            title={t("tripDetail.panel.import.title")}
            description={t("tripDetail.panel.import.description")}
          >
            <div className="space-y-5">
              <FeedbackBanner
                tone="warning"
                title={t("tripDetail.import.warningTitle")}
                message={t("tripDetail.import.warningMessage")}
              />

              <input
                ref={importFileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFileChange}
                className="hidden"
              />

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    importFileInputRef.current?.click();
                  }}
                  disabled={isImporting}
                  className="btn btn-secondary"
                >
                  {t("tripDetail.import.select")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void handleImportTrip();
                  }}
                  disabled={!selectedImportFile || isImporting}
                  className="btn btn-primary"
                >
                  {isImporting
                    ? t("tripDetail.import.loading")
                    : t("tripDetail.import.idle")}
                </button>
              </div>

              <div className="subtle-card px-4 py-3 text-sm text-muted">
                {selectedImportFile
                  ? t("tripDetail.import.selected", {
                      fileName: selectedImportFile.name,
                    })
                  : t("tripDetail.import.none")}
              </div>

              {importFeedback ? (
                <FeedbackBanner
                  tone={importFeedback.kind === "success" ? "success" : "error"}
                  message={importFeedback.message}
                  action={
                    importFeedback.kind === "success" &&
                    importFeedback.importedTripId ? (
                      <Link
                        href={`/trips/${importFeedback.importedTripId}`}
                        className="btn btn-success"
                      >
                        {t("tripDetail.import.open")}
                      </Link>
                    ) : undefined
                  }
                />
              ) : null}
            </div>
          </DetailPanel>
        </>
      ) : null}
    </div>
  );
}
