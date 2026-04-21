import { compareSpotTimes } from "@/lib/spot-input";
import { DEFAULT_SPOT_DAY_TAG, type Spot } from "@/types";

export function normalizeSpotDayTag(dayTag: Spot["dayTag"]): string {
  return dayTag ?? DEFAULT_SPOT_DAY_TAG;
}

export function sortSpotsForCanvas(spots: ReadonlyArray<Spot>): Spot[] {
  return [...spots].sort((leftSpot, rightSpot) => {
    if (leftSpot.sortOrder !== rightSpot.sortOrder) {
      return leftSpot.sortOrder - rightSpot.sortOrder;
    }

    const timeOrder = compareSpotTimes(
      leftSpot.startTime,
      leftSpot.endTime,
      rightSpot.startTime,
      rightSpot.endTime,
    );

    if (timeOrder !== 0) {
      return timeOrder;
    }

    if (leftSpot.createdAt !== rightSpot.createdAt) {
      return leftSpot.createdAt.localeCompare(rightSpot.createdAt);
    }

    return leftSpot.id.localeCompare(rightSpot.id);
  });
}

export function getSpotsForCanvasColumn(
  spots: ReadonlyArray<Spot>,
  columnValue: string,
): Spot[] {
  return sortSpotsForCanvas(
    spots.filter((spot) => normalizeSpotDayTag(spot.dayTag) === columnValue),
  );
}
