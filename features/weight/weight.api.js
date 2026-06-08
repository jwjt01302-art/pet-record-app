/* Public API — the ONLY file other modules may import from this feature */
import { weightRepo } from './weight.repo.js';

export async function listByPet(petId) {
  const all = await weightRepo.queryByIndex('by_pet', IDBKeyRange.only(petId));
  return all.sort((a, b) => a.date.localeCompare(b.date));
}

export async function getLatestWeight(petId) {
  const all = await listByPet(petId);
  return all.length ? all[all.length - 1] : null;
}

export async function getSeries(petId) {
  const all = await listByPet(petId);
  return all.map(w => ({ x: w.date, y: w.weightKg }));
}
