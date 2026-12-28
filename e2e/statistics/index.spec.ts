import { type Page, expect, features, open, test } from '../test-config';
import { assertKapwaTokens } from '../utils/kapwa';

const PAGES = [
  {
    path: '/statistics',
    title: 'Population Profile',
    cards: ['Total Population', 'Growth Rate', 'Admin Units'],
  },
  {
    path: '/statistics/municipal-income',
    title: 'Municipal Income',
    cards: ['Total Income', 'Local Sufficiency', 'NTA Dependency'],
  },
  {
    path: '/statistics/competitiveness',
    title: 'Competitiveness',
    cards: ['Overall Score', 'Official Rank', 'Pillars Tracked'],
  },
];

const title = (page: Page, name: string) =>
  page.getByRole('heading', { level: 1, name });

test.describe('Statistics Pages', () => {
  test.skip(!features.statistics, 'Statistics module is disabled');

  for (const { path, title: name, cards } of PAGES) {
    test(`${name} page shows its figures and chart`, async ({ page }) => {
      await open(page, path);
      await expect(title(page, 'Municipal Statistics')).toBeVisible();
      await expect(title(page, name)).toBeVisible();

      for (const label of cards) {
        await expect(
          page.locator('#layout-content article').filter({ hasText: label })
        ).toContainText(/\d/);
      }
      await expect(page.locator('.recharts-wrapper').first()).toBeVisible();
      await expect(page.getByText('Verified Data Audit')).toBeVisible();
      await assertKapwaTokens(page);
    });
  }

  test('statistics sidebar navigation works', async ({ page }) => {
    await open(page, '/statistics');
    const sidebar = page.getByRole('navigation', { name: 'City Statistics' });
    await expect(sidebar.getByRole('link')).toHaveCount(PAGES.length);

    await sidebar.getByRole('link', { name: /Income/ }).click();
    await expect(page).toHaveURL(/\/statistics\/municipal-income$/);
    await expect(title(page, 'Municipal Income')).toBeVisible();
  });

  test('statistics sidebar opens from the menu on a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await open(page, '/statistics');
    const sidebar = page.getByRole('navigation', { name: 'City Statistics' });
    await expect(sidebar).toBeHidden();

    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await expect(sidebar).toBeVisible();
  });
});
