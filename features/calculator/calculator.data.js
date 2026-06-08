/* Extracted from 寵物飼料計算器 v2/app.js — pure data, no DOM */
export const RER_COEFF       = 70;
export const RER_EXP         = 0.75;
export const TREAT_MAX_RATIO = 0.1;
export const CAT_WARN_KG     = 10;
export const IDEAL_W_LOW     = 0.85;
export const IDEAL_W_HIGH    = 0.90;

export const WL_K = { dog: 1.0, cat: 0.8 };

export const DOG_STAGES = [
  { value: 'puppy_u4',    label: '幼犬（未滿 4 個月）',   k: 3.0 },
  { value: 'puppy_o4',    label: '幼犬（4 個月 ~ 成年）', k: 2.0 },
  { value: 'intact',      label: '未結紮成犬',             k: 1.8 },
  { value: 'neutered',    label: '已結紮成犬',             k: 1.6 },
  { value: 'low_active',  label: '易胖體質 / 低活動量',    k: 1.4 },
  { value: 'senior',      label: '老年犬（7 歲以上）',      k: 1.4 },
  { value: 'weight_loss', label: '減重期',                 k: 1.0 },
];

export const CAT_STAGES = [
  { value: 'kitten',      label: '幼貓',                   k: 2.5 },
  { value: 'intact',      label: '未結紮成貓',             k: 1.4 },
  { value: 'neutered',    label: '已結紮成貓',             k: 1.2 },
  { value: 'low_active',  label: '易胖體質 / 低活動量',    k: 1.0 },
  { value: 'senior',      label: '老年貓（11 歲以上）',     k: 1.0 },
  { value: 'weight_loss', label: '減重期',                 k: 0.8 },
];

export const BCS_DATA = [
  { score: 1, short: '骨感', color: '#DC2626',
    text: '肋骨、脊椎、骨盆骨明顯突出可見，體脂趨近於零，嚴重消瘦。',
    advice: '⚠️ 此體態建議立即就醫評估，計算結果僅供參考。', wl: false },
  { score: 2, short: '消瘦', color: '#EF4444',
    text: '肋骨極易觸及，脊椎突出，腰部極度明顯，體重明顯不足。',
    advice: '⚠️ 建議諮詢獸醫確認體重過輕原因，並監測體重變化。', wl: false },
  { score: 3, short: '偏瘦', color: '#FB923C',
    text: '肋骨易觸及，腰部明顯，脂肪覆蓋薄，體重略微偏輕。',
    advice: '💡 建議以目前體重計算，並定期監測是否持續成長。', wl: false },
  { score: 4, short: '理想', color: '#22C55E',
    text: '肋骨可觸及但無突出，俯視可見腰線，腹部微收。理想體態下限。',
    advice: '✅ 理想體態，直接以目前體重計算即可。', wl: false },
  { score: 5, short: '最佳', color: '#16A34A',
    text: '肋骨易觸及，腰部明顯，腹部有適度收縮，最佳體態。',
    advice: '✅ 最佳體態，直接以目前體重計算即可。', wl: false },
  { score: 6, short: '偏胖', color: '#EAB308',
    text: '肋骨需稍用力觸及，腰部不明顯，腹部略顯圓潤，輕微超重。',
    advice: '⚠️ 建議以「理想體重」代入計算，或開啟減重模式。', wl: true },
  { score: 7, short: '過胖', color: '#F97316',
    text: '肋骨觸及困難，腰部幾乎不明顯，腹部圓潤，超重明顯。',
    advice: '⚠️ 建議開啟減重模式，以理想體重計算 RER 並控制熱量。', wl: true },
  { score: 8, short: '肥胖', color: '#EF4444',
    text: '肋骨觸及極困難，大量脂肪堆積，腰部消失，嚴重超重。',
    advice: '🚨 強烈建議開啟減重模式，並諮詢獸醫制定完整減重計畫。', wl: true },
  { score: 9, short: '極胖', color: '#B91C1C',
    text: '肋骨無法觸及，全身大量脂肪，腹部極度膨脹，嚴重影響健康。',
    advice: '🚨 需立即就醫！請在獸醫監督下進行減重，切勿急速節食。', wl: true },
];

export function getStage(species, value) {
  const list = species === 'dog' ? DOG_STAGES : CAT_STAGES;
  return list.find(s => s.value === value) ?? null;
}

export function idealWeightRange(currentWeightKg) {
  return {
    low:  Math.round(currentWeightKg * IDEAL_W_LOW  * 10) / 10,
    high: Math.round(currentWeightKg * IDEAL_W_HIGH * 10) / 10,
  };
}
