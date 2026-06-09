import { medicalRepo, listByPet } from './medical.repo.js';
import { openPhotoViewer } from '../../ui/photoViewer.js';
import { listPets, SPECIES_ICON } from '../pets/pets.api.js';
import { openModal, closeModal } from '../../ui/modal.js';
import { confirmDialog } from '../../ui/confirm.js';
import { showToast } from '../../ui/toast.js';
import { renderEmptyState } from '../../ui/emptyState.js';
import { pickImages, displayBlob } from '../../ui/imagePicker.js';
import { emit, EVENTS } from '../../core/events.js';

const CATEGORIES = [
  { value: 'checkup',  label: '健康檢查', icon: '🩺' },
  { value: 'vaccine',  label: '疫苗',     icon: '💉' },
  { value: 'deworm',   label: '驅蟲',     icon: '🐛' },
  { value: 'surgery',  label: '手術',     icon: '🔬' },
  { value: 'other',    label: '其他',     icon: '🏥' },
];

function getCategoryInfo(value) {
  return CATEGORIES.find(c => c.value === value) ?? CATEGORIES[CATEGORIES.length - 1];
}

export async function render(container, params) {
  document.getElementById('page-title').textContent = '醫療紀錄';

  const pets = await listPets();
  if (pets.length === 0) {
    renderEmptyState(container, { icon: '🐾', title: '請先新增寵物', actionLabel: '前往新增', onAction: () => { window.location.hash = '#/pets'; } });
    return;
  }

  const preselect = params.petId ?? new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('petId');
  let activePetId = preselect ?? pets[0].id;

  const strip = buildPetStrip(pets, activePetId, async (id) => {
    activePetId = id;
    await refreshList();
  });
  container.appendChild(strip);

  // Category filter chips
  let activeCategory = null;
  const catStrip = document.createElement('div');
  catStrip.className = 'category-filter-strip';
  catStrip.innerHTML = [{ value: null, label: '全部', icon: '📋' }, ...CATEGORIES].map(c => `
    <button class="category-chip${c.value === null ? ' active' : ''}" data-cat="${c.value ?? ''}">
      ${c.icon} ${c.label}
    </button>
  `).join('');
  catStrip.querySelectorAll('.category-chip').forEach(btn => {
    btn.addEventListener('click', async () => {
      activeCategory = btn.dataset.cat || null;
      catStrip.querySelectorAll('.category-chip').forEach(b => b.classList.toggle('active', b === btn));
      await refreshList();
    });
  });
  container.appendChild(catStrip);

  const listWrap = document.createElement('div');
  listWrap.id = 'medical-list';
  container.appendChild(listWrap);

  async function refreshList() {
    strip.querySelectorAll('.pet-chip').forEach(c => c.classList.toggle('active', c.dataset.id === activePetId));
    const allRecords = await listByPet(activePetId);
    const records = activeCategory
      ? allRecords.filter(r => (r.category ?? 'other') === activeCategory)
      : allRecords;
    renderMedicalList(listWrap, records, activePetId, refreshList);
  }

  await refreshList();

  const fab = document.createElement('button');
  fab.className = 'fab';
  fab.setAttribute('aria-label', '新增醫療紀錄');
  fab.textContent = '＋';
  container.appendChild(fab);
  fab.addEventListener('click', () => openMedicalForm(null, activePetId, refreshList));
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

function renderMedicalList(listWrap, records, activePetId, onRefresh) {
  listWrap.innerHTML = '';
  if (records.length === 0) {
    renderEmptyState(listWrap, { icon: '🏥', title: '還沒有醫療紀錄', message: '點擊右下角 ＋ 新增' });
    return;
  }

  records.forEach(r => {
    const card = document.createElement('div');
    card.className = 'medical-card';

    const hasPhotos = r.photos?.length > 0;
    const nvDays = r.nextVisitDate ? daysUntil(r.nextVisitDate) : null;
    const nvBadge = nvDays !== null && nvDays >= 0
      ? `<div class="next-visit-badge${nvDays <= 2 ? ' urgent' : ''}">📅 下次回診：${r.nextVisitDate}${nvDays === 0 ? '（今天）' : nvDays === 1 ? '（明天）' : ''}</div>`
      : '';
    const cat = getCategoryInfo(r.category ?? 'other');
    card.innerHTML = `
      <div class="medical-card-header">
        <div style="font-size:2rem;flex-shrink:0">${cat.icon}</div>
        <div style="flex:1;min-width:0">
          <div class="medical-title">${esc(r.title || '醫療紀錄')}<span class="medical-cat-badge">${cat.label}</span></div>
          <div class="medical-date">${r.date}</div>
          ${nvBadge}
        </div>
        <button class="icon-btn" data-del="${r.id}" aria-label="刪除" style="font-size:.9rem">🗑️</button>
      </div>
      ${r.description ? `<div class="medical-card-body"><p class="medical-desc">${esc(r.description)}</p></div>` : ''}
      ${hasPhotos ? `<div class="medical-card-body" id="photos-${r.id}"></div>` : ''}
    `;

    if (hasPhotos) {
      const photoWrap = card.querySelector(`#photos-${r.id}`);
      const grid = document.createElement('div');
      grid.className = 'photo-grid';
      r.photos.forEach((blob, idx) => {
        const img = document.createElement('img');
        img.className = 'photo-thumb';
        img.alt = '';
        displayBlob(img, blob);
        img.addEventListener('click', (e) => {
          e.stopPropagation();
          openPhotoViewer(r.photos, idx);
        });
        grid.appendChild(img);
      });
      photoWrap.appendChild(grid);
    }

    card.querySelector(`[data-del="${r.id}"]`).addEventListener('click', async (e) => {
      e.stopPropagation();
      const ok = await confirmDialog('確定刪除這筆醫療紀錄？');
      if (ok) {
        await medicalRepo.remove(r.id);
        emit(EVENTS.MEDICAL_CHANGED);
        showToast('已刪除', 'success');
        onRefresh();
      }
    });

    card.addEventListener('click', (e) => {
      if (e.target.closest('[data-del]')) return;
      openMedicalForm(r, activePetId, onRefresh);
    });

    listWrap.appendChild(card);
  });
}

function openMedicalForm(record, defaultPetId, onDone) {
  const today = new Date().toISOString().slice(0, 10);
  let pendingPhotos = record?.photos ? [...record.photos] : [];

  const content = document.createElement('div');
  content.innerHTML = `
    <div class="form-group">
      <label class="form-label">類別</label>
      <div class="segment" style="flex-wrap:wrap;gap:var(--space-2)">
        ${CATEGORIES.map(c => `
          <button type="button" class="segment-btn${(record?.category ?? 'other') === c.value ? ' active' : ''}" data-category="${c.value}">
            ${c.icon} ${c.label}
          </button>
        `).join('')}
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">診斷 / 標題 <span class="required">*</span></label>
      <input class="form-input" id="f-title" type="text" maxlength="80" value="${esc(record?.title ?? '')}" placeholder="例：定期健康檢查"/>
      <div class="form-error" id="e-title"></div>
    </div>
    <div class="form-group">
      <label class="form-label">日期</label>
      <input class="form-input" id="f-date" type="date" value="${record?.date ?? today}"/>
    </div>
    <div class="form-group">
      <label class="form-label">描述 / 備註</label>
      <textarea class="form-input" id="f-desc" rows="3" maxlength="500" style="resize:none" placeholder="獸醫建議、用藥、費用等...">${esc(record?.description ?? '')}</textarea>
    </div>
    <div class="form-group">
      <label class="form-label">下次回診日期（選填）</label>
      <input class="form-input" id="f-next-visit" type="date" value="${record?.nextVisitDate ?? ''}"/>
    </div>
    <div class="form-group">
      <label class="form-label">照片</label>
      <div id="photo-grid" class="photo-grid"></div>
    </div>
  `;

  // Category toggle
  let selectedCategory = record?.category ?? 'other';
  content.querySelectorAll('[data-category]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedCategory = btn.dataset.category;
      content.querySelectorAll('[data-category]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const grid = content.querySelector('#photo-grid');
  renderPhotoGrid(grid, pendingPhotos, () => {
    openMorePhotos();
  });

  async function openMorePhotos() {
    const blobs = await pickImages();
    if (blobs.length) {
      pendingPhotos = [...pendingPhotos, ...blobs];
      renderPhotoGrid(grid, pendingPhotos, openMorePhotos);
    }
  }

  openModal({
    title: record ? '編輯醫療紀錄' : '新增醫療紀錄',
    content,
    actions: [
      { id: 'cancel', label: '取消', cls: 'btn-secondary', onClick: closeModal },
      {
        id: 'save', label: record ? '儲存' : '新增', cls: 'btn-primary',
        onClick: async () => {
          const title = content.querySelector('#f-title').value.trim();
          if (!title) { content.querySelector('#e-title').textContent = '請輸入標題'; return; }
          content.querySelector('#e-title').textContent = '';

          const nextVisitDate = content.querySelector('#f-next-visit').value || null;
          const data = {
            petId:         record?.petId ?? defaultPetId,
            title,
            date:          content.querySelector('#f-date').value || today,
            description:   content.querySelector('#f-desc').value.trim(),
            nextVisitDate,
            category:      selectedCategory,
            photos:        pendingPhotos,
          };

          if (record) {
            await medicalRepo.update(record.id, data);
            showToast('已更新', 'success');
          } else {
            await medicalRepo.create(data);
            showToast('已新增醫療紀錄', 'success');
          }
          emit(EVENTS.MEDICAL_CHANGED);
          closeModal();
          onDone();
        },
      },
    ],
  });
}

function renderPhotoGrid(grid, blobs, onAddMore) {
  grid.innerHTML = '';
  blobs.forEach(blob => {
    const img = document.createElement('img');
    img.className = 'photo-thumb';
    img.alt = '';
    displayBlob(img, blob);
    grid.appendChild(img);
  });

  const addBtn = document.createElement('div');
  addBtn.className = 'photo-add-btn';
  addBtn.textContent = '＋';
  addBtn.setAttribute('role', 'button');
  addBtn.setAttribute('tabindex', '0');
  addBtn.addEventListener('click', onAddMore);
  grid.appendChild(addBtn);
}

function daysUntil(dateStr) {
  const target = new Date(dateStr);
  const today  = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.ceil((target - today) / (1000 * 60 * 60 * 24));
}

function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
