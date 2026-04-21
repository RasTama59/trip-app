import type { Spot, Trip, TripExportDocument, TripImportResult } from "@/types";
import {
  normalizeSpotAccentColor,
  normalizeSpotCustomLabel,
} from "@/lib/spot-appearance";
import { normalizeSpotIcon } from "@/lib/spot-icons";
import {
  createEntityId,
  createTimestamp,
  requestToPromise,
  withDatabaseTransaction,
  wrapDatabaseError,
} from "./indexeddb-utils";
import { DB_STORES } from "./schema";

function sortImportedSpots(spots: ReadonlyArray<Spot>): Spot[] {
  return [...spots]
    .map((spot, index) => ({ spot, index }))
    .sort((left, right) => {
      if (left.spot.sortOrder !== right.spot.sortOrder) {
        return left.spot.sortOrder - right.spot.sortOrder;
      }

      return left.index - right.index;
    })
    .map(({ spot }) => spot);
}

export async function importTripDocument(
  documentData: TripExportDocument,
): Promise<TripImportResult> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.trips, DB_STORES.spots] as const,
      mode: "readwrite",
      operation: "import trip document",
      callback: async ({ trips, spots }) => {
        const importedAt = createTimestamp();
        const nextTripId = createEntityId();
        const sortedSpots = sortImportedSpots(documentData.spots);

        const nextTrip: Trip = {
          id: nextTripId,
          title: documentData.trip.title,
          destination: documentData.trip.destination,
          startDate: documentData.trip.startDate,
          endDate: documentData.trip.endDate,
          packingItems: documentData.trip.packingItems.map((item) => ({
            id: createEntityId(),
            label: item.label,
            checked: item.checked,
          })),
          reservationMemo: documentData.trip.reservationMemo,
          createdAt: importedAt,
          updatedAt: importedAt,
        };

        await requestToPromise(trips.add(nextTrip), "add imported trip");

        const nextSpots: Spot[] = [];

        for (const [index, importedSpot] of sortedSpots.entries()) {
          const nextSpot: Spot = {
            id: createEntityId(),
            tripId: nextTripId,
            entryType: importedSpot.entryType,
            icon: normalizeSpotIcon(
              importedSpot.icon,
              importedSpot.entryType,
              importedSpot.category,
            ),
            accentColor: normalizeSpotAccentColor(
              importedSpot.accentColor,
              importedSpot.entryType,
              importedSpot.category,
            ),
            customLabel: normalizeSpotCustomLabel(importedSpot.customLabel),
            url: importedSpot.url,
            title: importedSpot.title,
            memo: importedSpot.memo,
            category: importedSpot.category,
            dayTag: importedSpot.dayTag,
            startTime: importedSpot.startTime,
            endTime: importedSpot.endTime,
            price: importedSpot.price,
            visited: importedSpot.visited,
            favorite: importedSpot.favorite,
            sortOrder: index,
            createdAt: importedAt,
            updatedAt: importedAt,
          };

          await requestToPromise(spots.add(nextSpot), "add imported spot");
          nextSpots.push(nextSpot);
        }

        return {
          trip: nextTrip,
          spots: nextSpots,
          importedAt,
        };
      },
    });
  } catch (error) {
    throw wrapDatabaseError("import trip document", error);
  }
}
