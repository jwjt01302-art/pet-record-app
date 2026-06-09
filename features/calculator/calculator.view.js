import { calculateFeeding, weightLossRate } from './calculator.core.js';
import {
  DOG_STAGES, CAT_STAGES, BCS_DATA, WL_K,
  getStage, idealWeightRange, CAT_WARN_KG,
} from './calculator.data.js';
import { getPreset, savePreset } from './calculator.repo.js';
import { showToast } from '../../ui/toast.js';

let state = {
  species:        '',
  selectedBCS:    null,
  weightLossMode: false,
};

export async function render(container, _params) {
  document.getElementById('page-title').textContent = '飼料計算器';
  state = { species: '', selectedBCS: null, weightLossMode: false };
  const preset = await getPreset();
  renderForm(container, preset);
}

function renderForm(container, preset = null) {
  container.innerHTML = `
    <div id="calc-form">
      <!-- Step 1: Species -->
      <div class="calc-step">
        <div class="calc-step-title">步驟 1 — 選擇物種</div>
        <div class="segment">
          <button type="button" class="segment-btn" id="btn-dog">🐕 狗狗</button>
          <button type="button" class="segment-btn" id="btn-cat">🐈 貓咪</button>
        </div>
        <div class="form-error" id="err-species"></div>
      </div>

      <!-- Step 2: Weight -->
      <div class="calc-step">
        <div class="calc-step-title">步驟 2 — 目前體重</div>
        <input class="form-input" id="weight" type="number" min="0.1" step="0.1" placeholder="公斤（kg）"/>
        <div class="form-error" id="err-weight"></div>
        <div id="cat-weight-warning" class="hidden" style="margin-top:var(--space-2);font-size:var(--text-xs);color:var(--warning)">⚠️ 超過 10 kg，請確認體重無誤。</div>
      </div>

      <!-- BCS -->
      <div class="calc-step">
        <div class="calc-step-title">體態評分（BCS）— 選填</div>
        <div id="bcs-strip" class="bcs-strip"></div>
        <div id="bcs-desc" class="bcs-desc hidden"></div>
      </div>

      <!-- Weight loss toggle -->
      <div class="calc-step">
        <div style="display:flex;align-items:center;justify-content:space-between">
          <span class="calc-step-title" style="margin:0">減重模式</span>
          <label style="display:flex;align-items:center;gap:var(--space-2);cursor:pointer">
            <input type="checkbox" id="wlToggle" style="width:1.1rem;height:1.1rem"/>
            <span class="text-sm">開啟</span>
          </label>
        </div>
        <div id="wlTargetWrap" class="hidden" style="margin-top:var(--space-3)">
          <label class="form-label">目標體重（kg）</label>
          <input class="form-input" id="targetWeight" type="number" min="0.1" step="0.1" placeholder="理想體重"/>
          <div class="form-error" id="err-target"></div>
        </div>
      </div>

      <!-- Step 3: Life stage -->
      <div class="calc-step">
        <div class="calc-step-title">步驟 3 — 生理狀態</div>
        <select class="form-input" id="lifeStage">
          <option value="">— 請先選擇物種 —</option>
        </select>
        <div class="form-error" id="err-stage"></div>
      </div>

      <!-- Step 4: Food kcal -->
      <div class="calc-step">
        <div class="calc-step-title">步驟 4 — 飼料熱量密度</div>
        <input class="form-input" id="foodKcal" type="number" min="1" step="1" placeholder="kcal / kg"/>
        <div class="form-error" id="err-food"></div>
      </div>

      <!-- Step 5: Meal count -->
      <div class="calc-step">
        <div class="calc-step-title">步驟 5 — 每日餐數</div>
        <input class="form-input" id="mealCount" type="number" min="1" max="10" step="1" value="2"/>
      </div>

      <!-- Step 6: Treats -->
      <div class="calc-step">
        <div class="calc-step-title">步驟 6 — 每日零食熱量（選填）</div>
        <input class="form-input" id="treatKcal" type="number" min="0" step="1" placeholder="kcal"/>
      </div>

      <button class="btn btn-primary btn-full" id="calcBtn">計算餵食量</button>
    </div>

    <div id="calc-result" class="hidden"></div>
  `;

  renderBCSStrip(container.querySelector('#bcs-strip'), container);
  bindFormEvents(container);

  if (preset) applyPreset(container, preset);
}

function renderBCSStrip(strip, container) {
  BCS_DATA.forEach(b => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bcs-btn';
    btn.dataset.score = b.score;
    btn.style.setProperty('--c', b.color);
    btn.setAttribute('aria-label', `BCS ${b.score} ${b.short}`);
    btn.innerHTML = `<span class="bcs-num">${b.score}</span><span class="bcs-word">${b.short}</span>`;
    btn.addEventListener('click', () => selectBCS(b.score, container));
    strip.appendChild(btn);
  });
}

