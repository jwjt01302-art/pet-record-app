export function render(container) {
  document.getElementById('page-title').textContent = '版本更新';

  container.innerHTML = `
    <div class="changelog-page">
      ${VERSIONS.map(v => `
        <div class="changelog-version">
          <div class="changelog-version-header">
            <span class="changelog-version-tag">${v.version}</span>
            <span class="changelog-version-date">${v.date}</span>
          </div>
          ${v.sections.map(s => `
            <div class="changelog-section">
              <div class="changelog-section-title ${s.type}">${TYPE_LABEL[s.type]} ${s.title}</div>
              <ul class="changelog-list">
                ${s.items.map(item => `<li>${item}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      `).join('')}
    </div>
  `;
}

const TYPE_LABEL = {
  feat:   '✨',
  fix:    '🐛',
  change: '🔧',
};

const VERSIONS = [
  {
    version: 'v1.3',
    date: '2026-06-10',
    sections: [
      {
        type: 'feat',
        title: '新功能',
        items: [
          '底部「＋」按鈕改為快速動作選單，可直接選擇記錄費用、體重或醫療',
          '醫療紀錄新增類別欄位（健康檢查、疫苗、驅蟲、手術、其他），支援篩選',
          '飼料計算器新增「儲存設定」功能，下次開啟自動帶入上次數值',
          '備份頁面顯示上次備份時間，匯出後自動更新',
        ],
      },
    ],
  },
  {
    version: 'v1.2',
    date: '2026-06-09',
    sections: [
      {
        type: 'fix',
        title: '問題修正',
        items: [
          '修正三星手機更新大頭貼時只能開啟相機的問題，現在可選擇相機或相簿',
        ],
      },
    ],
  },
  {
    version: 'v1.0',
    date: '2026-06-01',
    sections: [
      {
        type: 'feat',
        title: '初始版本',
        items: [
          '寵物基本資料管理（新增、編輯、刪除）',
          '費用記帳，支援多類別與圓餅圖分析',
          '體重追蹤，含折線圖顯示趨勢',
          '醫療紀錄，支援多張照片附件',
          '飼料熱量計算器，含 BCS 體態評分與減重模式',
          '首頁整合問候、回診提醒、最近紀錄',
          '備份與還原（JSON 匯出匯入）',
          '支援亮色／深色主題切換',
          'PWA 離線快取支援',
        ],
      },
    ],
  },
];
