---
id: OUIJT-1.8
title: 翻譯：main process 訊息、日期與複數
status: Done
assignee: []
created_date: '2026-11-27T00:10:00Z'
updated_date: '2026-11-27T00:37:00Z'
labels:
  - i18n
dependencies: []
parent_task_id: OUIJT-1
ordinal: 9000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
main.ts 原生對話框、utils/notifications、會顯示給使用者的錯誤訊息（ipc handlers 回傳的 error 字串）、utils/formatDate 相對時間、寫死 en-US 的日期格式、英文複數拼接。
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
npm run check 與 npx vitest run（1362 passed）通過；zh-TW 以 dev DB 啟動實機確認首頁與側欄。
<!-- SECTION:NOTES:END -->
