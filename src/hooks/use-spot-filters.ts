"use client";

import type { AppLocale } from "@/lib/i18n";
import { useDeferredValue, useMemo, useState } from "react";
import { filterSpots, hasActiveSpotFilters } from "@/lib/spot-filters";
import {
  buildSpotEntryTypeFilterOptions,
  buildSpotCategoryFilterOptions,
  buildSpotDayTagFilterOptions,
} from "@/lib/spot-filters";
import {
  DEFAULT_SPOT_FILTER_STATE,
  type Spot,
  type SpotEntryTypeFilterValue,
  type SpotCategoryFilterValue,
  type SpotDayTagFilterValue,
  type SpotFilterState,
} from "@/types";

function createInitialFilterState(): SpotFilterState {
  return {
    ...DEFAULT_SPOT_FILTER_STATE,
  };
}

export function useSpotFilters(
  spots: ReadonlyArray<Spot>,
  locale: AppLocale = "ja",
) {
  const [filterState, setFilterState] = useState<SpotFilterState>(
    createInitialFilterState,
  );
  const deferredKeyword = useDeferredValue(filterState.keyword);

  const effectiveFilterState = useMemo<SpotFilterState>(
    () => ({
      ...filterState,
      keyword: deferredKeyword,
    }),
    [deferredKeyword, filterState],
  );

  const categoryOptions = useMemo(
    () => buildSpotCategoryFilterOptions(spots, filterState.category, locale),
    [spots, filterState.category, locale],
  );

  const entryTypeOptions = useMemo(
    () => buildSpotEntryTypeFilterOptions(spots, filterState.entryType, locale),
    [spots, filterState.entryType, locale],
  );

  const dayTagOptions = useMemo(
    () => buildSpotDayTagFilterOptions(spots, filterState.dayTag, locale),
    [spots, filterState.dayTag, locale],
  );

  const filteredSpots = useMemo(
    () => filterSpots(spots, effectiveFilterState),
    [effectiveFilterState, spots],
  );

  const hasActiveFilters = useMemo(
    () => hasActiveSpotFilters(filterState),
    [filterState],
  );

  const setKeyword = (keyword: string) => {
    setFilterState((currentState) => ({
      ...currentState,
      keyword,
    }));
  };

  const setCategory = (category: SpotCategoryFilterValue) => {
    setFilterState((currentState) => ({
      ...currentState,
      category,
    }));
  };

  const setEntryType = (entryType: SpotEntryTypeFilterValue) => {
    setFilterState((currentState) => ({
      ...currentState,
      entryType,
    }));
  };

  const setDayTag = (dayTag: SpotDayTagFilterValue) => {
    setFilterState((currentState) => ({
      ...currentState,
      dayTag,
    }));
  };

  const setFavoriteOnly = (favoriteOnly: boolean) => {
    setFilterState((currentState) => ({
      ...currentState,
      favoriteOnly,
    }));
  };

  const setUnvisitedOnly = (unvisitedOnly: boolean) => {
    setFilterState((currentState) => ({
      ...currentState,
      unvisitedOnly,
    }));
  };

  const resetFilters = () => {
    setFilterState(createInitialFilterState());
  };

  return {
    filterState,
    entryTypeOptions,
    categoryOptions,
    dayTagOptions,
    filteredSpots,
    hasActiveFilters,
    setKeyword,
    setEntryType,
    setCategory,
    setDayTag,
    setFavoriteOnly,
    setUnvisitedOnly,
    resetFilters,
  };
}
