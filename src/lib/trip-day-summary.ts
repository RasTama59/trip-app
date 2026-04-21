import { getSpotsForCanvasColumn } from "@/lib/spot-order";
import type { TripBoardColumn } from "@/lib/trip-day-tags";
import type { Spot } from "@/types";

export type SpotOverlapPair = {
  leftSpot: Spot;
  rightSpot: Spot;
};

export type TripDaySummary = {
  column: TripBoardColumn;
  spots: Spot[];
  totalSpots: number;
  timedSpots: number;
  moveSpots: number;
  totalPrice: number;
  firstStartTime: Spot["startTime"];
  lastEndTime: Spot["endTime"];
  overlapPairs: SpotOverlapPair[];
};

function buildSpotOverlapPairs(spots: ReadonlyArray<Spot>): SpotOverlapPair[] {
  const timedSpots = spots.filter(
    (spot): spot is Spot & { startTime: string; endTime: string } =>
      typeof spot.startTime === "string" && typeof spot.endTime === "string",
  );

  const activeSpots: (Spot & { startTime: string; endTime: string })[] = [];
  const overlapPairs: SpotOverlapPair[] = [];

  for (const currentSpot of timedSpots) {
    const nextActiveSpots = activeSpots.filter(
      (activeSpot) => activeSpot.endTime > currentSpot.startTime,
    );

    for (const activeSpot of nextActiveSpots) {
      overlapPairs.push({
        leftSpot: activeSpot,
        rightSpot: currentSpot,
      });
    }

    nextActiveSpots.push(currentSpot);
    nextActiveSpots.sort((leftSpot, rightSpot) =>
      leftSpot.endTime.localeCompare(rightSpot.endTime),
    );

    activeSpots.splice(0, activeSpots.length, ...nextActiveSpots);
  }

  return overlapPairs;
}

export function buildTripDaySummaries(
  columns: ReadonlyArray<TripBoardColumn>,
  spots: ReadonlyArray<Spot>,
): TripDaySummary[] {
  return columns.map((column) => {
    const columnSpots = getSpotsForCanvasColumn(spots, column.value);
    const timedSpots = columnSpots.filter(
      (spot) => spot.startTime !== null || spot.endTime !== null,
    );
    const pricedSpots = columnSpots.filter((spot) => spot.price !== null);

    return {
      column,
      spots: columnSpots,
      totalSpots: columnSpots.length,
      timedSpots: timedSpots.length,
      moveSpots: columnSpots.filter((spot) => spot.entryType === "move").length,
      totalPrice: pricedSpots.reduce(
        (priceTotal, spot) => priceTotal + (spot.price ?? 0),
        0,
      ),
      firstStartTime:
        columnSpots.find((spot) => spot.startTime !== null)?.startTime ?? null,
      lastEndTime:
        [...columnSpots]
          .reverse()
          .find((spot) => spot.endTime !== null)?.endTime ?? null,
      overlapPairs: buildSpotOverlapPairs(columnSpots),
    };
  });
}
