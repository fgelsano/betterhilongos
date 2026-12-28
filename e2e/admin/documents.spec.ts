import { expect, open, test } from '../test-config';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Admin Documents Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/admin/documents');
    await expect(
      page.getByRole('heading', { name: 'Documents Management' })
    ).toBeVisible();
  });

  test('documents page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('documents page displays document table', async ({ page }) => {
    const row = page.getByRole('row', { name: /2025-01/ });
    await expect(row).toContainText('Sample ordinance');
    await expect(row.getByRole('link', { name: 'View PDF' })).toHaveAttribute(
      'href',
      'https://example.com/sample.pdf'
    );
  });

  test('documents page sends the filters to the server', async ({ page }) => {
    const request = page.waitForRequest(
      /\/api\/admin\/documents\?.*type=resolution/
    );
    await page
      .getByRole('combobox', { name: 'Document type' })
      .selectOption('resolution');
    await request;
  });
});
