/* Pure calculation functions — no DOM, no side effects */
import {
  RER_COEFF, RER_EXP, TREAT_MAX_RATIO, WL_K,
} from './calculator.data.js';

/**
 * @param {{
 *   species: 'dog'|'cat'|'other',
 *   currentWeightKg: number,
 *   lifeStageK: number,
 *   foodKcalPerKg: number,
 *   treatKcal?: number,
 *   mealCount?: number,
 *   weightLoss?: { targetWeightKg: number }
 * }} input
 */
export function calculateFeeding(input) {
  const {
    species, currentWeightKg, lifeStageK,
    foodKcalPerKg,
    treatKcal = 0,
    mealCount = 2,
    weightLoss,
  } = input;

  const basisWeight = weightLoss ? weightLoss.targetWeightKg : currentWeightKg;
  const rer = RER_COEFF * Math.pow(basisWeight, RER_EXP);
  const k   = weightLoss ? (WL_K[species] ?? 1.0) : lifeStageK;
  const der = rer * k;

  const maxTreatKcal  = der * TREAT_MAX_RATIO;
  const treatExceeded = treatKcal > maxTreatKcal;
  const usedTreatKcal = Math.min(treatKcal, der);
  const remaining     = Math.max(der - usedTreatKcal, 0);
  const foodGrams     = Math.round(remaining / (foodKcalPerKg / 1000));
  const safeMeals     = Math.max(1, mealCount);

  return {
    rer:          round1(rer),
    k,
    der:          round1(der),
    maxTreatKcal: round1(maxTreatKcal),
    treatExceeded,
    usedTreatKcal: round1(usedTreatKcal),
    treatCoversAll: foodGrams <= 0 && treatKcal > 0,
    foodGrams,
    perMealGrams:  Math.round(foodGrams / safeMeals),
    mealCount:     safeMeals,
  };
}

/**
 * @param {'dog'|'cat'} species
 * @param {number} currentWeightKg
 * @param {number} pct  — percentage (e.g. 2 means 2%)
 * @returns {{ lossKg: number, unit: string, min: number, max: number, step: number }}
 */
export function weightLossRate(species, currentWeightKg, pct) {
  const lossKg = round1(currentWeightKg * pct / 100);
  if (species === 'dog') return { lossKg, unit: '月', min: 1, max: 5,   step: 0.5 };
  return                       { lossKg, unit: '週', min: 0.5, max: 1.0, step: 0.1 };
}

function round1(n) { return Math.round(n * 10) / 10; }
