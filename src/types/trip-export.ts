import type { ISODateTimeString } from "./common";
import type { Spot } from "./spot";
import type { Trip } from "./trip";

export const TRIP_EXPORT_KIND = "trip-plan-export" as const;

export const TRIP_EXPORT_VERSION = 4 as const;

export const SUPPORTED_TRIP_EXPORT_VERSIONS = [
  1,
  2,
  3,
  TRIP_EXPORT_VERSION,
] as const;

export type TripExportKind = typeof TRIP_EXPORT_KIND;

export type TripExportVersion =
  (typeof SUPPORTED_TRIP_EXPORT_VERSIONS)[number];

export interface TripExportDocument {
  kind: TripExportKind;
  version: TripExportVersion;
  exportedAt: ISODateTimeString;
  trip: Trip;
  spots: Spot[];
}
