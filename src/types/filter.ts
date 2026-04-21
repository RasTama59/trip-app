import type {
  SpotCategory,
  SpotDayTag,
  SpotEntryType,
} from "./spot";

export type SpotEntryTypeFilterValue = SpotEntryType | "all";

export type SpotCategoryFilterValue = SpotCategory | "all";

export type SpotDayTagFilterValue = NonNullable<SpotDayTag> | "all";

export interface SpotFilterState {
  keyword: string;
  entryType: SpotEntryTypeFilterValue;
  category: SpotCategoryFilterValue;
  dayTag: SpotDayTagFilterValue;
  favoriteOnly: boolean;
  unvisitedOnly: boolean;
}

export type FilterState = SpotFilterState;

export interface SpotCategoryFilterOption {
  value: SpotCategoryFilterValue;
  label: string;
}

export interface SpotEntryTypeFilterOption {
  value: SpotEntryTypeFilterValue;
  label: string;
}

export interface SpotDayTagFilterOption {
  value: SpotDayTagFilterValue;
  label: string;
}

export const DEFAULT_SPOT_FILTER_STATE: SpotFilterState = {
  keyword: "",
  entryType: "all",
  category: "all",
  dayTag: "all",
  favoriteOnly: false,
  unvisitedOnly: false,
};

export const SPOT_SORT_KEYS = [
  "sortOrder",
  "createdAt",
  "updatedAt",
  "title",
] as const;

export type SpotSortKey = (typeof SPOT_SORT_KEYS)[number];

export const SORT_DIRECTIONS = ["asc", "desc"] as const;

export type SortDirection = (typeof SORT_DIRECTIONS)[number];

export interface SpotSortState {
  key: SpotSortKey;
  direction: SortDirection;
}

export const DEFAULT_SPOT_SORT_STATE: SpotSortState = {
  key: "sortOrder",
  direction: "asc",
};
