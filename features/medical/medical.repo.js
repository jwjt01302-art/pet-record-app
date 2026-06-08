import { createRepository } from '../../core/repository.js';

export const medicalRepo = createRepository('medical');

export async function listByPet(petId) {
  const all = await medicalRepo.queryByIndex('by_pet', IDBKeyRange.only(petId));
  return all.sort((a, b) => b.date.localeCompare(a.date));
}
