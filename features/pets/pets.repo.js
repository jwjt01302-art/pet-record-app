import { createRepository } from '../../core/repository.js';
import { openDB } from '../../core/db.js';

const repo = createRepository('pets');

export const petsRepo = {
  ...repo,

  /** Delete a pet AND all related records in one transaction */
  async removeWithRelated(petId) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['pets', 'expenses', 'weights', 'medical'], 'readwrite');

      tx.oncomplete = () => resolve();
      tx.onerror    = () => reject(tx.error);
      tx.onabort    = () => reject(new Error('Transaction aborted'));

      // Delete the pet
      tx.objectStore('pets').delete(petId);

      // Delete related expenses
      const expIdx = tx.objectStore('expenses').index('by_pet');
      expIdx.openCursor(IDBKeyRange.only(petId)).onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
      };

      // Delete related weights
      const wIdx = tx.objectStore('weights').index('by_pet');
      wIdx.openCursor(IDBKeyRange.only(petId)).onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
      };

      // Delete related medical records
      const mIdx = tx.objectStore('medical').index('by_pet');
      mIdx.openCursor(IDBKeyRange.only(petId)).onsuccess = (e) => {
        const cursor = e.target.result;
        if (cursor) { cursor.delete(); cursor.continue(); }
      };
    });
  },
};
