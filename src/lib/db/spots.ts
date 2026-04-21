import type {
  CreateSpotInput,
  ISODateTimeString,
  SortOrderValue,
  Spot,
  SpotId,
  SpotOrderUpdate,
  TripId,
  UpdateSpotInput,
} from "@/types";
import { DEFAULT_SPOT_DAY_TAG, DEFAULT_SPOT_ENTRY_TYPE } from "@/types";
import {
  normalizeSpotAccentColor,
  normalizeSpotCustomLabel,
} from "@/lib/spot-appearance";
import { normalizeSpotIcon } from "@/lib/spot-icons";
import {
  createEntityId,
  createTimestamp,
  deleteAllWithCursor,
  readAllFromCursor,
  readFirstFromCursor,
  requestToPromise,
  withDatabaseTransaction,
  wrapDatabaseError,
} from "./indexeddb-utils";
import { DB_INDEXES, DB_STORES } from "./schema";
import {
  getTripFromStore,
  touchTripUpdatedAtInStore,
} from "./trip-store-utils";
import { normalizeStoredSpot } from "./spot-record";

function createTripSpotRange(tripId: TripId): IDBKeyRange {
  return IDBKeyRange.bound(
    [tripId, Number.MIN_SAFE_INTEGER],
    [tripId, Number.MAX_SAFE_INTEGER],
  );
}

async function getNextSpotSortOrder(
  spotsStore: IDBObjectStore,
  tripId: TripId,
): Promise<SortOrderValue> {
  const lastSpot = await readFirstFromCursor<Spot>(
    spotsStore.index(DB_INDEXES.spots.tripIdSortOrder),
    "get next spot sort order",
    createTripSpotRange(tripId),
    "prev",
  );

  return lastSpot ? lastSpot.sortOrder + 1 : 0;
}

async function deleteSpotsByTripIdFromStore(
  spotsStore: IDBObjectStore,
  tripId: TripId,
): Promise<number> {
  return deleteAllWithCursor(
    spotsStore.index(DB_INDEXES.spots.tripId),
    "delete spots by trip id",
    IDBKeyRange.only(tripId),
  );
}

export async function getSpotsByTripId(tripId: TripId): Promise<Spot[]> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.spots] as const,
      mode: "readonly",
      operation: "get spots by trip id",
      callback: async ({ spots }) => {
        const storedSpots = await readAllFromCursor<Spot>(
          spots.index(DB_INDEXES.spots.tripIdSortOrder),
          "get spots by trip id",
          createTripSpotRange(tripId),
          "next",
        );

        return storedSpots.map((spot) => normalizeStoredSpot(spot));
      },
    });
  } catch (error) {
    throw wrapDatabaseError("get spots by trip id", error);
  }
}

export async function getSpotCountByTripId(tripId: TripId): Promise<number> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.spots] as const,
      mode: "readonly",
      operation: "get spot count by trip id",
      callback: async ({ spots }) => {
        return requestToPromise(
          spots.index(DB_INDEXES.spots.tripId).count(IDBKeyRange.only(tripId)),
          "get spot count by trip id",
        );
      },
    });
  } catch (error) {
    throw wrapDatabaseError("get spot count by trip id", error);
  }
}

export async function createSpot(input: CreateSpotInput): Promise<Spot> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.spots, DB_STORES.trips] as const,
      mode: "readwrite",
      operation: "create spot",
      callback: async ({ spots, trips }) => {
        const existingTrip = await getTripFromStore(
          trips,
          input.tripId,
          "read trip for create spot",
        );

        if (!existingTrip) {
          throw new Error("関連する旅行プランが見つかりません。");
        }

        const timestamp = createTimestamp();
        const sortOrder =
          input.sortOrder ?? (await getNextSpotSortOrder(spots, input.tripId));

        const nextSpot: Spot = {
          id: createEntityId(),
          tripId: input.tripId,
          entryType: input.entryType ?? DEFAULT_SPOT_ENTRY_TYPE,
          icon: normalizeSpotIcon(
            input.icon,
            input.entryType ?? DEFAULT_SPOT_ENTRY_TYPE,
            input.category,
          ),
          accentColor: normalizeSpotAccentColor(
            input.accentColor,
            input.entryType ?? DEFAULT_SPOT_ENTRY_TYPE,
            input.category,
          ),
          customLabel: normalizeSpotCustomLabel(input.customLabel),
          url: input.url,
          title: input.title,
          memo: input.memo ?? "",
          category: input.category,
          dayTag: input.dayTag ?? DEFAULT_SPOT_DAY_TAG,
          startTime: input.startTime ?? null,
          endTime: input.endTime ?? null,
          price: input.price ?? null,
          visited: input.visited ?? false,
          favorite: input.favorite ?? false,
          sortOrder,
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        await requestToPromise(spots.add(nextSpot), "create spot");
        await touchTripUpdatedAtInStore(trips, input.tripId, timestamp);
        return nextSpot;
      },
    });
  } catch (error) {
    throw wrapDatabaseError("create spot", error);
  }
}

