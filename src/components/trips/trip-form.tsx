"use client";

import type { ChangeEvent, FormEvent } from "react";
import { useI18n } from "@/components/i18n/locale-provider";
import { FeedbackBanner } from "@/components/common/feedback-banner";

export type TripFormValues = {
  title: string;
  destination: string;
  startDate: string;
  endDate: string;
};

export type TripFormErrors = {
  title?: string;
  dateRange?: string;
  submit?: string;
};

type TripFormProps = {
  values: TripFormValues;
  errors: TripFormErrors;
  isSubmitting: boolean;
  onChange: (field: keyof TripFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

type TripFieldConfig = {
  name: keyof TripFormValues;
  label: string;
  placeholder?: string;
  type?: "text" | "date";
  required?: boolean;
  min?: string;
  max?: string;
};

function buildInputClassName(hasError: boolean): string {
  return ["form-control", hasError ? "form-control-error" : ""].join(" ").trim();
}

export function TripForm({
  values,
  errors,
  isSubmitting,
  onChange,
  onSubmit,
}: TripFormProps) {
  const { t } = useI18n();

  const tripFieldConfigs: readonly TripFieldConfig[] = [
    {
      name: "title",
      label: t("tripForm.field.title.label"),
      placeholder: t("tripForm.field.title.placeholder"),
      required: true,
      type: "text",
    },
    {
      name: "destination",
      label: t("tripForm.field.destination.label"),
      placeholder: t("tripForm.field.destination.placeholder"),
      type: "text",
    },
    {
      name: "startDate",
      label: t("tripForm.field.startDate.label"),
      type: "date",
    },
    {
      name: "endDate",
      label: t("tripForm.field.endDate.label"),
      type: "date",
    },
  ] as const;

  const handleChange =
    (fieldName: keyof TripFormValues) =>
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(fieldName, event.target.value);
    };

  return (
    <section
      id="new-trip-form"
      className="panel-card scroll-mt-28 px-6 py-7 sm:px-8 sm:py-8"
    >
      <div className="max-w-3xl">
        <p className="section-eyebrow">{t("tripForm.eyebrow")}</p>
        <h2 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-[2rem]">
          {t("tripForm.title")}
        </h2>
        <p className="mt-3 text-sm leading-7 text-muted sm:text-base">
          {t("tripForm.description")}
        </p>
      </div>

      <form className="mt-7 space-y-5" onSubmit={onSubmit} noValidate>
        <div className="grid gap-4 md:grid-cols-2">
          {tripFieldConfigs.map((field) => {
            const fieldHasError =
              field.name === "title" ? Boolean(errors.title) : false;
            const inputType = field.type ?? "text";

            return (
              <label key={field.name} className="space-y-2">
                <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                  {field.label}
                  {field.required ? (
                    <span className="status-pill" data-tone="accent">
                      {t("tripForm.required")}
                    </span>
                  ) : null}
                </span>
                <input
                  type={inputType}
                  value={values[field.name]}
                  onChange={handleChange(field.name)}
                  placeholder={field.placeholder}
                  required={field.required}
                  min={
                    field.name === "endDate" && values.startDate
                      ? values.startDate
                      : field.min
                  }
                  max={
                    field.name === "startDate" && values.endDate
                      ? values.endDate
                      : field.max
                  }
                  className={buildInputClassName(fieldHasError)}
                />
              </label>
            );
          })}
        </div>

        {errors.title ? (
          <FeedbackBanner tone="error" message={errors.title} className="py-3" />
        ) : null}

        {errors.dateRange ? (
          <FeedbackBanner tone="error" message={errors.dateRange} className="py-3" />
        ) : null}

        {errors.submit ? (
          <FeedbackBanner
            tone="error"
            title={t("tripForm.saveErrorTitle")}
            message={errors.submit}
          />
        ) : null}

        <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm leading-7 text-muted">
            {t("tripForm.helper")}
          </p>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary">
            {isSubmitting ? t("tripForm.submit.loading") : t("tripForm.submit.idle")}
          </button>
        </div>
      </form>
    </section>
  );
}
