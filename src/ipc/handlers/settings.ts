import { BrowserWindow } from 'electron';
import { typedHandle } from '../helpers';
import { getGlobalSetting, setGlobalSetting } from '../../db';
import { WINDOW_BACKGROUND_KEY, isWindowBackgroundColor } from '../../theme/themes';
import { LANGUAGE_SETTING_KEY } from '../../i18n';
import { applyLanguageSetting } from '../../i18n/mainLanguage';
import { rebuildAppMenu } from '../../appMenu';

export function isAllowedKey(key: string): boolean {
  return (
    key === 'lastActiveView' ||
    key === 'disableUpdates' ||
    key === 'disableReadyAudio' ||
    key === 'hasSeenWelcome' ||
    key.startsWith('canvas:') ||
    key.startsWith('experimental:') ||
    key.startsWith('terminal:') ||
    key.startsWith('lastSession:') ||
    key.startsWith('ui:') ||
    key.startsWith('worktree:') ||
    key.startsWith('onboarding:') ||
    key.startsWith('defaultSandbox:') ||
    key.startsWith('runnerSandbox:') ||
    key.startsWith('sandboxCliAccess:')
  );
}

/** Maximum value length (bytes) to prevent abuse */
const MAX_VALUE_LENGTH = 65536;

export function registerSettingsHandlers(): void {
  typedHandle('settings:get-global', (key) => {
    if (!isAllowedKey(key)) return undefined;
    return getGlobalSetting(key);
  });
  typedHandle('settings:set-global', async (key, value) => {
    if (!isAllowedKey(key)) return { success: false };
    if (value.length > MAX_VALUE_LENGTH) return { success: false };
    // The renderer mirrors the resolved theme background here (see
    // src/theme/themeManager.ts); repaint the native window chrome to match
    // so live resize doesn't flash the previous theme's color.
    if (key === WINDOW_BACKGROUND_KEY && isWindowBackgroundColor(value)) {
      for (const window of BrowserWindow.getAllWindows()) {
        window.setBackgroundColor(value);
      }
    }
    const result = await setGlobalSetting(key, value);
    if (key === LANGUAGE_SETTING_KEY) {
      await applyLanguageSetting();
      rebuildAppMenu();
      // A renderer-side location.reload() is a navigation, which will-navigate blocks for file:// builds.
      setImmediate(() => {
        for (const window of BrowserWindow.getAllWindows()) window.webContents.reload();
      });
    }
    return result;
  });
}
