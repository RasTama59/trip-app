import {
  translate,
  type AppLocale,
  type TranslationKey,
} from "@/lib/i18n";
import {
  DEFAULT_SPOT_DAY_TAG,
  INITIAL_DAY_TAG_OPTIONS,
  INITIAL_SPOT_CATEGORY_OPTIONS,
  SPOT_ENTRY_TYPE_OPTIONS,
  type SpotCategory,
  type SpotDayTag,
  type SpotEntryType,
  type TimeString,
} from "@/types";

function toTranslationKey(value: string): TranslationKey {
  return value as TranslationKey;
}

export function formatSpotTitle(title: string, locale: AppLocale = "ja"): string {
  const trimmedTitle = title.trim();
  return trimmedTitle.length > 0
    ? trimmedTitle
    : translate(locale, "format.spot.titleUnset");
}

export function formatSpotMemoStateLabel(
  memo: string,
  locale: AppLocale = "ja",
): string {
  return memo.trim().length > 0
    ? translate(locale, "format.spot.memoPresent")
    : translate(locale, "format.spot.memoAbsent");
}

export function formatSpotCategoryLabel(
  category: SpotCategory,
  locale: AppLocale = "ja",
): string {
  const translationKey = toTranslationKey(`format.spot.category.${category}`);
  return INITIAL_SPOT_CATEGORY_OPTIONS.some((option) => option.value === category)
    ? translate(locale, translationKey)
    : category;
}

export function formatSpotEntryTypeLabel(
  entryType: SpotEntryType,
  locale: AppLocale = "ja",
): string {
  const translationKey = toTranslationKey(`format.spot.entryType.${entryType}`);
  return SPOT_ENTRY_TYPE_OPTIONS.some((option) => option.value === entryType)
    ? translate(locale, translationKey)
    : entryType;
}

export function formatSpotDayTagLabel(
  dayTag: SpotDayTag,
  locale: AppLocale = "ja",
): string {
  const normalizedDayTag = dayTag ?? DEFAULT_SPOT_DAY_TAG;
  const translationKey = toTranslationKey(
    `format.spot.dayTag.${normalizedDayTag}`,
  );

  return INITIAL_DAY_TAG_OPTIONS.some((option) => option.value === normalizedDayTag)
    ? translate(locale, translationKey)
    : normalizedDayTag;
}

export function formatSpotFavoriteLabel(
  isFavorite: boolean,
  locale: AppLocale = "ja",
): string {
  return isFavorite
    ? translate(locale, "format.spot.favoriteOn")
    : translate(locale, "format.spot.favoriteOff");
}

export function formatSpotVisitedLabel(
  isVisited: boolean,
  locale: AppLocale = "ja",
): string {
  return isVisited
    ? translate(locale, "format.spot.visitedOn")
    : translate(locale, "format.spot.visitedOff");
}

export function formatSpotTimeRange(
  startTime: TimeString | null,
  endTime: TimeString | null,
  locale: AppLocale = "ja",
): string {
  if (startTime && endTime) {
    return `${startTime} - ${endTime}`;
  }

  if (startTime) {
    return translate(locale, "format.spot.timeFrom", { time: startTime });
  }

  if (endTime) {
    return translate(locale, "format.spot.timeUntil", { time: endTime });
  }

  return translate(locale, "format.spot.timeUnset");
}

export function formatSpotPriceLabel(
  price: number | null,
  locale: AppLocale = "ja",
): string {
  if (price === null) {
    return translate(locale, "format.spot.priceUnset");
  }

  const spotPriceFormatter = new Intl.NumberFormat(
    locale === "ja" ? "ja-JP" : "en-US",
    {
      style: "currency",
      currency: "JPY",
      maximumFractionDigits: 0,
    },
  );

  return spotPriceFormatter.format(price);
}

export function buildLocalizedSpotCategoryOptions(locale: AppLocale) {
  return INITIAL_SPOT_CATEGORY_OPTIONS.map((option) => ({
    value: option.value,
    label: formatSpotCategoryLabel(option.value, locale),
  }));
}

export function buildLocalizedSpotEntryTypeOptions(locale: AppLocale) {
  return SPOT_ENTRY_TYPE_OPTIONS.map((option) => ({
    value: option.value,
    label: formatSpotEntryTypeLabel(option.value, locale),
  }));
}
