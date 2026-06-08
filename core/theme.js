const STORAGE_KEY = 'pet-records-theme';
const THEME_BTN_ID = 'theme-btn';

export function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEY) ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  applyTheme(saved);
}

export function toggleTheme() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  const next = isDark ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem(STORAGE_KEY, next);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const btn = document.getElementById(THEME_BTN_ID);
  if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
}
