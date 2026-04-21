import type { AppLocale } from "@/lib/i18n";
import { getSpotsForCanvasColumn, sortSpotsForCanvas } from "@/lib/spot-order";
import { buildTripBoardColumns, type TripBoardColumn } from "@/lib/trip-day-tags";
import type { Spot, Trip } from "@/types";

export type TripTimelineSection = TripBoardColumn & {
  spots: Spot[];
};

function hasValidTripDateRange(trip: Trip): boolean {
  if (!trip.startDate || !trip.endDate) {
    return false;
  }

  const startDate = new Date(trip.startDate);
  const endDate = new Date(trip.endDate);

  if (
    Number.isNaN(startDate.getTime()) ||
    Number.isNaN(endDate.getTime()) ||
    endDate.getTime() < startDate.getTime()
  ) {
    return false;
  }

  return true;
}

export function sortSpotsForTimeline(spots: ReadonlyArray<Spot>): Spot[] {
  return sortSpotsForCanvas(spots);
}

export function buildTripTimelineSections(
  trip: Trip,
  spots: ReadonlyArray<Spot>,
  locale: AppLocale,
): TripTimelineSection[] {
  const showEmptyScheduledDays = hasValidTripDateRange(trip);

  return buildTripBoardColumns(trip, spots, locale)
    .map((column) => {
      const columnSpots = sortSpotsForTimeline(
        getSpotsForCanvasColumn(spots, column.value),
      );

      return {
        ...column,
        spots: columnSpots,
      };
    })
    .filter((column) => {
      if (column.spots.length > 0) {
        return true;
      }

      if (column.isUnscheduled) {
        return false;
      }

      return showEmptyScheduledDays;
    });
}