export async function updateSpot(
  spotId: SpotId,
  updates: UpdateSpotInput,
): Promise<Spot | null> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.spots, DB_STORES.trips] as const,
      mode: "readwrite",
      operation: "update spot",
      callback: async ({ spots, trips }) => {
        const storedSpot = await requestToPromise<Spot | undefined>(
          spots.get(spotId),
          "read spot for update",
        );

        if (!storedSpot) {
          return null;
        }

        const existingSpot = normalizeStoredSpot(storedSpot);

        const mergedSpot: Spot = {
          ...existingSpot,
          ...updates,
          updatedAt: createTimestamp(),
        };
        const nextSpot: Spot = {
          ...mergedSpot,
          icon: normalizeSpotIcon(
            mergedSpot.icon,
            mergedSpot.entryType,
            mergedSpot.category,
          ),
          accentColor: normalizeSpotAccentColor(
            mergedSpot.accentColor,
            mergedSpot.entryType,
            mergedSpot.category,
          ),
          customLabel: normalizeSpotCustomLabel(mergedSpot.customLabel),
        };

        await requestToPromise(spots.put(nextSpot), "update spot");
        await touchTripUpdatedAtInStore(
          trips,
          existingSpot.tripId,
          nextSpot.updatedAt,
        );
        return nextSpot;
      },
    });
  } catch (error) {
    throw wrapDatabaseError("update spot", error);
  }
}

export interface DeleteSpotResult {
  tripId: TripId;
  updatedAt: ISODateTimeString;
}

export async function deleteSpot(
  spotId: SpotId,
): Promise<DeleteSpotResult | null> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.spots, DB_STORES.trips] as const,
      mode: "readwrite",
      operation: "delete spot",
      callback: async ({ spots, trips }) => {
        const storedSpot = await requestToPromise<Spot | undefined>(
          spots.get(spotId),
          "read spot for delete",
        );

        if (!storedSpot) {
          return null;
        }

        const existingSpot = normalizeStoredSpot(storedSpot);

        await requestToPromise(spots.delete(spotId), "delete spot");
        const updatedAt = createTimestamp();

        await touchTripUpdatedAtInStore(trips, existingSpot.tripId, updatedAt);

        return {
          tripId: existingSpot.tripId,
          updatedAt,
        };
      },
    });
  } catch (error) {
    throw wrapDatabaseError("delete spot", error);
  }
}

export async function bulkUpdateSpotOrder(
  tripId: TripId,
  updates: ReadonlyArray<SpotOrderUpdate>,
): Promise<Spot[]> {
  try {
    await withDatabaseTransaction({
      storeNames: [DB_STORES.spots, DB_STORES.trips] as const,
      mode: "readwrite",
      operation: "bulk update spot order",
      callback: async ({ spots, trips }) => {
        const timestamp = createTimestamp();
        let hasUpdatedSpot = false;

        for (const update of updates) {
          const storedSpot = await requestToPromise<Spot | undefined>(
            spots.get(update.id),
            "read spot for bulk order update",
          );

          if (!storedSpot) {
            continue;
          }

          const existingSpot = normalizeStoredSpot(storedSpot);

          if (existingSpot.tripId !== tripId) {
            throw new Error("Spot does not belong to the requested trip.");
          }

          const nextSpot: Spot = {
            ...existingSpot,
            sortOrder: update.sortOrder,
            updatedAt: timestamp,
          };

          await requestToPromise(spots.put(nextSpot), "bulk update spot order");
          hasUpdatedSpot = true;
        }

        if (hasUpdatedSpot) {
          await touchTripUpdatedAtInStore(trips, tripId, timestamp);
        }
      },
    });

    return getSpotsByTripId(tripId);
  } catch (error) {
    throw wrapDatabaseError("bulk update spot order", error);
  }
}

export async function deleteSpotsByTripId(tripId: TripId): Promise<number> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.spots, DB_STORES.trips] as const,
      mode: "readwrite",
      operation: "delete spots by trip id",
      callback: async ({ spots, trips }) => {
        const deletedCount = await deleteSpotsByTripIdFromStore(spots, tripId);

        if (deletedCount > 0) {
          await touchTripUpdatedAtInStore(trips, tripId, createTimestamp());
        }

        return deletedCount;
      },
    });
  } catch (error) {
    throw wrapDatabaseError("delete spots by trip id", error);
  }
}

export { deleteSpotsByTripIdFromStore };
