import { openDB, idbReq } from '../../core/db.js';

const PRESET_KEY = 'calculator_preset';

export async function getPreset() {
  const db  = await openDB();
  const rec = await idbReq(db.transaction('settings').objectStore('settings').get(PRESET_KEY));
  return rec?.value ?? null;
}

export async function savePreset(preset) {
  const db = await openDB();
  await idbReq(
    db.transaction('settings', 'readwrite')
      .objectStore('settings')
      .put({ key: PRESET_KEY, value: preset })
  );
}
