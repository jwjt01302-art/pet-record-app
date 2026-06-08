# Plan: 寵物紀錄 App UX 改善

**Source PRD**: `.claude/prds/pet-app-ux-improvements.prd.md`
**Selected Milestones**: 全部 3 項（PRD 定義為 MVP 缺一不可）
**Complexity**: Medium

## Summary

將底部導覽列替換為左側滑出抽屜（含計算器），在費用/體重/就醫三個列表加入 `›` 箭頭，並新增就醫照片全螢幕 overlay。純前端改動，不涉及 IndexedDB schema 變更。共 9 個 task，依序執行。

## Patterns to Mirror

| Category | Source | Pattern |
|----------|--------|---------|
| UI 模組命名 | `ui/modal.js:1` | 單一 export function，init/open/close 為命名 export |
| CSS 覆層 z-index | `components.css:187` | modal=500, toast=600 → drawer=300, backdrop=200 |
| CSS transform 動畫 | `components.css:212-216` | `translateY` sheet-in → 改為 `translateX` drawer-in |
| Blob URL 釋放 | `medical.view.js:66` | `addEventListener('load', () => URL.revokeObjectURL(url), { once: true })` |
| 現有箭頭 class | `components.css:324` | `.list-item-arrow` 已存在，直接在 HTML 使用即可 |
| SW ASSETS | `sw.js:3` | 新增檔案後加入陣列並 bump CACHE 版本號 |

## Files to Change

| File | Action | Why |
|------|--------|-----|
| `ui/drawerNav.js` | CREATE | 取代 bottomNav.js，實作漢堡開關 + 抽屜導覽 |
| `ui/photoViewer.js` | CREATE | 全螢幕照片 overlay，含多張切換與關閉 |
| `index.html` | UPDATE | header 加漢堡按鈕，body 加 drawer + backdrop HTML |
| `app.js` | UPDATE | import drawerNav 取代 bottomNav，移除 setActiveTab hashchange |
| `styles/tokens.css` | UPDATE | `--nav-h` 由 64px 改為 0（底部 nav 消失） |
| `styles/components.css` | UPDATE | 加 drawer/backdrop/photo-viewer CSS，修 FAB bottom offset |
| `features/expenses/expenses.view.js` | UPDATE | list item HTML 加 `<span class="list-item-arrow">›</span>` |
| `features/weight/weight.view.js` | UPDATE | 同上 |
| `features/medical/medical.view.js` | UPDATE | photo-thumb 加 click → openPhotoViewer |
| `sw.js` | UPDATE | CACHE bump 到 v2，ASSETS 加兩個新檔、移除 bottomNav.js |

---

## Tasks

### Task 1：建立 `ui/drawerNav.js`

- **Action**: 建立新檔，export `initDrawer()` 和 `setDrawerActiveItem(hash)` 兩個函式
- **實作要點**:
  - NAV_ITEMS 保留原本 5 項 + 新增 `{ href: '#/calculator', label: '飼料計算器', icon: '🧮' }`
  - `initDrawer(container)` 將漢堡按鈕事件綁定到 `#menu-btn`；drawer 開關用 `#drawer` 的 `open` class
  - Backdrop `#drawer-backdrop` 點擊關閉 drawer
  - 點選 nav item 後關閉 drawer（`<a>` 直接 navigate，然後 `closeDrawer()`）
  - 主題切換按鈕放進 drawer 底部，呼叫現有 `toggleTheme()`
  - drawer 開啟時 `body` 加 `overflow: hidden` 防止背景捲動
- **Mirror**: `ui/modal.js` 的 open/close 結構（overlay + body lock）
- **Validate**: 瀏覽器手動測試開關 drawer，確認所有路由可到達

### Task 2：更新 `index.html`

- **Action**: 四處修改：
  1. `<header>` 裡在 `<h1>` 前面加 `<button id="menu-btn" class="icon-btn" aria-label="開啟選單">☰</button>`
  2. 在 `</body>` 前加 drawer HTML：
     ```html
     <div id="drawer-backdrop" class="hidden"></div>
     <nav id="drawer" class="hidden" aria-label="主要導覽"></nav>
     ```
  3. 原本的 `<nav id="bottom-nav">` **保留標籤但加 `class="hidden"`** 或直接移除（Task 3 後可移除）
  4. 不需要加任何 JS，全部由 `drawerNav.js` 處理
- **Validate**: HTML validate，確認無重複 id

### Task 3：更新 `app.js`

