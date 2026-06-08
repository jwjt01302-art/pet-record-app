import { openModal, closeModal } from './modal.js';

export function confirmDialog(message, confirmLabel = '確認刪除', cancelLabel = '取消') {
  return new Promise((resolve) => {
    openModal({
      title: '確認',
      content: `<p style="color:var(--text-2);margin-bottom:var(--space-2)">${message}</p>`,
      actions: [
        {
          id: 'cancel',
          label: cancelLabel,
          cls: 'btn-secondary',
          onClick: () => { closeModal(); resolve(false); },
        },
        {
          id: 'confirm',
          label: confirmLabel,
          cls: 'btn-danger',
          onClick: () => { closeModal(); resolve(true); },
        },
      ],
    });
  });
}
