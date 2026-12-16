import type { ProcessedImageResult, UploadedImageMeta } from '@/types';

/**
 * Local, on-device history of every background removal.
 *
 * Image bytes are kept in IndexedDB (browser-local storage) rather than
 * localStorage, because PNG data quickly exceeds the ~5 MB localStorage limit.
 * Nothing here is sent anywhere — it is purely so the History tab still works
 * after a page refresh, even when the remote result URL has expired.
 */

const DB_NAME = 'snapcut-local';
const DB_VERSION = 1;
const STORE_NAME = 'cutouts';
const MAX_STORED_CUTOUTS = 50;

export interface StoredCutout {
  id: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  createdAt: string;
  processingTimeMs: number | null;
  creditsUsed: number;
  /** Persistent remote URL for the transparent PNG, when the backend returned one. */
  downloadUrl: string | null;
  /** The user's original upload, stored locally so it can be re-opened later. */
  originalBlob: Blob | null;
  /** The transparent result, stored locally for offline preview and download. */
  processedBlob: Blob | null;
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('This browser does not support local image storage.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Unable to open local storage.'));
  });
}

function runRequest<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const request = action(tx.objectStore(STORE_NAME));
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('Local storage error.'));
        tx.oncomplete = () => db.close();
      })
  );
}

/**
 * Turns the processed result into a Blob we can persist. Remote results are
 * fetched and cached locally when the server allows it; if that fails we simply
 * fall back to the remote URL for downloading.
 */
async function resolveProcessedBlob(result: ProcessedImageResult): Promise<Blob | null> {
  if (result.blob) return result.blob;
  const url = result.processedUrl;
  if (!url) return null;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    return await response.blob();
  } catch {
    return null;
  }
}

export async function listCutouts(): Promise<StoredCutout[]> {
  try {
    const rows = await runRequest<StoredCutout[]>('readonly', (store) => store.getAll());
    return rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

/** Drops the oldest entries once the cap is exceeded, keeping storage bounded. */
async function trimToLimit(): Promise<void> {
  const all = await listCutouts();
  if (all.length <= MAX_STORED_CUTOUTS) return;
  await Promise.all(
    all.slice(MAX_STORED_CUTOUTS).map((item) =>
      runRequest<undefined>('readwrite', (store) => store.delete(item.id))
    )
  );
}

/**
 * Saves one completed background removal. Fire-and-forget: failures are
 * non-fatal because local history is a convenience, not the product.
 */
export async function saveCutout(
  original: UploadedImageMeta,
  processed: ProcessedImageResult
): Promise<void> {
  try {
    const isRemoteUrl = /^https?:\/\//i.test(processed.processedUrl);

    const record: StoredCutout = {
      id: `cutout-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      fileName: original.name,
      mimeType: original.mimeType,
      fileSizeBytes: original.sizeBytes,
      createdAt: new Date().toISOString(),
      processingTimeMs: processed.processingTimeMs ?? null,
      creditsUsed: 1,
      downloadUrl: isRemoteUrl ? processed.processedUrl : null,
      originalBlob: original.file,
      processedBlob: await resolveProcessedBlob(processed),
    };

    await runRequest('readwrite', (store) => store.put(record));
    await trimToLimit();
  } catch {
    // Local history is best-effort only.
  }
}

export async function deleteCutout(id: string): Promise<void> {
  try {
    await runRequest<undefined>('readwrite', (store) => store.delete(id));
  } catch {
    // Ignore — nothing to recover from.
  }
}

export async function clearCutouts(): Promise<void> {
  try {
    await runRequest<undefined>('readwrite', (store) => store.clear());
  } catch {
    // Ignore — nothing to recover from.
  }
}
