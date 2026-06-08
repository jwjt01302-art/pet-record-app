import { petsRepo } from './pets.repo.js';
import { listPets, SPECIES_LABEL, SPECIES_ICON, GENDER_LABEL } from './pets.api.js';
import { openModal, closeModal } from '../../ui/modal.js';
import { confirmDialog } from '../../ui/confirm.js';
import { showToast } from '../../ui/toast.js';
import { renderEmptyState } from '../../ui/emptyState.js';
import { pickImage, displayBlob } from '../../ui/imagePicker.js';
import { navigate } from '../../core/router.js';
import { emit, EVENTS } from '../../core/events.js';

/** Main entry point — renders pet list or pet detail */
export async function render(container, params) {
  if (params.id) {
    await renderPetDetail(container, params.id);
  } else {
    await renderPetList(container);
  }
}

/* ── Pet List ─────────────────────────────────── */
async function renderPetList(container) {
  document.getElementById('page-title').textContent = '我的寵物';
  const pets = await listPets();

  if (pets.length === 0) {
    renderEmptyState(container, {
      icon: '🐾',
      title: '還沒有寵物',
      message: '新增你的第一隻毛孩吧！',
      actionLabel: '＋ 新增寵物',
      onAction: () => openPetForm(null, () => renderPetList(container)),
    });
  } else {
    const grid = document.createElement('div');
    grid.className = 'pets-grid';
    grid.innerHTML = pets.map(pet => petCardHTML(pet)).join('');
    container.appendChild(grid);

    // Attach photo display (Blob → URL)
    pets.forEach(pet => {
      if (pet.photo) {
        const img = container.querySelector(`[data-pet-img="${pet.id}"]`);
        if (img) displayBlob(img, pet.photo);
      }
    });

    // Click → pet detail
    grid.querySelectorAll('.pet-card').forEach(card => {
      card.addEventListener('click', () => navigate(`/pets/${card.dataset.id}`));
    });
  }

  // FAB
  const fab = document.createElement('button');
  fab.className = 'fab';
  fab.setAttribute('aria-label', '新增寵物');
  fab.textContent = '＋';
  container.appendChild(fab);
  fab.addEventListener('click', () => openPetForm(null, () => renderPetList(container)));
}

function petCardHTML(pet) {
  const icon = SPECIES_ICON[pet.species] ?? '🐾';
  const photoEl = pet.photo
    ? `<img data-pet-img="${pet.id}" alt="${pet.name}" style="width:100%;height:100%;object-fit:cover"/>`
    : `<span style="font-size:3rem">${icon}</span>`;
  return `
    <div class="pet-card" data-id="${pet.id}">
      <div class="pet-card-photo">${photoEl}</div>
      <div class="pet-card-body">
        <div class="pet-card-name">${esc(pet.name)}</div>
        <div class="pet-card-breed">${esc(pet.breed || SPECIES_LABEL[pet.species] || '')}</div>
      </div>
    </div>
  `;
}

/* ── Pet Detail ───────────────────────────────── */
async function renderPetDetail(container, petId) {
  const pet = await petsRepo.findById(petId);
  if (!pet) { navigate('/pets'); return; }

  document.getElementById('page-title').textContent = pet.name;

  const icon = SPECIES_ICON[pet.species] ?? '🐾';
  const age  = pet.birthday ? calcAge(pet.birthday) : '';
  const info = [SPECIES_LABEL[pet.species], pet.breed, age, GENDER_LABEL[pet.gender]]
    .filter(Boolean).join(' · ');

  container.innerHTML = `
    <div class="pet-detail-hero">
      <div class="avatar avatar-lg">
        ${pet.photo
          ? `<img id="detail-photo" alt="${esc(pet.name)}" style="width:100%;height:100%;object-fit:cover"/>`
          : `<span class="avatar-placeholder">${icon}</span>`}
      </div>
      <div class="pet-detail-info">
        <div class="pet-detail-name">${esc(pet.name)}</div>
        <div class="pet-detail-sub">${esc(info)}</div>
      </div>
    </div>
    <div class="pet-detail-actions">
      <a href="#/expenses?petId=${petId}" class="action-link">
        <span class="action-icon">💰</span>費用
      </a>
      <a href="#/weight?petId=${petId}" class="action-link">
        <span class="action-icon">⚖️</span>體重
      </a>
      <a href="#/medical?petId=${petId}" class="action-link">
        <span class="action-icon">🏥</span>醫療
      </a>
      <a href="#/calculator" class="action-link">
        <span class="action-icon">🍖</span>計算器
      </a>
    </div>
    <div style="display:flex;gap:var(--space-2);margin-top:var(--space-4)">
      <button class="btn btn-secondary btn-full" id="edit-pet-btn">✏️ 編輯資料</button>
      <button class="btn btn-danger btn-sm" id="delete-pet-btn" style="flex-shrink:0">🗑️</button>
    </div>
  `;

  // Styles for detail action links (override .pet-detail-actions a)
  container.querySelectorAll('.action-link').forEach(el => {
    el.style.cssText = `
      flex:1;display:flex;flex-direction:column;align-items:center;
      gap:4px;padding:var(--space-3);background:var(--surface);
      border:1px solid var(--border);border-radius:var(--radius-lg);
      text-decoration:none;color:var(--text);font-size:var(--text-xs);
      font-weight:var(--fw-medium);
    `;
  });

  if (pet.photo) displayBlob(container.querySelector('#detail-photo'), pet.photo);

  container.querySelector('#edit-pet-btn').addEventListener('click', () =>
    openPetForm(pet, () => renderPetDetail(container, petId))
  );

  container.querySelector('#delete-pet-btn').addEventListener('click', async () => {
    const ok = await confirmDialog(`確定要刪除「${pet.name}」嗎？所有相關紀錄也將一併刪除。`);
    if (ok) {
      await petsRepo.removeWithRelated(petId);
      emit(EVENTS.PETS_CHANGED);
      showToast(`已刪除 ${pet.name}`, 'success');
      navigate('/pets');
    }
  });
}

