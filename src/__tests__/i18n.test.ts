import { afterEach, describe, expect, it } from 'vitest';
import { parseLanguagePreference, resolveLanguage, setLanguage, t } from '../i18n';

afterEach(() => setLanguage('en'));

describe('interface language', () => {
  it('follows an explicit preference, else the first system language with a catalog', () => {
    expect(resolveLanguage('zh-TW', ['en-US'])).toBe('zh-TW');
    expect(resolveLanguage('en', ['zh-Hant-TW'])).toBe('en');

    expect(resolveLanguage('system', ['zh-TW'])).toBe('zh-TW');
    expect(resolveLanguage('system', ['zh-HK'])).toBe('zh-TW');
    expect(resolveLanguage('system', ['zh-Hant'])).toBe('zh-TW');
    expect(resolveLanguage('system', ['ja-JP', 'zh-Hant-TW', 'en-US'])).toBe('zh-TW');
    expect(resolveLanguage('system', ['en-GB', 'zh-TW'])).toBe('en');
    expect(resolveLanguage('system', ['zh-CN'])).toBe('en');
    expect(resolveLanguage('system', ['not a locale', 'zh-MO'])).toBe('zh-TW');
    expect(resolveLanguage('system', [])).toBe('en');

    expect(parseLanguagePreference('zh-TW')).toBe('zh-TW');
    expect(parseLanguagePreference(undefined)).toBe('system');
    expect(parseLanguagePreference('fr')).toBe('system');
  });

  it('translates plain and parameterised messages in the current language', () => {
    expect(t('app.menu.documentation')).toBe('Documentation');
    expect(t('app.menu.about', { name: 'Ouijit' })).toBe('About Ouijit');

    setLanguage('zh-TW');
    expect(t('app.menu.documentation')).toBe('說明文件');
    expect(t('app.menu.about', { name: 'Ouijit' })).toBe('關於 Ouijit');
  });
});
