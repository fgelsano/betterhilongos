import { type Page, expect, open, test } from '../test-config';
import {
  breadcrumb,
  expectExternalLink,
  expectSkipLink,
} from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

const rows = (page: Page) => page.locator('#main-content tbody tr');

test.describe('Infrastructure Transparency Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/transparency/infrastructure');
    await expect(rows(page)).toHaveCount(3);
  });

  test('infrastructure page uses Kapwa semantic tokens', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Infrastructure Projects' })
    ).toBeVisible();
    await assertKapwaTokens(page);
  });

  test('infrastructure page displays stats cards', async ({ page }) => {
    const stats = page.locator('#main-content article');
    for (const [label, value] of [
      ['Total Allocation', '4,500,000'],
      ['Avg Progress', '46.7%'],
      ['Project Count', '3'],
    ]) {
      await expect(stats.filter({ hasText: label })).toContainText(value);
    }
  });

  test('infrastructure search functionality works', async ({ page }) => {
    const search = page.getByPlaceholder('Search projects');

    await search.fill('school');
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page)).toContainText('sample school building');

    await search.fill('xyznonexistent123');
    await expect(page.getByText('No Records Found')).toBeVisible();
  });

  test('infrastructure page filters by status', async ({ page }) => {
    await page.getByRole('button', { name: 'Select status' }).click();
    await page.getByRole('option', { name: 'Completed' }).click();
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page)).toContainText('SAMPLE-0001');

    await page.getByRole('button', { name: 'Clear selection' }).click();
    await expect(rows(page)).toHaveCount(3);
  });

  test('infrastructure page has external links to DPWH and BISTO', async ({
    page,
  }) => {
    await expect(
      await expectExternalLink(page, 'Open Transparency Dashboard')
    ).toHaveAttribute('href', /transparency\.bettergov\.ph\/dpwh/);
    await expect(
      await expectExternalLink(page, 'Visit Bisto.ph')
    ).toHaveAttribute('href', /bisto\.ph\/projects/);
  });

  test('infrastructure page has accessible skip link', async ({ page }) => {
    await expectSkipLink(page);
  });

  test('infrastructure project rows have proper structure', async ({
    page,
  }) => {
    for (const text of [
      'SAMPLE-0002',
      'Concreting of sample farm road',
      'Sample West',
      '₱2.50 M',
      'On-Going',
    ]) {
      await expect(rows(page).nth(1)).toContainText(text);
    }
  });

  test('infrastructure page breadcrumbs are present', async ({ page }) => {
    await expect(
      breadcrumb(page).getByRole('link', { name: 'Transparency' })
    ).toHaveAttribute('href', '/transparency');
  });

  test('infrastructure row opens the project page', async ({ page }) => {
    await rows(page).first().click();
    await expect(page).toHaveURL(/\/infrastructure\/SAMPLE-0001$/);
    await expect(
      page.getByRole('heading', { level: 1, name: /sample school building/ })
    ).toBeVisible();
  });
});

test.describe('Infrastructure Detail Page', () => {
  test('infrastructure detail page displays project information', async ({
    page,
  }) => {
    await open(page, '/transparency/infrastructure/SAMPLE-0001');

    const content = page.locator('#layout-content');
    for (const text of [
      'Construction of sample school building',
      'Completed',
      '₱1.50 M',
      '100.0%',
      'Sample Builder',
    ]) {
      await expect(content).toContainText(text);
    }
    await assertKapwaTokens(page);
  });

  test('infrastructure detail page handles an unknown project', async ({
    page,
  }) => {
    await open(page, '/transparency/infrastructure/NO-SUCH-PROJECT');
    await expect(page.getByText('Project Unavailable')).toBeVisible();
    await page.getByRole('link', { name: 'Return to List' }).click();
    await expect(page).toHaveURL(/\/transparency\/infrastructure$/);
  });
});
