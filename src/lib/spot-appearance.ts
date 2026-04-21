import type { AppLocale } from "@/lib/i18n";
import {
  DEFAULT_SPOT_ACCENT_COLOR,
  SPOT_ACCENT_COLOR_OPTIONS,
  type Spot,
  type SpotAccentColor,
  type SpotCategory,
} from "@/types";

type LocalizedSpotAccentColorOption = {
  value: NonNullable<SpotAccentColor>;
  label: string;
};

type SpotAccentTone = {
  badge: string;
  chip: string;
  card: string;
  note: string;
};

type PresetSpotAccentColorValue =
  (typeof SPOT_ACCENT_COLOR_OPTIONS)[number]["value"];

const SPOT_ACCENT_LABELS = {
  ja: {
    sage: "セージ",
    sky: "スカイ",
    amber: "アンバー",
    rose: "ローズ",
    plum: "プラム",
    slate: "スレート",
  },
  en: {
    sage: "Sage",
    sky: "Sky",
    amber: "Amber",
    rose: "Rose",
    plum: "Plum",
    slate: "Slate",
  },
} as const;

const SPOT_ACCENT_TONES: Record<string, SpotAccentTone> = {
  sage: {
    badge:
      "border-emerald-200/90 bg-emerald-50 text-emerald-700 shadow-emerald-100/80",
    chip: "border-emerald-200/80 bg-emerald-50 text-emerald-700",
    card: "border-emerald-100/80 bg-[linear-gradient(180deg,rgba(237,247,243,0.88),rgba(255,255,255,0.96))]",
    note: "bg-emerald-600 text-white shadow-emerald-900/10",
  },
  sky: {
    badge:
      "border-sky-200/90 bg-sky-50 text-sky-700 shadow-sky-100/80",
    chip: "border-sky-200/80 bg-sky-50 text-sky-700",
    card: "border-sky-100/80 bg-[linear-gradient(180deg,rgba(239,248,255,0.88),rgba(255,255,255,0.96))]",
    note: "bg-sky-600 text-white shadow-sky-900/10",
  },
  amber: {
    badge:
      "border-amber-200/90 bg-amber-50 text-amber-700 shadow-amber-100/80",
    chip: "border-amber-200/80 bg-amber-50 text-amber-700",
    card: "border-amber-100/80 bg-[linear-gradient(180deg,rgba(255,249,235,0.9),rgba(255,255,255,0.96))]",
    note: "bg-amber-500 text-white shadow-amber-900/10",
  },
  rose: {
    badge:
      "border-rose-200/90 bg-rose-50 text-rose-700 shadow-rose-100/80",
    chip: "border-rose-200/80 bg-rose-50 text-rose-700",
    card: "border-rose-100/80 bg-[linear-gradient(180deg,rgba(255,241,242,0.9),rgba(255,255,255,0.96))]",
    note: "bg-rose-500 text-white shadow-rose-900/10",
  },
  plum: {
    badge:
      "border-fuchsia-200/90 bg-fuchsia-50 text-fuchsia-700 shadow-fuchsia-100/80",
    chip: "border-fuchsia-200/80 bg-fuchsia-50 text-fuchsia-700",
    card: "border-fuchsia-100/80 bg-[linear-gradient(180deg,rgba(253,244,255,0.9),rgba(255,255,255,0.96))]",
    note: "bg-fuchsia-600 text-white shadow-fuchsia-900/10",
  },
  slate: {
    badge:
      "border-slate-200/90 bg-slate-100 text-slate-700 shadow-slate-100/80",
    chip: "border-slate-200/80 bg-slate-100 text-slate-700",
    card: "border-slate-200/80 bg-[linear-gradient(180deg,rgba(245,247,250,0.9),rgba(255,255,255,0.96))]",
    note: "bg-slate-600 text-white shadow-slate-900/10",
  },
};

