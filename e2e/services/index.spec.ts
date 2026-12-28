import { type Page, expect, open, test } from '../test-config';
import { assertKapwaTokens } from '../utils/kapwa';

const cards = (page: Page) => page.getByTestId('service-card');

/** The number in the "64 Results" badge; the cards themselves load in batches */
async function resultCount(page: Page) {
  const badge = page.getByText(/^\d+ Results$/);
  await expect(badge).toBeVisible();
  return parseInt((await badge.textContent())!, 10);
}

const expectFewerThan = (page: Page, total: number) =>
  expect.poll(() => resultCount(page)).toBeLessThan(total);
const expectTotal = (page: Page, total: number) =>
  expect.poll(() => resultCount(page)).toBe(total);

test.describe('Services Index Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/services');
  });

  test('services page uses Kapwa semantic tokens', async ({ page }) => {
    await expect(
      page.getByRole('heading', { level: 1, name: /Services/ })
    ).toBeVisible();
    await assertKapwaTokens(page);
  });

  test('services index displays service cards', async ({ page }) => {
    await expect(cards(page).first()).toBeVisible();
    expect(await resultCount(page)).toBeGreaterThan(0);
    await expect(
      page.getByRole('link', { name: /^View details for / }).first()
    ).toHaveAttribute('href', /^\/services\/.+/);
  });

  test('more services load while scrolling', async ({ page }) => {
    const firstBatch = await cards(page).count();
    expect(firstBatch).toBeLessThan(await resultCount(page));

    await cards(page).last().scrollIntoViewIfNeeded();
    await expect.poll(() => cards(page).count()).toBeGreaterThan(firstBatch);
  });

  test('services search functionality works', async ({ page }) => {
    const total = await resultCount(page);
    const search = page.getByPlaceholder(/^Search for services/);

    await search.fill('marriage');
    await expectFewerThan(page, total);
    await expect(cards(page).first()).toContainText(/marriage/i);

    await search.fill('');
    await expectTotal(page, total);
  });

  test('empty state shows when no results', async ({ page }) => {
    await page
      .getByPlaceholder(/^Search for services/)
      .fill('xyznonexistent123');
    await expect(page.getByText('No services found')).toBeVisible();
    await expect(cards(page)).toHaveCount(0);
  });

  test('navigation to service detail page works', async ({ page }) => {
    const title = await cards(page).first().getByRole('heading').textContent();
    await cards(page).first().click();

    await expect(page).toHaveURL(/\/services\/.+/);
    await expect(
      page.getByRole('heading', { level: 1, name: title! })
    ).toBeVisible();
  });

  test.describe('Filters', () => {
    let total: number;

    test.beforeEach(async ({ page }) => {
      total = await resultCount(page);
      await page.getByRole('button', { name: 'Filters' }).click();
    });

    test('filter by source works', async ({ page }) => {
      await page.getByTestId('filter-source-official').click();
      await expectFewerThan(page, total);
    });

    test('filter by classification works', async ({ page }) => {
      await page.getByTestId('filter-classification-simple').click();
      await expectFewerThan(page, total);
      await expect(cards(page).first()).toContainText('Simple Transaction');
    });

    test('filter by office works', async ({ page }) => {
      await page
        .getByRole('combobox', { name: 'Office' })
        .selectOption({ index: 1 });
      await expectFewerThan(page, total);
    });

    test('clear all filters button works', async ({ page }) => {
      await page.getByTestId('filter-classification-simple').click();
      await expectFewerThan(page, total);

      await page.getByRole('button', { name: 'Clear All' }).click();
      await expectTotal(page, total);
    });
  });
});
