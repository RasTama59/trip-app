import type {
  EntityId,
  FlexibleString,
  SortOrderValue,
  TimeString,
  TimestampFields,
} from "./common";
import type { TripId } from "./trip";

export const INITIAL_SPOT_CATEGORY_OPTIONS = [
  { value: "spot", label: "スポット" },
  { value: "food", label: "食事" },
  { value: "stay", label: "宿泊" },
  { value: "memo", label: "メモ" },
  { value: "その他", label: "その他" },
] as const satisfies readonly {
  value: string;
  label: string;
}[];

export type InitialSpotCategory =
  (typeof INITIAL_SPOT_CATEGORY_OPTIONS)[number]["value"];

export type SpotCategory = FlexibleString<InitialSpotCategory>;

export type SpotCategoryOption =
  (typeof INITIAL_SPOT_CATEGORY_OPTIONS)[number];

export const DEFAULT_SPOT_CATEGORY: InitialSpotCategory = "その他";

export const SPOT_ENTRY_TYPE_OPTIONS = [
  { value: "spot", label: "場所" },
  { value: "move", label: "移動" },
  { value: "plan", label: "予定" },
] as const satisfies readonly {
  value: string;
  label: string;
}[];

export type InitialSpotEntryType =
  (typeof SPOT_ENTRY_TYPE_OPTIONS)[number]["value"];

export type SpotEntryType = FlexibleString<InitialSpotEntryType>;

export type SpotEntryTypeOption =
  (typeof SPOT_ENTRY_TYPE_OPTIONS)[number];

export const DEFAULT_SPOT_ENTRY_TYPE: InitialSpotEntryType = "spot";

export const SPOT_ICON_OPTIONS = [
  { value: "spark", symbol: "✦" },
  { value: "pin", symbol: "📍" },
  { value: "train", symbol: "🚆" },
  { value: "plane", symbol: "✈" },
  { value: "bus", symbol: "🚌" },
  { value: "walk", symbol: "🚶" },
  { value: "hotel", symbol: "🏨" },
  { value: "food", symbol: "🍽" },
  { value: "cafe", symbol: "☕" },
  { value: "shop", symbol: "🛍" },
  { value: "camera", symbol: "📷" },
  { value: "ticket", symbol: "🎫" },
] as const satisfies readonly {
  value: string;
  symbol: string;
}[];

export type InitialSpotIcon = (typeof SPOT_ICON_OPTIONS)[number]["value"];

export type SpotIcon = FlexibleString<InitialSpotIcon> | null;

export type SpotIconOption = (typeof SPOT_ICON_OPTIONS)[number];

export const DEFAULT_SPOT_ICON: InitialSpotIcon = "pin";

export const SPOT_ACCENT_COLOR_OPTIONS = [
  { value: "sage" },
  { value: "sky" },
  { value: "amber" },
  { value: "rose" },
  { value: "plum" },
  { value: "slate" },
] as const satisfies readonly {
  value: string;
}[];

export type InitialSpotAccentColor =
  (typeof SPOT_ACCENT_COLOR_OPTIONS)[number]["value"];

export type SpotAccentColor = FlexibleString<InitialSpotAccentColor> | null;

export type SpotAccentColorOption =
  (typeof SPOT_ACCENT_COLOR_OPTIONS)[number];

export const DEFAULT_SPOT_ACCENT_COLOR: InitialSpotAccentColor = "sage";

export const INITIAL_DAY_TAG_OPTIONS = [
  { value: "day1", label: "1日目" },
  { value: "day2", label: "2日目" },
  { value: "day3", label: "3日目" },
  { value: "day4", label: "4日目" },
  { value: "day5", label: "5日目" },
  { value: "未定", label: "未定" },
] as const satisfies readonly {
  value: string;
  label: string;
}[];

export type InitialDayTag = (typeof INITIAL_DAY_TAG_OPTIONS)[number]["value"];

export type SpotDayTag = FlexibleString<InitialDayTag> | null;

export type DayTagOption = (typeof INITIAL_DAY_TAG_OPTIONS)[number];

export const DEFAULT_SPOT_DAY_TAG: InitialDayTag = "未定";

export type SpotId = EntityId;

export interface Spot extends TimestampFields {
  id: SpotId;
  tripId: TripId;
  entryType: SpotEntryType;
  icon: SpotIcon;
  accentColor: SpotAccentColor;
  customLabel: string;
  url: string;
  title: string;
  memo: string;
  category: SpotCategory;
  dayTag: SpotDayTag;
  startTime: TimeString | null;
  endTime: TimeString | null;
  price: number | null;
  visited: boolean;
  favorite: boolean;
  sortOrder: SortOrderValue;
}

export interface CreateSpotInput {
  tripId: TripId;
  entryType?: SpotEntryType;
  icon?: SpotIcon;
  accentColor?: SpotAccentColor;
  customLabel?: string;
  url: string;
  title: string;
  memo?: string;
  category: SpotCategory;
  dayTag?: SpotDayTag;
  startTime?: TimeString | null;
  endTime?: TimeString | null;
  price?: number | null;
  visited?: boolean;
  favorite?: boolean;
  sortOrder?: SortOrderValue;
}

export interface UpdateSpotInput {
  entryType?: SpotEntryType;
  icon?: SpotIcon;
  accentColor?: SpotAccentColor;
  customLabel?: string;
  url?: string;
  title?: string;
  memo?: string;
  category?: SpotCategory;
  dayTag?: SpotDayTag;
  startTime?: TimeString | null;
  endTime?: TimeString | null;
  price?: number | null;
  visited?: boolean;
  favorite?: boolean;
  sortOrder?: SortOrderValue;
}

export interface SpotOrderUpdate {
  id: SpotId;
  sortOrder: SortOrderValue;
}
