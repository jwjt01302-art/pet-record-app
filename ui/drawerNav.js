import { toggleTheme } from '../core/theme.js';

const NAV_ITEMS = [
  { href: '#/',           label: '首頁',     icon: '🏠' },
  { href: '#/pets',       label: '寵物',     icon: '🐾' },
  { href: '#/expenses',   label: '費用',     icon: '💰' },
  { href: '#/weight',     label: '體重',     icon: '⚖️' },
  { href: '#/medical',    label: '醫療',     icon: '🏥' },
  { href: '#/calculator', label: '飼料計算器', icon: '🧮' },
  { href: '#/backup',     label: '備份還原',   icon: '☁️' },
  { href: '#/changelog',  label: '版本更新',   icon: '📋' },
];

function openDrawer() {
  document.getElementById('drawer').classList.add('open');
  document.getElementById('drawer-backdrop').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  const toggle = document.getElementById('drawer-theme-toggle');
  if (toggle) toggle.checked = document.documentElement.dataset.theme === 'dark';
}

function closeDrawer() {
  document.getElementById('drawer').classList.remove('open');
  document.getElementById('drawer-backdrop').classList.add('hidden');
  document.body.style.overflow = '';
}

export function initDrawer(drawerEl) {
  drawerEl.classList.remove('hidden');

  drawerEl.innerHTML = `
    <div class="drawer-header drawer-header-gradient">
      <div class="drawer-logo-wrap">
        <span class="drawer-logo-icon">🐾</span>
        <div>
          <div class="drawer-logo-title">寵物紀錄</div>
          <div class="drawer-logo-sub">記錄毛孩的每一天</div>
        </div>
      </div>
    </div>
    <div style="flex:1;padding:var(--space-2) 0;overflow-y:auto">
      ${NAV_ITEMS.map(item => `
        <a href="${item.href}" class="drawer-nav-item" data-href="${item.href}">
          <span class="drawer-nav-icon">${item.icon}</span>
          <span>${item.label}</span>
        </a>
      `).join('')}
    </div>
    <div class="drawer-footer">
      <div class="drawer-toggle-row">
        <span>🌙</span>
        <span>深色模式</span>
        <label class="drawer-toggle" aria-label="切換深色模式">
          <input type="checkbox" id="drawer-theme-toggle"/>
          <span class="drawer-toggle-thumb"></span>
        </label>
      </div>
    </div>
  `;

  drawerEl.querySelectorAll('.drawer-nav-item').forEach(a => {
    a.addEventListener('click', closeDrawer);
  });

  drawerEl.querySelector('#drawer-theme-toggle').addEventListener('change', () => {
    toggleTheme();
  });

  document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);
  document.getElementById('menu-btn').addEventListener('click', openDrawer);

  setDrawerActiveItem(window.location.hash || '#/');
}

export function setDrawerActiveItem(hash) {
  document.querySelectorAll('.drawer-nav-item').forEach(item => {
    const href = item.dataset.href;
    const isActive = href === '#/'
      ? (hash === '#/' || hash === '#' || hash === '')
      : hash.startsWith(href);
    item.classList.toggle('active', isActive);
  });
}
