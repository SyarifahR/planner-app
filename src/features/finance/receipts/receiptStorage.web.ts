import { createId } from '@/lib/id';

import type { PreparedImage } from './receiptImage';

const DB_NAME = 'planner-receipts';
const STORE = 'images';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB is not available'));
        return;
      }
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(STORE)) {
          request.result.createObjectStore(STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    dbPromise.catch(() => {
      dbPromise = null;
    });
  }
  return dbPromise;
}

async function run<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

export async function saveReceiptImage(image: PreparedImage): Promise<string> {
  const key = `receipt-${createId()}`;
  const dataUrl = image.base64 ? `data:image/jpeg;base64,${image.base64}` : image.uri;
  await run('readwrite', (store) => store.put(dataUrl, key));
  return key;
}

export async function receiptImageUri(ref: string): Promise<string | null> {
  try {
    const value = await run<unknown>('readonly', (store) => store.get(ref));
    return typeof value === 'string' ? value : null;
  } catch {
    return null;
  }
}

export async function deleteReceiptImage(ref: string): Promise<void> {
  try {
    await run('readwrite', (store) => store.delete(ref));
  } catch {
    return;
  }
}

export async function deleteAllReceiptImages(): Promise<void> {
  try {
    await run('readwrite', (store) => store.clear());
  } catch {
    return;
  }
}
