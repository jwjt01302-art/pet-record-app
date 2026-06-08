const routes = [];
let currentParams = {};

function patternToRegex(pattern) {
  const escaped = pattern.replace(/\//g, '\\/').replace(/:(\w+)/g, '([^/?]+)');
  return new RegExp(`^${escaped}(?:\\?.*)?$`);
}

function extractParams(pattern, match) {
  const keys = [...pattern.matchAll(/:(\w+)/g)].map(m => m[1]);
  const params = {};
  keys.forEach((key, i) => { params[key] = match[i + 1]; });
  return params;
}

export function registerRoute(pattern, handler) {
  routes.push({ pattern, handler, regex: patternToRegex(pattern) });
}

export function navigate(path) {
  window.location.hash = path;
}

export function getParams() {
  return { ...currentParams };
}

function handleRoute() {
  const hash = window.location.hash || '#/';
  const path = hash.slice(1) || '/';

  for (const route of routes) {
    const match = path.match(route.regex);
    if (match) {
      currentParams = extractParams(route.pattern, match);
      const container = document.getElementById('view');
      if (container) {
        container.innerHTML = '';
        route.handler(container, { ...currentParams });
      }
      return;
    }
  }

  // 404 fallback
  const container = document.getElementById('view');
  if (container) {
    container.innerHTML = '<p style="padding:2rem;text-align:center;color:var(--text-2)">找不到頁面</p>';
  }
}

export function start() {
  window.addEventListener('hashchange', handleRoute);
  handleRoute();
}
