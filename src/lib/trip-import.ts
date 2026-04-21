import "client-only";

import type { AppLocale } from "@/lib/i18n";
import {
  normalizeSpotAccentColor,
  normalizeSpotCustomLabel,
} from "@/lib/spot-appearance";
import { normalizeSpotIcon } from "@/lib/spot-icons";
import {
  SUPPORTED_TRIP_EXPORT_VERSIONS,
  TRIP_EXPORT_KIND,
  type ISODateString,
  type ISODateTimeString,
  type Spot,
  type Trip,
  type TripExportDocument,
  type TripExportVersion,
  type TripPackingItem,
} from "@/types";
import { formatTimeValue, validateSpotInput } from "./spot-input";

type UnknownRecord = Record<string, unknown>;

type ImportMessages = {
  string: (label: string) => string;
  required: (label: string) => string;
  boolean: (label: string) => string;
  integer: (label: string) => string;
  nullableInteger: (label: string) => string;
  nonNegative: (label: string) => string;
  isoDateTime: (label: string) => string;
  nullableIsoDate: (label: string) => string;
  isoDateFormat: (label: string) => string;
  nullableString: (label: string) => string;
  nonEmptyNullableString: (label: string) => string;
  nullableTime: (label: string) => string;
  timeFormat: (label: string) => string;
  array: (label: string) => string;
  tripRecord: string;
  tripDateRange: string;
  packingItemRecord: (index: number) => string;
  spotRecord: (index: number) => string;
  spotUrl: (index: number) => string;
  spotInvalid: (index: number, message: string) => string;
  spotTripMismatch: (index: number) => string;
  emptyJson: string;
  parseFailed: string;
  rootRecord: string;
  invalidKind: string;
  unsupportedVersion: (version: unknown) => string;
  spotsArray: string;
};

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export class TripImportValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TripImportValidationError";
  }
}

export function isTripImportValidationError(
  error: unknown,
): error is TripImportValidationError {
  return error instanceof TripImportValidationError;
}

