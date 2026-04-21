export type EntityId = string;

export type ISODateString = string;

export type ISODateTimeString = string;

export type TimeString = string;

export type SortOrderValue = number;

export type FlexibleString<T extends string> = T | (string & {});

export interface TimestampFields {
  createdAt: ISODateTimeString;
  updatedAt: ISODateTimeString;
}
