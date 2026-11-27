import { test, expect } from './fixtures';
import type { ElectronApplication, Page } from '@playwright/test';

async function openAppSettings(page: Page): Promise<void> {
  await page.evaluate(() =>
    (window as unknown as { __appStore: { getState: () => any } }).__appStore
      .getState()
      .select({ kind: 'app-settings' }),
  );
}

function helpMenuLabels(electronApp: ElectronApplication): Promise<string[]> {
  return electronApp.evaluate(({ Menu }) => {
    const help = Menu.getApplicationMenu()?.items.find((item) => item.role === 'help');
    return (help?.submenu?.items ?? []).map((item) => item.label);
  });
}

async function chooseLanguage(page: Page, row: string, option: string): Promise<void> {
  await page.locator('div.flex.items-center', { hasText: row }).getByRole('button').click();
  await Promise.all([page.waitForEvent('load'), page.getByRole('option', { name: option }).click()]);
}

test('language: switching to 繁體中文 and back reloads the window and rebuilds the menu', async ({
  appPage,
  electronApp,
}) => {
  await openAppSettings(appPage);
  await expect(appPage.getByRole('heading', { name: 'App Settings' })).toBeVisible();
  expect(await helpMenuLabels(electronApp)).toContain('Documentation');

  await chooseLanguage(appPage, 'Interface language', '繁體中文');

  await expect(appPage.locator('html')).toHaveAttribute('lang', 'zh-TW');
  await expect.poll(() => helpMenuLabels(electronApp)).toContain('說明文件');
  expect(await appPage.evaluate(() => window.api.globalSettings.get('ui:language'))).toBe('zh-TW');
  await openAppSettings(appPage);
  await expect(appPage.getByRole('heading', { name: 'App 設定' })).toBeVisible();

  await chooseLanguage(appPage, '介面語言', 'English');

  await expect(appPage.locator('html')).toHaveAttribute('lang', 'en');
  await expect.poll(() => helpMenuLabels(electronApp)).toContain('Documentation');
  await openAppSettings(appPage);
  await expect(appPage.getByRole('heading', { name: 'App Settings' })).toBeVisible();
});
