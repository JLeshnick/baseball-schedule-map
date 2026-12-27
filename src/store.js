// --------------------------------------------------------------------------
// Tiny async key-value store on IndexedDB (no dependency).
//
// Used for large data (season schedules) that would blow through the ~5 MB
// localStorage quota. Falls back to an in-memory Map when IndexedDB is missing
// or fails to open (old Safari private mode, sandboxed iframes, node tests),
// so callers never have to care which backend is active.
// --------------------------------------------------------------------------
const DB_NAME = 'baseball-schedule-map';
const DB_VERSION = 1;
const STORE_NAME = 'kv';

let dbPromise = null;
const memory = new Map();
let memoryQuota = Infinity; // test hook: max entries before writes of new keys throw

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise(resolve => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    let req;
    try {
      req = indexedDB.open(DB_NAME, DB_VERSION);
    } catch {
      resolve(null);
      return;
    }
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) req.result.createObjectStore(STORE_NAME);
    };
    req.onsuccess = () => {
      const db = req.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };
    req.onerror = () => resolve(null);
    req.onblocked = () => resolve(null);
  });
  return dbPromise;
}

function runTx(db, mode, fn) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const req = fn(tx.objectStore(STORE_NAME));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
  });
}

/** @returns {Promise<any>} stored value (a fresh copy) or undefined */
export async function storeGet(key) {
  const db = await openDb();
  if (!db) return memory.has(key) ? structuredClone(memory.get(key)) : undefined;
  try {
    return await runTx(db, 'readonly', s => s.get(key));
  } catch {
    return undefined;
  }
}

/** Throws on quota errors so callers can evict and retry. */
export async function storeSet(key, value) {
  const db = await openDb();
  if (!db) {
    if (!memory.has(key) && memory.size >= memoryQuota) {
      throw Object.assign(new Error('QuotaExceededError'), { name: 'QuotaExceededError' });
    }
    memory.set(key, structuredClone(value));
    return;
  }
  await runTx(db, 'readwrite', s => s.put(value, key));
}

export async function storeDelete(key) {
  const db = await openDb();
  if (!db) {
    memory.delete(key);
    return;
  }
  try {
    await runTx(db, 'readwrite', s => s.delete(key));
  } catch {
    // Non-fatal
  }
}

/** @returns {Promise<string[]>} */
export async function storeKeys() {
  const db = await openDb();
  if (!db) return Array.from(memory.keys());
  try {
    return (await runTx(db, 'readonly', s => s.getAllKeys())) || [];
  } catch {
    return [];
  }
}

/** Test helpers (in-memory backend only). */
export function resetMemoryStoreForTests({ quota = Infinity } = {}) {
  memory.clear();
  memoryQuota = quota;
}

export function setMemoryQuotaForTests(quota) {
  memoryQuota = quota;
}
