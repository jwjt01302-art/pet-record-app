/* A版：首頁 / 毛孩 / [＋FAB] / 費用 / 醫療 */
const NAV_ITEMS = [
  { href: '#/',         label: '首頁', icon: '🏠' },
  { href: '#/pets',     label: '毛孩', icon: '🐾' },
  null, /* FAB 中央佔位 */
  { href: '#/expenses', label: '費用', icon: '💰' },
  { href: '#/medical',  label: '醫療', icon: '🏥' },
];

export function renderBottomNav(container) {
  container.innerHTML = NAV_ITEMS.map(item => {
    if (!item) {
      return `<div class="nav-fab-slot">
        <button class="nav-fab" id="nav-fab-btn" aria-label="新增費用紀錄">＋</button>
      </div>`;
    }
    return `
      <a href="${item.href}" class="nav-item" data-href="${item.href}" aria-label="${item.label}">
        <span class="nav-item-icon">${item.icon}</span>
        <span>${item.label}</span>
      </a>`;
  }).join('');

  setActiveTab(window.location.hash || '#/');

  document.getElementById('nav-fab-btn')?.addEventListener('click', () => {
    window.location.hash = '#/expenses';
  });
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
