"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/locale-provider";
import {
  formatTripDateRange,
  formatTripDestinationWithLocale,
  formatTripUpdatedAt,
} from "@/lib/trip-formatters";
import type { Trip } from "@/types";

type TripCardProps = {
  trip: Trip;
  spotCount: number;
  isDeleting: boolean;
  onDelete: (trip: Trip) => void;
};

export function TripCard({
  trip,
  spotCount,
  isDeleting,
  onDelete,
}: TripCardProps) {
  const { locale, t } = useI18n();

  return (
    <article className="panel-card flex h-full flex-col px-5 py-5 transition hover:-translate-y-0.5 hover:shadow-[var(--shadow-strong)] sm:px-6 sm:py-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2">
            <span className="status-pill" data-tone="accent">
              {t("tripCard.spotsPrefix")} {spotCount}
            </span>
            <span className="status-pill" data-tone="neutral">
              {t("tripCard.updatedPrefix")} {formatTripUpdatedAt(trip.updatedAt, locale)}
            </span>
          </div>
          <h3 className="mt-4 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            {trip.title}
          </h3>
          <p className="mt-2 text-sm leading-7 text-muted">
            {formatTripDestinationWithLocale(trip.destination, locale)}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="stat-card px-4 py-4">
          <dt className="text-xs font-medium tracking-[0.14em] text-muted">
            {t("tripCard.date")}
          </dt>
          <dd className="mt-2 text-sm font-semibold text-foreground">
            {formatTripDateRange(trip.startDate, trip.endDate, locale)}
          </dd>
        </div>

        <div className="stat-card px-4 py-4">
          <dt className="text-xs font-medium tracking-[0.14em] text-muted">
            {t("tripCard.spotCount")}
          </dt>
          <dd className="mt-2 text-sm font-semibold text-foreground">
            {spotCount}
          </dd>
        </div>

        <div className="stat-card px-4 py-4">
          <dt className="text-xs font-medium tracking-[0.14em] text-muted">
            {t("tripCard.destination")}
          </dt>
          <dd className="mt-2 text-sm font-semibold text-foreground">
            {formatTripDestinationWithLocale(trip.destination, locale)}
          </dd>
        </div>
      </dl>

      <div className="soft-divider mt-6 pt-4" />

      <div className="mt-auto flex flex-col gap-3 pt-4 sm:flex-row">
        <Link href={`/trips/${trip.id}`} className="btn btn-primary flex-1">
          {t("tripCard.open")}
        </Link>
        <button
          type="button"
          onClick={() => onDelete(trip)}
          disabled={isDeleting}
          className="btn btn-danger sm:min-w-[7.5rem]"
        >
          {isDeleting ? t("tripCard.deleting") : t("tripCard.delete")}
        </button>
      </div>
    </article>
  );
}
