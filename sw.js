const CACHE = 'pet-records-v7';

const ASSETS = [
  './',
  './index.html',
  './app.js',
  './manifest.json',
  './icon.svg',
  './styles/tokens.css',
  './styles/base.css',
  './styles/components.css',
  './styles/views.css',
  './core/db.js',
  './core/repository.js',
  './core/router.js',
  './core/theme.js',
  './core/events.js',
  './core/id.js',
  './ui/toast.js',
  './ui/modal.js',
  './ui/confirm.js',
  './ui/bottomNav.js',
  './ui/drawerNav.js',
  './ui/photoViewer.js',
  './ui/emptyState.js',
  './ui/imagePicker.js',
  './ui/lineChart.js',
  './features/calculator/calculator.data.js',
  './features/calculator/calculator.core.js',
  './features/calculator/calculator.repo.js',
  './features/calculator/calculator.view.js',
  './features/pets/pets.repo.js',
  './features/pets/pets.api.js',
  './features/pets/pets.view.js',
  './features/expenses/expenses.repo.js',
  './features/expenses/expenses.api.js',
  './features/expenses/expenses.view.js',
  './features/weight/weight.repo.js',
  './features/weight/weight.api.js',
  './features/weight/weight.view.js',
  './features/medical/medical.repo.js',
  './features/medical/medical.view.js',
  './features/dashboard/dashboard.view.js',
  './features/backup/backup.core.js',
  './features/backup/backup.view.js',
  './features/changelog/changelog.view.js',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  // Navigation requests → return index.html for SPA routing
  if (event.request.mode === 'navigate') {
    event.respondWith(caches.match('./index.html').then(r => r || fetch(event.request)));
    return;
  }
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});