function getImportMessages(locale: AppLocale): ImportMessages {
  if (locale === "en") {
    return {
      string: (label) => `${label} must be a string.`,
      required: (label) => `${label} is required.`,
      boolean: (label) => `${label} must be true or false.`,
      integer: (label) => `${label} must be an integer.`,
      nullableInteger: (label) => `${label} must be an integer or null.`,
      nonNegative: (label) => `${label} must be 0 or greater.`,
      isoDateTime: (label) => `${label} must be a valid ISO date-time string.`,
      nullableIsoDate: (label) => `${label} must be a date string or null.`,
      isoDateFormat: (label) => `${label} must use YYYY-MM-DD format.`,
      nullableString: (label) => `${label} must be a string or null.`,
      nonEmptyNullableString: (label) => `${label} cannot be empty.`,
      nullableTime: (label) => `${label} must be a string or null.`,
      timeFormat: (label) => `${label} must use HH:mm format or be null.`,
      array: (label) => `${label} must be an array.`,
      tripRecord: "trip must be an object.",
      tripDateRange: "trip.startDate must be on or before trip.endDate.",
      packingItemRecord: (index) =>
        `trip.packingItems[${index}] must be an object.`,
      spotRecord: (index) => `spots[${index}] must be an object.`,
      spotUrl: (index) => `spots[${index}].url must be a string.`,
      spotInvalid: (index, message) => `spots[${index}] is invalid. ${message}`,
      spotTripMismatch: (index) => `spots[${index}].tripId must match trip.id.`,
      emptyJson: "The JSON file is empty.",
      parseFailed: "Failed to parse JSON. Please check the file contents.",
      rootRecord: "The root JSON value must be an object.",
      invalidKind: "This JSON file is not a Trip Note export.",
      unsupportedVersion: (version) =>
        `Version ${String(version)} is not supported.`,
      spotsArray: "spots must be an array.",
    };
  }

  return {
    string: (label) => `${label} は文字列で指定してください。`,
    required: (label) => `${label} は必須です。`,
    boolean: (label) => `${label} は true / false で指定してください。`,
    integer: (label) => `${label} は整数で指定してください。`,
    nullableInteger: (label) => `${label} は整数または null で指定してください。`,
    nonNegative: (label) => `${label} は 0 以上で指定してください。`,
    isoDateTime: (label) =>
      `${label} は有効な ISO 日時文字列で指定してください。`,
    nullableIsoDate: (label) =>
      `${label} は日付文字列または null で指定してください。`,
    isoDateFormat: (label) =>
      `${label} は YYYY-MM-DD 形式で指定してください。`,
    nullableString: (label) => `${label} は文字列または null で指定してください。`,
    nonEmptyNullableString: (label) =>
      `${label} を空文字にはできません。`,
    nullableTime: (label) => `${label} は文字列または null で指定してください。`,
    timeFormat: (label) =>
      `${label} は HH:mm 形式または null で指定してください。`,
    array: (label) => `${label} は配列で指定してください。`,
    tripRecord: "trip はオブジェクトで指定してください。",
    tripDateRange:
      "trip.startDate は trip.endDate 以前の日付である必要があります。",
    packingItemRecord: (index) =>
      `trip.packingItems[${index}] はオブジェクトで指定してください。`,
    spotRecord: (index) =>
      `spots[${index}] はオブジェクトで指定してください。`,
    spotUrl: (index) => `spots[${index}].url は文字列で指定してください。`,
    spotInvalid: (index, message) =>
      `spots[${index}] の内容が不正です。${message}`,
    spotTripMismatch: (index) =>
      `spots[${index}].tripId は trip.id と一致している必要があります。`,
    emptyJson: "JSON ファイルが空です。",
    parseFailed:
      "JSON の解析に失敗しました。ファイル内容を確認してください。",
    rootRecord: "JSON のルート値はオブジェクトである必要があります。",
    invalidKind: "この JSON は Trip Note のエクスポート形式ではありません。",
    unsupportedVersion: (version) =>
      `version ${String(version)} の JSON には対応していません。`,
    spotsArray: "spots は配列で指定してください。",
  };
}

function createImportError(message: string): TripImportValidationError {
  return new TripImportValidationError(message);
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
  options?: {
    allowEmpty?: boolean;
  },
): string {
  const value = record[key];

  if (typeof value !== "string") {
    throw createImportError(messages.string(label));
  }

  if (!options?.allowEmpty && value.trim().length === 0) {
    throw createImportError(messages.required(label));
  }

  return value;
}

function readBoolean(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): boolean {
  const value = record[key];

  if (typeof value !== "boolean") {
    throw createImportError(messages.boolean(label));
  }

  return value;
}

function readInteger(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): number {
  const value = record[key];

  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value)
  ) {
    throw createImportError(messages.integer(label));
  }

  return value;
}

function readNullableInteger(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): number | null {
  const value = record[key];

  if (value === null || value === undefined) {
    return null;
  }

  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value)
  ) {
    throw createImportError(messages.nullableInteger(label));
  }

  if (value < 0) {
    throw createImportError(messages.nonNegative(label));
  }

  return value;
}

function isValidIsoDateTimeString(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

function readIsoDateTimeString(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): ISODateTimeString {
  const value = readString(record, key, label, messages);

  if (!isValidIsoDateTimeString(value)) {
    throw createImportError(messages.isoDateTime(label));
  }

  return value;
}

function readNullableIsoDateString(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): ISODateString | null {
  const value = record[key];

  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== "string") {
    throw createImportError(messages.nullableIsoDate(label));
  }

  if (!ISO_DATE_PATTERN.test(value)) {
    throw createImportError(messages.isoDateFormat(label));
  }

  return value;
}

function readNullableString(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): string | null {
  const value = record[key];

  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== "string") {
    throw createImportError(messages.nullableString(label));
  }

  if (value.trim().length === 0) {
    throw createImportError(messages.nonEmptyNullableString(label));
  }

  return value;
}

