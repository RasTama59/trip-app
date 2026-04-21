import type { SpotCategory } from "./spot";
import type { TripId } from "./trip";

export type TravelPlanStatus = "draft" | "planning" | "ready";

export type TravelPlanCategory = SpotCategory;

export interface TravelPlanSummary {
  id: TripId;
  title: string;
  destination: string;
  travelPeriodLabel: string;
  note: string;
  categories: SpotCategory[];
  savedUrlCount: number;
  updatedAtLabel: string;
  status: TravelPlanStatus;
}
