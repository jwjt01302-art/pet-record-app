import { expensesRepo } from './expenses.repo.js';
import { listByPet, getCategoryInfo, EXPENSE_CATEGORIES } from './expenses.api.js';
import { listPets, SPECIES_ICON } from '../pets/pets.api.js';
import { openModal, closeModal } from '../../ui/modal.js';
import { confirmDialog } from '../../ui/confirm.js';
import { showToast } from '../../ui/toast.js';
import { renderEmptyState } from '../../ui/emptyState.js';
import { emit, EVENTS } from '../../core/events.js';

export async function render(container, params) {
  document.getElementById('page-title').textContent = '費用紀錄';

  const pets = await listPets();
  if (pets.length === 0) {
    renderEmptyState(container, { icon: '🐾', title: '請先新增寵物', actionLabel: '前往新增', onAction: () => { window.location.hash = '#/pets'; } });
    return;
  }

  // Active pet
  const preselect = params.petId ?? new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('petId');
  let activePetId = preselect ?? pets[0].id;

  // Pet selector strip
  const strip = buildPetStrip(pets, activePetId, async (id) => {
    activePetId = id;
    await refreshList();
  });
  container.appendChild(strip);

  // Monthly summary banner
  const banner = document.createElement('div');
  banner.id = 'expense-banner';
  container.appendChild(banner);

  // Pie chart container
  const chartWrap = document.createElement('div');
  chartWrap.id = 'expense-chart';
  container.appendChild(chartWrap);

  // List container
  const listWrap = document.createElement('div');
  listWrap.id = 'expense-list';
  container.appendChild(listWrap);

  async function refreshList() {
    const records = await listByPet(activePetId);
    renderBanner(banner, records);
    renderCatBarChart(chartWrap, records);
    renderList(listWrap, records, activePetId, refreshList);
    // Update strip active state
    strip.querySelectorAll('.pet-chip').forEach(c => {
      c.classList.toggle('active', c.dataset.id === activePetId);
    });
  }

  await refreshList();

  // FAB
  const fab = document.createElement('button');
  fab.className = 'fab';
  fab.setAttribute('aria-label', '記錄費用');
  fab.textContent = '＋';
  container.appendChild(fab);
  fab.addEventListener('click', () => openExpenseForm(null, activePetId, pets, refreshList));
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

  // Load avatars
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

  strip.querySelectorAll('.pet-chip').forEach(chip => {
    chip.addEventListener('click', () => onSelect(chip.dataset.id));
  });

  return strip;
}

function renderBanner(banner, records) {
  const now = new Date();
  const ym  = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const thisMonth = records.filter(r => r.date.startsWith(ym));
  const total = thisMonth.reduce((s, r) => s + (r.amount ?? 0), 0);
  banner.className = 'summary-banner';
  banner.innerHTML = `
    <div class="summary-banner-label">本月支出</div>
    <div class="summary-banner-value">$${total.toLocaleString()}</div>
    <div style="font-size:var(--text-xs);opacity:0.8;margin-top:4px">${ym.replace('-', ' 年 ')} 月 · 共 ${thisMonth.length} 筆</div>
  `;
}

function renderList(listWrap, records, activePetId, onRefresh) {
  listWrap.innerHTML = '';
  if (records.length === 0) {
    renderEmptyState(listWrap, { icon: '💰', title: '還沒有費用紀錄', message: '點擊右下角 ＋ 開始記帳' });
    return;
  }

  // Group by month
  const groups = new Map();
  records.forEach(r => {
    const ym = r.date.slice(0, 7);
    if (!groups.has(ym)) groups.set(ym, []);
    groups.get(ym).push(r);
  });

  groups.forEach((items, ym) => {
    const header = document.createElement('div');
    const [y, m] = ym.split('-');
    header.className = 'month-group-header';
    const groupTotal = items.reduce((s, r) => s + (r.amount ?? 0), 0);
    header.textContent = `${y} 年 ${m} 月 — 共 $${groupTotal.toLocaleString()}`;
    listWrap.appendChild(header);

    const ul = document.createElement('div');
    ul.style.marginBottom = 'var(--space-2)';
    items.forEach(r => {
      const cat = getCategoryInfo(r.category);
      const el  = document.createElement('div');
      el.className = 'expense-item';
      el.innerHTML = `
        <span class="expense-icon">${cat.icon}</span>
        <div class="expense-info">
          <div class="expense-name">${esc(cat.label)}${r.note ? ' · ' + esc(r.note) : ''}</div>
          <div class="expense-date">${r.date}</div>
        </div>
        <div class="expense-amount">$${(r.amount ?? 0).toLocaleString()}</div>
        <button class="icon-btn" data-id="${r.id}" aria-label="刪除" style="font-size:.9rem">🗑️</button>
        <span class="list-item-arrow">›</span>
      `;
      el.querySelector(`[data-id="${r.id}"]`).addEventListener('click', async (e) => {
        e.stopPropagation();
        const ok = await confirmDialog('確定刪除這筆費用紀錄？');
        if (ok) {
          await expensesRepo.remove(r.id);
          emit(EVENTS.EXPENSES_CHANGED);
          showToast('已刪除', 'success');
          onRefresh();
        }
      });
      el.addEventListener('click', () => openExpenseForm(r, activePetId, null, onRefresh));
      ul.appendChild(el);
    });
    listWrap.appendChild(ul);
  });
}

