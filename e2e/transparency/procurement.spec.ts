import { type Page, expect, open, test } from '../test-config';
import {
  breadcrumb,
  expectExternalLink,
  expectSkipLink,
} from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

/** Totals of e2e/fixtures/philgeps.json */
const STATS = [
  ['Categories', '2'],
  ['Total Value', '₱1.20 M'],
  ['Average', '₱100,000.00'],
  ['Volume', '12'],
];

const rows = (page: Page) => page.locator('#main-content tbody tr');

test.describe('Procurement Transparency Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/transparency/procurement');
    await expect(rows(page).first()).toBeVisible();
  });

  test('procurement page uses Kapwa semantic tokens', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Procurement Transparency' })
    ).toBeVisible();
    await assertKapwaTokens(page);
  });

  test('procurement page displays stats cards', async ({ page }) => {
    const stats = page.locator('#main-content article');
    for (const [label, value] of STATS) {
      await expect(stats.filter({ hasText: label })).toContainText(value);
    }
  });

  test('procurement search functionality works', async ({ page }) => {
    const search = page.getByPlaceholder('Search contracts');

    await search.fill('chairs');
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page)).toContainText('Supply of sample office chairs');

    await search.fill('xyznonexistent123');
    await expect(page.getByText('No Records Found')).toBeVisible();
  });

  test('procurement page has external links to BetterGov', async ({ page }) => {
    await expect(await expectExternalLink(page, /Charts$/)).toHaveAttribute(
      'href',
      'https://transparency.bettergov.ph/organizations/MUNICIPALITY%20OF%20HILONGOS%2C%20LEYTE'
    );
    await expectExternalLink(page, 'View Dashboard');
  });

  test('procurement rows display proper information', async ({ page }) => {
    for (const text of [
      '9000001',
      'Construction of sample covered court',
      'Sample Supplier 1',
      '₱900,000.00',
      'Mar 10, 2025',
      'Awarded',
    ]) {
      await expect(rows(page).first()).toContainText(text);
    }
  });

  test('procurement page pagination works', async ({ page }) => {
    const pagination = page.getByRole('navigation', { name: 'Pagination' });
    await expect(rows(page)).toHaveCount(10);

    await pagination.getByRole('button', { name: 'Next page' }).click();
    await expect(rows(page)).toHaveCount(2);
    await expect(
      pagination.getByRole('button', { name: 'Next page' })
    ).toBeDisabled();

    await page
      .getByRole('combobox', { name: 'Rows per page' })
      .selectOption('20');
    await expect(rows(page)).toHaveCount(12);
  });

  test('procurement page exports the records', async ({ page }) => {
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download CSV' }).click();
    expect((await download).suggestedFilename()).toMatch(/\.csv$/);
  });

  test('procurement page has accessible skip link', async ({ page }) => {
    await expectSkipLink(page);
  });

  test('procurement page breadcrumbs are present', async ({ page }) => {
    await expect(
      breadcrumb(page).getByRole('link', { name: 'Transparency' })
    ).toHaveAttribute('href', '/transparency');
  });
});
