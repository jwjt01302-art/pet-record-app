const overlay = () => document.getElementById('modal-overlay');

export function openModal({ title, content, actions = [] }) {
  const ov = overlay();
  if (!ov) return;

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modal-title');

  const actionsHtml = actions.map(a =>
    `<button class="btn ${a.cls ?? 'btn-secondary'}" data-action="${a.id ?? ''}">${a.label}</button>`
  ).join('');

  modal.innerHTML = `
    <div class="modal-handle"></div>
    <h2 class="modal-title" id="modal-title">${title}</h2>
    <div id="modal-body"></div>
    ${actionsHtml ? `<div class="modal-actions">${actionsHtml}</div>` : ''}
  `;

  if (typeof content === 'string') {
    modal.querySelector('#modal-body').innerHTML = content;
  } else if (content instanceof HTMLElement) {
    modal.querySelector('#modal-body').appendChild(content);
  }

  actions.forEach(a => {
    const btn = modal.querySelector(`[data-action="${a.id ?? ''}"]`);
    if (btn && a.onClick) btn.addEventListener('click', () => a.onClick());
  });

  ov.innerHTML = '';
  ov.appendChild(modal);
  ov.classList.remove('hidden');

  // Close on backdrop click
  ov.addEventListener('click', (e) => { if (e.target === ov) closeModal(); }, { once: true });

  // Focus trap
  const firstFocusable = modal.querySelector('button, input, select, textarea');
  firstFocusable?.focus();
}

export function closeModal() {
  overlay()?.classList.add('hidden');
}