function readOptionalString(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): string {
  const value = record[key];

  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value !== "string") {
    throw createImportError(messages.string(label));
  }

  return value;
}

function readNullableTimeString(
  record: UnknownRecord,
  key: string,
  label: string,
  messages: ImportMessages,
): string | null {
  const value = record[key];

  if (value === null || value === undefined) {
    return null;
  }

  if (typeof value !== "string") {
    throw createImportError(messages.nullableTime(label));
  }

  const normalizedTime = formatTimeValue(value);

  if (!normalizedTime) {
    throw createImportError(messages.timeFormat(label));
  }

  return normalizedTime;
}

function parsePackingItems(
  record: UnknownRecord,
  messages: ImportMessages,
): TripPackingItem[] {
  const rawValue = record.packingItems;

  if (rawValue === undefined || rawValue === null) {
    return [];
  }

  if (!Array.isArray(rawValue)) {
    throw createImportError(messages.array("trip.packingItems"));
  }

  return rawValue.map((itemValue, index) => {
    if (!isRecord(itemValue)) {
      throw createImportError(messages.packingItemRecord(index));
    }

    return {
      id: readString(itemValue, "id", `trip.packingItems[${index}].id`, messages),
      label: readString(
        itemValue,
        "label",
        `trip.packingItems[${index}].label`,
        messages,
      ),
      checked: readBoolean(
        itemValue,
        "checked",
        `trip.packingItems[${index}].checked`,
        messages,
      ),
    };
  });
}

function parseTripRecord(value: unknown, messages: ImportMessages): Trip {
  if (!isRecord(value)) {
    throw createImportError(messages.tripRecord);
  }

  const trip: Trip = {
    id: readString(value, "id", "trip.id", messages),
    title: readString(value, "title", "trip.title", messages),
    destination: readString(value, "destination", "trip.destination", messages, {
      allowEmpty: true,
    }),
    startDate: readNullableIsoDateString(
      value,
      "startDate",
      "trip.startDate",
      messages,
    ),
    endDate: readNullableIsoDateString(value, "endDate", "trip.endDate", messages),
    packingItems: parsePackingItems(value, messages),
    reservationMemo: readOptionalString(
      value,
      "reservationMemo",
      "trip.reservationMemo",
      messages,
    ),
    createdAt: readIsoDateTimeString(
      value,
      "createdAt",
      "trip.createdAt",
      messages,
    ),
    updatedAt: readIsoDateTimeString(
      value,
      "updatedAt",
      "trip.updatedAt",
      messages,
    ),
  };

  if (trip.startDate && trip.endDate && trip.startDate > trip.endDate) {
    throw createImportError(messages.tripDateRange);
  }

  return trip;
}

