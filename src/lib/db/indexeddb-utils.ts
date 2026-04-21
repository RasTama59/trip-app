import "client-only";

import type { EntityId, ISODateTimeString } from "@/types";
import {
  DB_INDEXES,
  DB_STORES,
  TRIP_APP_DB_NAME,
  TRIP_APP_DB_VERSION,
  type DatabaseStoreName,
} from "./schema";

type StoreMap<TStoreNames extends readonly DatabaseStoreName[]> = {
  [K in TStoreNames[number]]: IDBObjectStore;
};

export class AppDatabaseError extends Error {
  readonly operation: string;

  readonly cause?: unknown;

  constructor(operation: string, message: string, cause?: unknown) {
    super(message);
    this.name = "AppDatabaseError";
    this.operation = operation;
    this.cause = cause;
  }
}

export function isAppDatabaseError(error: unknown): error is AppDatabaseError {
  return error instanceof AppDatabaseError;
}

function createDatabaseError(
  operation: string,
  message: string,
  cause?: unknown,
): AppDatabaseError {
  return new AppDatabaseError(operation, message, cause);
}

export function wrapDatabaseError(
  operation: string,
  error: unknown,
): AppDatabaseError {
  if (isAppDatabaseError(error)) {
    return error;
  }

  if (error instanceof Error) {
    return createDatabaseError(operation, error.message, error);
  }

  return createDatabaseError(operation, "IndexedDB operation failed.", error);
}

function getIndexedDbFactory(): IDBFactory {
  if (typeof window === "undefined") {
    throw createDatabaseError(
      "access IndexedDB",
      "IndexedDB is only available in the browser.",
    );
  }

  if (!window.indexedDB) {
    throw createDatabaseError(
      "access IndexedDB",
      "This browser does not support IndexedDB.",
    );
  }

  return window.indexedDB;
}

function ensureTripStore(store: IDBObjectStore): void {
  if (!store.indexNames.contains(DB_INDEXES.trips.updatedAt)) {
    store.createIndex(DB_INDEXES.trips.updatedAt, "updatedAt");
  }
}

function ensureSpotStore(store: IDBObjectStore): void {
  if (!store.indexNames.contains(DB_INDEXES.spots.tripId)) {
    store.createIndex(DB_INDEXES.spots.tripId, "tripId");
  }

  if (!store.indexNames.contains(DB_INDEXES.spots.tripIdSortOrder)) {
    store.createIndex(DB_INDEXES.spots.tripIdSortOrder, ["tripId", "sortOrder"]);
  }

  if (!store.indexNames.contains(DB_INDEXES.spots.tripIdUpdatedAt)) {
    store.createIndex(DB_INDEXES.spots.tripIdUpdatedAt, ["tripId", "updatedAt"]);
  }
}

function upgradeDatabase(
  database: IDBDatabase,
  transaction: IDBTransaction | null,
): void {
  if (!transaction) {
    throw createDatabaseError(
      "upgrade database",
      "Failed to access the IndexedDB upgrade transaction.",
    );
  }

  const tripsStore = database.objectStoreNames.contains(DB_STORES.trips)
    ? transaction.objectStore(DB_STORES.trips)
    : database.createObjectStore(DB_STORES.trips, { keyPath: "id" });

  ensureTripStore(tripsStore);

  const spotsStore = database.objectStoreNames.contains(DB_STORES.spots)
    ? transaction.objectStore(DB_STORES.spots)
    : database.createObjectStore(DB_STORES.spots, { keyPath: "id" });

  ensureSpotStore(spotsStore);
}

let databasePromise: Promise<IDBDatabase> | null = null;

function openDatabaseConnection(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const request = getIndexedDbFactory().open(
      TRIP_APP_DB_NAME,
      TRIP_APP_DB_VERSION,
    );

    request.onupgradeneeded = () => {
      try {
        upgradeDatabase(request.result, request.transaction);
      } catch (error) {
        request.transaction?.abort();

        if (!settled) {
          settled = true;
          reject(wrapDatabaseError("upgrade database", error));
        }
      }
    };

    request.onsuccess = () => {
      const database = request.result;
      database.onversionchange = () => {
        database.close();
        databasePromise = null;
      };

      if (!settled) {
        settled = true;
        resolve(database);
      }
    };

    request.onerror = () => {
      if (!settled) {
        settled = true;
        reject(
          createDatabaseError(
            "open database",
            "Failed to open the IndexedDB database.",
            request.error,
          ),
        );
      }
    };

    request.onblocked = () => {
      if (!settled) {
        settled = true;
        reject(
          createDatabaseError(
            "open database",
            "The IndexedDB upgrade is blocked by another open tab or window.",
          ),
        );
      }
    };
  });
}

