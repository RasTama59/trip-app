import type {
  Spot,
  SpotCategory,
  SpotDayTag,
  SpotEntryType,
  SpotIcon,
} from "./spot";
import type { TripId } from "./trip";
import type { TimeString } from "./common";

export const SPOT_IMPORT_SOURCES = ["manual", "clipboard", "csv"] as const;

export type SpotImportSource = (typeof SPOT_IMPORT_SOURCES)[number];

export interface SpotImportDraft {
  tripId: TripId;
  entryType?: SpotEntryType;
  icon?: SpotIcon;
  url: string;
  title?: string;
  memo?: string;
  category?: SpotCategory;
  dayTag?: SpotDayTag;
  startTime?: TimeString | null;
  endTime?: TimeString | null;
  price?: number | null;
  visited?: boolean;
  favorite?: boolean;
}

export interface SpotImportBatch {
  tripId: TripId;
  source: SpotImportSource;
  items: SpotImportDraft[];
}

export interface SpotImportResult {
  importedCount: number;
  items: Spot[];
}
