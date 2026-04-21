"use client";

import { useI18n } from "@/components/i18n/locale-provider";
import type {
  SpotEntryTypeFilterOption,
  SpotEntryTypeFilterValue,
  SpotCategoryFilterOption,
  SpotCategoryFilterValue,
  SpotDayTagFilterOption,
  SpotDayTagFilterValue,
  SpotFilterState,
} from "@/types";

type SpotFilterPanelProps = {
  filterState: SpotFilterState;
  entryTypeOptions: ReadonlyArray<SpotEntryTypeFilterOption>;
  categoryOptions: ReadonlyArray<SpotCategoryFilterOption>;
  dayTagOptions: ReadonlyArray<SpotDayTagFilterOption>;
  resultCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  isDisabled?: boolean;
  onKeywordChange: (value: string) => void;
  onEntryTypeChange: (value: SpotEntryTypeFilterValue) => void;
  onCategoryChange: (value: SpotCategoryFilterValue) => void;
  onDayTagChange: (value: SpotDayTagFilterValue) => void;
  onFavoriteOnlyChange: (checked: boolean) => void;
  onUnvisitedOnlyChange: (checked: boolean) => void;
  onReset: () => void;
};

export function SpotFilterPanel({
  filterState,
  entryTypeOptions,
  categoryOptions,
  dayTagOptions,
  resultCount,
  totalCount,
  hasActiveFilters,
  isDisabled = false,
  onKeywordChange,
  onEntryTypeChange,
  onCategoryChange,
  onDayTagChange,
  onFavoriteOnlyChange,
  onUnvisitedOnlyChange,
  onReset,
}: SpotFilterPanelProps) {
  const { t } = useI18n();

  return (
    <section className="subtle-card px-4 py-4 sm:px-5 sm:py-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">
            {t("spotFilter.title")}
          </h3>
          <p className="mt-1 text-sm leading-7 text-muted">
            {totalCount === 0
              ? t("spotFilter.description.empty")
              : t("spotFilter.description.results", {
                  totalCount,
                  resultCount,
                })}
          </p>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="btn btn-secondary min-h-10 self-start px-4 py-2 text-sm"
        >
          {t("spotFilter.reset")}
        </button>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">
            {t("spotFilter.keyword")}
          </span>
          <input
            type="search"
            value={filterState.keyword}
            onChange={(event) => {
              onKeywordChange(event.target.value);
            }}
            disabled={isDisabled}
            placeholder={t("spotFilter.keywordPlaceholder")}
            className="form-control"
          />
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">
            {t("spotFilter.entryType")}
          </span>
          <select
            value={filterState.entryType}
            onChange={(event) => {
              onEntryTypeChange(event.target.value as SpotEntryTypeFilterValue);
            }}
            disabled={isDisabled}
            className="form-control"
          >
            {entryTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">
            {t("spotFilter.category")}
          </span>
          <select
            value={filterState.category}
            onChange={(event) => {
              onCategoryChange(event.target.value as SpotCategoryFilterValue);
            }}
            disabled={isDisabled}
            className="form-control"
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2">
          <span className="text-sm font-medium text-foreground">
            {t("spotFilter.dayTag")}
          </span>
          <select
            value={filterState.dayTag}
            onChange={(event) => {
              onDayTagChange(event.target.value as SpotDayTagFilterValue);
            }}
            disabled={isDisabled}
            className="form-control"
          >
            {dayTagOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="subtle-card flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground">
          <input
            type="checkbox"
            checked={filterState.favoriteOnly}
            onChange={(event) => {
              onFavoriteOnlyChange(event.target.checked);
            }}
            disabled={isDisabled}
            className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
          />
          {t("spotFilter.favoriteOnly")}
        </label>

        <label className="subtle-card flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground">
          <input
            type="checkbox"
            checked={filterState.unvisitedOnly}
            onChange={(event) => {
              onUnvisitedOnlyChange(event.target.checked);
            }}
            disabled={isDisabled}
            className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
          />
          {t("spotFilter.unvisitedOnly")}
        </label>
      </div>
    </section>
  );
}
