# 寵物紀錄 App UX 改善

## Problem

家庭自用的寵物紀錄 PWA 目前有三個可觀察到的使用障礙：就醫照片無法放大導致診間查資料失敗、費用與體重列表沒有可點擊的視覺提示讓用戶誤以為是靜態清單、飼料計算器入口藏在首頁快捷鈕而非固定導覽列。這些問題讓家中非主要使用者（老婆）無法獨立操作，也讓最核心的診間查資料場景失效。

## Evidence

- 帶狗回診時獸醫詢問 X 光影像，使用者拿出手機找了近兩分鐘仍無法清楚查看縮圖，最終失去使用該功能的信心（直接觀察，2026-06）
- 家中第二使用者表示「看不懂要從哪裡找」，大多數時候放棄自行操作（使用者訪談，直接引述）
- 費用與體重列表因外觀與靜態清單無異，使用者未發現可點擊編輯（使用者行為觀察）

## Users

- **Primary**：寵物主人（家庭情境），每週 2-3 次記錄體重/費用/就醫，診間需快速查閱照片與數據
- **Secondary**：同住家人，偶爾查閱但對 App 操作不熟悉，需要自明性更高的介面
- **Not for**：獸醫診所端使用者、多人協作場景、公開分享功能

## Hypothesis

我們相信**左側滑出抽屜導覽 + 照片全螢幕放大 + 列表可點擊視覺提示**能讓每次查閱寵物資料的完成時間縮短至 30 秒內，並讓家中第二使用者能在不詢問的情況下獨立找到所需功能。我們將在家庭實際使用 2 週後，觀察「老婆是否能獨立使用」作為定性驗證標準。

## Success Metrics

| Metric | Target | How measured |
|--------|--------|--------------|
| 照片查閱成功率（診間場景） | 從縮圖到全螢幕 < 2 tap，10 秒內完成 | 手動測試 |
| 第二使用者自主操作率 | 能獨立完成「查體重」「查費用」不需詢問 | 家庭使用觀察 2 週 |
| 計算器使用頻率 | 從首頁快捷鈕改為導覽列後，每週使用次數不下降 | 主觀觀察 |

## Scope

**MVP** — 三項改善同步實作，缺一不可（照片無法放大是最痛點，但抽屜導覽是前提結構，列表提示是基礎信任感）：

1. 底部導覽列 → 左側滑出抽屜（含飼料計算器入口）
2. 費用、體重、就醫列表加「›」可點擊箭頭提示
3. 就醫照片點擊後全螢幕放大（支援關閉、多張切換）

**Out of scope**

- AI 自動識別收據 — 需要後端 OCR API，超出 PWA 純前端範圍，延後
- 雲端同步 / 多裝置同步 — 架構複雜度高，目前純 IndexedDB 本機儲存已滿足家庭使用
- 照片 pinch-to-zoom — 行動端手勢實作需額外處理，v1 先做單純全螢幕即可
- 推播通知（疫苗/驅蟲提醒）— 非本次 UX 痛點

## Delivery Milestones

| # | Milestone | Outcome | Status | Plan |
|---|-----------|---------|--------|------|
| 1 | 左側抽屜導覽 | 用戶以漢堡選單取代底部 tab 切換頁面，計算器在抽屜內可達 | in-progress | `.claude/plans/pet-app-ux-improvements.plan.md` |
| 2 | 列表可點擊提示 | 費用、體重、就醫三個列表右側顯示 › 箭頭，使用者知道可點擊 | in-progress | `.claude/plans/pet-app-ux-improvements.plan.md` |
| 3 | 照片全螢幕放大 | 就醫照片縮圖點擊後進入全螢幕 overlay，支援多張左右切換與關閉 | in-progress | `.claude/plans/pet-app-ux-improvements.plan.md` |

## Open Questions

- [ ] 抽屜開啟時，底部的 iOS home indicator 區域是否需要 safe-area 補白？
- [ ] 全螢幕照片 overlay 是否需要支援分享（share sheet）？

## Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Service Worker 快取導致改版後舊版仍運行 | High | Medium | 更新 sw.js ASSETS 版本號，改版時強制 skipWaiting |
| 抽屜動畫在低階 Android 上卡頓 | Low | Low | 使用 CSS transform 而非 left/width 動畫 |
| 照片 Blob URL revoke 時機不對導致記憶體洩漏 | Medium | Low | 關閉 overlay 時立即 URL.revokeObjectURL |

---
*Status: DRAFT — requirements only. Implementation planning pending via /plan.*
