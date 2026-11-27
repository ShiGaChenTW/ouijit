---
id: OUIJT-1
title: 介面繁體中文化（i18n）
status: In Progress
assignee: []
created_date: '2026-11-27T00:10:00Z'
updated_date: '2026-11-27T00:37:00Z'
labels:
  - i18n
dependencies: []
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
讓 Ouijit 介面可切換為繁體中文（zh-TW），英文仍為預設。不加第三方套件，自寫型別安全的 t()；字串依區域拆檔於 src/i18n/locales/{en,zh-TW}/<area>.ts。用語依 doc「zh-TW 用語表」。範圍外：CLI 輸出、website、發版說明（WhatsNew 內容）、agent 互動內容。
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 設定可選 跟隨系統/English/繁體中文，切換後選單與視窗即時更新
- [x] #2 系統語系為 zh-Hant/zh-TW/zh-HK/zh-MO 且設定為跟隨系統時顯示繁中
- [x] #3 npm run check 與 npm test 通過
<!-- AC:END -->
