import { openDB, idbReq } from '../../core/db.js';

const BACKUP_VERSION = 1;
const APP_NAME = 'pet-records';
const DATA_STORES = ['pets', 'expenses', 'weights', 'medical', 'settings'];
const LAST_BACKUP_KEY = 'last_backup_at';

export async function getLastBackupTime() {
  const db  = await openDB();
  const rec = await idbReq(db.transaction('settings').objectStore('settings').get(LAST_BACKUP_KEY));
  return rec?.value ?? null;
}

export async function setLastBackupTime() {
  const db = await openDB();
  await idbReq(
    db.transaction('settings', 'readwrite')
      .objectStore('settings')
      .put({ key: LAST_BACKUP_KEY, value: new Date().toISOString() })
  );
}

export async function exportAllData() {
  const db = await openDB();
  const stores = {};

  for (const name of DATA_STORES) {
    stores[name] = await readStore(db, name);
  }

  return JSON.stringify({
    version: BACKUP_VERSION,
    appName: APP_NAME,
    exportedAt: new Date().toISOString(),
    stores,
  }, null, 2);
}

export async function importAllData(jsonText) {
  const obj = JSON.parse(jsonText);
  validateBackupFormat(obj);

  const db = await openDB();

  await new Promise((resolve, reject) => {
    const tx = db.transaction(DATA_STORES, 'readwrite');
    tx.oncomplete = () => resolve();
    tx.onerror    = () => reject(tx.error);
    tx.onabort    = () => reject(new Error('匯入交易被中斷'));

    for (const name of DATA_STORES) {
      const store = tx.objectStore(name);
      store.clear();
      for (const record of obj.stores[name] ?? []) {
        store.add(record);
      }
    }
  });
}

export function validateBackupFormat(obj) {
  if (!obj || typeof obj !== 'object') throw new Error('無效的備份格式');
  if (obj.appName !== APP_NAME) throw new Error('此備份檔案來自不同的應用程式');
  if (typeof obj.version !== 'number') throw new Error('備份缺少版本資訊');
  if (!obj.stores || typeof obj.stores !== 'object') throw new Error('備份缺少資料內容');
  if (!Array.isArray(obj.stores.pets)) throw new Error('備份資料不完整（pets）');
}

export function generateBackupFileName() {
  const ts = new Date().toISOString().slice(0, 16).replace(':', '-');
  return `寵物紀錄備份_${ts}.json`;
}

function readStore(db, name) {
  return new Promise((resolve, reject) => {
    const tx  = db.transaction(name, 'readonly');
    const req = tx.objectStore(name).getAll();
    req.onsuccess = () => resolve(req.result ?? []);
    req.onerror   = () => reject(req.error);
  });
}
