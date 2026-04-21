import type { Trip, TripPackingItem } from "@/types";

type PartialTripRecord = Partial<Trip> & Pick<Trip, "id">;

function readString(value: unknown, fallbackValue = ""): string {
  return typeof value === "string" ? value : fallbackValue;
}

function normalizePackingItem(value: unknown): TripPackingItem | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const record = value as Partial<TripPackingItem>;
  const id = readString(record.id).trim();
  const label = readString(record.label).trim();

  if (id.length === 0 || label.length === 0) {
    return null;
  }

  return {
    id,
    label,
    checked: record.checked === true,
  };
}

function normalizePackingItems(value: unknown): TripPackingItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => normalizePackingItem(item))
    .filter((item): item is TripPackingItem => item !== null);
}

export function normalizeStoredTrip(record: PartialTripRecord): Trip {
  return {
    id: record.id,
    title: readString(record.title),
    destination: readString(record.destination),
    startDate: typeof record.startDate === "string" ? record.startDate : null,
    endDate: typeof record.endDate === "string" ? record.endDate : null,
    packingItems: normalizePackingItems(record.packingItems),
    reservationMemo: readString(record.reservationMemo),
    createdAt: readString(record.createdAt),
    updatedAt: readString(record.updatedAt),
  };
}