const SPOT_ACCENT_EXPORT_TONES = {
  sage: {
    chipBg: "rgba(220, 252, 231, 0.92)",
    chipBorder: "rgba(110, 231, 183, 0.85)",
    chipText: "#166534",
  },
  sky: {
    chipBg: "rgba(224, 242, 254, 0.92)",
    chipBorder: "rgba(125, 211, 252, 0.85)",
    chipText: "#075985",
  },
  amber: {
    chipBg: "rgba(254, 243, 199, 0.92)",
    chipBorder: "rgba(252, 211, 77, 0.82)",
    chipText: "#92400e",
  },
  rose: {
    chipBg: "rgba(255, 228, 230, 0.92)",
    chipBorder: "rgba(253, 164, 175, 0.82)",
    chipText: "#be123c",
  },
  plum: {
    chipBg: "rgba(250, 232, 255, 0.92)",
    chipBorder: "rgba(232, 121, 249, 0.82)",
    chipText: "#a21caf",
  },
  slate: {
    chipBg: "rgba(241, 245, 249, 0.92)",
    chipBorder: "rgba(148, 163, 184, 0.82)",
    chipText: "#334155",
  },
} as const;

function isPresetAccentColor(
  value: string,
): value is (typeof SPOT_ACCENT_COLOR_OPTIONS)[number]["value"] {
  return SPOT_ACCENT_COLOR_OPTIONS.some((option) => option.value === value);
}

export function getDefaultSpotAccentColor(
  entryType: Spot["entryType"],
  category: SpotCategory,
): NonNullable<SpotAccentColor> {
  if (entryType === "move") {
    return "sky";
  }

  if (category === "food") {
    return "amber";
  }

  if (category === "stay") {
    return "rose";
  }

  if (entryType === "plan") {
    return "plum";
  }

  if (category === "memo") {
    return "slate";
  }

  return DEFAULT_SPOT_ACCENT_COLOR;
}

export function normalizeSpotAccentColor(
  accentColor: SpotAccentColor | undefined,
  entryType: Spot["entryType"],
  category: SpotCategory,
): NonNullable<SpotAccentColor> {
  if (typeof accentColor === "string") {
    const normalizedValue = accentColor.trim();

    if (isPresetAccentColor(normalizedValue)) {
      return normalizedValue;
    }
  }

  return getDefaultSpotAccentColor(entryType, category);
}

export function normalizeSpotCustomLabel(label: string | null | undefined): string {
  return typeof label === "string" ? label.trim() : "";
}

export function buildLocalizedSpotAccentColorOptions(
  locale: AppLocale,
): LocalizedSpotAccentColorOption[] {
  return SPOT_ACCENT_COLOR_OPTIONS.map((option) => ({
    value: option.value,
    label: SPOT_ACCENT_LABELS[locale][option.value],
  }));
}

export function formatSpotAccentColorLabel(
  accentColor: SpotAccentColor,
  locale: AppLocale,
  entryType: Spot["entryType"],
  category: SpotCategory,
): string {
  const resolvedAccentColor = normalizeSpotAccentColor(
    accentColor,
    entryType,
    category,
  ) as PresetSpotAccentColorValue;

  return SPOT_ACCENT_LABELS[locale][resolvedAccentColor];
}

export function getSpotAccentTone(
  accentColor: SpotAccentColor,
  entryType: Spot["entryType"],
  category: SpotCategory,
): SpotAccentTone {
  const resolvedAccentColor = normalizeSpotAccentColor(
    accentColor,
    entryType,
    category,
  ) as PresetSpotAccentColorValue;

  return SPOT_ACCENT_TONES[resolvedAccentColor];
}

export function getSpotExportAccentTone(
  accentColor: SpotAccentColor,
  entryType: Spot["entryType"],
  category: SpotCategory,
) {
  const resolvedAccentColor = normalizeSpotAccentColor(
    accentColor,
    entryType,
    category,
  ) as PresetSpotAccentColorValue;

  return SPOT_ACCENT_EXPORT_TONES[resolvedAccentColor];
}
