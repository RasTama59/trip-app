import "client-only";

import { translate, type AppLocale } from "@/lib/i18n";
import { getSpotExportAccentTone } from "@/lib/spot-appearance";
import { getSpotIconSymbol } from "@/lib/spot-icons";
import {
  formatSpotCategoryLabel,
  formatSpotPriceLabel,
  formatSpotTimeRange,
  formatSpotTitle,
} from "@/lib/spot-formatters";
import { buildTripTimelineSections } from "@/lib/trip-timeline";
import {
  formatTripDateRange,
  formatTripDestinationWithLocale,
  formatTripUpdatedAt,
} from "@/lib/trip-formatters";
import {
  TRIP_EXPORT_KIND,
  TRIP_EXPORT_VERSION,
  type Spot,
  type Trip,
  type TripExportDocument,
} from "@/types";

const EXPORT_FILE_PREFIX = "trip-shiori";
const FALLBACK_SEGMENT = "trip";
const MAX_FILE_NAME_LENGTH = 120;

function sanitizeFileNameSegment(value: string): string {
  const normalizedValue = value.normalize("NFKC").trim();

  if (normalizedValue.length === 0) {
    return "";
  }

  return normalizedValue
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 40);
}

function getTripDateSegment(trip: Trip): string {
  return sanitizeFileNameSegment(
    trip.startDate ?? trip.createdAt.slice(0, 10) ?? FALLBACK_SEGMENT,
  );
}

function getTripIdentitySegment(trip: Trip): string {
  const idPrefix = trip.id.slice(0, 8).trim();
  return idPrefix.length > 0 ? idPrefix : FALLBACK_SEGMENT;
}

