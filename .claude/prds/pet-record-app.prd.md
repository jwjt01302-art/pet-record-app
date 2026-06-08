# 寵物紀錄 App

## Problem
個人寵物飼主需要在多個場合記錄寵物相關資訊（費用、體重、就醫），但目前市面上的 App 廣告過多、功能不符需求，導致飼主乾脆放棄記錄，造成資訊散落、難以追蹤與回顧。

## Evidence
- Assumption — 飼主本人目前完全沒有記錄習慣；驗證點為安裝後 30 天內是否持續記錄（每週至少一筆）。
- 現有 App 主因：廣告過多、缺少特定功能（如整合飼料熱量計算）。

## Users
- **Primary**: 個人寵物飼主（單人使用，自己的 Android 或 iOS 手機），目前以自用為主。
- **Future**: 家庭成員共同管理（需雲端同步，列入 Phase 2）。
- **Not for**: 獸醫機構、寵物店業者、社群分享需求的用戶。

## Hypothesis
We believe **一個無廣告、功能專注的寵物紀錄 PWA App** will **讓飼主願意持續記錄寵物的費用、體重與就醫資訊** for **個人寵物飼主**.
We'll know we're right when **使用者安裝後 30 天內，每週至少主動記錄一筆資料**.

## Success Metrics
| Metric | Target | How measured |
|---|---|---|
| 功能完整性 | 6 個核心功能全數可用 | 手動測試 |
| 首次使用完成率 | 能成功新增寵物並記錄一筆費用 | 手動測試 |
| 冷啟動速度 | < 2 秒 | 手機實測 |
| 離線可用 | 全部畫面離線可開啟 | Service Worker 驗證 |

## Scope
**MVP（第一版）**
- 寵物基本資料管理（新增/編輯/刪除，支援多隻寵物，含大頭照）
- 費用紀錄（分類、金額、日期、備註）
- 體重紀錄（歷史趨勢折線圖）
- 就醫紀錄（文字、日期、多張照片上傳）
- 儀表盤（彙整所有寵物摘要資訊）
- 整合現有飼料熱量計算器（從 `寵物飼料計算器 v2` 提取核心邏輯）
- 本機儲存（IndexedDB），無需帳號、無需網路

**Out of scope**
- OCR 收據自動辨識 — 技術複雜度高，留 Phase 2
- 雲端同步 / Google Drive — 先驗證本地體驗，留 Phase 2
- 多用戶共管 — 依雲端同步功能而定，留 Phase 2
- 社群分享功能 — 超出個人紀錄範疇
- 多語言 — 目前繁體中文即可
- 獸醫預約推播通知 — 留後續評估
- 上架 App Store / Google Play — Phase 2 以後

## Delivery Milestones
| # | Milestone | Outcome | Status | Plan |
|---|---|---|---|---|
| 1 | 寵物資料模組 | 可新增/編輯/刪除寵物，含大頭照，資料本機持久化 | pending | — |
| 2 | 費用紀錄模組 | 可記錄費用、依類別與日期篩選 | pending | — |
| 3 | 體重紀錄模組 | 可記錄體重，含歷史趨勢折線圖 | pending | — |
| 4 | 就醫紀錄模組 | 可新增就醫記錄並附多張照片 | pending | — |
| 5 | 儀表盤 | 彙整顯示每隻寵物摘要（最新體重、本月費用、最近就醫） | pending | — |
| 6 | 飼料計算器整合 | 現有計算器移植並嵌入 App，結果一致 | pending | — |
| 7 | Phase 2：OCR + 雲端同步 | 收據辨識、Google Drive 備份 | pending | — |

## Open Questions
- [ ] 費用分類清單：系統預設 vs 用戶自定義（MVP 先用預設清單）
- [ ] 多隻寵物切換 UI：底部 Tab vs 首頁列表（MVP 採首頁列表進入個別寵物）
- [ ] Phase 2 OCR API 選型：Google Vision、GPT-4V 或其他
- [ ] iOS 長期儲存配額：Safari 的 IndexedDB 可能被清除，是否 MVP 就需要匯出備份

## Risks
| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| 照片大量佔用手機儲存 | 中 | 中 | 上傳時 canvas 壓縮，長邊 ≤ 1280px |
| iOS PWA 功能受限（通知、儲存配額） | 高 | 中 | MVP 接受此限制，Phase 2 評估 Capacitor 封裝 |
| 本機資料遺失（換機/誤刪） | 高 | 高 | Phase 2 雲端備份；Phase 1 提供匯出 JSON 功能（TODO） |
| 計算器邏輯提取出現回歸 | 低 | 中 | 純函式單元測試，對比 v2 手算結果驗證 |

---
*Status: DRAFT — requirements only. Implementation planning complete.*
*Tech stack: HTML + CSS + Vanilla JS (ES Modules) + IndexedDB PWA*
*Project path: d:\AI-CLAUDE\寵物紀錄app\*
