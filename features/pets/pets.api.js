/* Public API — the ONLY file other modules may import from this feature */
import { petsRepo } from './pets.repo.js';

export async function listPets() {
  const pets = await petsRepo.findAll();
  return pets.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getPet(id) {
  return petsRepo.findById(id);
}

export async function getPetName(id) {
  const pet = await petsRepo.findById(id);
  return pet?.name ?? '未知寵物';
}

export const SPECIES_LABEL = { dog: '狗狗', cat: '貓咪', other: '其他' };
export const SPECIES_ICON  = { dog: '🐕',  cat: '🐈',  other: '🐾' };
export const GENDER_LABEL  = { male: '男生', female: '女生', unknown: '未知' };
