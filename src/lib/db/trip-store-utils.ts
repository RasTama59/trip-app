import type { ISODateTimeString, Trip, TripId } from "@/types";
import { requestToPromise } from "./indexeddb-utils";
import { normalizeStoredTrip } from "./trip-record";

export async function getTripFromStore(
  tripsStore: IDBObjectStore,
  tripId: TripId,
  operation: string,
): Promise<Trip | null> {
  const trip = await requestToPromise<Trip | undefined>(
    tripsStore.get(tripId),
    operation,
  );

  return trip ? normalizeStoredTrip(trip) : null;
}

export async function touchTripUpdatedAtInStore(
  tripsStore: IDBObjectStore,
  tripId: TripId,
  updatedAt: ISODateTimeString,
): Promise<Trip | null> {
  const existingTrip = await getTripFromStore(
    tripsStore,
    tripId,
    "read trip for updatedAt touch",
  );

  if (!existingTrip) {
    return null;
  }

  const nextTrip: Trip = {
    ...existingTrip,
    updatedAt,
  };

  await requestToPromise(tripsStore.put(nextTrip), "touch trip updatedAt");
  return nextTrip;
}
