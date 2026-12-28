import { type Page, expect, open, test } from '../test-config';
import { breadcrumb, expectSkipLink } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

const cards = (page: Page) =>
  page.getByRole('link', { name: /^View profile of/ });

test.describe('Barangays Index Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/government/barangays');
  });

  test('barangays index page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('barangays index displays all barangay cards', async ({ page }) => {
    await expect(cards(page)).toHaveCount(4);
    await expect(page.getByText('4 component barangays')).toBeVisible();

    await expect(cards(page).first()).toContainText('Sample East');
    await expect(cards(page).first()).toContainText('Sample East Captain');
    await expect(cards(page).first()).toContainText('(053) 555-0101');
  });

  test('barangays search functionality works', async ({ page }) => {
    const search = page.getByPlaceholder('Search by name');

    await search.fill('west');
    await expect(cards(page)).toHaveCount(1);
    await expect(cards(page)).toContainText('Sample West');

    await search.fill('');
    await expect(cards(page)).toHaveCount(4);
  });

  test('barangay card opens its detail page', async ({ page }) => {
    await cards(page).first().click();
    await expect(page).toHaveURL(/\/government\/barangays\/sample-east$/);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Barangay Sample East' })
    ).toBeVisible();
  });
});

test('barangay without officials says they are not listed yet', async ({
  page,
}) => {
  await open(page, '/government/barangays/sample-upland-barangay');
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Sample Upland Barangay',
      exact: true,
    })
  ).toBeVisible();
  await expect(page.getByText('Officials not listed yet')).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'Suggest an update' })
  ).toHaveAttribute('href', '/contribute');
});

test.describe('Barangay Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/government/barangays/sample-east');
  });

  test('barangay detail page uses semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('barangay detail page displays officials section', async ({ page }) => {
    await expect(
      page.getByRole('heading', { name: 'Barangay Officials' })
    ).toBeVisible();

    for (const [group, name] of [
      ['Chief Executive', 'Sample East Captain'],
      ['Sangguniang Barangay', 'Sample East Kagawad One'],
      ['Sangguniang Kabataan', 'Sample East Youth Chair'],
      ['Barangay Administration', 'Sample East Secretary'],
    ]) {
      await expect(page.getByRole('group', { name: group })).toContainText(
        name
      );
    }
  });

  test('barangay detail page has breadcrumbs', async ({ page }) => {
    await expect(
      breadcrumb(page).getByRole('link', { name: 'Home' })
    ).toHaveAttribute('href', '/');

    await breadcrumb(page).getByRole('link', { name: 'Barangays' }).click();
    await expect(page).toHaveURL(/\/government\/barangays$/);
  });

  test('barangay detail page has accessible skip link', async ({ page }) => {
    await expectSkipLink(page);
  });

  test('barangay detail page displays contact information', async ({
    page,
  }) => {
    await expect(
      page.getByRole('link', { name: '(053) 555-0101' })
    ).toHaveAttribute('href', 'tel:+63535550101');
  });

  test('sidebar navigation works on detail pages', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.getByRole('button', { name: 'Menu', exact: true }).click();
    await page.getByRole('button', { name: 'Sample West' }).click();
    await expect(page).toHaveURL(/\/government\/barangays\/sample-west$/);
  });
});
