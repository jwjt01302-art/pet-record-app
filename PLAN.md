# 實作計畫：UI 改版——視覺層次與互動優化

> 本計畫來源：mobile-ui-designer UI 設計建議報告

---

## 背景與目標

寵物紀錄 App 已完成功能開發，整體架構完整。本次改版目標是在**不破壞現有功能**的前提下，提升視覺層次、品牌識別與觸控體驗，讓使用者一眼看到重點資訊、操作更順手。

---

## 改善項目（優先度排序）

### 🔴 高優先（視覺衝擊最大）

| # | 改善項目 | 影響檔案 |
|---|----------|----------|
| 1 | Dashboard 頂部加全局「本月總支出」Banner | `features/dashboard/dashboard.view.js` |
| 2 | 費用資訊移出 per-pet 卡片，改為頁面底部獨立列表 | `features/dashboard/dashboard.view.js` |
| 3 | Drawer header 加橙色漸層品牌背景 | `ui/drawerNav.js`, `styles/components.css` |

### 🟡 中優先（提升整體質感）

| # | 改善項目 | 影響檔案 |
|---|----------|----------|
| 4 | `--text-3` 加深至 `#78716C`（WCAG AA 4.5:1） | `styles/tokens.css` |
| 5 | `.stat-label` / `.chart-label` 從 10px 改 11px | `styles/components.css`, `styles/views.css` |
| 6 | `.icon-btn` 從 40×40px 改 44×44px（觸控標準） | `styles/components.css` |
| 7 | Drawer active 項目加左側橙色 3px 指示條 | `styles/components.css` |

### 🟢 低優先（細節潤色）

| # | 改善項目 | 影響檔案 |
|---|----------|----------|
| 8 | Header 標題預設加 🐾 icon | `features/dashboard/dashboard.view.js` 等各 view |
| 9 | Dashboard 快速連結列提取 `.nav-quick` CSS class | `styles/views.css`, `features/dashboard/dashboard.view.js` |
| 10 | Drawer 主題切換改 toggle switch 樣式 | `ui/drawerNav.js`, `styles/components.css` |
| 11 | 費用頁加入類別圓餅圖分析（依類別顯示支出佔比） | `features/expenses/expenses.view.js`, `styles/views.css` |

---

## 實作步驟

### Phase 1：Token 與基礎樣式（最安全，影響全局）

**步驟 1-A** — 修改 `styles/tokens.css`
- `--text-3` 從 `#A8A29E` 改為 `#78716C`

**步驟 1-B** — 修改 `styles/components.css`
- `.icon-btn` 寬高從 40px → 44px
- `.stat-label` 從 `var(--text-xs)` 改為 `11px`
- `.chart-label`（位於 `views.css` 底部 SVG 區段）從 `10px` 改為 `11px`
- `.drawer-nav-item.active` 加 `border-left: 3px solid var(--accent); padding-left: calc(var(--space-4) - 3px)`
- 新增 `.drawer-header-gradient`：橙色漸層樣式（供 Phase 2 使用）
- 新增 `.nav-quick` class（供 Phase 3 使用）
- 新增 `.drawer-toggle-row` / `.drawer-toggle` toggle switch 樣式

### Phase 2：Drawer 導覽改版

**步驟 2-A** — 修改 `ui/drawerNav.js`
- `drawer-header` 的 innerHTML 套用橙色漸層：加 logo wrap div + App 名稱 + 副標題
- 主題切換按鈕改為 toggle switch HTML（`#drawer-theme-toggle`）
- 監聽 toggle click 觸發 `toggleTheme()`，並根據目前 theme 更新 toggle 狀態

### Phase 3：Dashboard 大改版

**步驟 3-A** — 修改 `features/dashboard/dashboard.view.js`
- 在 render 頂部新增全局費用 Banner：對所有寵物 `getMonthlyTotal(pet.id, ym)` 的總和，套用 `.summary-banner`
- 移除 `buildPetCard()` 底部的「最近費用」嵌入區塊（`recentExpenses` 段落）
- 改為頁面底部新增獨立「最近費用」section：`listRecent(null, 5)`（跨所有寵物），使用 `.expense-item` 格式
- 快速連結列 inline style 改用 `.nav-quick` class
- 頁面標題改為 `🐾 寵物紀錄`（#page-title 初始值 index.html 同步更新）