function calcAge(birthday) {
  const born  = new Date(birthday);
  const today = new Date();
  let years   = today.getFullYear() - born.getFullYear();
  let months  = today.getMonth()    - born.getMonth();
  if (months < 0) { years--; months += 12; }
  if (years === 0) return `${months} 個月`;
  if (months === 0) return `${years} 歲`;
  return `${years} 歲 ${months} 個月`;
}

/* ── Pet Form (create/edit) ───────────────────── */
let _pendingPhoto = null;

function openPetForm(pet, onDone) {
  _pendingPhoto = null;
  const isEdit = !!pet;
  const icon   = SPECIES_ICON[pet?.species ?? 'dog'];

  const content = document.createElement('div');
  content.innerHTML = `
    <div style="text-align:center;margin-bottom:var(--space-4)">
      <div id="photo-preview" class="avatar avatar-lg" style="margin:0 auto;cursor:pointer;position:relative">
        ${pet?.photo
          ? `<img id="photo-img" alt="" style="width:100%;height:100%;object-fit:cover"/>`
          : `<span class="avatar-placeholder" id="photo-placeholder">${icon}</span>`}
        <span style="position:absolute;bottom:0;right:-4px;font-size:1rem;background:var(--surface);border-radius:50%;border:1px solid var(--border);width:24px;height:24px;display:flex;align-items:center;justify-content:center">📷</span>
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">名字 <span class="required">*</span></label>
      <input class="form-input" id="f-name" type="text" maxlength="30" value="${esc(pet?.name ?? '')}" placeholder="例：小花"/>
      <div class="form-error" id="e-name"></div>
    </div>

    <div class="form-group">
      <label class="form-label">物種</label>
      <div class="segment">
        ${[['dog','🐕 狗狗'],['cat','🐈 貓咪'],['other','🐾 其他']].map(([v,l]) =>
          `<button type="button" class="segment-btn ${(pet?.species ?? 'dog') === v ? 'active' : ''}" data-species="${v}">${l}</button>`
        ).join('')}
      </div>
    </div>

    <div class="form-group">
      <label class="form-label">品種</label>
      <input class="form-input" id="f-breed" type="text" maxlength="30" value="${esc(pet?.breed ?? '')}" placeholder="例：柴犬"/>
    </div>

    <div class="form-group">
      <label class="form-label">生日</label>
      <input class="form-input" id="f-birthday" type="date" value="${pet?.birthday ?? ''}"/>
    </div>

    <div class="form-group">
      <label class="form-label">性別</label>
      <div class="segment">
        ${[['male','男生'],['female','女生'],['unknown','未知']].map(([v,l]) =>
          `<button type="button" class="segment-btn ${(pet?.gender ?? 'unknown') === v ? 'active' : ''}" data-gender="${v}">${l}</button>`
        ).join('')}
      </div>
    </div>
  `;

  // Species toggle
  let selectedSpecies = pet?.species ?? 'dog';
  content.querySelectorAll('[data-species]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedSpecies = btn.dataset.species;
      content.querySelectorAll('[data-species]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const placeholder = content.querySelector('#photo-placeholder');
      if (placeholder) placeholder.textContent = SPECIES_ICON[selectedSpecies] ?? '🐾';
    });
  });

  // Gender toggle
  let selectedGender = pet?.gender ?? 'unknown';
  content.querySelectorAll('[data-gender]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedGender = btn.dataset.gender;
      content.querySelectorAll('[data-gender]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Photo picker
  content.querySelector('#photo-preview').addEventListener('click', async () => {
    const blob = await pickImage();
    if (!blob) return;
    _pendingPhoto = blob;
    let img = content.querySelector('#photo-img');
    if (!img) {
      img = document.createElement('img');
      img.id = 'photo-img';
      img.alt = '';
      img.style.cssText = 'width:100%;height:100%;object-fit:cover';
      const placeholder = content.querySelector('#photo-placeholder');
      if (placeholder) placeholder.replaceWith(img);
      else content.querySelector('#photo-preview').insertBefore(img, content.querySelector('#photo-preview').firstChild);
    }
    displayBlob(img, blob);
  });

  // Show existing photo
  if (pet?.photo) {
    const img = content.querySelector('#photo-img');
    if (img) displayBlob(img, pet.photo);
  }

  openModal({
    title: isEdit ? '編輯寵物資料' : '新增寵物',
    content,
    actions: [
      { id: 'cancel', label: '取消', cls: 'btn-secondary', onClick: closeModal },
      {
        id: 'save', label: isEdit ? '儲存' : '新增', cls: 'btn-primary',
        onClick: async () => {
          const name = content.querySelector('#f-name').value.trim();
          if (!name) { content.querySelector('#e-name').textContent = '請輸入名字'; return; }
          content.querySelector('#e-name').textContent = '';

          const data = {
            name,
            species:  selectedSpecies,
            breed:    content.querySelector('#f-breed').value.trim(),
            birthday: content.querySelector('#f-birthday').value || null,
            gender:   selectedGender,
            photo:    _pendingPhoto ?? pet?.photo ?? null,
          };

          if (isEdit) {
            await petsRepo.update(pet.id, data);
            showToast('已更新寵物資料', 'success');
          } else {
            await petsRepo.create(data);
            showToast('已新增寵物', 'success');
          }
          emit(EVENTS.PETS_CHANGED);
          closeModal();
          onDone();
        },
      },
    ],
  });
}

function esc(str) {
  return String(str ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
