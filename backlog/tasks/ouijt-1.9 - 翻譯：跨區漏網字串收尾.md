---
id: OUIJT-1.9
title: 翻譯：跨區漏網字串收尾
status: Done
assignee: []
created_date: '2026-11-27T00:26:00Z'
updated_date: '2026-11-27T00:37:00Z'
labels:
  - i18n
dependencies: []
parent_task_id: OUIJT-1
ordinal: 10000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
各區翻譯回報的範圍外字串：SANDBOX_LABELS、diffSource.describeDiffComparison、diffAnchor、github/reviewRules、services/askRun 通知、DiffComparisonPicker 的 never/just now、SidebarToggle 覆寫標籤、analysisStore 錯誤、RiskSection 殘留、src/github 與 src/linear 回傳給 toast 的錯誤、clone 進度文字。
<!-- SECTION:DESCRIPTION:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
npm run check 與 npx vitest run（1362 passed）通過；zh-TW 以 dev DB 啟動實機確認首頁與側欄。
<!-- SECTION:NOTES:END -->