export function getTripAppDatabase(): Promise<IDBDatabase> {
  if (!databasePromise) {
    databasePromise = openDatabaseConnection().catch((error: unknown) => {
      databasePromise = null;
      throw wrapDatabaseError("get database connection", error);
    });
  }

  return databasePromise;
}

export async function closeTripAppDatabase(): Promise<void> {
  if (!databasePromise) {
    return;
  }

  const database = await databasePromise;
  database.close();
  databasePromise = null;
}

export function createEntityId(): EntityId {
  if ("crypto" in globalThis && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }

  return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

export function createTimestamp(): ISODateTimeString {
  return new Date().toISOString();
}

export function requestToPromise<T>(
  request: IDBRequest<T>,
  operation: string,
): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      reject(
        createDatabaseError(
          operation,
          "IndexedDB request failed.",
          request.error,
        ),
      );
    };
  });
}

export function transactionToPromise(
  transaction: IDBTransaction,
  operation: string,
): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => {
      reject(
        createDatabaseError(
          operation,
          "IndexedDB transaction failed.",
          transaction.error,
        ),
      );
    };
    transaction.onabort = () => {
      reject(
        createDatabaseError(
          operation,
          "IndexedDB transaction was aborted.",
          transaction.error,
        ),
      );
    };
  });
}

export function readAllFromCursor<T>(
  source: IDBObjectStore | IDBIndex,
  operation: string,
  query?: IDBValidKey | IDBKeyRange | null,
  direction: IDBCursorDirection = "next",
): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const request = source.openCursor(query, direction);
    const items: T[] = [];

    request.onsuccess = () => {
      const cursor = request.result;

      if (!cursor) {
        resolve(items);
        return;
      }

      items.push(cursor.value as T);
      cursor.continue();
    };

    request.onerror = () => {
      reject(
        createDatabaseError(
          operation,
          "Failed to read IndexedDB cursor results.",
          request.error,
        ),
      );
    };
  });
}

export function readFirstFromCursor<T>(
  source: IDBObjectStore | IDBIndex,
  operation: string,
  query?: IDBValidKey | IDBKeyRange | null,
  direction: IDBCursorDirection = "next",
): Promise<T | null> {
  return new Promise((resolve, reject) => {
    const request = source.openCursor(query, direction);

    request.onsuccess = () => {
      const cursor = request.result;
      resolve(cursor ? (cursor.value as T) : null);
    };

    request.onerror = () => {
      reject(
        createDatabaseError(
          operation,
          "Failed to read the first IndexedDB cursor result.",
          request.error,
        ),
      );
    };
  });
}

export function deleteAllWithCursor(
  source: IDBIndex,
  operation: string,
  query: IDBValidKey | IDBKeyRange,
): Promise<number> {
  return new Promise((resolve, reject) => {
    const request = source.openCursor(query);
    let deletedCount = 0;

    request.onsuccess = () => {
      const cursor = request.result;

      if (!cursor) {
        resolve(deletedCount);
        return;
      }

      const deleteRequest = cursor.delete();

      deleteRequest.onsuccess = () => {
        deletedCount += 1;
        cursor.continue();
      };

      deleteRequest.onerror = () => {
        reject(
          createDatabaseError(
            operation,
            "Failed to delete an IndexedDB record.",
            deleteRequest.error,
          ),
        );
      };
    };

    request.onerror = () => {
      reject(
        createDatabaseError(
          operation,
          "Failed to iterate IndexedDB records for deletion.",
          request.error,
        ),
      );
    };
  });
}

export async function withDatabaseTransaction<
  TStoreNames extends readonly DatabaseStoreName[],
  TResult,
>({
  storeNames,
  mode,
  operation,
  callback,
}: {
  storeNames: TStoreNames;
  mode: IDBTransactionMode;
  operation: string;
  callback: (
    stores: StoreMap<TStoreNames>,
    transaction: IDBTransaction,
  ) => Promise<TResult> | TResult;
}): Promise<TResult> {
  const database = await getTripAppDatabase();
  const transaction = database.transaction([...storeNames], mode);
  const stores = Object.fromEntries(
    storeNames.map((storeName) => [
      storeName,
      transaction.objectStore(storeName),
    ]),
  ) as StoreMap<TStoreNames>;

  try {
    const result = await callback(stores, transaction);
    await transactionToPromise(transaction, operation);
    return result;
  } catch (error) {
    if (transaction.error === null) {
      try {
        transaction.abort();
      } catch {
        // The transaction may already be complete or aborted.
      }
    }

    throw wrapDatabaseError(operation, error);
  }
}
