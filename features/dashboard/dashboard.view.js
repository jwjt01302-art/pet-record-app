import { listPets, SPECIES_ICON } from '../pets/pets.api.js';
import { listRecent, getCategoryInfo } from '../expenses/expenses.api.js';
import { getLatestWeight } from '../weight/weight.api.js';
import { listByPet as medicalListByPet } from '../medical/medical.repo.js';
import { getLastBackupTime } from '../backup/backup.core.js';
import { renderEmptyState } from '../../ui/emptyState.js';
import { displayBlob } from '../../ui/imagePicker.js';
import { navigate } from '../../core/router.js';

const WEEKDAY = ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'];

export async function render(container, _params) {
  document.getElementById('page-title').textContent = '🐾 寵物紀錄';

  const pets = await listPets();

  if (pets.length === 0) {
    renderEmptyState(container, {
      icon: '🐾',
      title: '歡迎使用寵物紀錄',
      message: '先新增你的第一隻毛孩，開始記錄生活點滴吧！',
      actionLabel: '＋ 新增寵物',
      onAction: () => navigate('/pets'),
    });
    return;
  }

  // ── 問候 Banner ─────────────────────────────
  const now = new Date();
  const ym  = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const dateStr = `${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日 · ${WEEKDAY[now.getDay()]}`;
  const hour = now.getHours();
  const greeting = hour < 6 ? '夜深了，毛孩們還好嗎？🌙'
                 : hour < 12 ? '早安！毛孩們都好嗎？🌸'
                 : hour < 18 ? '下午好，今天有顧好毛孩嗎？☀️'
                 : '晚安！記得給毛孩愛的抱抱 🌙';

  // 檢查 7 天內到期的提醒
  const today = new Date(); today.setHours(0,0,0,0);
  const cutoff = new Date(today); cutoff.setDate(today.getDate() + 7);
  let soonestReminder = null;
  for (const pet of pets) {
    const records = await medicalListByPet(pet.id);
    for (const r of records) {
      if (!r.nextVisitDate) continue;
      const d = new Date(r.nextVisitDate);
      if (d >= today && d <= cutoff) {
        const diffDays = Math.ceil((d - today) / (1000*60*60*24));
        if (!soonestReminder || diffDays < soonestReminder.diffDays) {
          soonestReminder = { pet, title: r.title, diffDays };
        }
      }
    }
  }

  const banner = document.createElement('div');
  banner.className = 'greeting-banner';
  banner.innerHTML = `
    <div class="greeting-date">${esc(dateStr)}</div>
    <div class="greeting-main">${esc(greeting)}</div>
    ${soonestReminder ? `
    <div class="greeting-alert">
      ⚠ ${esc(soonestReminder.pet.name)}的${esc(soonestReminder.title ?? '醫療')}預約還有
      <strong>${soonestReminder.diffDays === 0 ? '今天' : soonestReminder.diffDays + ' 天'}</strong>
    </div>` : ''}
  `;
  container.appendChild(banner);

  // ── 備份提示 Banner ─────────────────────────
  const lastBackup = await getLastBackupTime();
  const daysSinceBackup = lastBackup
    ? Math.floor((Date.now() - new Date(lastBackup).getTime()) / 86400000)
    : null;
  const needsBackupReminder = daysSinceBackup === null || daysSinceBackup >= 30;
  if (needsBackupReminder) {
    const backupBanner = document.createElement('a');
    backupBanner.href = '#/backup';
    backupBanner.className = 'backup-reminder-banner';
    backupBanner.innerHTML = `
      <span class="backup-reminder-icon">☁️</span>
      <div class="backup-reminder-text">
        <strong>${daysSinceBackup === null ? '尚未備份過' : `${daysSinceBackup} 天未備份`}</strong>
        <span>點此前往備份，保護毛孩資料</span>
      </div>
      <span class="backup-reminder-arrow">›</span>
    `;
    container.appendChild(backupBanner);
  }

  // ── 我的毛孩（2 欄格狀）────────────────────
  const petSection = document.createElement('div');
  petSection.innerHTML = `
    <div class="section-header">
      <span class="section-title">我的毛孩</span>
      <a href="#/pets" class="section-link">管理 ›</a>
    </div>
  `;

  const petGrid = document.createElement('div');
  petGrid.className = 'pet-grid-a';

  const petData = await Promise.all(pets.map(async pet => {
    const [weight, medRecs] = await Promise.all([
      getLatestWeight(pet.id),
      medicalListByPet(pet.id),
    ]);
    const upcoming = medRecs.find(r => {
      if (!r.nextVisitDate) return false;
      const d = new Date(r.nextVisitDate);
      return d >= today && d <= cutoff;
    });
    return { pet, weight, upcoming };
  }));

  for (const { pet, weight, upcoming } of petData) {
    const icon = SPECIES_ICON[pet.species] ?? '🐾';
    const isCat = pet.species === 'cat';
    const card = document.createElement('a');
    card.className = 'pet-card-a';
    card.href = `#/pets/${pet.id}`;
    card.innerHTML = `
      <div class="pet-card-a-avatar${isCat ? ' cat' : ''}" id="dash-a-avatar-${pet.id}">
        ${pet.photo
          ? `<img data-dash-a-img="${pet.id}" alt="${esc(pet.name)}" style="width:100%;height:100%;object-fit:cover"/>`
          : icon}
      </div>
      <div class="pet-card-a-name">${esc(pet.name)}</div>
      <div class="pet-card-a-breed">${esc(pet.breed || pet.species || '')}</div>
      ${weight ? `<div class="pet-card-a-wt">⚖ ${weight.weightKg} kg</div>` : ''}
      ${upcoming ? `<div class="pet-card-a-warn">💉 回診快到期</div>` : ''}
    `;
    if (pet.photo) {
      const img = card.querySelector(`[data-dash-a-img="${pet.id}"]`);
      if (img) displayBlob(img, pet.photo);
    }
    petGrid.appendChild(card);
  }
  petSection.appendChild(petGrid);
  container.appendChild(petSection);

  // ── 即將回診提醒 ────────────────────────────
  const reminderSection = await buildReminderSection(pets);
  if (reminderSection) container.appendChild(reminderSection);

  // ── 最近紀錄 ─────────────────────────────────
  const recentExpenses = await listRecent(null, 5);
  if (recentExpenses.length > 0) {
    const petMap = Object.fromEntries(pets.map(p => [p.id, p]));
    const recSection = document.createElement('div');
    recSection.innerHTML = `
      <div class="section-header">
        <span class="section-title">最近紀錄</span>
        <a href="#/expenses" class="section-link">全部 ›</a>
      </div>
    `;
    const listCard = document.createElement('div');
    listCard.className = 'list-card';

    recentExpenses.forEach(e => {
      const cat = getCategoryInfo(e.category);
      const pet = petMap[e.petId];
      const petLabel = pet ? `${SPECIES_ICON[pet.species] ?? '🐾'} ${esc(pet.name)}` : '';
      const iconColor = iconColorFor(e.category);
      const item = document.createElement('div');
      item.className = 'list-item';
      item.innerHTML = `
        <div class="list-icon ${iconColor}">${cat.icon}</div>
        <div class="list-item-content">
          <div style="font-size:13px;font-weight:var(--fw-semi);color:var(--text)">${esc(cat.label)}${e.note ? ' · ' + esc(e.note) : ''}</div>
          <div style="font-size:11px;color:var(--text-2);margin-top:1px">${e.date}${petLabel ? ' · ' + petLabel : ''}</div>
        </div>
        <div style="font-size:13px;font-weight:var(--fw-bold);color:var(--text);white-space:nowrap">$${(e.amount ?? 0).toLocaleString()}</div>
        <div class="list-item-arrow">›</div>
      `;
      item.addEventListener('click', () => { window.location.hash = '#/expenses'; });
      listCard.appendChild(item);
    });
    recSection.appendChild(listCard);
    container.appendChild(recSection);
  }

  // ── 快速入口 ─────────────────────────────────
  const quickRow = document.createElement('div');
  quickRow.className = 'nav-quick-grid';
  quickRow.innerHTML = `
    <a href="#/pets"       class="nav-quick"><span class="nav-quick-icon">🐾</span><span>寵物</span></a>
    <a href="#/expenses"   class="nav-quick"><span class="nav-quick-icon">💰</span><span>費用</span></a>
    <a href="#/weight"     class="nav-quick"><span class="nav-quick-icon">⚖️</span><span>體重</span></a>
    <a href="#/calculator" class="nav-quick"><span class="nav-quick-icon">🍖</span><span>計算器</span></a>
  `;
  container.appendChild(quickRow);
}