### Phase 4：費用類別圓餅圖

**步驟 4-A** — 修改 `features/expenses/expenses.view.js`
- 在 `renderBanner()` 之後、`renderList()` 之前插入 `renderPieChart(chartWrap, records)` 呼叫
- 新增 `renderPieChart(container, records)` 函式：
  - 取本月費用（與 banner 相同的 `ym` 篩選）
  - 依 `category` 分組加總，過濾金額為 0 的類別
  - 使用純 SVG（`viewBox="0 0 200 200"`）繪製圓餅圖
  - 圓餅圖演算法：累積角度法（`startAngle += slice` 逐段繪製 `arc path`）
  - 配色取 8 個固定 CSS 色票（`--pie-food`、`--pie-medical` 等，定義於 `tokens.css`）
  - 下方附 Legend：類別 icon + 名稱 + 金額 + 百分比，使用 `.pie-legend-item` class
  - 若本月無費用則不顯示（`return` 空）
  - 容器使用 `.pie-chart-wrap` class

**步驟 4-B** — 修改 `styles/tokens.css`
- 新增 8 個圓餅圖色票變數（亮色 & 暗色模式均保持清晰可辨）：
  ```css
  --pie-food:      #F97316;  /* 飲食 — 主題橙 */
  --pie-medical:   #EF4444;  /* 醫療 — 紅 */
  --pie-grooming:  #8B5CF6;  /* 美容 — 紫 */
  --pie-supplies:  #3B82F6;  /* 用品 — 藍 */
  --pie-training:  #10B981;  /* 訓練 — 綠 */
  --pie-travel:    #F59E0B;  /* 交通 — 黃 */
  --pie-insurance: #6366F1;  /* 保險 — 靛 */
  --pie-other:     #9CA3AF;  /* 其他 — 灰 */
  ```

**步驟 4-C** — 修改 `styles/views.css`
- 新增 `.pie-chart-wrap`：白色卡片、padding `var(--space-4)`、`margin-bottom var(--space-3)`
- 新增 `.pie-chart-wrap h3`：section title 樣式
- 新增 `.pie-legend`：`display:grid; grid-template-columns: 1fr 1fr; gap: var(--space-2); margin-top: var(--space-3)`
- 新增 `.pie-legend-item`：`display:flex; align-items:center; gap:var(--space-2); font-size:var(--text-sm)`
- 新增 `.pie-legend-dot`：`width:10px; height:10px; border-radius:50%; flex-shrink:0`
- 新增 `.pie-legend-pct`：`margin-left:auto; color:var(--text-2); font-size:var(--text-xs)`

---

## 測試策略

改版完成後的手動驗證清單：

- [ ] Dashboard 顯示所有寵物本月支出加總 Banner
- [ ] Dashboard 底部費用列表正確顯示（非嵌入 pet card）
- [ ] 抽屜開啟後 header 呈現橙色漸層
- [ ] Active 導覽項目有左側橙色指示條
- [ ] 深色模式 toggle 可正確切換，且狀態顯示正確
- [ ] icon-btn（☰ / 🌙）觸碰區域為 44×44px
- [ ] 暗色模式下所有改動樣式正常（tokens 中有 dark override 的需確認）
- [ ] 無寵物時的 empty state 未受影響
- [ ] 無費用資料時底部費用 section 不顯示（或顯示空狀態）
- [ ] 費用頁圓餅圖在有資料時正確顯示各類別切片
- [ ] 圓餅圖 Legend 百分比加總為 100%
- [ ] 切換寵物後圓餅圖資料即時更新
- [ ] 無本月費用時圓餅圖區塊不顯示
- [ ] 暗色模式下圓餅圖色票仍清晰可辨

---

## 完成標準

- 所有 🔴 高優先項目完成且視覺正確
- `--text-3` 對白底對比 ≥ 4.5:1（可用 [WebAIM 對比度檢查器](https://webaim.org/resources/contrastchecker/) 驗證）
- 抽屜、Dashboard、icon-btn 三處改版在亮色 & 暗色模式均正常
- 沒有引入新的 inline style（現有的 inline style 只改不增）
- 未破壞現有功能（費用、體重、就醫、計算器頁面正常）
