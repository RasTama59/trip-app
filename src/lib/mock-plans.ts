import type {
  TravelPlanCategory,
  TravelPlanStatus,
  TravelPlanSummary,
} from "@/types/plan";

export const travelPlanStatusLabels: Record<TravelPlanStatus, string> = {
  draft: "下書き",
  planning: "整理中",
  ready: "しおり候補",
};

export const travelPlanCategoryLabels: Record<TravelPlanCategory, string> = {
  spot: "観光",
  food: "食事",
  stay: "宿泊",
  memo: "メモ",
  その他: "その他",
};

export const mockTravelPlans: TravelPlanSummary[] = [
  {
    id: "kanazawa-autumn",
    title: "金沢 週末ひとり旅",
    destination: "石川県 金沢市",
    travelPeriodLabel: "2026年11月",
    note:
      "兼六園と21世紀美術館を中心に、朝は近江町市場で軽く寄り道したいメモを残しています。",
    categories: ["spot", "food", "memo"],
    savedUrlCount: 14,
    updatedAtLabel: "2日前に更新",
    status: "planning",
  },
  {
    id: "matsumoto-walk",
    title: "松本 城下町さんぽ",
    destination: "長野県 松本市",
    travelPeriodLabel: "2026年9月",
    note:
      "美術館と喫茶店をゆっくり回る前提で、徒歩移動しやすい順番に候補を置いています。",
    categories: ["spot", "food"],
    savedUrlCount: 9,
    updatedAtLabel: "今朝更新",
    status: "ready",
  },
  {
    id: "onomichi-note",
    title: "尾道 日帰りメモ",
    destination: "広島県 尾道市",
    travelPeriodLabel: "時期未定",
    note:
      "坂道エリアの気になる URL を先に集めて、あとからカテゴリ分けするための下書きです。",
    categories: ["spot", "memo"],
    savedUrlCount: 5,
    updatedAtLabel: "先週更新",
    status: "draft",
  },
];

export const emptyTravelPlans: TravelPlanSummary[] = [];
