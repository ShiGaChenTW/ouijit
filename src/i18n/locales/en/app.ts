export const app = {
  'app.menu.about': (p: { name: string }) => `About ${p.name}`,
  'app.menu.documentation': 'Documentation',
  'app.menu.reportIssue': 'Report an Issue',
  'app.menu.devInstance': (p: { name: string }) => `Dev instance: ${p.name}`,
  'app.settings.language.label': 'Language',
  'app.settings.language.row': 'Interface language',
  'app.settings.language.description': 'The window reloads to apply the change. Running terminals keep going.',
  'app.settings.language.choose': 'Choose language',
  'app.settings.language.system': 'System',
  'app.settings.language.en': 'English',
  'app.settings.language.zhTW': '繁體中文',
};
