import { expect, open, test } from '../test-config';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/admin');
    await expect(page.getByRole('heading', { name: 'Overview' })).toBeVisible();
  });

  test('admin dashboard uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  for (const { title, value, path } of [
    { title: 'Failed Parses', value: '5', path: '/admin/errors' },
    { title: 'Review Queue', value: '3', path: '/admin/review-queue' },
    { title: 'Reconcile', value: '6', path: '/admin/reconcile' },
    { title: 'Documents', value: '12', path: '/admin/documents' },
  ]) {
    test(`${title} card shows its count and opens ${path}`, async ({
      page,
    }) => {
      const card = page.locator(`#main-content a[href="${path}"]`).filter({
        has: page.getByRole('heading', { name: title, exact: true }),
      });
      await expect(card).toContainText(value);

      await card.click();
      await expect(page).toHaveURL(url => url.pathname === path);
    });
  }

  test('quick actions are links with a name', async ({ page }) => {
    await expect(
      page.getByRole('link', { name: 'View Error Log' })
    ).toHaveAttribute('href', '/admin/errors');
    await expect(
      page.getByRole('link', { name: 'Process Queue' })
    ).toHaveAttribute('href', '/admin/review-queue');
  });
});

test('admin pages ask visitors to sign in', async ({ page }) => {
  await page.route('**/api/admin/auth/session', route =>
    route.fulfill({ json: { authenticated: false } })
  );
  await page.goto('/admin');
  await expect(
    page
      .getByRole('button', { name: /github/i })
      .or(page.getByRole('link', { name: /sign in|log in/i }))
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Overview' })).toBeHidden();
});