function iconColorFor(category) {
  const map = {
    food: 'list-icon-green',
    medical: 'list-icon-red',
    grooming: 'list-icon-purple',
    supplies: 'list-icon-orange',
    training: 'list-icon-blue',
    travel: 'list-icon-blue',
    insurance: 'list-icon-blue',
  };
  return map[category] ?? 'list-icon-orange';
}

async function buildReminderSection(pets) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const cutoff = new Date(today);
  cutoff.setDate(today.getDate() + 7);

  const reminders = [];
  for (const pet of pets) {
    const records = await medicalListByPet(pet.id);
    records.forEach(r => {
      if (!r.nextVisitDate) return;
      const d = new Date(r.nextVisitDate);
      if (d >= today && d <= cutoff) {
        reminders.push({
          pet,
          title: r.title,
          date: r.nextVisitDate,
          diffDays: Math.ceil((d - today) / (1000 * 60 * 60 * 24)),
        });
      }
    });
  }
  if (reminders.length === 0) return null;

  reminders.sort((a, b) => a.date.localeCompare(b.date));

  const section = document.createElement('div');
  section.className = 'reminder-section';
  section.innerHTML = `
    <div class="section-header">
      <span class="section-title">📅 即將回診</span>
    </div>
  `;

  reminders.forEach(({ pet, title, date, diffDays }) => {
    const icon = SPECIES_ICON[pet.species] ?? '🐾';
    const daysLabel = diffDays === 0 ? '今天' : diffDays === 1 ? '明天' : `${diffDays} 天後`;
    const urgent = diffDays <= 2;
    const card = document.createElement('a');
    card.className = 'reminder-card';
    card.href = `#/medical?petId=${pet.id}`;
    card.innerHTML = `
      <div class="reminder-icon">${icon}</div>
      <div class="reminder-body">
        <div class="reminder-title">${esc(pet.name)} · ${esc(title ?? '醫療紀錄')}</div>
        <div class="reminder-sub">回診日期：${date}</div>
      </div>
      <div class="reminder-days${urgent ? ' urgent' : ''}">${daysLabel}</div>
    `;
    section.appendChild(card);
  });

  return section;
}

function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
