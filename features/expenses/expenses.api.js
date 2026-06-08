/* Public API — the ONLY file other modules may import from this feature */
import { expensesRepo } from './expenses.repo.js';

export const EXPENSE_CATEGORIES = [
  { value: 'food',     label: '飲食',   icon: '🍖' },
  { value: 'medical',  label: '醫療',   icon: '💊' },
  { value: 'grooming', label: '美容',   icon: '✂️'  },
  { value: 'supplies', label: '用品',   icon: '🛍️' },
  { value: 'training', label: '訓練',   icon: '🎓' },
  { value: 'travel',   label: '交通',   icon: '🚗' },
  { value: 'insurance',label: '保險',   icon: '🛡️' },
  { value: 'other',    label: '其他',   icon: '📌' },
];

export function getCategoryInfo(value) {
  return EXPENSE_CATEGORIES.find(c => c.value === value)
    ?? { value, label: value, icon: '📌' };
}

export async function listByPet(petId) {
  const all = await expensesRepo.queryByIndex('by_pet', IDBKeyRange.only(petId));
  return all.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getMonthlyTotal(petId, yearMonth) {
  const all = await listByPet(petId);
  return all
    .filter(e => e.date.startsWith(yearMonth))
    .reduce((sum, e) => sum + (e.amount ?? 0), 0);
}

export async function getMonthlyTotalAll(yearMonth) {
  const all = await expensesRepo.findAll();
  return all
    .filter(e => e.date.startsWith(yearMonth))
    .reduce((sum, e) => sum + (e.amount ?? 0), 0);
}

export async function listRecent(petId, limit = 5) {
  const all = petId
    ? await listByPet(petId)
    : (await expensesRepo.findAll()).sort((a, b) => b.date.localeCompare(a.date));
  return all.slice(0, limit);
}
