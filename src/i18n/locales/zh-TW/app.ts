import type { Catalog } from '../catalog';
import type { app as en } from '../en/app';

export const app: Catalog<typeof en> = {
  'app.menu.about': (p) => `關於 ${p.name}`,
  'app.menu.documentation': '說明文件',
  'app.menu.reportIssue': '回報問題',
  'app.menu.devInstance': (p) => `開發實例：${p.name}`,
  'app.settings.language.label': '語言',
  'app.settings.language.row': '介面語言',
  'app.settings.language.description': '變更後視窗會重新載入，執行中的終端機不受影響。',
  'app.settings.language.choose': '選擇語言',
  'app.settings.language.system': '跟隨系統',
  'app.settings.language.en': 'English',
  'app.settings.language.zhTW': '繁體中文',
};
