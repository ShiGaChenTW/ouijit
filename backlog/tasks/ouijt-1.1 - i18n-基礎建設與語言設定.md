---
id: OUIJT-1.1
title: i18n 基礎建設與語言設定
status: In Progress
assignee: []
created_date: '2026-11-27T00:10:00Z'
updated_date: '2026-11-27T00:37:00Z'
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
- [ ] #3 切換語言後選單與視窗更新
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
已驗證：typecheck 強制 zh-TW 對齊、src/__tests__/i18n.test.ts、啟動時 ui:language=zh-TW 生效（html lang=zh-TW）。未驗證：在設定頁切換語言後選單重建與視窗重載的實機操作。
<!-- SECTION:NOTES:END -->
