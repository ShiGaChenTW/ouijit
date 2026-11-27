import type { Catalog } from './locales/catalog';
import { en } from './locales/en';
import { zhTW } from './locales/zh-TW';

export const LANGUAGES = ['en', 'zh-TW'] as const;
export type Language = (typeof LANGUAGES)[number];
export type LanguagePreference = Language | 'system';

export const LANGUAGE_SETTING_KEY = 'ui:language';

type Messages = typeof en;
export type MessageKey = keyof Messages;
type Params<K extends MessageKey> = Messages[K] extends (params: infer P) => string ? [params: P] : [];

const catalogs: Record<Language, Catalog<Messages>> = { en, 'zh-TW': zhTW };

let current: Language = 'en';

export function setLanguage(language: Language): void {
  current = language;
}

export function getLanguage(): Language {
  return current;
}

export function t<K extends MessageKey>(key: K, ...params: Params<K>): string {
  const message: string | ((params: unknown) => string) = catalogs[current][key];
  return typeof message === 'function' ? message(params[0]) : message;
}

export function parseLanguagePreference(value: string | undefined): LanguagePreference {
  return (LANGUAGES as readonly string[]).includes(value ?? '') ? (value as Language) : 'system';
}

/**
 * Walks the OS's ordered preference list to the first language there is a
 * catalog for. Traditional Chinese is identified by script: `zh-Hant` carries
 * no region, and a region alone (`zh-SG`, `zh-MY`) can go either way.
 */
export function resolveLanguage(preference: LanguagePreference, systemLocales: readonly string[]): Language {
  if (preference !== 'system') return preference;
  for (const tag of systemLocales) {
    const locale = maximize(tag);
    if (!locale) continue;
    if (locale.language === 'zh' && locale.script === 'Hant') return 'zh-TW';
    if (locale.language === 'en') return 'en';
  }
  return 'en';
}

function maximize(tag: string): Intl.Locale | undefined {
  try {
    return new Intl.Locale(tag).maximize();
  } catch {
    return undefined;
  }
}
