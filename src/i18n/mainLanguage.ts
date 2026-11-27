import { app, ipcMain } from 'electron';
import { getGlobalSetting } from '../db';
import {
  getLanguage,
  LANGUAGE_SETTING_KEY,
  parseLanguagePreference,
  resolveLanguage,
  setLanguage,
  type Language,
} from '.';
import { LANGUAGE_CHANNEL } from './channel';

// e2e specs assert English text, so the runner's OS language must not leak in.
function systemLanguages(): readonly string[] {
  return process.env.OUIJIT_E2E === '1' ? ['en-US'] : app.getPreferredSystemLanguages();
}

export async function applyLanguageSetting(): Promise<Language> {
  const preference = parseLanguagePreference(await getGlobalSetting(LANGUAGE_SETTING_KEY));
  const language = resolveLanguage(preference, systemLanguages());
  setLanguage(language);
  return language;
}

/**
 * The preload reads this with sendSync so the renderer can mount in the same
 * tick: main pushes events on did-finish-load and they are lost if no listener
 * is registered by then. It has to be served before the first window loads, or
 * that sendSync blocks the renderer forever.
 */
export function serveLanguage(): void {
  ipcMain.on(LANGUAGE_CHANNEL, (event) => {
    event.returnValue = getLanguage();
  });
}