- **Action**: 三處修改：
  1. `import { setActiveTab, renderBottomNav } from './ui/bottomNav.js'` → `import { initDrawer, setDrawerActiveItem } from './ui/drawerNav.js'`
  2. `renderBottomNav(document.getElementById('bottom-nav'))` → `initDrawer(document.getElementById('drawer'))`
  3. `window.addEventListener('hashchange', () => setActiveTab(...))` → `window.addEventListener('hashchange', () => setDrawerActiveItem(window.location.hash))`
- **Mirror**: 現有 `app.js:14-20` 的初始化模式
- **Validate**: 重整頁面，六個路由皆可切換且 active item 正確 highlight

### Task 4：更新 CSS

**4a. `styles/tokens.css`**
- `--nav-h: 64px` → `--nav-h: 0px`（`base.css` 的 `#main padding-bottom` 和 `#bottom-nav height` 會自動更新）

**4b. `styles/components.css`**
- FAB bottom offset：`bottom: calc(var(--nav-h) + var(--space-4))` → `bottom: calc(env(safe-area-inset-bottom, 0px) + var(--space-4))`
- 新增 drawer CSS block（≈40 行）：
  ```css
  /* ── Drawer nav ──────────────────────────── */
  #drawer-backdrop { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,0.45); }
  #drawer-backdrop.hidden { display: none; }
  #drawer {
    position: fixed; top: 0; left: 0; bottom: 0;
    width: min(280px, 80vw);
    z-index: 300;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex; flex-direction: column;
    transform: translateX(-100%);
    transition: transform var(--dur) var(--ease);
    overflow-y: auto;
  }
  #drawer.open { transform: translateX(0); }
  #drawer.hidden { display: none; } /* fallback before JS runs */
  .drawer-header { padding: var(--space-4); border-bottom: 1px solid var(--border); }
  .drawer-nav-item { display: flex; align-items: center; gap: var(--space-3);
    padding: var(--space-3) var(--space-4); text-decoration: none;
    color: var(--text-2); font-size: var(--text-base); font-weight: var(--fw-medium);
    border-radius: var(--radius); margin: 2px var(--space-2);
    transition: background var(--dur-fast), color var(--dur-fast); }
  .drawer-nav-item:active { background: var(--surface-2); }
  .drawer-nav-item.active { background: var(--accent-light); color: var(--accent); }
  .drawer-nav-icon { font-size: 1.25rem; width: 28px; text-align: center; }
  .drawer-footer { margin-top: auto; padding: var(--space-4); border-top: 1px solid var(--border); }
  ```
- 新增 photo-viewer CSS block（≈30 行）：
  ```css
  /* ── Photo viewer overlay ───────────────── */
  #photo-viewer {
    position: fixed; inset: 0; z-index: 700;
    background: #000;
    display: flex; flex-direction: column;
    align-items: center; justify-content: center;
  }
  #photo-viewer.hidden { display: none; }
  .photo-viewer-img { max-width: 100%; max-height: calc(100dvh - 80px); object-fit: contain; }
  .photo-viewer-close {
    position: absolute; top: max(var(--space-4), env(safe-area-inset-top));
    right: var(--space-4); font-size: 1.5rem;
    background: rgba(0,0,0,0.5); color: #fff;
    border: none; border-radius: var(--radius-full);
    width: 40px; height: 40px; cursor: pointer; z-index: 710;
  }
  .photo-viewer-counter {
    position: absolute; top: max(var(--space-4), env(safe-area-inset-top));
    left: 50%; transform: translateX(-50%);
    color: rgba(255,255,255,0.8); font-size: var(--text-sm);
  }
  .photo-viewer-prev, .photo-viewer-next {
    position: absolute; top: 50%; transform: translateY(-50%);
    background: rgba(0,0,0,0.4); color: #fff; border: none;
    font-size: 1.5rem; width: 44px; height: 44px;
    border-radius: var(--radius-full); cursor: pointer;
  }
  .photo-viewer-prev { left: var(--space-3); }
  .photo-viewer-next { right: var(--space-3); }
  ```
- **Validate**: FAB 不再靠在底部 nav 上方；Drawer 動畫順暢

### Task 5：費用列表加 `›` 箭頭

- **Action**: 在 `features/expenses/expenses.view.js` 的 `renderList` 函式中，找到產生 `.list-item` 的 HTML，在末尾加 `<span class="list-item-arrow">›</span>`
- **Mirror**: `components.css:324` 的 `.list-item-arrow` class 已存在
- **Validate**: 費用頁面列表右側出現灰色 `›`

