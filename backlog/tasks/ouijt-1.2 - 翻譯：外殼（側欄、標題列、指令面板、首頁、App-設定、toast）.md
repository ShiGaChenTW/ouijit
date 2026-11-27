---
id: OUIJT-1.2
title: 翻譯：外殼（側欄、標題列、指令面板、首頁、App 設定、toast）
status: Done
assignee: []
created_date: '2026-11-27T00:10:00Z'
updated_date: '2026-11-27T00:37:00Z'
labels:
  - i18n
dependencies: []
parent_task_id: OUIJT-1
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
src/components 根目錄元件、sidebar/、palette/、ui/、common/、navigation.ts、projectSources.tsx，以及 stores/ 內的 toast 與標籤字串。
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
npm run check 與 npx vitest run（1362 passed）通過；zh-TW 以 dev DB 啟動實機確認首頁與側欄。
<!-- SECTION:NOTES:END -->