function parseSpotRecord(
  value: unknown,
  tripId: Trip["id"],
  index: number,
  locale: AppLocale,
  messages: ImportMessages,
): Spot {
  if (!isRecord(value)) {
    throw createImportError(messages.spotRecord(index));
  }

  const entryType =
    typeof value.entryType === "string" && value.entryType.trim().length > 0
      ? value.entryType
      : "spot";
  const title = readString(value, "title", `spots[${index}].title`, messages, {
    allowEmpty: true,
  });
  const url =
    typeof value.url === "string"
      ? value.url
      : value.url === null || value.url === undefined
        ? ""
        : (() => {
            throw createImportError(messages.spotUrl(index));
          })();
  const startTime = readNullableTimeString(
    value,
    "startTime",
    `spots[${index}].startTime`,
    messages,
  );
  const endTime = readNullableTimeString(
    value,
    "endTime",
    `spots[${index}].endTime`,
    messages,
  );
  const price = readNullableInteger(value, "price", `spots[${index}].price`, messages);
  const category = readString(value, "category", `spots[${index}].category`, messages);
  const rawIcon =
    typeof value.icon === "string"
      ? value.icon
      : value.icon === null || value.icon === undefined
        ? null
        : (() => {
            throw createImportError(
              messages.nullableString(`spots[${index}].icon`),
            );
          })();
  const rawAccentColor =
    typeof value.accentColor === "string"
      ? value.accentColor
      : value.accentColor === null || value.accentColor === undefined
        ? null
        : (() => {
            throw createImportError(
              messages.nullableString(`spots[${index}].accentColor`),
            );
          })();

  const validationResult = validateSpotInput(
    {
      entryType,
      title,
      url,
      startTime,
      endTime,
      price,
    },
    locale,
  );

  if (!validationResult.isValid) {
    throw createImportError(messages.spotInvalid(index, validationResult.message));
  }

  const spot: Spot = {
    id: readString(value, "id", `spots[${index}].id`, messages),
    tripId: readString(value, "tripId", `spots[${index}].tripId`, messages),
    entryType: validationResult.normalizedEntryType,
    icon: normalizeSpotIcon(rawIcon, validationResult.normalizedEntryType, category),
    accentColor: normalizeSpotAccentColor(
      rawAccentColor,
      validationResult.normalizedEntryType,
      category,
    ),
    customLabel: normalizeSpotCustomLabel(
      readOptionalString(
        value,
        "customLabel",
        `spots[${index}].customLabel`,
        messages,
      ),
    ),
    url: validationResult.normalizedUrl,
    title: validationResult.normalizedTitle,
    memo: readString(value, "memo", `spots[${index}].memo`, messages, {
      allowEmpty: true,
    }),
    category,
    dayTag: readNullableString(value, "dayTag", `spots[${index}].dayTag`, messages),
    startTime: validationResult.normalizedStartTime,
    endTime: validationResult.normalizedEndTime,
    price: validationResult.normalizedPrice,
    visited: readBoolean(value, "visited", `spots[${index}].visited`, messages),
    favorite: readBoolean(value, "favorite", `spots[${index}].favorite`, messages),
    sortOrder: readInteger(value, "sortOrder", `spots[${index}].sortOrder`, messages),
    createdAt: readIsoDateTimeString(
      value,
      "createdAt",
      `spots[${index}].createdAt`,
      messages,
    ),
    updatedAt: readIsoDateTimeString(
      value,
      "updatedAt",
      `spots[${index}].updatedAt`,
      messages,
    ),
  };

  if (spot.tripId !== tripId) {
    throw createImportError(messages.spotTripMismatch(index));
  }

  return spot;
}

export function parseTripImportJson(
  jsonText: string,
  locale: AppLocale = "ja",
): TripExportDocument {
  const messages = getImportMessages(locale);

  if (jsonText.trim().length === 0) {
    throw createImportError(messages.emptyJson);
  }

  let rawValue: unknown;

  try {
    rawValue = JSON.parse(jsonText) as unknown;
  } catch {
    throw createImportError(messages.parseFailed);
  }

  if (!isRecord(rawValue)) {
    throw createImportError(messages.rootRecord);
  }

  const kind = readString(rawValue, "kind", "kind", messages);
  const versionValue = rawValue.version;

  if (kind !== TRIP_EXPORT_KIND) {
    throw createImportError(messages.invalidKind);
  }

  if (
    typeof versionValue !== "number" ||
    !SUPPORTED_TRIP_EXPORT_VERSIONS.includes(
      versionValue as (typeof SUPPORTED_TRIP_EXPORT_VERSIONS)[number],
    )
  ) {
    throw createImportError(messages.unsupportedVersion(versionValue));
  }

  const trip = parseTripRecord(rawValue.trip, messages);
  const spotsValue = rawValue.spots;
  const version = versionValue as TripExportVersion;

  if (!Array.isArray(spotsValue)) {
    throw createImportError(messages.spotsArray);
  }

  return {
    kind: TRIP_EXPORT_KIND,
    version,
    exportedAt: readIsoDateTimeString(rawValue, "exportedAt", "exportedAt", messages),
    trip,
    spots: spotsValue.map((spotValue, index) =>
      parseSpotRecord(spotValue, trip.id, index, locale, messages),
    ),
  };
}
