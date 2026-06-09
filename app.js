import { initTheme, toggleTheme } from './core/theme.js';
import { registerRoute, start } from './core/router.js';
import { initDrawer, setDrawerActiveItem } from './ui/drawerNav.js';
import { renderBottomNav, setActiveTab } from './ui/bottomNav.js';
import { render as dashboardRender  } from './features/dashboard/dashboard.view.js';
import { render as petsRender       } from './features/pets/pets.view.js';
import { render as expensesRender   } from './features/expenses/expenses.view.js';
import { render as weightRender     } from './features/weight/weight.view.js';
import { render as medicalRender    } from './features/medical/medical.view.js';
import { render as calculatorRender } from './features/calculator/calculator.view.js';
import { render as backupRender     } from './features/backup/backup.view.js';
import { render as changelogRender  } from './features/changelog/changelog.view.js';

// ── Bootstrap ──────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initDrawer(document.getElementById('drawer'));

  // A版底部導覽
  renderBottomNav(document.getElementById('bottom-nav'));

  // Theme toggle button
  document.getElementById('theme-btn').addEventListener('click', toggleTheme);

  // Sync both drawer and bottom nav active state on hash change
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash;
    setDrawerActiveItem(hash);
    setActiveTab(hash);
  });

  // Routes
  registerRoute('/',              dashboardRender);
  registerRoute('/pets',          petsRender);
  registerRoute('/pets/new',      petsRender);
  registerRoute('/pets/:id',      petsRender);
  registerRoute('/expenses',      expensesRender);
  registerRoute('/weight',        weightRender);
  registerRoute('/medical',       medicalRender);
  registerRoute('/calculator',    calculatorRender);
  registerRoute('/backup',        backupRender);
  registerRoute('/changelog',     changelogRender);

  start();

  // Service Worker registration
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
});
