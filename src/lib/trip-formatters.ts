import { translate, type AppLocale } from "@/lib/i18n";
import type { ISODateString, ISODateTimeString } from "@/types";

function parseDate(value: string | null | undefined): Date | null {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatTripDestination(destination: string): string {
  return formatTripDestinationWithLocale(destination);
}

export function formatTripDestinationWithLocale(
  destination: string,
  locale: AppLocale = "ja",
): string {
  const trimmedDestination = destination.trim();
  return trimmedDestination.length > 0
    ? trimmedDestination
    : translate(locale, "format.trip.destinationUnset");
}

export function formatTripDateRange(
  startDate: ISODateString | null,
  endDate: ISODateString | null,
  locale: AppLocale = "ja",
): string {
  const start = parseDate(startDate);
  const end = parseDate(endDate);
  const dateFormatter = new Intl.DateTimeFormat(
    locale === "ja" ? "ja-JP" : "en-US",
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    },
  );

  if (!start && !end) {
    return translate(locale, "format.trip.dateUnset");
  }

  if (start && end) {
    const startLabel = dateFormatter.format(start);
    const endLabel = dateFormatter.format(end);

    return startLabel === endLabel
      ? startLabel
      : `${startLabel} - ${endLabel}`;
  }

  return dateFormatter.format((start ?? end) as Date);
}

export function formatTripUpdatedAt(
  updatedAt: ISODateTimeString,
  locale: AppLocale = "ja",
): string {
  const updatedDate = parseDate(updatedAt);
  const dateTimeFormatter = new Intl.DateTimeFormat(
    locale === "ja" ? "ja-JP" : "en-US",
    {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    },
  );

  return updatedDate
    ? dateTimeFormatter.format(updatedDate)
    : translate(locale, "format.trip.updatedUnset");
}
