import { type Page, expect, open, test } from '../test-config';
import { breadcrumb } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

const card = (page: Page, text: string) =>
  page.locator('#main-content article').filter({ hasText: text });

test.describe('Elected Officials Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/government/elected-officials');
  });

  test('elected officials index page uses Kapwa semantic tokens', async ({
    page,
  }) => {
    await assertKapwaTokens(page);
  });

  test('elected officials index displays executive branch', async ({
    page,
  }) => {
    await expect(card(page, 'Office of the Mayor')).toContainText(
      'Hon. Sample Mayor'
    );
    await expect(card(page, 'Office of the Vice Mayor')).toContainText(
      'Hon. Sample Vice Mayor'
    );
  });

  test('elected officials index displays legislative branch', async ({
    page,
  }) => {
    await expect(card(page, 'Sample Councilor One')).toContainText(
      'Committee on Finance'
    );
    await expect(card(page, 'Sample Councilor Two')).toContainText(
      'Committee on Health'
    );
  });

  test('elected officials index has contact information', async ({ page }) => {
    const mayor = card(page, 'Office of the Mayor');
    await expect(mayor).toContainText('(053) 555-0104');
    await expect(
      mayor.getByRole('link', { name: /mayor@example\.com/ })
    ).toHaveAttribute('href', 'mailto:mayor@example.com');
  });

  test('committees link navigates to committees page', async ({ page }) => {
    await page.getByRole('link', { name: 'View Committees' }).click();
    await expect(page).toHaveURL(/\/elected-officials\/committees$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Standing Committees' })
    ).toBeVisible();
  });

  test('elected officials index page has breadcrumbs', async ({ page }) => {
    await expect(
      breadcrumb(page).getByRole('link', { name: 'Government' })
    ).toHaveAttribute('href', '/government');
  });
});

test.describe('Committees Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/government/elected-officials/committees');
  });

  test('committees page uses semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('committees page has search functionality', async ({ page }) => {
    await expect(card(page, 'Standing Committee')).toHaveCount(2);

    await page.getByPlaceholder('Search committees').fill('finance');
    await expect(card(page, 'Standing Committee')).toHaveCount(1);
    await expect(card(page, 'Committee on Finance')).toContainText(
      'Sample Councilor One'
    );
  });
});
