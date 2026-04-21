import type { AppLocale } from "@/lib/i18n";
import {
  INITIAL_DAY_TAG_OPTIONS,
  INITIAL_SPOT_CATEGORY_OPTIONS,
  SPOT_ENTRY_TYPE_OPTIONS,
  type SpotEntryTypeFilterOption,
  type SpotEntryTypeFilterValue,
  type Spot,
  type SpotCategoryFilterOption,
  type SpotCategoryFilterValue,
  type SpotDayTagFilterOption,
  type SpotDayTagFilterValue,
  type SpotFilterState,
} from "@/types";
import {
  formatSpotCategoryLabel,
  formatSpotDayTagLabel,
  formatSpotEntryTypeLabel,
  formatSpotPriceLabel,
  formatSpotTimeRange,
} from "./spot-formatters";

function normalizeSearchText(value: string): string {
  return value.trim().toLocaleLowerCase("ja-JP");
}

function buildSearchTarget(spot: Spot): string {
  return [
    spot.title,
    spot.customLabel,
    spot.memo,
    spot.url,
    formatSpotCategoryLabel(spot.category),
    formatSpotEntryTypeLabel(spot.entryType),
    formatSpotTimeRange(spot.startTime, spot.endTime),
    spot.price === null ? "" : spot.price.toString(),
    spot.price === null ? "" : formatSpotPriceLabel(spot.price),
  ]
    .map((value) => value.trim().toLocaleLowerCase("ja-JP"))
    .join("\n");
}

function appendOption(
  optionMap: Map<string, string>,
  value: string | null | undefined,
  label: string,
): void {
  const normalizedValue = value?.trim();

  if (!normalizedValue || optionMap.has(normalizedValue)) {
    return;
  }

  optionMap.set(normalizedValue, label);
}

export function buildSpotCategoryFilterOptions(
  spots: ReadonlyArray<Spot>,
  selectedValue: SpotCategoryFilterValue,
  locale: AppLocale = "ja",
): SpotCategoryFilterOption[] {
  const optionMap = new Map<string, string>();

  for (const spot of spots) {
    appendOption(
      optionMap,
      spot.category,
      formatSpotCategoryLabel(spot.category, locale),
    );
  }

  if (selectedValue !== "all") {
    appendOption(
      optionMap,
      selectedValue,
      formatSpotCategoryLabel(selectedValue, locale),
    );
  }

  for (const option of INITIAL_SPOT_CATEGORY_OPTIONS) {
    appendOption(optionMap, option.value, formatSpotCategoryLabel(option.value, locale));
  }

  return [
    { value: "all", label: locale === "ja" ? "すべてのカテゴリ" : "All categories" },
    ...Array.from(optionMap.entries()).map(([value, label]) => ({
      value: value as SpotCategoryFilterValue,
      label,
    })),
  ];
}

export function buildSpotDayTagFilterOptions(
  spots: ReadonlyArray<Spot>,
  selectedValue: SpotDayTagFilterValue,
  locale: AppLocale = "ja",
): SpotDayTagFilterOption[] {
  const optionMap = new Map<string, string>();

  for (const spot of spots) {
    appendOption(optionMap, spot.dayTag, formatSpotDayTagLabel(spot.dayTag, locale));
  }

  if (selectedValue !== "all") {
    appendOption(
      optionMap,
      selectedValue,
      formatSpotDayTagLabel(selectedValue, locale),
    );
  }

  for (const option of INITIAL_DAY_TAG_OPTIONS) {
    appendOption(optionMap, option.value, formatSpotDayTagLabel(option.value, locale));
  }

  return [
    { value: "all", label: locale === "ja" ? "すべての日程タグ" : "All day tags" },
    ...Array.from(optionMap.entries()).map(([value, label]) => ({
      value: value as SpotDayTagFilterValue,
      label,
    })),
  ];
}

export function hasActiveSpotFilters(filterState: SpotFilterState): boolean {
  return (
    filterState.keyword.trim().length > 0 ||
    filterState.entryType !== "all" ||
    filterState.category !== "all" ||
    filterState.dayTag !== "all" ||
    filterState.favoriteOnly ||
    filterState.unvisitedOnly
  );
}

export function buildSpotEntryTypeFilterOptions(
  spots: ReadonlyArray<Spot>,
  selectedValue: SpotEntryTypeFilterValue,
  locale: AppLocale = "ja",
): SpotEntryTypeFilterOption[] {
  const optionMap = new Map<string, string>();

  for (const spot of spots) {
    appendOption(
      optionMap,
      spot.entryType,
      formatSpotEntryTypeLabel(spot.entryType, locale),
    );
  }

  if (selectedValue !== "all") {
    appendOption(
      optionMap,
      selectedValue,
      formatSpotEntryTypeLabel(selectedValue, locale),
    );
  }

  for (const option of SPOT_ENTRY_TYPE_OPTIONS) {
    appendOption(
      optionMap,
      option.value,
      formatSpotEntryTypeLabel(option.value, locale),
    );
  }

  return [
    { value: "all", label: locale === "ja" ? "すべての種類" : "All types" },
    ...Array.from(optionMap.entries()).map(([value, label]) => ({
      value: value as SpotEntryTypeFilterValue,
      label,
    })),
  ];
}

export function spotMatchesFilters(
  spot: Spot,
  filterState: SpotFilterState,
): boolean {
  const normalizedKeyword = normalizeSearchText(filterState.keyword);

  if (normalizedKeyword.length > 0) {
    const searchTarget = buildSearchTarget(spot);

    if (!searchTarget.includes(normalizedKeyword)) {
      return false;
    }
  }

  if (
    filterState.entryType !== "all" &&
    spot.entryType !== filterState.entryType
  ) {
    return false;
  }

  if (filterState.category !== "all" && spot.category !== filterState.category) {
    return false;
  }

  if (filterState.dayTag !== "all" && spot.dayTag !== filterState.dayTag) {
    return false;
  }

  if (filterState.favoriteOnly && !spot.favorite) {
    return false;
  }

  if (filterState.unvisitedOnly && spot.visited) {
    return false;
  }

  return true;
}

export function filterSpots(
  spots: ReadonlyArray<Spot>,
  filterState: SpotFilterState,
): Spot[] {
  return spots.filter((spot) => spotMatchesFilters(spot, filterState));
}