### Task 6：體重列表加 `›` 箭頭

- **Action**: 與 Task 5 相同，在 `features/weight/weight.view.js` 的 `renderWeightList` 函式中加箭頭
- **Validate**: 體重頁面列表右側出現灰色 `›`

### Task 7：建立 `ui/photoViewer.js`

- **Action**: 建立新檔，export `openPhotoViewer(blobs, startIndex = 0)`
- **實作要點**:
  - 在 `document.body` 動態插入 `#photo-viewer` overlay（若已存在則複用）
  - 用 `displayBlob` 顯示當前照片（複用現有 `imagePicker.js` 的 displayBlob，或直接 `URL.createObjectURL`）
  - 左右按鈕切換 index，計數器顯示 `1 / 3`
  - 關閉時 `URL.revokeObjectURL` 釋放所有 Blob URL
  - 支援 Escape 鍵關閉
- **Mirror**: `ui/modal.js` 的 overlay 建立/移除模式；`medical.view.js:66` 的 Blob URL revoke 模式
- **Validate**: 點擊縮圖 → 全螢幕顯示 → 左右切換 → X 關閉

### Task 8：就醫照片加點擊事件

- **Action**: 在 `features/medical/medical.view.js` 的 `renderMedicalList` 函式中：
  1. 新增 import：`import { openPhotoViewer } from '../../ui/photoViewer.js'`
  2. 在產生 `img.className = 'photo-thumb'` 的迴圈中，加：
     ```js
     const idx = grid.children.length; // capture index before append
     img.addEventListener('click', (e) => {
       e.stopPropagation();
       openPhotoViewer(r.photos, idx);
     });
     ```
- **Validate**: 就醫紀錄中的縮圖點擊後進入全螢幕

### Task 9：更新 `sw.js`

- **Action**: 兩處修改：
  1. `const CACHE = 'pet-records-v1'` → `'pet-records-v2'`
  2. ASSETS 陣列：移除 `'./ui/bottomNav.js'`，加入 `'./ui/drawerNav.js'` 和 `'./ui/photoViewer.js'`
- **Validate**: DevTools → Application → Service Workers → 確認新版本 activated

---

## Build Order（相依順序）

```
Task 4 (CSS tokens) → Task 1 (drawerNav.js) → Task 7 (photoViewer.js)
                   ↓                        ↓
Task 2 (index.html) → Task 3 (app.js)    Task 8 (medical.view.js)
Task 5 (expenses)
Task 6 (weight)
Task 9 (sw.js) ← 最後，確認所有新檔案名稱已確定
```

---

## Validation

```bash
# 啟動本機伺服器
cd "d:\AI-CLAUDE\寵物紀錄app"
npx serve . --listen 3456
# 開啟 http://localhost:3456

# 手動測試清單：
# 1. ☰ 按鈕 → 抽屜開啟，backdrop 變暗
# 2. 點選「飼料計算器」→ 跳到計算器頁面，抽屜關閉
# 3. 費用/體重列表右側出現 › 箭頭
# 4. 就醫紀錄照片縮圖點擊 → 全螢幕顯示
# 5. 多張照片 → 左右箭頭切換，計數器正確
# 6. 按 X 或 Esc 關閉全螢幕
# 7. FAB 在底部不貼著導覽列
# 8. DevTools → Application → Service Workers → v2 active
```

---

## Risks

| Risk | Likelihood | Mitigation |
|------|-----------|------------|
| FAB 底部 safe-area 在 iOS 不夠 | Medium | 測試時確認 `env(safe-area-inset-bottom)` 有效，必要時加固定 padding |
| Drawer 開啟後 body overflow:hidden 在 iOS Safari 不完全鎖定 | Low | 備選：記錄 `window.scrollY` 後設 `body.style.top = -scrollY` |
| `photo-thumb` idx 捕捉時機：`grid.children.length` 在 append 前 | Low | 確認 `const idx = grid.children.length` 在 `grid.appendChild(img)` 之前 |
| SW v2 在舊版 PWA 安裝不自動更新 | High | 測試時在 DevTools 手動 "Skip waiting"；生產端使用者需重新開啟 App |

---

## Acceptance

- [ ] Task 1-9 全部完成
- [ ] 六個路由皆可從抽屜導覽到達（含計算器）
- [ ] 費用、體重列表有 `›` 箭頭
- [ ] 就醫照片點擊後全螢幕顯示，可切換與關閉
- [ ] FAB 位置正確（不被截斷）
- [ ] SW 版本更新為 v2
