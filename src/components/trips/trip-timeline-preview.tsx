"use client";

import Link from "next/link";
import { EmptyState } from "@/components/common/empty-state";
import { useI18n } from "@/components/i18n/locale-provider";
import { SpotIconBadge } from "@/components/spots/spot-icon-badge";
import { getSpotAccentTone } from "@/lib/spot-appearance";
import {
  formatSpotCategoryLabel,
  formatSpotPriceLabel,
  formatSpotTimeRange,
  formatSpotTitle,
} from "@/lib/spot-formatters";
import { buildTripTimelineSections } from "@/lib/trip-timeline";
import type { Spot, Trip } from "@/types";

type TripTimelinePreviewProps = {
  trip: Trip;
  spots: ReadonlyArray<Spot>;
};

function getSpotHostLabel(url: string): string | null {
  if (url.trim().length === 0) {
    return null;
  }

  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

function getSpotExternalUrl(url: string): string | null {
  const trimmedUrl = url.trim();

  if (trimmedUrl.length === 0) {
    return null;
  }

  try {
    const parsedUrl = new URL(trimmedUrl);
    return /^https?:$/i.test(parsedUrl.protocol) ? parsedUrl.toString() : null;
  } catch {
    return null;
  }
}

export function TripTimelinePreview({
  trip,
  spots,
}: TripTimelinePreviewProps) {
  const { locale, t } = useI18n();
  const sections = buildTripTimelineSections(trip, spots, locale);

  if (spots.length === 0) {
    return (
      <EmptyState
        title={t("tripDetail.emptyPieces.title")}
        description={t("tripDetail.emptyPieces.description")}
      />
    );
  }

  return (
    <div className="space-y-8">
      {sections.map((section) => (
        <section key={section.value} className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center rounded-r-full bg-accent px-4 py-2 text-sm font-semibold uppercase tracking-[0.08em] text-white">
              {section.label}
            </span>
            {section.dateLabel ? (
              <span className="rounded-[16px] bg-[rgba(94,118,109,0.08)] px-4 py-2 text-sm font-semibold text-foreground">
                {section.dateLabel}
              </span>
            ) : null}
          </div>

          <div className="space-y-5">
            {section.spots.length === 0 ? (
              <div className="rounded-[22px] border border-dashed border-line bg-white/60 px-5 py-6 text-sm leading-7 text-muted">
                {t("tripDetail.export.itineraryEmptyDay")}
              </div>
            ) : (
              section.spots.map((spot, index) => {
                const hostLabel = getSpotHostLabel(spot.url);
                const spotExternalUrl = getSpotExternalUrl(spot.url);
                const accentTone = getSpotAccentTone(
                  spot.accentColor,
                  spot.entryType,
                  spot.category,
                );

                return (
                  <article
                    key={`${spot.id}:${spot.updatedAt}`}
                    className="grid gap-3 sm:grid-cols-[76px_44px_minmax(0,1fr)] sm:gap-4"
                  >
                    <div className="pt-1 text-left sm:text-right">
                      <p className="text-lg font-semibold tracking-tight text-foreground">
                        {spot.startTime ?? "--:--"}
                      </p>
                      {spot.endTime ? (
                        <p className="mt-1 text-sm font-medium text-muted">
                          {spot.endTime}
                        </p>
                      ) : null}
                    </div>

                    <div className="relative flex justify-start sm:justify-center">
                      <div className="absolute left-5 top-10 h-[calc(100%+1rem)] w-px bg-[rgba(94,118,109,0.28)] sm:left-1/2 sm:-translate-x-1/2" />
                      {index === section.spots.length - 1 ? (
                        <div className="absolute left-5 top-10 bottom-0 w-px bg-background sm:left-1/2 sm:-translate-x-1/2" />
                      ) : null}
                      <SpotIconBadge
                        icon={spot.icon}
                        accentColor={spot.accentColor}
                        entryType={spot.entryType}
                        category={spot.category}
                        className="relative z-10 mt-0.5"
                      />
                    </div>

                    <div
                      className={[
                        "panel-card overflow-hidden border px-5 py-4 sm:px-6",
                        accentTone.card,
                      ].join(" ")}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          {spotExternalUrl ? (
                            <Link
                              href={spotExternalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-block text-lg font-semibold tracking-tight text-foreground underline-offset-4 transition hover:text-accent-strong hover:underline"
                            >
                              {formatSpotTitle(spot.title, locale)}
                            </Link>
                          ) : (
                            <p className="text-lg font-semibold tracking-tight text-foreground">
                              {formatSpotTitle(spot.title, locale)}
                            </p>
                          )}
                          <div className="mt-2 flex flex-wrap gap-2">
                            {spot.customLabel.trim().length > 0 ? (
                              <span
                                className={[
                                  "status-pill border",
                                  accentTone.chip,
                                ].join(" ")}
                              >
                                {spot.customLabel.trim()}
                              </span>
                            ) : null}
                            <span className="status-pill" data-tone="accent">
                              {formatSpotCategoryLabel(spot.category, locale)}
                            </span>
                            <span className="status-pill" data-tone="neutral">
                              {formatSpotTimeRange(spot.startTime, spot.endTime, locale)}
                            </span>
                            {spot.price !== null ? (
                              <span className="status-pill" data-tone="warning">
                                {formatSpotPriceLabel(spot.price, locale)}
                              </span>
                            ) : null}
                            {hostLabel ? (
                              spotExternalUrl ? (
                                <Link
                                  href={spotExternalUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="status-pill transition hover:border-accent hover:text-accent-strong"
                                  data-tone="neutral"
                                >
                                  {hostLabel}
                                </Link>
                              ) : (
                                <span className="status-pill" data-tone="neutral">
                                  {hostLabel}
                                </span>
                              )
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {spot.memo.trim().length > 0 ? (
                        <div
                          className={[
                            "mt-4 rounded-[18px] px-4 py-3 text-sm leading-7 shadow-sm shadow-black/10",
                            accentTone.note,
                          ].join(" ")}
                        >
                          {spot.memo.trim()}
                        </div>
                      ) : null}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
