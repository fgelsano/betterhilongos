import { expect, open, test } from '../test-config';
import { breadcrumb } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Admin Error Log', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/admin/errors');
    await expect(
      page.getByRole('heading', { name: 'Parse Errors' })
    ).toBeVisible();
  });

  test('error log page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('error log displays error cards', async ({ page }) => {
    const card = page.getByRole('article').filter({ hasText: '2025-02' });
    await expect(card).toContainText('SampleError');
    await expect(card).toContainText('Sample parse failure');
    await expect(card.getByRole('button', { name: 'Retry' })).toBeEnabled();
  });

  test('error log can be filtered by stage', async ({ page }) => {
    const stage = page.getByRole('combobox', { name: 'Stage' });
    const request = page.waitForRequest(/\/api\/admin\/errors\?.*parse/);
    await stage.selectOption('parse');
    await request;
    await expect(stage).toHaveValue('parse');
  });

  test('error log refresh button loads the log again', async ({ page }) => {
    const request = page.waitForRequest(/\/api\/admin\/errors/);
    await page.getByRole('button', { name: 'Refresh' }).click();
    await request;
  });

  test('error log has navigation back to dashboard', async ({ page }) => {
    await breadcrumb(page).getByRole('link', { name: 'Admin' }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });
});
