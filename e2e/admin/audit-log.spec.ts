import { expect, open, test } from '../test-config';
import { breadcrumb } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Admin Audit Log', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/admin/audit-logs');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Audit Logs' })
    ).toBeVisible();
  });

  test('audit log page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('audit log displays log entries', async ({ page }) => {
    const entry = page.getByRole('row', { name: /create_document/ });
    await expect(entry).toContainText('sample-admin');
    await expect(entry).toContainText('sample-document');
    await expect(page.getByText('Showing 1-1 of 1')).toBeVisible();
  });

  test('audit log sends the filters to the server', async ({ page }) => {
    const request = page.waitForRequest(
      item =>
        item.url().includes('/api/admin/audit-logs') &&
        item.url().includes('update_person')
    );
    await page.getByPlaceholder('e.g. create_document').fill('update_person');
    await request;
  });

  test('audit log refresh button loads the log again', async ({ page }) => {
    const request = page.waitForRequest(/\/api\/admin\/audit-logs/);
    await page.getByRole('button', { name: 'Refresh', exact: true }).click();
    await request;
  });

  test('audit log has navigation back to dashboard', async ({ page }) => {
    await breadcrumb(page).getByRole('link', { name: 'Admin' }).click();
    await expect(page).toHaveURL(/\/admin$/);
  });
});

test('audit log shows a message when there are no entries', async ({
  page,
}) => {
  await page.route('**/api/admin/audit-logs*', route =>
    route.fulfill({
      json: {
        logs: [],
        pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
      },
    })
  );
  await open(page, '/admin/audit-logs');
  await expect(page.getByText(/no audit logs/i).first()).toBeVisible();
});
