import { showToast } from '../../ui/toast.js';
import { confirmDialog } from '../../ui/confirm.js';
import {
  exportAllData,
  importAllData,
  validateBackupFormat,
  generateBackupFileName,
  getLastBackupTime,
  setLastBackupTime,
} from './backup.core.js';

export async function render(container) {
  document.getElementById('page-title').textContent = '備份與還原';
  container.innerHTML = '';

  const lastBackupAt = await getLastBackupTime();

  const page = document.createElement('div');
  page.className = 'backup-page';
  page.innerHTML = buildPageHTML(lastBackupAt);
  container.appendChild(page);

  bindEvents(page);
}

function buildPageHTML(lastBackupAt) {
  const lastBackupLabel = lastBackupAt
    ? `上次備份：${formatDate(lastBackupAt)}`
    : '尚未備份';

  return `
    <div class="backup-hero">
      <div class="backup-hero-icon">📦</div>
      <h2 class="backup-hero-title">備份與還原</h2>
      <p class="backup-hero-sub">將所有紀錄匯出為檔案，自行保存到任何地方</p>
    </div>

    <section class="backup-card">
      <div class="backup-card-header">
        <span class="backup-card-icon">📤</span>
        <div>
          <div class="backup-card-title">匯出備份</div>
          <div class="backup-card-desc">下載 JSON 備份檔，可存到 Google Drive、Dropbox、電腦或隨身碟</div>
        </div>
      </div>
      <div class="backup-card-body">
        <p id="last-backup-label" class="backup-last-time">${lastBackupLabel}</p>
        <button id="export-btn" class="btn btn-primary btn-full">下載備份檔案</button>
      </div>
    </section>

    <section class="backup-card">
      <div class="backup-card-header">
        <span class="backup-card-icon">📥</span>
        <div>
          <div class="backup-card-title">匯入還原</div>
          <div class="backup-card-desc">選擇之前下載的備份檔案，還原所有寵物紀錄</div>
        </div>
      </div>
      <div class="backup-card-body">
        <label class="backup-file-label btn btn-secondary btn-full">
          選擇備份檔案
          <input id="import-input" type="file" accept=".json" hidden />
        </label>
        <p class="backup-warn-note">⚠️ 匯入後目前的資料將被覆蓋，建議先匯出備份再還原</p>
      </div>
    </section>
  `;
}

function bindEvents(root) {
  root.querySelector('#export-btn').addEventListener('click', () => handleExport(root));
  root.querySelector('#import-input').addEventListener('change', handleImport);
}

async function handleExport(root) {
  const btn = root.querySelector('#export-btn');
  btn.disabled    = true;
  btn.textContent = '匯出中…';
  try {
    const jsonText = await exportAllData();
    const fileName = generateBackupFileName();
    downloadFile(jsonText, fileName, 'application/json');
    await setLastBackupTime();
    root.querySelector('#last-backup-label').textContent = `上次備份：${formatDate(new Date().toISOString())}`;
    showToast(`已下載：${fileName}`, 'success');
  } catch (err) {
    showToast(err.message || '匯出失敗，請重試', 'error');
  } finally {
    btn.disabled    = false;
    btn.textContent = '下載備份檔案';
  }
}

async function handleImport(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  event.target.value = '';

  const ok = await confirmDialog(
    `確定要從「${file.name}」還原？<br>目前所有資料將被覆蓋，此操作無法復原。`,
    '確認還原',
    '取消',
  );
  if (!ok) return;

  try {
    const jsonText = await file.text();
    validateBackupFormat(JSON.parse(jsonText));
    await importAllData(jsonText);
    showToast('還原成功！即將重新整理…', 'success');
    setTimeout(() => window.location.reload(), 1500);
  } catch (err) {
    showToast(err.message || '還原失敗，請確認備份檔案是否正確', 'error');
  }
}

function downloadFile(text, fileName, mimeType) {
  const blob = new Blob([text], { type: mimeType });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}

function formatDate(isoString) {
  return new Date(isoString).toLocaleString('zh-TW', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
}
