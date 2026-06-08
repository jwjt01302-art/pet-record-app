import { openDB } from './db.js';
import { generateId } from './id.js';

/**
 * Repository Pattern — creates standard CRUD for a given store.
 * All methods use self-contained transactions so IndexedDB never auto-commits mid-operation.
 */
export function createRepository(storeName) {
  async function getDB() { return openDB(); }

  return {
    async findAll() {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(req.result ?? []);
        req.onerror  = () => reject(req.error);
      });
    },

    async findById(id) {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).get(id);
        req.onsuccess = () => resolve(req.result ?? null);
        req.onerror  = () => reject(req.error);
      });
    },

    async create(data) {
      const db = await getDB();
      const item = { ...data, id: data.id ?? generateId(), createdAt: data.createdAt ?? Date.now() };
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).add(item);
        tx.oncomplete = () => resolve(item);
        tx.onerror    = () => reject(tx.error);
      });
    },

    async update(id, patch) {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx    = db.transaction(storeName, 'readwrite');
        const store = tx.objectStore(storeName);
        const getReq = store.get(id);

        getReq.onsuccess = () => {
          if (!getReq.result) { reject(new Error(`Not found: ${id}`)); tx.abort(); return; }
          const updated = { ...getReq.result, ...patch, id, updatedAt: Date.now() };
          store.put(updated);
          tx.oncomplete = () => resolve(updated);
        };
        tx.onerror = () => reject(tx.error);
      });
    },

    async remove(id) {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror    = () => reject(tx.error);
      });
    },

    async queryByIndex(indexName, range) {
      const db = await getDB();
      return new Promise((resolve, reject) => {
        const tx   = db.transaction(storeName, 'readonly');
        const req  = tx.objectStore(storeName).index(indexName).getAll(range);
        req.onsuccess = () => resolve(req.result ?? []);
        req.onerror  = () => reject(req.error);
      });
    },
  };
}
