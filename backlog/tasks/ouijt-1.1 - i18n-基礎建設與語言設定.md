---
id: OUIJT-1.1
title: i18n 基礎建設與語言設定
status: Done
assignee: []
created_date: '2026-11-27T00:10:00Z'
updated_date: '2026-11-27T01:27:00Z'
labels:
  - i18n
dependencies: []
parent_task_id: OUIJT-1
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/i18n：t()、語言解析（設定 ui:language + 系統語系）、依區域拆檔的 en / zh-TW 字串檔（en 為唯一來源，zh-TW 型別強制對齊）。main 啟動時設定語言；renderer 首次 render 前設定語言；App Settings 加語言選項，切換後 main 重建選單、renderer 重新載入。應用程式選單字串翻譯。
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 缺翻譯或參數型別錯誤會讓 typecheck 失敗
- [x] #2 語言解析與帶參數翻譯有單元測試
- [x] #3 切換語言後選單與視窗更新
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
已驗證：e2e/language.test.ts 在真實 Electron 視窗切換 English→繁體中文→English，確認 html lang、說明選單、App 設定標題與 ui:language。驗證中修正兩個問題：file:// 打包版 renderer 的 location.reload() 被 will-navigate 擋下（改由 main 呼叫 webContents.reload()）；非同步取語言延後 mount 導致 did-finish-load 推送遺失（改為 preload sendSync 同步取得）。e2e 模式固定系統語言為 en-US，避免執行機器的系統語系讓英文 e2e 斷言失敗。驗證指令：node e2e/build.mjs && npx playwright test --config e2e/playwright.config.ts（18 passed）
<!-- SECTION:NOTES:END -->
