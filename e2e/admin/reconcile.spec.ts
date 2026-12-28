import { expect, open, test } from '../test-config';
import { breadcrumb } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Admin Reconcile', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/admin/reconcile');
    await expect(
      page.getByRole('heading', { name: 'Data Reconciliation' })
    ).toBeVisible();
  });

  test('reconcile page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('reconcile page displays conflict records', async ({ page }) => {
    await page.getByText('Sample ordinance').click();
    await expect(page.getByText('Sample title A').first()).toBeVisible();
    await expect(page.getByText('Sample title B').first()).toBeVisible();
  });

  test('conflicts can be filtered by type', async ({ page }) => {
    const type = page.getByRole('combobox', { name: 'Conflict type' });

    await type.selectOption('authors');
    await expect(page.getByText('Sample ordinance')).toBeHidden();
    await expect(
      page.getByText('No conflicts match these filters.')
    ).toBeVisible();

    await type.selectOption('title');
    await expect(page.getByText('Sample ordinance')).toBeVisible();
  });

  test('conflicts can be filtered by status', async ({ page }) => {
    const request = page.waitForRequest(
      /\/api\/admin\/reconcile\?.*status=resolved/
    );
    await page
      .getByRole('combobox', { name: 'Status' })
      .selectOption('resolved');
    await request;
  });

  test('reconcile refresh button loads the conflicts again', async ({
    page,
  }) => {
    const request = page.waitForRequest(/\/api\/admin\/reconcile/);
    await page.getByRole('button', { name: 'Refresh' }).click();
    await request;
  });

  test('reconcile page has navigation back to dashboard', async ({ page }) => {
    await breadcrumb(page).getByRole('link', { name: 'Admin' }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });
});