function selectBCS(score, container) {
  state.selectedBCS = score;
  container.querySelectorAll('.bcs-btn').forEach(b => {
    b.classList.toggle('active', Number(b.dataset.score) === score);
  });
  const b    = BCS_DATA[score - 1];
  const desc = container.querySelector('#bcs-desc');
  desc.innerHTML = `
    <div style="font-weight:var(--fw-medium);margin-bottom:4px">BCS ${score} · ${b.short}</div>
    <div style="font-size:var(--text-sm);color:var(--text-2);margin-bottom:var(--space-2)">${b.text}</div>
    <div style="font-size:var(--text-sm)">${b.advice}</div>
    ${b.wl ? `<button class="btn btn-sm btn-secondary" id="bcs-wl-btn" style="margin-top:var(--space-2)">開啟減重模式</button>` : ''}
  `;
  desc.classList.remove('hidden');

  if (b.wl) {
    desc.querySelector('#bcs-wl-btn')?.addEventListener('click', () => {
      container.querySelector('#wlToggle').checked = true;
      state.weightLossMode = true;
      container.querySelector('#wlTargetWrap').classList.remove('hidden');
      // Pre-fill ideal weight
      const w = parseFloat(container.querySelector('#weight').value);
      if (w > 0) {
        const range = idealWeightRange(w);
        const mid   = Math.round(((range.low + range.high) / 2) * 10) / 10;
        const tw    = container.querySelector('#targetWeight');
        if (!tw.value) tw.value = mid;
      }
      if (state.species) lockStage(container);
    });
  }
}

function bindFormEvents(container) {
  container.querySelector('#btn-dog').addEventListener('click', () => selectSpecies('dog', container));
  container.querySelector('#btn-cat').addEventListener('click', () => selectSpecies('cat', container));
  container.querySelector('#wlToggle').addEventListener('change', (e) => {
    state.weightLossMode = e.target.checked;
    container.querySelector('#wlTargetWrap').classList.toggle('hidden', !state.weightLossMode);
    if (state.weightLossMode && state.species) lockStage(container);
    else unlockStage(container);
  });
  container.querySelector('#calcBtn').addEventListener('click', () => doCalculate(container));
}

function selectSpecies(sp, container) {
  state.species = sp;
  container.querySelector('#btn-dog').classList.toggle('active', sp === 'dog');
  container.querySelector('#btn-cat').classList.toggle('active', sp === 'cat');
  const stages = sp === 'dog' ? DOG_STAGES : CAT_STAGES;
  const sel = container.querySelector('#lifeStage');
  sel.innerHTML = '<option value="">— 請選擇生理狀態 —</option>';
  stages.forEach(s => {
    const opt = document.createElement('option');
    opt.value = s.value;
    opt.textContent = `${s.label}（k = ${s.k}）`;
    sel.appendChild(opt);
  });
  if (state.weightLossMode) lockStage(container);
  setError(container, 'err-species', '');
}

function lockStage(container) {
  const sel = container.querySelector('#lifeStage');
  sel.value    = 'weight_loss';
  sel.disabled = true;
}
function unlockStage(container) {
  const sel = container.querySelector('#lifeStage');
  sel.disabled = false;
}

function doCalculate(container) {
  if (!validate(container)) return;

  const currentWeight = parseFloat(container.querySelector('#weight').value);
  const foodKcalPerKg = parseFloat(container.querySelector('#foodKcal').value);
  const treatKcal     = parseFloat(container.querySelector('#treatKcal').value) || 0;
  const mealCount     = Math.max(1, parseInt(container.querySelector('#mealCount').value) || 2);

  const stageVal = container.querySelector('#lifeStage').value;
  const stage    = getStage(state.species, stageVal);

  let weightLoss = null;
  if (state.weightLossMode) {
    weightLoss = { targetWeightKg: parseFloat(container.querySelector('#targetWeight').value) };
  }

  const result = calculateFeeding({
    species: state.species,
    currentWeightKg: currentWeight,
    lifeStageK:      stage?.k ?? 1.4,
    foodKcalPerKg,
    treatKcal,
    mealCount,
    weightLoss,
  });

  renderResult(container, result, currentWeight, state.species);
}

