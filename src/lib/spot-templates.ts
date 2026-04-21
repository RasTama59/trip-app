import type { AppLocale } from "@/lib/i18n";
import type { Spot } from "@/types";

export type SpotTemplate = {
  id: string;
  title: string;
  description: string;
  entryType: Spot["entryType"];
  category: Spot["category"];
  icon: NonNullable<Spot["icon"]>;
  accentColor: NonNullable<Spot["accentColor"]>;
  customLabel: string;
  memo: string;
};

type SpotTemplateSeed = Omit<SpotTemplate, "title" | "description"> & {
  labels: {
    ja: Pick<SpotTemplate, "title" | "description">;
    en: Pick<SpotTemplate, "title" | "description">;
  };
};

const SPOT_TEMPLATE_SEEDS: readonly SpotTemplateSeed[] = [
  {
    id: "check-in",
    entryType: "plan",
    category: "stay",
    icon: "hotel",
    accentColor: "rose",
    customLabel: "CHECK IN",
    memo: "",
    labels: {
      ja: {
        title: "ホテルチェックイン",
        description: "宿に入る予定を先に置く",
      },
      en: {
        title: "Hotel check-in",
        description: "Block out your arrival first",
      },
    },
  },
  {
    id: "airport-move",
    entryType: "move",
    category: "memo",
    icon: "plane",
    accentColor: "sky",
    customLabel: "TRANSFER",
    memo: "",
    labels: {
      ja: {
        title: "空港へ移動",
        description: "空港や駅までの大きな移動",
      },
      en: {
        title: "Airport transfer",
        description: "A major move to the airport or station",
      },
    },
  },
  {
    id: "train-move",
    entryType: "move",
    category: "memo",
    icon: "train",
    accentColor: "sky",
    customLabel: "MOVE",
    memo: "",
    labels: {
      ja: {
        title: "電車で移動",
        description: "乗換メモ付きの移動ピース",
      },
      en: {
        title: "Train transfer",
        description: "A move piece with room for transfer notes",
      },
    },
  },
  {
    id: "meal",
    entryType: "plan",
    category: "food",
    icon: "food",
    accentColor: "amber",
    customLabel: "MEAL",
    memo: "",
    labels: {
      ja: {
        title: "ごはん",
        description: "昼食や夕食の枠をざっくり置く",
      },
      en: {
        title: "Meal",
        description: "Reserve a meal slot",
      },
    },
  },
  {
    id: "cafe-break",
    entryType: "plan",
    category: "food",
    icon: "cafe",
    accentColor: "amber",
    customLabel: "BREAK",
    memo: "",
    labels: {
      ja: {
        title: "カフェ休憩",
        description: "移動の合間のひと休み用",
      },
      en: {
        title: "Cafe break",
        description: "A quick pause between moves",
      },
    },
  },
  {
    id: "reservation",
    entryType: "plan",
    category: "memo",
    icon: "ticket",
    accentColor: "plum",
    customLabel: "BOOKED",
    memo: "",
    labels: {
      ja: {
        title: "予約済み予定",
        description: "チケットや予約が必要な予定",
      },
      en: {
        title: "Booked plan",
        description: "A plan that already has a reservation",
      },
    },
  },
] as const;

export function buildLocalizedSpotTemplates(locale: AppLocale): SpotTemplate[] {
  return SPOT_TEMPLATE_SEEDS.map((template) => ({
    ...template,
    ...template.labels[locale],
  }));
}
