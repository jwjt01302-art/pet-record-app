import { weightRepo } from './weight.repo.js';
import { listByPet, getSeries } from './weight.api.js';
import { listPets, SPECIES_ICON } from '../pets/pets.api.js';
import { openModal, closeModal } from '../../ui/modal.js';
import { confirmDialog } from '../../ui/confirm.js';
import { showToast } from '../../ui/toast.js';
import { renderEmptyState } from '../../ui/emptyState.js';
import { renderLineChart } from '../../ui/lineChart.js';
import { emit, EVENTS } from '../../core/events.js';

export async function render(container, params) {
  document.getElementById('page-title').textContent = '體重紀錄';

  const pets = await listPets();
  if (pets.length === 0) {
    renderEmptyState(container, { icon: '🐾', title: '請先新增寵物', actionLabel: '前往新增', onAction: () => { window.location.hash = '#/pets'; } });
    return;
  }

  const preselect = params.petId ?? new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('petId');
  let activePetId = preselect ?? pets[0].id;

  // Pet selector strip
  const strip = buildPetStrip(pets, activePetId, async (id) => {
    activePetId = id;
    await refreshView();
  });
  container.appendChild(strip);

  // Chart container
  const chartWrap = document.createElement('div');
  chartWrap.className = 'weight-chart-wrap';
  chartWrap.innerHTML = '<div class="weight-chart-title">體重趨勢</div><div id="chart-area"></div>';
  container.appendChild(chartWrap);

  // List
  const listWrap = document.createElement('div');
  listWrap.id = 'weight-list';
  container.appendChild(listWrap);

  async function refreshView() {
    strip.querySelectorAll('.pet-chip').forEach(c => c.classList.toggle('active', c.dataset.id === activePetId));
    const series  = await getSeries(activePetId);
    const records = await listByPet(activePetId);
    renderLineChart(chartWrap.querySelector('#chart-area'), { points: series, yLabel: 'kg' });
    renderWeightList(listWrap, records, refreshView);
  }

  await refreshView();

  // FAB
  const fab = document.createElement('button');
  fab.className = 'fab';
  fab.setAttribute('aria-label', '記錄體重');
  fab.textContent = '＋';
  container.appendChild(fab);
  fab.addEventListener('click', () => openWeightForm(null, activePetId, refreshView));
}

function buildPetStrip(pets, activePetId, onSelect) {
  const strip = document.createElement('div');
  strip.className = 'pet-selector';
  strip.innerHTML = pets.map(pet => `
    <button class="pet-chip ${pet.id === activePetId ? 'active' : ''}" data-id="${pet.id}" aria-label="${pet.name}">
      <div class="pet-chip-avatar">
        ${pet.photo ? `<img data-avatar="${pet.id}" alt="${pet.name}"/>` : SPECIES_ICON[pet.species] ?? '🐾'}
      </div>
      <span class="pet-chip-name">${esc(pet.name)}</span>
    </button>
  `).join('');

  pets.forEach(pet => {
    if (pet.photo) {
      const img = strip.querySelector(`[data-avatar="${pet.id}"]`);
      if (img) {
        const url = URL.createObjectURL(pet.photo);
        img.src = url;
        img.addEventListener('load', () => URL.revokeObjectURL(url), { once: true });
      }
    }
  });

  strip.querySelectorAll('.pet-chip').forEach(c => c.addEventListener('click', () => onSelect(c.dataset.id)));
  return strip;
}

function renderWeightList(listWrap, records, onRefresh) {
  listWrap.innerHTML = '';
  if (records.length === 0) {
    renderEmptyState(listWrap, { icon: '⚖️', title: '還沒有體重紀錄', message: '點擊右下角 ＋ 開始記錄' });
    return;
  }

  // Sort desc for display
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

  sorted.forEach((r, idx) => {
    const prev = sorted[idx + 1];
    const delta = prev ? r.weightKg - prev.weightKg : null;
    const deltaEl = delta !== null
      ? `<span class="weight-delta ${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}">${delta > 0 ? '▲' : delta < 0 ? '▼' : '—'} ${Math.abs(delta).toFixed(1)} kg</span>`
      : '';

    const el = document.createElement('div');
    el.className = 'weight-item';
    el.style.cursor = 'pointer';
    el.innerHTML = `
      <div>
        <div class="weight-date">${r.date}</div>
        ${r.note ? `<div class="weight-note">${esc(r.note)}</div>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:var(--space-3)">
        ${deltaEl}
        <div class="weight-kg">${r.weightKg} kg</div>
        <button class="icon-btn" data-id="${r.id}" aria-label="刪除" style="font-size:.9rem">🗑️</button>
        <span class="list-item-arrow">›</span>
      </div>
    `;

    el.querySelector(`[data-id="${r.id}"]`).addEventListener('click', async (e) => {
      e.stopPropagation();
      const ok = await confirmDialog('確定刪除這筆體重紀錄？');
      if (ok) {
        await weightRepo.remove(r.id);
        emit(EVENTS.WEIGHTS_CHANGED);
        showToast('已刪除', 'success');
        onRefresh();
      }
    });

    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-id]')) return;
      openWeightForm(r, r.petId, onRefresh);
    });

    listWrap.appendChild(el);
  });
}

function openWeightForm(record, defaultPetId, onDone) {
  const today = new Date().toISOString().slice(0, 10);
  const content = document.createElement('div');
  content.innerHTML = `
    <div class="form-group">
      <label class="form-label">體重（kg）<span class="required">*</span></label>
      <input class="form-input" id="f-weight" type="number" min="0.1" step="0.1" value="${record?.weightKg ?? ''}" placeholder="例：5.2"/>
      <div class="form-error" id="e-weight"></div>
    </div>
    <div class="form-group">
      <label class="form-label">日期</label>
      <input class="form-input" id="f-date" type="date" value="${record?.date ?? today}"/>
    </div>
    <div class="form-group">
      <label class="form-label">備註</label>
      <input class="form-input" id="f-note" type="text" maxlength="80" value="${esc(record?.note ?? '')}" placeholder="選填"/>
    </div>
  `;

  openModal({
    title: record ? '編輯體重' : '記錄體重',
    content,
    actions: [
      { id: 'cancel', label: '取消', cls: 'btn-secondary', onClick: closeModal },
      {
        id: 'save', label: record ? '儲存' : '新增', cls: 'btn-primary',
        onClick: async () => {
          const w = parseFloat(content.querySelector('#f-weight').value);
          if (!w || w <= 0) { content.querySelector('#e-weight').textContent = '請輸入有效體重'; return; }
          content.querySelector('#e-weight').textContent = '';

          const data = {
            petId:     record?.petId ?? defaultPetId,
            weightKg:  w,
            date:      content.querySelector('#f-date').value || today,
            note:      content.querySelector('#f-note').value.trim(),
          };

          if (record) {
            await weightRepo.update(record.id, data);
            showToast('已更新', 'success');
          } else {
            await weightRepo.create(data);
            showToast('已記錄體重', 'success');
          }
          emit(EVENTS.WEIGHTS_CHANGED);
          closeModal();
          onDone();
        },
      },
    ],
  });
}

function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
