"use client";

import Link from "next/link";
import { memo, useMemo, useState, type FormEvent } from "react";
import { SpotIconBadge } from "@/components/spots/spot-icon-badge";
import { useI18n } from "@/components/i18n/locale-provider";
import { FeedbackBanner } from "@/components/common/feedback-banner";
import {
  buildLocalizedSpotAccentColorOptions,
  formatSpotAccentColorLabel,
  getDefaultSpotAccentColor,
  getSpotAccentTone,
} from "@/lib/spot-appearance";
import {
  buildLocalizedSpotIconOptions,
  formatSpotIconLabel,
  getDefaultSpotIcon,
} from "@/lib/spot-icons";
import { validateSpotInput } from "@/lib/spot-input";
import {
  buildLocalizedSpotCategoryOptions,
  buildLocalizedSpotEntryTypeOptions,
  formatSpotCategoryLabel,
  formatSpotDayTagLabel,
  formatSpotEntryTypeLabel,
  formatSpotFavoriteLabel,
  formatSpotMemoStateLabel,
  formatSpotPriceLabel,
  formatSpotTimeRange,
  formatSpotTitle,
  formatSpotVisitedLabel,
} from "@/lib/spot-formatters";
import { formatTripUpdatedAt } from "@/lib/trip-formatters";
import { type Spot, type UpdateSpotInput } from "@/types";

type DayTagOption = {
  value: string;
  label: string;
};

type SpotEditorCardProps = {
  spot: Spot;
  dayTagOptions: ReadonlyArray<DayTagOption>;
  overlapMessages: ReadonlyArray<string>;
  onSaveSpot: (spotId: Spot["id"], updates: UpdateSpotInput) => Promise<void>;
  onDeleteSpot: (spot: Spot) => Promise<void>;
};

type SpotDraftValues = {
  entryType: Spot["entryType"];
  icon: Spot["icon"];
  accentColor: Spot["accentColor"];
  customLabel: string;
  title: string;
  url: string;
  memo: string;
  category: Spot["category"];
  dayTag: Spot["dayTag"];
  startTime: string;
  endTime: string;
  price: string;
  visited: boolean;
  favorite: boolean;
};

function createDraftFromSpot(spot: Spot): SpotDraftValues {
  return {
    entryType: spot.entryType,
    icon: spot.icon,
    accentColor: spot.accentColor,
    customLabel: spot.customLabel,
    title: spot.title,
    url: spot.url,
    memo: spot.memo,
    category: spot.category,
    dayTag: spot.dayTag,
    startTime: spot.startTime ?? "",
    endTime: spot.endTime ?? "",
    price: spot.price === null ? "" : spot.price.toString(),
    visited: spot.visited,
    favorite: spot.favorite,
  };
}

function hasDraftChanges(spot: Spot, draftValues: SpotDraftValues): boolean {
  return (
    spot.entryType !== draftValues.entryType ||
    spot.icon !== draftValues.icon ||
    spot.accentColor !== draftValues.accentColor ||
    spot.customLabel !== draftValues.customLabel ||
    spot.title !== draftValues.title ||
    spot.url !== draftValues.url ||
    spot.memo !== draftValues.memo ||
    spot.category !== draftValues.category ||
    spot.dayTag !== draftValues.dayTag ||
    (spot.startTime ?? "") !== draftValues.startTime ||
    (spot.endTime ?? "") !== draftValues.endTime ||
    (spot.price === null ? "" : spot.price.toString()) !== draftValues.price ||
    spot.visited !== draftValues.visited ||
    spot.favorite !== draftValues.favorite
  );
}

function buildSavePayload(
  draftValues: SpotDraftValues,
  normalizedValues: {
    entryType: Spot["entryType"];
    icon: Spot["icon"];
    title: string;
    url: string;
    startTime: Spot["startTime"];
    endTime: Spot["endTime"];
    price: Spot["price"];
  },
): UpdateSpotInput {
  return {
    entryType: normalizedValues.entryType,
    icon: normalizedValues.icon,
    accentColor: draftValues.accentColor,
    customLabel: draftValues.customLabel,
    title: normalizedValues.title,
    url: normalizedValues.url,
    memo: draftValues.memo,
    category: draftValues.category,
    dayTag: draftValues.dayTag,
    startTime: normalizedValues.startTime,
    endTime: normalizedValues.endTime,
    price: normalizedValues.price,
    visited: draftValues.visited,
    favorite: draftValues.favorite,
  };
}

