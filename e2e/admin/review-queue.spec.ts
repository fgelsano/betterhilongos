import { expect, open, test } from '../test-config';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Admin Review Queue Page', () => {
  test('review queue page uses Kapwa semantic tokens', async ({ page }) => {
    await open(page, '/admin/review-queue');
    await expect(
      page.getByRole('heading', { level: 2, name: 'Review Queue' })
    ).toBeVisible();
    await assertKapwaTokens(page);
  });

  test('review queue page lists the items to review', async ({ page }) => {
    await open(page, '/admin/review-queue');
    const item = page
      .getByRole('article')
      .filter({ hasText: 'Sample item needing review' });
    await expect(item).toContainText('Sample ordinance');
    await expect(
      item.getByRole('button', { name: 'Start Review' })
    ).toBeEnabled();

    await item.getByRole('button', { name: 'Select item' }).click();
    await expect(
      item.getByRole('button', { name: 'Select item' })
    ).toHaveAttribute('aria-pressed', 'true');
  });

  test('review queue page shows empty state when no items', async ({
    page,
  }) => {
    await page.route('**/api/admin/review-queue*', route =>
      route.fulfill({
        json: {
          items: [],
          pagination: { total: 0, limit: 50, offset: 0, has_more: false },
        },
      })
    );
    await open(page, '/admin/review-queue');
    await expect(page.getByText(/no items/i).first()).toBeVisible();
  });
});
