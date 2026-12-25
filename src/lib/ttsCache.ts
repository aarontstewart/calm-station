const TTS_DB_NAME = 'calm-station-tts-cache-v1';
const TTS_STORE_NAME = 'clips';
const MAX_CACHED_CLIPS = 120;

interface CachedClipRecord {
  key: string;
  blob: Blob;
  lastUsed: number;
}

const memoryCache = new Map<string, Blob>();
let dbPromise: Promise<IDBDatabase | null> | null = null;

function openTtsDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (!dbPromise) {
    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(TTS_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(TTS_STORE_NAME)) {
            db.createObjectStore(TTS_STORE_NAME, { keyPath: 'key' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }
  return dbPromise;
}

export function buildTtsCacheKey(
  voice: string,
  tooLoud: boolean,
  text: string
): string {
  const normalized = text.trim().replace(/\s+/g, ' ').toLowerCase();
  return `v1|${voice}|${tooLoud ? 'soft' : 'calm'}|${normalized}`;
}

export async function getCachedTtsBlob(key: string): Promise<Blob | null> {
  const inMem = memoryCache.get(key);
  if (inMem) return inMem;

  const db = await openTtsDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(TTS_STORE_NAME, 'readonly');
      const store = tx.objectStore(TTS_STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => {
        const rec = req.result as CachedClipRecord | undefined;
        if (rec?.blob) {
          memoryCache.set(key, rec.blob);
          resolve(rec.blob);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveCachedTtsBlob(
  key: string,
  blob: Blob
): Promise<void> {
  memoryCache.set(key, blob);
  if (memoryCache.size > MAX_CACHED_CLIPS) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey) memoryCache.delete(oldestKey);
  }

  const db = await openTtsDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(TTS_STORE_NAME, 'readwrite');
      const store = tx.objectStore(TTS_STORE_NAME);
      store.put({
        key,
        blob,
        lastUsed: Date.now(),
      } satisfies CachedClipRecord);

      const countReq = store.count();
      countReq.onsuccess = () => {
        if (countReq.result > MAX_CACHED_CLIPS) {
          const allReq = store.getAll();
          allReq.onsuccess = () => {
            const items = (allReq.result as CachedClipRecord[]).sort(
              (a, b) => a.lastUsed - b.lastUsed
            );
            const excess = items.length - MAX_CACHED_CLIPS;
            for (let i = 0; i < excess; i++) {
              store.delete(items[i].key);
            }
          };
        }
      };

      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearTtsCache(): Promise<void> {
  memoryCache.clear();
  const db = await openTtsDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(TTS_STORE_NAME, 'readwrite');
      tx.objectStore(TTS_STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
