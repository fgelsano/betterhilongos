import { expect, features, open, test } from '../test-config';
import { breadcrumb, expectSkipLink } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Financial Transparency Page', () => {
  test.skip(!features.financialReports, 'Financial reports are disabled');

  test.beforeEach(async ({ page }) => {
    await open(page, '/transparency/financial');
    await expect(
      page.getByRole('heading', { name: 'Financial Performance' })
    ).toBeVisible();
  });

  test('financial page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('financial page displays summary cards', async ({ page }) => {
    const summary = page.getByRole('region', {
      name: 'Financial Summary Cards',
    });
    for (const label of [
      'Total Revenue',
      'Total Expenditure',
      'Net Operating Income',
      'Treasury Balance',
    ]) {
      await expect(
        summary.getByRole('article').filter({ hasText: label })
      ).toContainText(/\d/);
    }
  });

  test('financial page breaks down income and spending', async ({ page }) => {
    for (const title of ['Income Composition', 'Expenditure Allocation']) {
      const card = page.getByRole('article').filter({ hasText: title });
      await expect(card).toContainText('₱');
      await expect
        .poll(() => card.locator('.recharts-pie-sector').count())
        .toBeGreaterThan(1);
    }
  });

  test('financial page switches between quarters and the full year', async ({
    page,
  }) => {
    const summary = page.getByRole('region', {
      name: 'Financial Summary Cards',
    });
    const quarter = page.getByRole('button', { name: 'Q1' });
    await quarter.click();
    const firstQuarter = await summary.textContent();

    await page.getByRole('button', { name: 'Annual' }).click();
    await expect(quarter).toBeHidden();
    await expect(summary).not.toHaveText(firstQuarter!);
  });

  test('financial page has accessible skip link', async ({ page }) => {
    await expectSkipLink(page);
  });

  test('financial page breadcrumbs are present', async ({ page }) => {
    await expect(
      breadcrumb(page).getByRole('link', { name: 'Transparency' })
    ).toHaveAttribute('href', '/transparency');
  });
});
