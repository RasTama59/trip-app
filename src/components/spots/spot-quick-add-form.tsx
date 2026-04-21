"use client";

import type { FormEvent, RefObject } from "react";
import { FeedbackBanner } from "@/components/common/feedback-banner";
import { useI18n } from "@/components/i18n/locale-provider";
import type { SpotTemplate } from "@/lib/spot-templates";

type SelectOption = {
  value: string;
  label: string;
};

type SpotQuickAddFormProps = {
  primaryInputRef: RefObject<HTMLInputElement | null>;
  entryTypeValue: string;
  titleValue: string;
  urlValue: string;
  memoValue: string;
  categoryValue: string;
  iconValue: string;
  accentColorValue: string;
  customLabelValue: string;
  dayTagValue: string;
  startTimeValue: string;
  endTimeValue: string;
  priceValue: string;
  entryTypeOptions: ReadonlyArray<SelectOption>;
  categoryOptions: ReadonlyArray<SelectOption>;
  iconOptions: ReadonlyArray<SelectOption & { symbol?: string }>;
  accentColorOptions: ReadonlyArray<SelectOption>;
  dayTagOptions: ReadonlyArray<SelectOption>;
  templates: ReadonlyArray<SpotTemplate>;
  errorMessage: string | null;
  isSubmitting: boolean;
  onEntryTypeChange: (value: string) => void;
  onTitleChange: (value: string) => void;
  onUrlChange: (value: string) => void;
  onMemoChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onIconChange: (value: string) => void;
  onAccentColorChange: (value: string) => void;
  onCustomLabelChange: (value: string) => void;
  onDayTagChange: (value: string) => void;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
  onPriceChange: (value: string) => void;
  onApplyTemplate: (template: SpotTemplate) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

function getDescriptionKey(entryType: string) {
  switch (entryType) {
    case "move":
      return "spotQuickAdd.description.move";
    case "plan":
      return "spotQuickAdd.description.plan";
    default:
      return "spotQuickAdd.description.spot";
  }
}

function getPrimaryLabelKey(entryType: string) {
  switch (entryType) {
    case "move":
      return "spotQuickAdd.primary.move";
    case "plan":
      return "spotQuickAdd.primary.plan";
    default:
      return "spotQuickAdd.primary.spot";
  }
}

function getPrimaryPlaceholderKey(entryType: string) {
  switch (entryType) {
    case "move":
      return "spotQuickAdd.placeholder.move";
    case "plan":
      return "spotQuickAdd.placeholder.plan";
    default:
      return "spotQuickAdd.placeholder.spot";
  }
}

export function SpotQuickAddForm({
  primaryInputRef,
  entryTypeValue,
  titleValue,
  urlValue,
  memoValue,
  categoryValue,
  iconValue,
  accentColorValue,
  customLabelValue,
  dayTagValue,
  startTimeValue,
  endTimeValue,
  priceValue,
  entryTypeOptions,
  categoryOptions,
  iconOptions,
  accentColorOptions,
  dayTagOptions,
  templates,
  errorMessage,
  isSubmitting,
  onEntryTypeChange,
  onTitleChange,
  onUrlChange,
  onMemoChange,
  onCategoryChange,
  onIconChange,
  onAccentColorChange,
  onCustomLabelChange,
  onDayTagChange,
  onStartTimeChange,
  onEndTimeChange,
  onPriceChange,
  onApplyTemplate,
  onSubmit,
}: SpotQuickAddFormProps) {
  const { t } = useI18n();
  const isSpotEntry = entryTypeValue === "spot";

  return (
    <form className="space-y-5" onSubmit={onSubmit} noValidate>
      <div className="rounded-[28px] border border-line bg-white/55 p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {entryTypeOptions.map((option) => {
            const isActive = option.value === entryTypeValue;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onEntryTypeChange(option.value);
                }}
                className={[
                  "rounded-full px-4 py-2 text-sm font-semibold transition",
                  isActive
                    ? "border border-accent bg-accent text-white shadow-sm shadow-black/10"
                    : "border border-line bg-white/80 text-foreground hover:bg-white",
                ].join(" ")}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <p className="mt-3 text-sm leading-7 text-muted">
          {t(getDescriptionKey(entryTypeValue))}
        </p>

        <div className="mt-5 rounded-[24px] border border-dashed border-line bg-background/70 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-foreground">
                {t("spotQuickAdd.templates")}
              </p>
              <p className="mt-2 text-sm leading-7 text-muted">
                {t("spotQuickAdd.templatesDescription")}
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => {
                  onApplyTemplate(template);
                }}
                className="rounded-[20px] border border-line bg-white px-4 py-4 text-left transition hover:border-accent/50 hover:bg-white/95"
              >
                <p className="text-sm font-semibold text-foreground">
                  {template.title}
                </p>
                <p className="mt-2 text-xs leading-6 text-muted">
                  {template.description}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1.1fr)]">
          <div className="space-y-4">
            {isSpotEntry ? (
              <label className="space-y-2">
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  {t(getPrimaryLabelKey(entryTypeValue))}
                  <span className="status-pill" data-tone="accent">
                    {t("spotQuickAdd.httpBadge")}
                  </span>
                </span>
                <input
                  ref={primaryInputRef}
                  type="url"
                  inputMode="url"
                  enterKeyHint="go"
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={urlValue}
                  onChange={(event) => {
                    onUrlChange(event.target.value);
                  }}
                  placeholder={t(getPrimaryPlaceholderKey(entryTypeValue))}
                  aria-invalid={errorMessage ? true : undefined}
                  className={[
                    "form-control",
                    errorMessage ? "form-control-error" : "",
                  ].join(" ")}
                />
              </label>
            ) : (
              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t(getPrimaryLabelKey(entryTypeValue))}
                </span>
                <input
                  ref={primaryInputRef}
                  type="text"
                  value={titleValue}
                  onChange={(event) => {
                    onTitleChange(event.target.value);
                  }}
                  placeholder={t(getPrimaryPlaceholderKey(entryTypeValue))}
                  aria-invalid={errorMessage ? true : undefined}
                  className={[
                    "form-control",
                    errorMessage ? "form-control-error" : "",
                  ].join(" ")}
                />
              </label>
            )}

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {isSpotEntry
                    ? t("spotQuickAdd.optionalTitle")
                    : t("spotQuickAdd.optionalUrl")}
                </span>
                {isSpotEntry ? (
                  <input
                    type="text"
                    value={titleValue}
                    onChange={(event) => {
                      onTitleChange(event.target.value);
                    }}
                    placeholder={t("spotQuickAdd.optionalTitlePlaceholder")}
                    className="form-control"
                  />
                ) : (
                  <input
                    type="url"
                    inputMode="url"
                    value={urlValue}
                    onChange={(event) => {
                      onUrlChange(event.target.value);
                    }}
                    placeholder={t("spotQuickAdd.optionalUrlPlaceholder")}
                    className="form-control"
                  />
                )}
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotQuickAdd.customLabel")}
                </span>
                <input
                  type="text"
                  value={customLabelValue}
                  onChange={(event) => {
                    onCustomLabelChange(event.target.value);
                  }}
                  placeholder={t("spotQuickAdd.customLabelPlaceholder")}
                  className="form-control"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotQuickAdd.category")}
                </span>
                <select
                  value={categoryValue}
                  onChange={(event) => {
                    onCategoryChange(event.target.value);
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
                  {t("spotQuickAdd.icon")}
                </span>
                <select
                  value={iconValue}
                  onChange={(event) => {
                    onIconChange(event.target.value);
                  }}
                  className="form-control"
                >
                  {iconOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.symbol ? `${option.symbol} ` : ""}
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotQuickAdd.accentColor")}
                </span>
                <select
                  value={accentColorValue}
                  onChange={(event) => {
                    onAccentColorChange(event.target.value);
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
                  {t("spotQuickAdd.dayTag")}
                </span>
                <select
                  value={dayTagValue}
                  onChange={(event) => {
                    onDayTagChange(event.target.value);
                  }}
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

            <label className="space-y-2">
              <span className="text-sm font-medium text-foreground">
                {t("spotQuickAdd.memo")}
              </span>
              <textarea
                value={memoValue}
                onChange={(event) => {
                  onMemoChange(event.target.value);
                }}
                rows={3}
                placeholder={t("spotQuickAdd.memoPlaceholder")}
                className="form-control min-h-[110px] py-3"
              />
            </label>
          </div>

          <div className="rounded-[24px] border border-dashed border-line bg-background/70 p-4 sm:p-5">
            <p className="text-sm font-semibold text-foreground">
              {t("spotQuickAdd.panelTitle")}
            </p>
            <p className="mt-2 text-sm leading-7 text-muted">
              {t("spotQuickAdd.panelDescription")}
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotQuickAdd.start")}
                </span>
                <input
                  type="time"
                  value={startTimeValue}
                  onChange={(event) => {
                    onStartTimeChange(event.target.value);
                  }}
                  className="form-control"
                />
              </label>

              <label className="space-y-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotQuickAdd.end")}
                </span>
                <input
                  type="time"
                  value={endTimeValue}
                  onChange={(event) => {
                    onEndTimeChange(event.target.value);
                  }}
                  className="form-control"
                />
              </label>

              <label className="space-y-2 sm:col-span-2">
                <span className="text-sm font-medium text-foreground">
                  {t("spotQuickAdd.price")}
                </span>
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  step="1"
                  value={priceValue}
                  onChange={(event) => {
                    onPriceChange(event.target.value);
                  }}
                  placeholder={t("spotQuickAdd.pricePlaceholder")}
                  className="form-control"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn btn-primary mt-5 w-full"
            >
              {isSubmitting ? t("spotQuickAdd.submitting") : t("spotQuickAdd.submit")}
            </button>
          </div>
        </div>
      </div>

      {errorMessage ? (
        <FeedbackBanner tone="error" message={errorMessage} className="py-3" />
      ) : null}
    </form>
  );
}