function SpotEditorCardComponent({
  spot,
  dayTagOptions,
  overlapMessages,
  onSaveSpot,
  onDeleteSpot,
}: SpotEditorCardProps) {
  const { locale, t } = useI18n();
  const [draftValues, setDraftValues] = useState<SpotDraftValues>(() =>
    createDraftFromSpot(spot),
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const hasChanges = useMemo(
    () => hasDraftChanges(spot, draftValues),
    [spot, draftValues],
  );

  const categoryOptions = useMemo(() => {
    const optionMap = new Map<string, string>(
      buildLocalizedSpotCategoryOptions(locale).map((option) => [
        option.value,
        option.label,
      ]),
    );

    if (!optionMap.has(draftValues.category)) {
      optionMap.set(
        draftValues.category,
        formatSpotCategoryLabel(draftValues.category, locale),
      );
    }

    return Array.from(optionMap.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [draftValues.category, locale]);

  const entryTypeOptions = useMemo(
    () => buildLocalizedSpotEntryTypeOptions(locale),
    [locale],
  );
  const iconOptions = useMemo(() => buildLocalizedSpotIconOptions(locale), [locale]);
  const accentColorOptions = useMemo(
    () => buildLocalizedSpotAccentColorOptions(locale),
    [locale],
  );

  const normalizedDayTagOptions = useMemo(() => {
    const optionMap = new Map(dayTagOptions.map((option) => [option.value, option.label]));

    if (draftValues.dayTag && !optionMap.has(draftValues.dayTag)) {
      optionMap.set(
        draftValues.dayTag,
        formatSpotDayTagLabel(draftValues.dayTag, locale),
      );
    }

    return Array.from(optionMap.entries()).map(([value, label]) => ({
      value,
      label,
    }));
  }, [dayTagOptions, draftValues.dayTag, locale]);

  const currentTitle = formatSpotTitle(draftValues.title, locale);
  const currentIconLabel = formatSpotIconLabel(
    draftValues.icon,
    locale,
    draftValues.entryType,
    draftValues.category,
  );
  const currentAccentColorLabel = formatSpotAccentColorLabel(
    draftValues.accentColor,
    locale,
    draftValues.entryType,
    draftValues.category,
  );
  const currentAccentTone = getSpotAccentTone(
    draftValues.accentColor,
    draftValues.entryType,
    draftValues.category,
  );
  const currentMemoLabel = formatSpotMemoStateLabel(draftValues.memo, locale);
  const currentCategoryLabel = formatSpotCategoryLabel(draftValues.category, locale);
  const currentDayTagLabel = formatSpotDayTagLabel(draftValues.dayTag, locale);
  const currentFavoriteLabel = formatSpotFavoriteLabel(draftValues.favorite, locale);
  const currentVisitedLabel = formatSpotVisitedLabel(draftValues.visited, locale);
  const currentEntryTypeLabel = formatSpotEntryTypeLabel(
    draftValues.entryType,
    locale,
  );
  const currentTimeRangeLabel = formatSpotTimeRange(
    draftValues.startTime || null,
    draftValues.endTime || null,
    locale,
  );
  const currentPriceValue =
    draftValues.price.trim().length > 0 ? Number(draftValues.price) : null;
  const currentPriceLabel =
    currentPriceValue !== null && Number.isFinite(currentPriceValue)
      ? formatSpotPriceLabel(currentPriceValue, locale)
      : t("format.spot.priceUnset");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationResult = validateSpotInput(
      {
        entryType: draftValues.entryType,
        title: draftValues.title,
        url: draftValues.url,
        startTime: draftValues.startTime,
        endTime: draftValues.endTime,
        price: draftValues.price,
      },
      locale,
    );

    if (!validationResult.isValid) {
      setErrorMessage(validationResult.message);
      return;
    }

    setIsSaving(true);

    try {
      const nextDraftValues: SpotDraftValues = {
        ...draftValues,
        entryType: validationResult.normalizedEntryType,
        title: validationResult.normalizedTitle,
        url: validationResult.normalizedUrl,
        startTime: validationResult.normalizedStartTime ?? "",
        endTime: validationResult.normalizedEndTime ?? "",
        price:
          validationResult.normalizedPrice === null
            ? ""
            : validationResult.normalizedPrice.toString(),
      };

      await onSaveSpot(
        spot.id,
        buildSavePayload(nextDraftValues, {
          entryType: validationResult.normalizedEntryType,
          icon: nextDraftValues.icon,
          title: validationResult.normalizedTitle,
          url: validationResult.normalizedUrl,
          startTime: validationResult.normalizedStartTime,
          endTime: validationResult.normalizedEndTime,
          price: validationResult.normalizedPrice,
        }),
      );

      setDraftValues(nextDraftValues);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message.trim().length > 0
          ? error.message
          : t("spotEditor.error.save"),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    const isConfirmed = window.confirm(
      t("spotEditor.deleteConfirm", {
        title: currentTitle,
        entryType: currentEntryTypeLabel,
      }),
    );

    if (!isConfirmed) {
      return;
    }

    setIsDeleting(true);

    try {
      await onDeleteSpot(spot);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message.trim().length > 0
          ? error.message
          : t("spotEditor.error.delete"),
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <li>
      <form
        onSubmit={handleSubmit}
        className={[
          "panel-card border px-5 py-5 sm:px-6 sm:py-6",
          currentAccentTone.card,
          draftValues.favorite ? "ring-1 ring-[rgba(94,118,109,0.16)]" : "",
        ].join(" ")}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex items-start gap-4">
              <SpotIconBadge
                icon={draftValues.icon}
                accentColor={draftValues.accentColor}
                entryType={draftValues.entryType}
                category={draftValues.category}
              />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-2">
                  <span className="status-pill" data-tone="accent">
                    {currentEntryTypeLabel}
                  </span>
                  <span className="status-pill" data-tone="neutral">
                    {currentCategoryLabel}
                  </span>
                  <span className="status-pill" data-tone="neutral">
                    {currentDayTagLabel}
                  </span>
                  <span className="status-pill" data-tone="neutral">
                    {currentTimeRangeLabel}
                  </span>
                  <span className="status-pill" data-tone="neutral">
                    {currentIconLabel}
                  </span>
                  <span className="status-pill" data-tone="neutral">
                    {currentAccentColorLabel}
                  </span>
                  {draftValues.customLabel.trim().length > 0 ? (
                    <span
                      className={[
                        "status-pill border",
                        currentAccentTone.chip,
                      ].join(" ")}
                    >
                      {draftValues.customLabel.trim()}
                    </span>
                  ) : null}
                  {draftValues.price.trim().length > 0 ? (
                    <span className="status-pill" data-tone="warning">
                      {currentPriceLabel}
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 text-lg font-semibold tracking-tight text-foreground">
                  {currentTitle}
                </p>
                <p className="mt-2 break-all text-sm leading-7 text-muted">
                  {draftValues.url.trim().length > 0
                    ? draftValues.url.trim()
                    : t("spotEditor.urlNone")}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
            {draftValues.url.trim().length > 0 ? (
              <Link
                href={draftValues.url}
                target="_blank"
                rel="noreferrer"
                className={[
                  "btn btn-secondary",
                  isDeleting ? "pointer-events-none opacity-60" : "",
                ].join(" ")}
              >
                {t("spotEditor.open")}
              </Link>
            ) : null}
            <button
              type="button"
              onClick={() => {
                setIsExpanded((currentValue) => !currentValue);
              }}
              disabled={isSaving || isDeleting}
              aria-expanded={isExpanded}
              className="btn btn-secondary"
            >
              {isExpanded ? t("spotEditor.collapse") : t("spotEditor.expand")}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <span
            className="status-pill"
            data-tone={draftValues.favorite ? "warning" : "neutral"}
          >
            {currentFavoriteLabel}
          </span>
          <span
            className="status-pill"
            data-tone={draftValues.visited ? "success" : "neutral"}
          >
            {currentVisitedLabel}
          </span>
          <span className="status-pill" data-tone="neutral">
            {currentMemoLabel}
          </span>
          <span className="status-pill" data-tone="neutral">
            {t("spotEditor.updatedPrefix")}: {formatTripUpdatedAt(spot.updatedAt, locale)}
          </span>
          {overlapMessages.length > 0 ? (
            <span className="status-pill" data-tone="danger">
              {t("spotEditor.overlap")}
            </span>
          ) : null}
          {hasChanges ? (
            <span className="status-pill" data-tone="danger">
              {t("spotEditor.unsaved")}
            </span>
          ) : null}
        </div>

        {isExpanded ? (
          <>
            <div className="mt-6 grid gap-4 xl:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotEditor.field.type")}
                </span>
                <select
                  value={draftValues.entryType}
                  onChange={(event) => {
                    const nextEntryType = event.target.value as Spot["entryType"];
                    const currentDefaultIcon = getDefaultSpotIcon(
                      draftValues.entryType,
                      draftValues.category,
                    );
                    const currentDefaultAccentColor = getDefaultSpotAccentColor(
                      draftValues.entryType,
                      draftValues.category,
                    );
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      entryType: nextEntryType,
                      icon:
                        currentValues.icon === currentDefaultIcon
                          ? getDefaultSpotIcon(nextEntryType, currentValues.category)
                          : currentValues.icon,
                      accentColor:
                        currentValues.accentColor === currentDefaultAccentColor
                          ? getDefaultSpotAccentColor(
                              nextEntryType,
                              currentValues.category,
                            )
                          : currentValues.accentColor,
                    }));
                    setErrorMessage(null);
                  }}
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
                  {t("spotEditor.field.icon")}
                </span>
                <select
                  value={draftValues.icon ?? ""}
                  onChange={(event) => {
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      icon: event.target.value,
                    }));
                  }}
                  className="form-control"
                >
                  {iconOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.symbol} {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotEditor.field.accentColor")}
                </span>
                <select
                  value={draftValues.accentColor ?? ""}
                  onChange={(event) => {
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      accentColor: event.target.value,
                    }));
                  }}
                  className="form-control"
                >
                  {accentColorOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotEditor.field.title")}
                </span>
                <input
                  type="text"
                  value={draftValues.title}
                  onChange={(event) => {
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      title: event.target.value,
                    }));
                    setErrorMessage(null);
                  }}
                  placeholder={t("spotEditor.titlePlaceholder")}
                  className="form-control"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotEditor.field.customLabel")}
                </span>
                <input
                  type="text"
                  value={draftValues.customLabel}
                  onChange={(event) => {
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      customLabel: event.target.value,
                    }));
                  }}
                  placeholder={t("spotEditor.customLabelPlaceholder")}
                  className="form-control"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotEditor.field.url")}
                </span>
                <input
                  type="url"
                  inputMode="url"
                  value={draftValues.url}
                  onChange={(event) => {
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      url: event.target.value,
                    }));
                    setErrorMessage(null);
                  }}
                  placeholder={t("spotEditor.urlPlaceholder")}
                  className={[
                    "form-control",
                    errorMessage ? "form-control-error" : "",
                  ].join(" ")}
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotEditor.field.category")}
                </span>
                <select
                  value={draftValues.category}
                  onChange={(event) => {
                    const nextCategory = event.target.value as Spot["category"];
                    const currentDefaultIcon = getDefaultSpotIcon(
                      draftValues.entryType,
                      draftValues.category,
                    );
                    const currentDefaultAccentColor = getDefaultSpotAccentColor(
                      draftValues.entryType,
                      draftValues.category,
                    );
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      category: nextCategory,
                      icon:
                        currentValues.icon === currentDefaultIcon
                          ? getDefaultSpotIcon(currentValues.entryType, nextCategory)
                          : currentValues.icon,
                      accentColor:
                        currentValues.accentColor === currentDefaultAccentColor
                          ? getDefaultSpotAccentColor(
                              currentValues.entryType,
                              nextCategory,
                            )
                          : currentValues.accentColor,
                    }));
                  }}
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
                  {t("spotEditor.field.dayTag")}
                </span>
                <select
                  value={draftValues.dayTag ?? ""}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      dayTag: nextValue.length > 0 ? nextValue : null,
                    }));
                  }}
                  className="form-control"
                >
                  {normalizedDayTagOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-foreground">
                    {t("spotEditor.field.start")}
                  </span>
                  <input
                    type="time"
                    value={draftValues.startTime}
                    onChange={(event) => {
                      setDraftValues((currentValues) => ({
                        ...currentValues,
                        startTime: event.target.value,
                      }));
                      setErrorMessage(null);
                    }}
                    className="form-control"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-foreground">
                    {t("spotEditor.field.end")}
                  </span>
                  <input
                    type="time"
                    value={draftValues.endTime}
                    onChange={(event) => {
                      setDraftValues((currentValues) => ({
                        ...currentValues,
                        endTime: event.target.value,
                      }));
                      setErrorMessage(null);
                    }}
                    className="form-control"
                  />
                </label>

                <label className="space-y-2">
                  <span className="text-sm font-medium text-foreground">
                    {t("spotEditor.field.price")}
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="0"
                    step="1"
                    value={draftValues.price}
                    onChange={(event) => {
                      setDraftValues((currentValues) => ({
                        ...currentValues,
                        price: event.target.value,
                      }));
                      setErrorMessage(null);
                    }}
                    placeholder={t("spotEditor.pricePlaceholder")}
                    className="form-control"
                  />
                </label>
              </div>
            </div>

            <label className="mt-4 block space-y-2">
              <span className="text-sm font-medium text-foreground">
                {t("spotEditor.field.memo")}
              </span>
              <textarea
                value={draftValues.memo}
                onChange={(event) => {
                  setDraftValues((currentValues) => ({
                    ...currentValues,
                    memo: event.target.value,
                  }));
                }}
                rows={4}
                placeholder={t("spotEditor.memoPlaceholder")}
                className="form-control min-h-[130px] py-3"
              />
            </label>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="subtle-card flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={draftValues.favorite}
                  onChange={(event) => {
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      favorite: event.target.checked,
                    }));
                  }}
                  className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
                />
                {t("spotEditor.favoriteToggle")}
              </label>

              <label className="subtle-card flex items-center gap-3 px-4 py-3 text-sm font-medium text-foreground">
                <input
                  type="checkbox"
                  checked={draftValues.visited}
                  onChange={(event) => {
                    setDraftValues((currentValues) => ({
                      ...currentValues,
                      visited: event.target.checked,
                    }));
                  }}
                  className="h-4 w-4 rounded border-line text-accent focus:ring-accent"
                />
                {t("spotEditor.visitedToggle")}
              </label>
            </div>

            {overlapMessages.length > 0 ? (
              <FeedbackBanner
                tone="warning"
                title={t("spotEditor.overlapTitle")}
                message={overlapMessages.join(" ")}
                className="mt-4"
              />
            ) : null}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="submit"
                disabled={isSaving || isDeleting || !hasChanges}
                className="btn btn-primary"
              >
                {isSaving ? t("spotEditor.saving") : t("spotEditor.save")}
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isSaving || isDeleting}
                className="btn btn-danger"
              >
                {isDeleting ? t("spotEditor.deleting") : t("spotEditor.delete")}
              </button>
            </div>

            {errorMessage ? (
              <FeedbackBanner tone="error" message={errorMessage} className="mt-4" />
            ) : null}
          </>
        ) : null}
      </form>
    </li>
  );
}

export const SpotEditorCard = memo(SpotEditorCardComponent);