function createDownload(
  content: string,
  fileName: string,
  mimeType: string,
): void {
  const blob = new Blob([content], {
    type: mimeType,
  });
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = objectUrl;
  anchor.download = fileName;
  anchor.style.display = "none";

  document.body.appendChild(anchor);

  try {
    anchor.click();
  } finally {
    anchor.remove();
    window.setTimeout(() => {
      URL.revokeObjectURL(objectUrl);
    }, 0);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatGeneratedAt(locale: AppLocale): string {
  return new Intl.DateTimeFormat(locale === "ja" ? "ja-JP" : "en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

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

function renderMemoHtml(value: string): string {
  const trimmedValue = value.trim();

  if (trimmedValue.length === 0) {
    return "";
  }

  return escapeHtml(trimmedValue).replace(/\n/g, "<br />");
}

function renderSpotMetaHtml(spot: Spot, locale: AppLocale): string {
  const accentTone = getSpotExportAccentTone(
    spot.accentColor,
    spot.entryType,
    spot.category,
  );
  const items: string[] = [];
  const spotExternalUrl = getSpotExternalUrl(spot.url);

  if (spot.customLabel.trim().length > 0) {
    items.push(
      `<span class="pill pill-accent" style="--pill-bg:${accentTone.chipBg};--pill-border:${accentTone.chipBorder};--pill-text:${accentTone.chipText};">${escapeHtml(
        spot.customLabel.trim(),
      )}</span>`,
    );
  }

  items.push(
    `<span class="pill">${escapeHtml(
      formatSpotCategoryLabel(spot.category, locale),
    )}</span>`,
  );
  items.push(
    `<span class="pill">${escapeHtml(
      formatSpotTimeRange(spot.startTime, spot.endTime, locale),
    )}</span>`,
  );

  const hostLabel = getSpotHostLabel(spot.url);

  if (spot.price !== null) {
    items.push(
      `<span class="pill">${escapeHtml(formatSpotPriceLabel(spot.price, locale))}</span>`,
    );
  }

  if (hostLabel) {
    items.push(
      spotExternalUrl
        ? `<a class="pill pill-link" href="${escapeHtml(
            spotExternalUrl,
          )}" target="_blank" rel="noreferrer">${escapeHtml(hostLabel)}</a>`
        : `<span class="pill">${escapeHtml(hostLabel)}</span>`,
    );
  }

  return items.join("");
}

function renderSpotRowHtml(spot: Spot, locale: AppLocale, isLast: boolean): string {
  const iconSymbol = getSpotIconSymbol(spot.icon, spot.entryType, spot.category);
  const memoHtml = renderMemoHtml(spot.memo);
  const spotExternalUrl = getSpotExternalUrl(spot.url);
  const accentTone = getSpotExportAccentTone(
    spot.accentColor,
    spot.entryType,
    spot.category,
  );
  const titleHtml = spotExternalUrl
    ? `<a class="piece-title-link" href="${escapeHtml(
        spotExternalUrl,
      )}" target="_blank" rel="noreferrer">${escapeHtml(
        formatSpotTitle(spot.title, locale),
      )}</a>`
    : escapeHtml(formatSpotTitle(spot.title, locale));

  return `
    <article class="timeline-row">
      <div class="time-col">
        <p class="time-main">${escapeHtml(spot.startTime ?? "--:--")}</p>
        ${
          spot.endTime
            ? `<p class="time-sub">${escapeHtml(spot.endTime)}</p>`
            : ""
        }
      </div>
      <div class="line-col">
        <span class="icon-badge" style="--icon-border:${accentTone.chipBorder};--icon-bg:${accentTone.chipBg};--icon-text:${accentTone.chipText};">${escapeHtml(iconSymbol)}</span>
        ${isLast ? '<span class="line-tail line-tail-hide"></span>' : '<span class="line-tail"></span>'}
      </div>
      <div class="content-col">
        <article class="piece-card">
          <p class="piece-title">${titleHtml}</p>
          <div class="piece-meta">${renderSpotMetaHtml(spot, locale)}</div>
          ${
            memoHtml.length > 0
              ? `<div class="piece-note" style="--note-bg:${accentTone.chipText};">${memoHtml}</div>`
              : ""
          }
        </article>
      </div>
    </article>
  `;
}

function renderPackingItemsHtml(trip: Trip, locale: AppLocale): string {
  if (trip.packingItems.length === 0) {
    return "";
  }

  return `
    <section class="notes-section">
      <h2>${escapeHtml(translate(locale, "tripPrep.packing.title"))}</h2>
      <div class="notes-card">
        <ul class="packing-list">
          ${trip.packingItems
            .map(
              (item) => `
                <li class="packing-item ${item.checked ? "packing-item-checked" : ""}">
                  <span class="packing-box">${item.checked ? "&#10003;" : ""}</span>
                  <span>${escapeHtml(item.label)}</span>
                </li>
              `,
            )
            .join("")}
        </ul>
      </div>
    </section>
  `;
}

function renderReservationMemoHtml(trip: Trip, locale: AppLocale): string {
  const reservationMemoHtml = renderMemoHtml(trip.reservationMemo);

  if (reservationMemoHtml.length === 0) {
    return "";
  }

  return `
    <section class="notes-section">
      <h2>${escapeHtml(translate(locale, "tripPrep.reservation.title"))}</h2>
      <div class="notes-card">
        <p class="notes-copy">${reservationMemoHtml}</p>
      </div>
    </section>
  `;
}

export function buildTripExportDocument(
  trip: Trip,
  spots: ReadonlyArray<Spot>,
): TripExportDocument {
  return {
    kind: TRIP_EXPORT_KIND,
    version: TRIP_EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    trip,
    spots: [...spots],
  };
}

export function createTripExportFileName(trip: Trip): string {
  const segments = [
    EXPORT_FILE_PREFIX,
    getTripDateSegment(trip),
    sanitizeFileNameSegment(trip.title),
    sanitizeFileNameSegment(trip.destination),
    getTripIdentitySegment(trip),
  ].filter((segment) => segment.length > 0);

  const joinedName = segments.join("_").slice(0, MAX_FILE_NAME_LENGTH);
  return `${joinedName || EXPORT_FILE_PREFIX}.json`;
}

export function createTripItineraryFileName(trip: Trip): string {
  const segments = [
    EXPORT_FILE_PREFIX,
    "itinerary",
    getTripDateSegment(trip),
    sanitizeFileNameSegment(trip.title),
    sanitizeFileNameSegment(trip.destination),
    getTripIdentitySegment(trip),
  ].filter((segment) => segment.length > 0);

  const joinedName = segments.join("_").slice(0, MAX_FILE_NAME_LENGTH);
  return `${joinedName || `${EXPORT_FILE_PREFIX}_itinerary`}.html`;
}

export function buildTripItineraryHtml(
  trip: Trip,
  spots: ReadonlyArray<Spot>,
  locale: AppLocale,
): string {
  const sections = buildTripTimelineSections(trip, spots, locale);
  const totalPrice = spots.reduce(
    (priceTotal, spot) => priceTotal + (spot.price ?? 0),
    0,
  );
  const generatedAtLabel = formatGeneratedAt(locale);
  const dateRangeLabel = formatTripDateRange(trip.startDate, trip.endDate, locale);
  const destinationLabel = formatTripDestinationWithLocale(trip.destination, locale);
  const hasPricedSpots = spots.some((spot) => spot.price !== null);
  const notesHtml = [
    renderPackingItemsHtml(trip, locale),
    renderReservationMemoHtml(trip, locale),
  ]
    .filter((sectionHtml) => sectionHtml.length > 0)
    .join("");

  const sectionsHtml =
    sections.length === 0
      ? `
        <section class="day-section">
          <div class="empty-box">
            <p class="empty-title">${escapeHtml(
              translate(locale, "tripDetail.emptyPieces.title"),
            )}</p>
            <p class="empty-copy">${escapeHtml(
              translate(locale, "tripDetail.emptyPieces.description"),
            )}</p>
          </div>
        </section>
      `
      : sections
          .map((section) => {
            const headerDate = section.dateLabel
              ? `<span class="day-date">${escapeHtml(section.dateLabel)}</span>`
              : "";

            const rows =
              section.spots.length === 0
                ? `
                  <div class="empty-box">
                    <p class="empty-copy">${escapeHtml(
                      translate(locale, "tripDetail.export.itineraryEmptyDay"),
                    )}</p>
                  </div>
                `
                : section.spots
                    .map((spot, index) =>
                      renderSpotRowHtml(
                        spot,
                        locale,
                        index === section.spots.length - 1,
                      ),
                    )
                    .join("");

            return `
              <section class="day-section">
                <div class="day-head">
                  <span class="day-pill">${escapeHtml(section.label)}</span>
                  ${headerDate}
                </div>
                <div class="day-body">${rows}</div>
              </section>
            `;
          })
          .join("");

  return `<!DOCTYPE html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(trip.title)}</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #eef5f3;
        --bg-strong: #dff0eb;
        --surface: #fbfffd;
        --surface-soft: rgba(255, 255, 255, 0.84);
        --line: rgba(53, 85, 75, 0.14);
        --line-strong: rgba(53, 85, 75, 0.24);
        --text: #18302a;
        --muted: #5f6f69;
        --accent: #38b48b;
        --accent-strong: #1b8d6a;
        --accent-soft: rgba(56, 180, 139, 0.16);
        --shadow: 0 24px 60px -34px rgba(24, 48, 42, 0.24);
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        background:
          linear-gradient(90deg, rgba(56, 180, 139, 0.14), transparent 22%),
          linear-gradient(180deg, #f7fcfa 0%, var(--bg) 100%);
        color: var(--text);
        font-family:
          "Hiragino Sans",
          "Yu Gothic UI",
          "Yu Gothic",
          Meiryo,
          system-ui,
          sans-serif;
      }

      main {
        width: min(1080px, calc(100% - 32px));
        margin: 0 auto;
        padding: 28px 0 44px;
      }

      .hero {
        border: 1px solid var(--line);
        border-radius: 32px;
        background: linear-gradient(135deg, rgba(255,255,255,0.94), rgba(255,255,255,0.8));
        box-shadow: var(--shadow);
        padding: 28px;
      }

      .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.14em;
        color: var(--accent-strong);
        text-transform: uppercase;
      }

      .eyebrow::before {
        content: "";
        width: 10px;
        height: 34px;
        border-radius: 999px;
        background: linear-gradient(180deg, var(--accent) 0%, var(--accent-strong) 100%);
      }

      h1 {
        margin: 18px 0 8px;
        font-size: clamp(30px, 4.2vw, 46px);
        line-height: 1.1;
      }

      .hero-description {
        margin: 0;
        font-size: 16px;
        color: var(--muted);
        line-height: 1.8;
      }

      .meta-grid {
        display: grid;
        gap: 14px;
        grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
        margin-top: 24px;
      }

      .meta-card {
        border: 1px solid var(--line);
        border-radius: 22px;
        background: var(--surface-soft);
        padding: 16px 18px;
      }

      .meta-label {
        margin: 0;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
      }

      .meta-value {
        margin: 8px 0 0;
        font-size: 15px;
        font-weight: 600;
        line-height: 1.6;
      }

      .timeline {
        margin-top: 28px;
      }

      .day-section + .day-section {
        margin-top: 34px;
      }

      .day-head {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        margin-bottom: 18px;
      }

      .day-pill {
        display: inline-flex;
        align-items: center;
        position: relative;
        padding: 12px 22px 12px 16px;
        border-radius: 18px 0 0 18px;
        background: linear-gradient(180deg, var(--accent) 0%, var(--accent-strong) 100%);
        color: white;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      .day-pill::after {
        content: "";
        position: absolute;
        right: -14px;
        top: 0;
        width: 0;
        height: 0;
        border-top: 22px solid transparent;
        border-bottom: 22px solid transparent;
        border-left: 14px solid var(--accent-strong);
      }

      .day-date {
        display: inline-flex;
        align-items: center;
        min-height: 44px;
        border-radius: 16px;
        background: rgba(214, 223, 225, 0.8);
        padding: 0 18px;
        font-size: 14px;
        font-weight: 700;
      }

      .day-body {
        display: grid;
        gap: 10px;
      }

      .timeline-row {
        display: grid;
        grid-template-columns: 80px 46px minmax(0, 1fr);
        gap: 14px;
        align-items: start;
      }

      .time-col {
        padding-top: 6px;
        text-align: right;
      }

      .time-main {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        line-height: 1.2;
      }

      .time-sub {
        margin: 10px 0 0;
        font-size: 14px;
        font-weight: 700;
        color: var(--text);
      }

      .line-col {
        position: relative;
        display: flex;
        justify-content: center;
        min-height: 100%;
      }

      .line-tail {
        position: absolute;
        left: 50%;
        top: 42px;
        bottom: -12px;
        width: 2px;
        background: linear-gradient(180deg, rgba(56,180,139,0.42), rgba(56,180,139,0.18));
        transform: translateX(-50%);
      }

      .line-tail-hide {
        background: transparent;
      }

      .icon-badge {
        position: relative;
        z-index: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: 999px;
        background: var(--icon-bg, white);
        border: 2px solid var(--icon-border, rgba(56, 180, 139, 0.28));
        color: var(--icon-text, var(--text));
        font-size: 18px;
        box-shadow: 0 10px 22px -18px rgba(24, 48, 42, 0.34);
      }

      .piece-card {
        border-radius: 22px;
        background: var(--surface-soft);
        padding: 14px 24px 0 28px;
      }

      .piece-title {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
        line-height: 1.55;
      }

      .piece-title-link {
        color: inherit;
        text-decoration: none;
        transition: color 0.18s ease, text-decoration-color 0.18s ease;
      }

      .piece-title-link:hover {
        color: var(--accent-strong);
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      .piece-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        border-radius: 999px;
        background: rgba(255,255,255,0.84);
        border: 1px solid var(--line);
        padding: 6px 11px;
        font-size: 12px;
        font-weight: 600;
        color: var(--muted);
        text-decoration: none;
      }

      .pill-link:hover {
        border-color: rgba(56, 180, 139, 0.52);
        color: var(--accent-strong);
      }

      .pill-accent {
        background: var(--pill-bg, rgba(220, 252, 231, 0.92));
        border-color: var(--pill-border, rgba(110, 231, 183, 0.85));
        color: var(--pill-text, #166534);
      }

      .piece-note {
        margin-top: 12px;
        display: inline-flex;
        max-width: 100%;
        border-radius: 16px;
        background: var(--note-bg, linear-gradient(180deg, var(--accent) 0%, var(--accent-strong) 100%));
        color: white;
        padding: 12px 16px;
        font-size: 14px;
        font-weight: 600;
        line-height: 1.7;
        box-shadow: 0 18px 34px -26px rgba(27, 141, 106, 0.42);
      }

      .empty-box {
        border: 1px dashed var(--line-strong);
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.62);
        padding: 18px 20px;
      }

      .empty-title {
        margin: 0;
        font-size: 18px;
        font-weight: 700;
      }

      .empty-copy {
        margin: 8px 0 0;
        color: var(--muted);
        line-height: 1.8;
      }

      .notes-section {
        margin-top: 24px;
      }

      .notes-section h2 {
        margin: 0 0 12px;
        font-size: 18px;
      }

      .notes-card {
        border: 1px solid var(--line);
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.78);
        padding: 18px 20px;
      }

      .notes-copy {
        margin: 0;
        line-height: 1.9;
        color: var(--text);
      }

      .packing-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 10px;
      }

      .packing-item {
        display: flex;
        align-items: center;
        gap: 10px;
        line-height: 1.7;
      }

      .packing-item-checked {
        color: var(--muted);
      }

      .packing-box {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        border-radius: 8px;
        border: 1px solid var(--line-strong);
        background: white;
        font-size: 13px;
        font-weight: 700;
      }

      @media (max-width: 720px) {
        main {
          width: min(100% - 20px, 100%);
          padding: 18px 0 30px;
        }

        .hero {
          border-radius: 24px;
          padding: 20px;
        }

        .timeline-row {
          grid-template-columns: 64px 40px minmax(0, 1fr);
          gap: 10px;
        }

        .time-main {
          font-size: 16px;
        }

        .time-sub {
          font-size: 13px;
        }

        .piece-title {
          font-size: 16px;
        }

        .day-pill {
          min-height: 42px;
          padding: 10px 18px 10px 14px;
        }

        .day-pill::after {
          border-top-width: 21px;
          border-bottom-width: 21px;
        }
      }

      @media print {
        body {
          background: white;
        }

        main {
          width: 100%;
          padding: 0;
        }

        .hero,
        .meta-card,
        .piece-card,
        .empty-box {
          box-shadow: none;
          background: white;
        }

        .piece-note {
          border: 1px solid rgba(0, 0, 0, 0.12);
          color: black;
          background: #f3f3f3;
          box-shadow: none;
        }
      }
    </style>
  </head>
  <body>
    <main>
      <section class="hero">
        <p class="eyebrow">${escapeHtml(
          translate(locale, "tripDetail.export.itineraryIdle"),
        )}</p>
        <h1>${escapeHtml(trip.title)}</h1>
        <p class="hero-description">${escapeHtml(destinationLabel)}</p>
        <div class="meta-grid">
          <article class="meta-card">
            <p class="meta-label">${escapeHtml(
              translate(locale, "tripDetail.stat.dates"),
            )}</p>
            <p class="meta-value">${escapeHtml(dateRangeLabel)}</p>
          </article>
          <article class="meta-card">
            <p class="meta-label">${escapeHtml(
              translate(locale, "tripDetail.stat.destination"),
            )}</p>
            <p class="meta-value">${escapeHtml(destinationLabel)}</p>
          </article>
          <article class="meta-card">
            <p class="meta-label">${escapeHtml(
              translate(locale, "tripDetail.stat.pieces"),
            )}</p>
            <p class="meta-value">${spots.length}</p>
          </article>
          <article class="meta-card">
            <p class="meta-label">${escapeHtml(
              translate(locale, "tripDetail.summary.estimated"),
            )}</p>
            <p class="meta-value">${escapeHtml(
              hasPricedSpots
                ? formatSpotPriceLabel(totalPrice, locale)
                : translate(locale, "format.spot.priceUnset"),
            )}</p>
          </article>
          <article class="meta-card">
            <p class="meta-label">${escapeHtml(
              translate(locale, "tripDetail.summary.updated"),
            )}</p>
            <p class="meta-value">${escapeHtml(
              formatTripUpdatedAt(trip.updatedAt, locale),
            )}</p>
          </article>
          <article class="meta-card">
            <p class="meta-label">${escapeHtml(
              translate(locale, "tripDetail.export.generatedAt"),
            )}</p>
            <p class="meta-value">${escapeHtml(generatedAtLabel)}</p>
          </article>
        </div>
      </section>

      ${notesHtml}

      <div class="timeline">
        ${sectionsHtml}
      </div>
    </main>
  </body>
</html>
`;
}

export function downloadTripExport(
  documentData: TripExportDocument,
  fileName: string,
): void {
  const jsonText = `${JSON.stringify(documentData, null, 2)}\n`;
  createDownload(jsonText, fileName, "application/json;charset=utf-8");
}

export function downloadTripItinerary(
  htmlText: string,
  fileName: string,
): void {
  createDownload(htmlText, fileName, "text/html;charset=utf-8");
}
