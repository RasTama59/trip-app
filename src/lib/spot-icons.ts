import type { AppLocale } from "@/lib/i18n";
import {
  DEFAULT_SPOT_ICON,
  SPOT_ICON_OPTIONS,
  type Spot,
  type SpotCategory,
  type SpotIcon,
} from "@/types";

type LocalizedSpotIconOption = {
  value: NonNullable<SpotIcon>;
  symbol: string;
  label: string;
};

const SPOT_ICON_SYMBOL_MAP = new Map(
  SPOT_ICON_OPTIONS.map((option) => [option.value, option.symbol]),
);

type PresetSpotIconValue = (typeof SPOT_ICON_OPTIONS)[number]["value"];

const SPOT_ICON_LABELS = {
  ja: {
    spark: "きらめき",
    pin: "スポット",
    train: "電車",
    plane: "飛行機",
    bus: "バス",
    walk: "徒歩",
    hotel: "ホテル",
    food: "食事",
    cafe: "カフェ",
    shop: "買い物",
    camera: "写真",
    ticket: "チケット",
  },
  en: {
    spark: "Spark",
    pin: "Spot",
    train: "Train",
    plane: "Airplane",
    bus: "Bus",
    walk: "Walk",
    hotel: "Hotel",
    food: "Food",
    cafe: "Cafe",
    shop: "Shop",
    camera: "Photo",
    ticket: "Ticket",
  },
} as const;

export function getDefaultSpotIcon(
  entryType: Spot["entryType"],
  category: SpotCategory,
): NonNullable<SpotIcon> {
  if (entryType === "move") {
    return "train";
  }

  if (entryType === "plan") {
    return "spark";
  }

  switch (category) {
    case "food":
      return "food";
    case "stay":
      return "hotel";
    case "memo":
      return "spark";
    default:
      return DEFAULT_SPOT_ICON;
  }
}

export function normalizeSpotIcon(
  icon: SpotIcon | undefined,
  entryType: Spot["entryType"],
  category: SpotCategory,
): SpotIcon {
  if (typeof icon === "string" && icon.trim().length > 0) {
    return icon.trim();
  }

  return getDefaultSpotIcon(entryType, category);
}

export function getSpotIconSymbol(
  icon: SpotIcon,
  entryType: Spot["entryType"],
  category: SpotCategory,
): string {
  const resolvedIcon = normalizeSpotIcon(icon, entryType, category);

  if (!resolvedIcon) {
    return SPOT_ICON_SYMBOL_MAP.get(DEFAULT_SPOT_ICON) ?? "✦";
  }

  return SPOT_ICON_SYMBOL_MAP.get(resolvedIcon as PresetSpotIconValue) ?? resolvedIcon;
}

export function formatSpotIconLabel(
  icon: SpotIcon,
  locale: AppLocale,
  entryType: Spot["entryType"],
  category: SpotCategory,
): string {
  const resolvedIcon = normalizeSpotIcon(icon, entryType, category);
  return (
    SPOT_ICON_LABELS[locale][
      resolvedIcon as keyof typeof SPOT_ICON_LABELS.en
    ] ?? resolvedIcon
  );
}

export function buildLocalizedSpotIconOptions(
  locale: AppLocale,
): LocalizedSpotIconOption[] {
  return SPOT_ICON_OPTIONS.map((option) => ({
    value: option.value,
    symbol: option.symbol,
    label:
      SPOT_ICON_LABELS[locale][
        option.value as keyof typeof SPOT_ICON_LABELS.en
      ] ?? option.value,
  }));
}
