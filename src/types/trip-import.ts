import type { ISODateTimeString } from "./common";
import type { Spot } from "./spot";
import type { Trip } from "./trip";

export interface TripImportResult {
  trip: Trip;
  spots: Spot[];
  importedAt: ISODateTimeString;
}
