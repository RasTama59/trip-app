import type { CreateTripInput, Trip, TripId, UpdateTripInput } from "@/types";
import {
  createEntityId,
  createTimestamp,
  readAllFromCursor,
  requestToPromise,
  withDatabaseTransaction,
  wrapDatabaseError,
} from "./indexeddb-utils";
import { DB_INDEXES, DB_STORES } from "./schema";
import { deleteSpotsByTripIdFromStore } from "./spots";
import { normalizeStoredTrip } from "./trip-record";

export async function getAllTrips(): Promise<Trip[]> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.trips] as const,
      mode: "readonly",
      operation: "get all trips",
      callback: async ({ trips }) => {
        const storedTrips = await readAllFromCursor<Trip>(
          trips.index(DB_INDEXES.trips.updatedAt),
          "get all trips",
          null,
          "prev",
        );

        return storedTrips.map((trip) => normalizeStoredTrip(trip));
      },
    });
  } catch (error) {
    throw wrapDatabaseError("get all trips", error);
  }
}

export async function getTripById(tripId: TripId): Promise<Trip | null> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.trips] as const,
      mode: "readonly",
      operation: "get trip by id",
      callback: async ({ trips }) => {
        const trip = await requestToPromise<Trip | undefined>(
          trips.get(tripId),
          "get trip by id",
        );

        return trip ? normalizeStoredTrip(trip) : null;
      },
    });
  } catch (error) {
    throw wrapDatabaseError("get trip by id", error);
  }
}

export async function createTrip(input: CreateTripInput): Promise<Trip> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.trips] as const,
      mode: "readwrite",
      operation: "create trip",
      callback: async ({ trips }) => {
        const timestamp = createTimestamp();
        const nextTrip: Trip = {
          id: createEntityId(),
          title: input.title,
          destination: input.destination,
          startDate: input.startDate ?? null,
          endDate: input.endDate ?? null,
          packingItems: input.packingItems ?? [],
          reservationMemo: input.reservationMemo ?? "",
          createdAt: timestamp,
          updatedAt: timestamp,
        };

        await requestToPromise(trips.add(nextTrip), "create trip");
        return nextTrip;
      },
    });
  } catch (error) {
    throw wrapDatabaseError("create trip", error);
  }
}

export async function updateTrip(
  tripId: TripId,
  updates: UpdateTripInput,
): Promise<Trip | null> {
  try {
    return await withDatabaseTransaction({
      storeNames: [DB_STORES.trips] as const,
      mode: "readwrite",
      operation: "update trip",
      callback: async ({ trips }) => {
        const existingTrip = await requestToPromise<Trip | undefined>(
          trips.get(tripId),
          "read trip for update",
        );

        if (!existingTrip) {
          return null;
        }

        const nextTrip: Trip = normalizeStoredTrip({
          ...existingTrip,
          ...updates,
          updatedAt: createTimestamp(),
        });

        await requestToPromise(trips.put(nextTrip), "update trip");
        return nextTrip;
      },
    });
  } catch (error) {
    throw wrapDatabaseError("update trip", error);
  }
}

export async function deleteTrip(tripId: TripId): Promise<void> {
  try {
    await withDatabaseTransaction({
      storeNames: [DB_STORES.trips, DB_STORES.spots] as const,
      mode: "readwrite",
      operation: "delete trip",
      callback: async ({ trips, spots }) => {
        // Delete related spots inside the same transaction so the cascade stays atomic.
        await deleteSpotsByTripIdFromStore(spots, tripId);
        await requestToPromise(trips.delete(tripId), "delete trip");
      },
    });
  } catch (error) {
    throw wrapDatabaseError("delete trip", error);
  }
}