function renderResult(container, r, currentWeight, species) {
  container.querySelector('#calc-form').classList.add('hidden');
  const resultEl = container.querySelector('#calc-result');
  resultEl.classList.remove('hidden');

  const mealText = r.mealCount > 1
    ? `每餐約 ${r.perMealGrams} 克（共 ${r.mealCount} 餐）`
    : '單次全量餵食';

  const subText = r.treatCoversAll
    ? '⚠️ 零食熱量已達每日需求，今日無需餵食主食'
    : r.usedTreatKcal > 0
      ? `（已扣除零食 ${r.usedTreatKcal} kcal）`
      : '';

  resultEl.innerHTML = `
    <div class="calc-result-card">
      <div class="calc-result-label">每日建議主食量</div>
      <div class="calc-result-value">${r.foodGrams} 克</div>
      <div class="calc-result-sub">${mealText}</div>
    </div>
    ${subText ? `<div class="calc-warning-box">${subText}</div>` : ''}
    ${r.treatExceeded ? `<div class="calc-warning-box">⚠️ 零食熱量已超過 DER 的 10%（安全上限 ${r.maxTreatKcal} kcal）</div>` : ''}

    <div class="card" style="margin-top:var(--space-4)">
      <div class="calc-detail-row"><span class="calc-detail-label">RER（靜止能量需求）</span><span class="calc-detail-value">${r.rer} kcal</span></div>
      <div class="calc-detail-row"><span class="calc-detail-label">係數 k</span><span class="calc-detail-value">${r.k.toFixed(1)}</span></div>
      <div class="calc-detail-row"><span class="calc-detail-label">DER（每日能量需求）</span><span class="calc-detail-value">${r.der} kcal</span></div>
      <div class="calc-detail-row"><span class="calc-detail-label">零食安全上限</span><span class="calc-detail-value">${r.maxTreatKcal} kcal</span></div>
    </div>

    <div style="margin-top:var(--space-4);display:flex;gap:var(--space-3)">
      <button class="btn btn-secondary btn-full" id="calc-reset">重新計算</button>
      <button class="btn btn-secondary btn-sm" id="calc-save" style="flex-shrink:0;white-space:nowrap">💾 儲存</button>
    </div>
    <p style="font-size:var(--text-xs);color:var(--text-3);margin-top:var(--space-4);text-align:center">
      本計算器僅供參考，實際餵食量請依個別狀況調整，必要時諮詢獸醫。
    </p>
  `;

  container.querySelector('#calc-reset').addEventListener('click', () => {
    resultEl.classList.add('hidden');
    container.querySelector('#calc-form').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  container.querySelector('#calc-save').addEventListener('click', async () => {
    const preset = {
      species:        state.species,
      weightLossMode: state.weightLossMode,
      bcs:            state.selectedBCS,
      weight:         container.querySelector('#weight')?.value ?? '',
      lifeStage:      container.querySelector('#lifeStage')?.value ?? '',
      foodKcal:       container.querySelector('#foodKcal')?.value ?? '',
      mealCount:      container.querySelector('#mealCount')?.value ?? '2',
      treatKcal:      container.querySelector('#treatKcal')?.value ?? '',
      targetWeight:   container.querySelector('#targetWeight')?.value ?? '',
    };
    await savePreset(preset);
    showToast('已儲存餵食設定', 'success');
  });
}

function applyPreset(container, preset) {
  if (preset.species) selectSpecies(preset.species, container);
  if (preset.weight)     container.querySelector('#weight').value     = preset.weight;
  if (preset.foodKcal)   container.querySelector('#foodKcal').value   = preset.foodKcal;
  if (preset.mealCount)  container.querySelector('#mealCount').value  = preset.mealCount;
  if (preset.treatKcal)  container.querySelector('#treatKcal').value  = preset.treatKcal;
  if (preset.bcs)        selectBCS(preset.bcs, container);
  if (preset.weightLossMode) {
    container.querySelector('#wlToggle').checked = true;
    state.weightLossMode = true;
    container.querySelector('#wlTargetWrap').classList.remove('hidden');
    if (preset.targetWeight) container.querySelector('#targetWeight').value = preset.targetWeight;
    if (preset.species) lockStage(container);
  }
  if (preset.lifeStage && !preset.weightLossMode) {
    const sel = container.querySelector('#lifeStage');
    if (sel) sel.value = preset.lifeStage;
  }
}

function validate(container) {
  let ok = true;
  if (!state.species) { setError(container, 'err-species', '請選擇物種'); ok = false; }
  else setError(container, 'err-species', '');

  const w = parseFloat(container.querySelector('#weight').value);
  if (!w || w <= 0) { setError(container, 'err-weight', '請輸入有效體重'); ok = false; }
  else {
    setError(container, 'err-weight', '');
    container.querySelector('#cat-weight-warning').classList.toggle('hidden', !(state.species === 'cat' && w > CAT_WARN_KG));
  }

  if (state.weightLossMode) {
    const tw = parseFloat(container.querySelector('#targetWeight').value);
    if (!tw || tw <= 0) { setError(container, 'err-target', '請輸入目標體重'); ok = false; }
    else if (tw >= w)   { setError(container, 'err-target', '目標體重應小於目前體重'); ok = false; }
    else setError(container, 'err-target', '');
  }

  if (!container.querySelector('#lifeStage').value) { setError(container, 'err-stage', '請選擇生理狀態'); ok = false; }
  else setError(container, 'err-stage', '');

  const f = parseFloat(container.querySelector('#foodKcal').value);
  if (!f || f <= 0) { setError(container, 'err-food', '請輸入有效熱量密度'); ok = false; }
  else setError(container, 'err-food', '');

  return ok;
}

function setError(container, id, msg) {
  const el = container.querySelector('#' + id);
  if (el) el.textContent = msg;
}
