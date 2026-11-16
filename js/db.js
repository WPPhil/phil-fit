/* =========================================================
   db.js – Speicherung lokal im Browser (IndexedDB)
   Stores: kv (App-Zustand), photos (komprimierte Fotos)
   ========================================================= */

const DB_NAME = 'phil-fit';
const DB_VERSION = 1;
let dbPromise = null;

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
      if (!db.objectStoreNames.contains('photos')) {
        const s = db.createObjectStore('photos', { keyPath: 'id' });
        s.createIndex('date', 'date');
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function tx(store, mode, fn) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const s = t.objectStore(store);
    const r = fn(s);
    t.oncomplete = () => resolve(r && 'result' in r ? r.result : r);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export const kvGet = key => tx('kv', 'readonly', s => s.get(key));
export const kvSet = (key, val) => tx('kv', 'readwrite', s => s.put(val, key));

export const photoAdd = photo => tx('photos', 'readwrite', s => s.put(photo));
export const photoDel = id => tx('photos', 'readwrite', s => s.delete(id));
export const photoGet = id => tx('photos', 'readonly', s => s.get(id));
export const photoClear = () => tx('photos', 'readwrite', s => s.clear());

export async function photoAll() {
  const list = await tx('photos', 'readonly', s => s.getAll());
  return (list || []).sort((a, b) => a.ts - b.ts);
}

/** Bittet den Browser, die Daten nicht automatisch zu löschen */
export async function requestPersist() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      if (await navigator.storage.persisted()) return true;
      return await navigator.storage.persist();
    }
  } catch (e) { /* nicht unterstützt */ }
  return false;
}

export async function storageInfo() {
  try {
    const est = await navigator.storage.estimate();
    const persisted = navigator.storage.persisted ? await navigator.storage.persisted() : false;
    return { used: est.usage || 0, quota: est.quota || 0, persisted };
  } catch (e) { return { used: 0, quota: 0, persisted: false }; }
}