function openExpenseForm(record, defaultPetId, pets, onDone) {
  const isEdit = !!record;
  const today  = new Date().toISOString().slice(0, 10);

  const content = document.createElement('div');
  content.innerHTML = `
    <div class="form-group">
      <label class="form-label">類別 <span class="required">*</span></label>
      <select class="form-input" id="f-cat">
        ${EXPENSE_CATEGORIES.map(c =>
          `<option value="${c.value}" ${(record?.category ?? 'food') === c.value ? 'selected' : ''}>${c.icon} ${c.label}</option>`
        ).join('')}
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">金額 <span class="required">*</span></label>
      <input class="form-input" id="f-amount" type="number" min="0" step="1" value="${record?.amount ?? ''}" placeholder="0"/>
      <div class="form-error" id="e-amount"></div>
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
    title: isEdit ? '編輯費用' : '記錄費用',
    content,
    actions: [
      { id: 'cancel', label: '取消', cls: 'btn-secondary', onClick: closeModal },
      {
        id: 'save', label: isEdit ? '儲存' : '新增', cls: 'btn-primary',
        onClick: async () => {
          const amount = parseFloat(content.querySelector('#f-amount').value);
          if (!amount || amount < 0) { content.querySelector('#e-amount').textContent = '請輸入有效金額'; return; }
          content.querySelector('#e-amount').textContent = '';

          const data = {
            petId:    record?.petId ?? defaultPetId,
            category: content.querySelector('#f-cat').value,
            amount,
            date:     content.querySelector('#f-date').value || today,
            note:     content.querySelector('#f-note').value.trim(),
          };

          if (isEdit) {
            await expensesRepo.update(record.id, data);
            showToast('已更新', 'success');
          } else {
            await expensesRepo.create(data);
            showToast('已記錄費用', 'success');
          }
          emit(EVENTS.EXPENSES_CHANGED);
          closeModal();
          onDone();
        },
      },
    ],
  });
}

const PIE_COLORS = {
  food:      '#F97316',
  medical:   '#EF4444',
  grooming:  '#8B5CF6',
  supplies:  '#3B82F6',
  training:  '#10B981',
  travel:    '#F59E0B',
  insurance: '#6366F1',
  other:     '#9CA3AF',
};

function renderCatBarChart(container, records) {
  container.innerHTML = '';

  const now = new Date();
  const ym  = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const thisMonth = records.filter(r => r.date.startsWith(ym));
  const total = thisMonth.reduce((s, r) => s + (r.amount ?? 0), 0);
  if (total === 0) return;

  const catTotals = {};
  thisMonth.forEach(r => {
    catTotals[r.category] = (catTotals[r.category] ?? 0) + (r.amount ?? 0);
  });

  const slices = Object.entries(catTotals)
    .map(([cat, amount]) => ({ cat, amount, info: getCategoryInfo(cat) }))
    .sort((a, b) => b.amount - a.amount);

  const wrap = document.createElement('div');
  wrap.className = 'cat-bar-chart';

  const title = document.createElement('div');
  title.className = 'weight-chart-title';
  title.textContent = '本月費用分佈';
  wrap.appendChild(title);

  slices.forEach(({ cat, amount, info }) => {
    const pct = Math.round((amount / total) * 100);
    const color = PIE_COLORS[cat] ?? '#9CA3AF';
    const item = document.createElement('div');
    item.className = 'cat-bar-item';
    item.innerHTML = `
      <div class="cat-bar-label-row">
        <span class="cat-bar-name">${info.icon} ${esc(info.label)}</span>
        <span class="cat-bar-amount">$${amount.toLocaleString()}</span>
      </div>
      <div class="cat-bar-track">
        <div class="cat-bar-fill" style="background:${color}" data-pct="${pct}"></div>
      </div>
      <div class="cat-bar-pct">${pct}%</div>
    `;
    wrap.appendChild(item);
  });

  container.appendChild(wrap);

  requestAnimationFrame(() => {
    wrap.querySelectorAll('.cat-bar-fill').forEach(bar => {
      bar.style.width = bar.dataset.pct + '%';
    });
  });
}

function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
