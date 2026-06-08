const DB_NAME = 'pet-records-db';
const DB_VERSION = 1;
let dbInstance = null;

export function openDB() {
  if (dbInstance) return Promise.resolve(dbInstance);
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      if (!db.objectStoreNames.contains('pets')) {
        const s = db.createObjectStore('pets', { keyPath: 'id' });
        s.createIndex('by_name', 'name');
        s.createIndex('by_species', 'species');
      }

      if (!db.objectStoreNames.contains('expenses')) {
        const s = db.createObjectStore('expenses', { keyPath: 'id' });
        s.createIndex('by_pet', 'petId');
        s.createIndex('by_date', 'date');
        s.createIndex('by_pet_date', ['petId', 'date']);
      }

      if (!db.objectStoreNames.contains('weights')) {
        const s = db.createObjectStore('weights', { keyPath: 'id' });
        s.createIndex('by_pet', 'petId');
        s.createIndex('by_pet_date', ['petId', 'date']);
      }

      if (!db.objectStoreNames.contains('medical')) {
        const s = db.createObjectStore('medical', { keyPath: 'id' });
        s.createIndex('by_pet', 'petId');
        s.createIndex('by_pet_date', ['petId', 'date']);
      }

      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };

    request.onsuccess = (event) => {
      dbInstance = event.target.result;
      resolve(dbInstance);
    };

    request.onerror = () => reject(request.error);
  });
}

export function idbReq(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror  = () => reject(request.error);
  });
}
