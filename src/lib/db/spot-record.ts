import {
  DEFAULT_SPOT_CATEGORY,
  DEFAULT_SPOT_DAY_TAG,
  DEFAULT_SPOT_ENTRY_TYPE,
  type Spot,
  type TimeString,
} from "@/types";
import {
  normalizeSpotAccentColor,
  normalizeSpotCustomLabel,
} from "@/lib/spot-appearance";
import { normalizeSpotIcon } from "@/lib/spot-icons";
import { formatTimeValue } from "../spot-input";

type PartialSpotRecord = Partial<Spot> & Pick<Spot, "id" | "tripId">;

function readString(value: unknown, fallbackValue = ""): string {
  return typeof value === "string" ? value : fallbackValue;
}

function readBoolean(value: unknown): boolean {
  return value === true;
}

function readNumber(value: unknown, fallbackValue = 0): number {
  return typeof value === "number" && Number.isFinite(value)
    ? value
    : fallbackValue;
}

function readNullablePrice(value: unknown): number | null {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0 ||
    !Number.isInteger(value)
  ) {
    return null;
  }

  return value;
}

function readTime(value: unknown): TimeString | null {
  return typeof value === "string" ? formatTimeValue(value) : null;
}

export function normalizeStoredSpot(record: PartialSpotRecord): Spot {
  const entryType =
    typeof record.entryType === "string" && record.entryType.trim().length > 0
      ? record.entryType
      : DEFAULT_SPOT_ENTRY_TYPE;
  const category =
    typeof record.category === "string" && record.category.trim().length > 0
      ? record.category
      : DEFAULT_SPOT_CATEGORY;

  return {
    id: record.id,
    tripId: record.tripId,
    entryType,
    icon: normalizeSpotIcon(
      typeof record.icon === "string" && record.icon.trim().length > 0
        ? record.icon
        : null,
      entryType,
      category,
    ),
    accentColor: normalizeSpotAccentColor(record.accentColor, entryType, category),
    customLabel: normalizeSpotCustomLabel(record.customLabel),
    url: readString(record.url),
    title: readString(record.title),
    memo: readString(record.memo),
    category,
    dayTag:
      typeof record.dayTag === "string" && record.dayTag.trim().length > 0
        ? record.dayTag
        : DEFAULT_SPOT_DAY_TAG,
    startTime: readTime(record.startTime),
    endTime: readTime(record.endTime),
    price: readNullablePrice(record.price),
    visited: readBoolean(record.visited),
    favorite: readBoolean(record.favorite),
    sortOrder: readNumber(record.sortOrder),
    createdAt: readString(record.createdAt),
    updatedAt: readString(record.updatedAt),
  };
}
