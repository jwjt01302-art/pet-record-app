/* A版：首頁 / 毛孩 / [＋FAB] / 費用 / 醫療 */
const NAV_ITEMS = [
  { href: '#/',         label: '首頁', icon: '🏠' },
  { href: '#/pets',     label: '毛孩', icon: '🐾' },
  null, /* FAB 中央佔位 */
  { href: '#/expenses', label: '費用', icon: '💰' },
  { href: '#/medical',  label: '醫療', icon: '🏥' },
];

const FAB_ACTIONS = [
  { href: '#/expenses', icon: '💰', label: '記錄費用' },
  { href: '#/weight',   icon: '⚖️', label: '記錄體重' },
  { href: '#/medical',  icon: '🏥', label: '新增醫療' },
];

function openActionSheet() {
  const backdrop = document.createElement('div');
  backdrop.className = 'action-sheet-backdrop';

  const sheet = document.createElement('div');
  sheet.className = 'action-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', '新增紀錄');
  sheet.innerHTML = `
    <div class="action-sheet-handle"></div>
    <div class="action-sheet-title">新增紀錄</div>
    ${FAB_ACTIONS.map(a => `
      <a href="${a.href}" class="action-sheet-item">
        <span class="action-sheet-icon">${a.icon}</span>
        <span>${a.label}</span>
      </a>
    `).join('')}
    <button class="action-sheet-cancel">取消</button>
  `;

  function close() {
    backdrop.classList.add('action-sheet-out');
    sheet.classList.add('action-sheet-out');
    setTimeout(() => {
      backdrop.remove();
      sheet.remove();
    }, 200);
  }

  backdrop.addEventListener('click', close);
  sheet.querySelector('.action-sheet-cancel').addEventListener('click', close);
  sheet.querySelectorAll('.action-sheet-item').forEach(a => {
    a.addEventListener('click', close);
  });

  document.body.appendChild(backdrop);
  document.body.appendChild(sheet);
}

export function renderBottomNav(container) {
  container.innerHTML = NAV_ITEMS.map(item => {
    if (!item) {
      return `<div class="nav-fab-slot">
        <button class="nav-fab" id="nav-fab-btn" aria-label="新增紀錄">＋</button>
      </div>`;
    }
    return `
      <a href="${item.href}" class="nav-item" data-href="${item.href}" aria-label="${item.label}">
        <span class="nav-item-icon">${item.icon}</span>
        <span>${item.label}</span>
      </a>`;
  }).join('');

  setActiveTab(window.location.hash || '#/');

  document.getElementById('nav-fab-btn')?.addEventListener('click', openActionSheet);
}

export function setActiveTab(hash) {
  document.querySelectorAll('.nav-item[data-href]').forEach(item => {
    const href = item.dataset.href;
    const isActive = href === '#/'
      ? (hash === '#/' || hash === '#' || hash === '')
      : hash.startsWith(href);
    item.classList.toggle('active', isActive);
  });
}
