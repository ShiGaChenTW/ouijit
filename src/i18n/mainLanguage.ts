import { app } from 'electron';
import { getGlobalSetting } from '../db';
import { LANGUAGE_SETTING_KEY, parseLanguagePreference, resolveLanguage, setLanguage, type Language } from '.';

export async function applyLanguageSetting(): Promise<Language> {
  const preference = parseLanguagePreference(await getGlobalSetting(LANGUAGE_SETTING_KEY));
  const language = resolveLanguage(preference, app.getPreferredSystemLanguages());
  setLanguage(language);
  return language;
}
