export function renderEmptyState(container, { icon = '📭', title, message, actionLabel, onAction }) {
  const btn = actionLabel
    ? `<button class="btn btn-primary" id="empty-action">${actionLabel}</button>`
    : '';

  container.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">${icon}</div>
      <div class="empty-title">${title}</div>
      ${message ? `<div class="empty-text">${message}</div>` : ''}
      ${btn}
    </div>
  `;

  if (actionLabel && onAction) {
    container.querySelector('#empty-action').addEventListener('click', onAction);
  }
}
