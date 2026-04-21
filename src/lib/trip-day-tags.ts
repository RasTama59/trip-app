import type { AppLocale } from "@/lib/i18n";
import {
  DEFAULT_SPOT_DAY_TAG,
  INITIAL_DAY_TAG_OPTIONS,
  type Spot,
  type Trip,
} from "@/types";
import { formatSpotDayTagLabel } from "./spot-formatters";

export type TripBoardColumn = {
  value: string;
  label: string;
  dateLabel?: string;
  isUnscheduled?: boolean;
};

function parseDate(value: string | null): Date | null {
  if (!value) {
    return null;
  }

  const parsedDate = new Date(value);
  return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

function getTripDurationDays(trip: Trip): number | null {
  const startDate = parseDate(trip.startDate);
  const endDate = parseDate(trip.endDate);

  if (!startDate || !endDate) {
    return null;
  }

  const diffInMilliseconds = endDate.getTime() - startDate.getTime();

  if (diffInMilliseconds < 0) {
    return null;
  }

  return Math.floor(diffInMilliseconds / (1000 * 60 * 60 * 24)) + 1;
}

function createDayColumn(
  dayIndex: number,
  trip: Trip,
  locale: AppLocale,
): TripBoardColumn {
  const startDate = parseDate(trip.startDate);
  const columnDate = startDate
    ? new Date(startDate.getTime() + (dayIndex - 1) * 24 * 60 * 60 * 1000)
    : null;
  const shortDateFormatter = new Intl.DateTimeFormat(
    locale === "ja" ? "ja-JP" : "en-US",
    {
      month: "numeric",
      day: "numeric",
    },
  );

  return {
    value: `day${dayIndex}`,
    label:
      locale === "ja"
        ? `${dayIndex}日目`
        : `Day ${dayIndex}`,
    dateLabel: columnDate ? shortDateFormatter.format(columnDate) : undefined,
  };
}

function collectExtraDayTags(
  spots: ReadonlyArray<Spot>,
  existingColumnValues: Set<string>,
  locale: AppLocale,
): TripBoardColumn[] {
  const extraDayTagMap = new Map<string, TripBoardColumn>();

  for (const spot of spots) {
    const currentDayTag = spot.dayTag?.trim();

    if (
      !currentDayTag ||
      currentDayTag === DEFAULT_SPOT_DAY_TAG ||
      existingColumnValues.has(currentDayTag) ||
      extraDayTagMap.has(currentDayTag)
    ) {
      continue;
    }

    extraDayTagMap.set(currentDayTag, {
      value: currentDayTag,
      label: formatSpotDayTagLabel(currentDayTag, locale),
    });
  }

  return [...extraDayTagMap.values()];
}

export function buildTripBoardColumns(
  trip: Trip,
  spots: ReadonlyArray<Spot>,
  locale: AppLocale = "ja",
): TripBoardColumn[] {
  const durationDays = getTripDurationDays(trip);
  const scheduledColumns =
    durationDays && durationDays > 0
      ? Array.from({ length: durationDays }, (_, index) =>
          createDayColumn(index + 1, trip, locale),
        )
      : INITIAL_DAY_TAG_OPTIONS.filter(
          (option) => option.value !== DEFAULT_SPOT_DAY_TAG,
        ).map((option) => ({
          value: option.value,
          label: formatSpotDayTagLabel(option.value, locale),
        }));

  const existingColumnValues = new Set(
    scheduledColumns.map((column) => column.value),
  );

  const extraColumns = collectExtraDayTags(spots, existingColumnValues, locale);

  return [
    ...scheduledColumns,
    ...extraColumns,
    {
      value: DEFAULT_SPOT_DAY_TAG,
      label: formatSpotDayTagLabel(DEFAULT_SPOT_DAY_TAG, locale),
      isUnscheduled: true,
    },
  ];
}
