export const SITE_NAME = "Trip Canvas";
export const SITE_SHORT_NAME = "Trip Canvas";
export const SITE_TITLE = "Trip Canvas / 旅程プランナー";
export const SITE_DESCRIPTION =
  "Trip Canvas is a local-first travel planner for organizing places, moves, notes, timelines, and export-ready itineraries in Japanese and English.";
export const SITE_KEYWORDS = [
  "travel planner",
  "itinerary planner",
  "trip canvas",
  "trip organizer",
  "travel notes",
  "旅程",
  "旅行計画",
  "しおり",
  "旅程プランナー",
] as const;
export const PUBLIC_SITE_PATHS = ["/", "/privacy", "/terms", "/contact"] as const;
export const CONTACT_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSegSABfTv5QgMI3kM0B7JEBm-kmAt_Ia_pXjTZ-XJZ_Ni4eew/viewform?usp=publish-editor";

const LOCAL_SITE_URL = "http://localhost:3000";

function normalizeSiteUrl(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return undefined;
  }

  const withProtocol =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `https://${trimmed}`;

  try {
    return new URL(withProtocol).toString().replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

function normalizeText(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function getSiteUrl(): string {
  return normalizeSiteUrl(process.env.NEXT_PUBLIC_SITE_URL) ?? LOCAL_SITE_URL;
}

export function getMetadataBase(): URL {
  return new URL(getSiteUrl());
}

export function getGoogleAnalyticsMeasurementId(): string | undefined {
  const measurementId = normalizeText(process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID);

  if (!measurementId) {
    return undefined;
  }

  return /^G-[A-Z0-9]+$/i.test(measurementId) ? measurementId : undefined;
}

export function getGoogleSiteVerification(): string | undefined {
  return normalizeText(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
}

export function getAdSenseClientId(): string | undefined {
  const clientId = normalizeText(process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID);

  if (!clientId) {
    return undefined;
  }

  return /^ca-pub-\d{16}$/.test(clientId) ? clientId : undefined;
}

export function getAdSensePublisherId(
  clientId: string | undefined = getAdSenseClientId(),
): string | undefined {
  return clientId?.replace(/^ca-/, "");
}

export function getContactHref(): string {
  return CONTACT_FORM_URL;
}
