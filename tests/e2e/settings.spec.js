import { test, expect, row, nextRpc } from './fixtures.js';

const openSettings = async (page, section) => {
  await page.getByRole('button', { name: 'Settings' }).click();
  if (section) {
    await page.getByRole('button', { name: section, exact: true }).click();
  }
  return page.getByRole('dialog');
};

test('saves torrent and speed settings to the daemon', async ({ page }) => {
  let dialog = await openSettings(page);
  await dialog.getByText('Start when added').click();
  let set = nextRpc(page, 'session-set');
  await dialog.getByRole('button', { name: 'Save settings' }).click();
  expect((await set).arguments).toHaveProperty('start-added-torrents', true);

  await page.keyboard.press('Escape');
  dialog = await openSettings(page, 'Speed');
  set = nextRpc(page, 'session-set');
  await dialog.getByRole('button', { name: 'Save settings' }).click();
  expect((await set).arguments).toHaveProperty('speed-limit-up-enabled', true);
});

test('hides a column from the user interface settings', async ({ page }) => {
  await expect(page.locator('thead th', { hasText: 'ETA' })).toHaveCount(1);
  const dialog = await openSettings(page, 'User Interface');
  await dialog
    .locator('.column', { hasText: 'ETA' })
    .getByText('Enabled')
    .click();
  await dialog.getByRole('button', { name: 'Save settings' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('thead th', { hasText: 'ETA' })).toHaveCount(0);
});

test('switches the color palette and keeps it after a reload', async ({
  page,
}) => {
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-palette', 'twilight');
  const dialog = await openSettings(page, 'User Interface');
  await dialog.getByText('Lagoon', { exact: true }).click();
  await expect(dialog.getByRole('radio', { name: 'Lagoon' })).toBeChecked();
  // Nothing changes until the settings are saved
  await expect(html).toHaveAttribute('data-palette', 'twilight');
  await dialog.getByRole('button', { name: 'Save settings' }).click();
  await expect(html).toHaveAttribute('data-palette', 'lagoon');
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    '#499E99'
  );
  await page.reload();
  await expect(html).toHaveAttribute('data-palette', 'lagoon');
});

test('labels dialog starts from the existing labels', async ({ page }) => {
  await row(page, 'Sintel (2010) 1080p').click({ button: 'right' });
  await page.getByRole('menuitem', { name: 'Set labels…' }).click();
  await expect(page.getByPlaceholder('Enter labels')).toHaveValue('open-movie');
});
