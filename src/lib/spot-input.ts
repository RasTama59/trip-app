import {
  translate,
  type AppLocale,
} from "@/lib/i18n";
import {
  DEFAULT_SPOT_ENTRY_TYPE,
  type Spot,
  type SpotEntryType,
  type TimeString,
} from "@/types";
import { validateHttpUrlInput } from "./url-validation";

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

type SpotInputDraft = {
  entryType: SpotEntryType;
  title: string;
  url: string;
  startTime: string | null | undefined;
  endTime: string | null | undefined;
  price: string | number | null | undefined;
};

export type SpotInputValidationResult =
  | {
      isValid: true;
      normalizedEntryType: Spot["entryType"];
      normalizedTitle: string;
      normalizedUrl: string;
      normalizedStartTime: TimeString | null;
      normalizedEndTime: TimeString | null;
      normalizedPrice: number | null;
    }
  | {
      isValid: false;
      message: string;
    };

function normalizeTimeValue(rawValue: string | null | undefined): TimeString | null {
  const trimmedValue = rawValue?.trim() ?? "";
  return trimmedValue.length > 0 ? trimmedValue : null;
}

export function isValidTimeValue(value: string | null | undefined): value is TimeString {
  return Boolean(value && TIME_PATTERN.test(value));
}

export function formatTimeValue(value: string | null | undefined): TimeString | null {
  const normalizedValue = normalizeTimeValue(value);

  if (!normalizedValue) {
    return null;
  }

  return isValidTimeValue(normalizedValue) ? normalizedValue : null;
}

function compareTimeValues(left: TimeString, right: TimeString): number {
  return left.localeCompare(right);
}

function normalizePriceValue(rawValue: string | number | null | undefined): number | null {
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  if (typeof rawValue === "number") {
    return Number.isFinite(rawValue) ? rawValue : Number.NaN;
  }

  const trimmedValue = rawValue.trim();

  if (trimmedValue.length === 0) {
    return null;
  }

  return Number(trimmedValue);
}

export function compareSpotTimes(
  leftStartTime: TimeString | null,
  leftEndTime: TimeString | null,
  rightStartTime: TimeString | null,
  rightEndTime: TimeString | null,
): number {
  if (leftStartTime && rightStartTime) {
    const startTimeComparison = compareTimeValues(leftStartTime, rightStartTime);

    if (startTimeComparison !== 0) {
      return startTimeComparison;
    }
  } else if (leftStartTime || rightStartTime) {
    return leftStartTime ? -1 : 1;
  }

  if (leftEndTime && rightEndTime) {
    const endTimeComparison = compareTimeValues(leftEndTime, rightEndTime);

    if (endTimeComparison !== 0) {
      return endTimeComparison;
    }
  } else if (leftEndTime || rightEndTime) {
    return leftEndTime ? -1 : 1;
  }

  return 0;
}

export function validateSpotInput(
  draft: SpotInputDraft,
  locale: AppLocale = "ja",
): SpotInputValidationResult {
  const normalizedEntryType = draft.entryType || DEFAULT_SPOT_ENTRY_TYPE;
  const normalizedTitle = draft.title.trim();
  const rawUrl = draft.url.trim();
  const normalizedStartTime = normalizeTimeValue(draft.startTime);
  const normalizedEndTime = normalizeTimeValue(draft.endTime);
  const normalizedPrice = normalizePriceValue(draft.price);

  if (
    normalizedPrice !== null &&
    (!Number.isFinite(normalizedPrice) ||
      normalizedPrice < 0 ||
      !Number.isInteger(normalizedPrice))
  ) {
    return {
      isValid: false,
      message: translate(locale, "validation.priceInvalid"),
    };
  }

  if (rawUrl.length > 0) {
    const urlValidationResult = validateHttpUrlInput(rawUrl, locale);

    if (!urlValidationResult.isValid) {
      return {
        isValid: false,
        message: urlValidationResult.message,
      };
    }

    if (normalizedEndTime && !normalizedStartTime) {
      return {
        isValid: false,
        message: translate(locale, "validation.timeNeedStart"),
      };
    }

    if (normalizedStartTime && !isValidTimeValue(normalizedStartTime)) {
      return {
        isValid: false,
        message: translate(locale, "validation.timeStartInvalid"),
      };
    }

    if (normalizedEndTime && !isValidTimeValue(normalizedEndTime)) {
      return {
        isValid: false,
        message: translate(locale, "validation.timeEndInvalid"),
      };
    }

    if (
      normalizedStartTime &&
      normalizedEndTime &&
      compareTimeValues(normalizedStartTime, normalizedEndTime) > 0
    ) {
      return {
        isValid: false,
        message: translate(locale, "validation.timeRangeInvalid"),
      };
    }

    return {
      isValid: true,
      normalizedEntryType,
      normalizedTitle,
      normalizedUrl: urlValidationResult.normalizedUrl,
      normalizedStartTime,
      normalizedEndTime,
      normalizedPrice,
    };
  }

  if (normalizedEntryType === "spot") {
    return {
      isValid: false,
      message: translate(locale, "validation.spotNeedsUrl"),
    };
  }

  if (normalizedTitle.length === 0) {
    return {
      isValid: false,
      message: translate(locale, "validation.entryNeedsTitle"),
    };
  }

  if (normalizedEndTime && !normalizedStartTime) {
    return {
      isValid: false,
      message: translate(locale, "validation.timeNeedStart"),
    };
  }

  if (normalizedStartTime && !isValidTimeValue(normalizedStartTime)) {
    return {
      isValid: false,
      message: translate(locale, "validation.timeStartInvalid"),
    };
  }

  if (normalizedEndTime && !isValidTimeValue(normalizedEndTime)) {
    return {
      isValid: false,
      message: translate(locale, "validation.timeEndInvalid"),
    };
  }

  if (
    normalizedStartTime &&
    normalizedEndTime &&
    compareTimeValues(normalizedStartTime, normalizedEndTime) > 0
  ) {
    return {
      isValid: false,
      message: translate(locale, "validation.timeRangeInvalid"),
    };
  }

  return {
    isValid: true,
    normalizedEntryType,
    normalizedTitle,
    normalizedUrl: "",
    normalizedStartTime,
    normalizedEndTime,
    normalizedPrice,
  };
}
