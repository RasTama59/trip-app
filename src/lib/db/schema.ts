export const TRIP_APP_DB_NAME = "trip-shiori-db";

export const TRIP_APP_DB_VERSION = 1;

export const DB_STORES = {
  trips: "trips",
  spots: "spots",
} as const;

export type DatabaseStoreName = (typeof DB_STORES)[keyof typeof DB_STORES];

export const DB_INDEXES = {
  trips: {
    updatedAt: "by_updatedAt",
  },
  spots: {
    tripId: "by_tripId",
    tripIdSortOrder: "by_tripId_sortOrder",
    tripIdUpdatedAt: "by_tripId_updatedAt",
  },
} as const;
