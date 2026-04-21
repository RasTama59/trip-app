import type { EntityId, ISODateString, TimestampFields } from "./common";

export type TripId = EntityId;

export interface TripPackingItem {
  id: EntityId;
  label: string;
  checked: boolean;
}

export interface Trip extends TimestampFields {
  id: TripId;
  title: string;
  destination: string;
  startDate: ISODateString | null;
  endDate: ISODateString | null;
  packingItems: TripPackingItem[];
  reservationMemo: string;
}

export interface CreateTripInput {
  title: string;
  destination: string;
  startDate?: ISODateString | null;
  endDate?: ISODateString | null;
  packingItems?: TripPackingItem[];
  reservationMemo?: string;
}

export interface UpdateTripInput {
  title?: string;
  destination?: string;
  startDate?: ISODateString | null;
  endDate?: ISODateString | null;
  packingItems?: TripPackingItem[];
  reservationMemo?: string;
}
