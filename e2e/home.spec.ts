import { config, expect, open, test } from './test-config';
import { assertKapwaTokens } from './utils/kapwa';

test.describe('Home Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/');
  });

  test('Hero section with search and quick access', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      config.portal.name
    );
    await expect(
      page.getByTestId('quick-access').getByRole('link')
    ).toHaveCount(4);

    const search = page.getByRole('combobox', {
      name: 'Search government services',
    });
    const options = page
      .getByRole('listbox', { name: 'Matching services' })
      .getByRole('option');
    await search.fill('business');
    await expect(options.first()).toContainText(/business/i);

    await search.fill('');
    await expect(options).toHaveCount(0);
  });

  test('Search results open with the keyboard', async ({ page }) => {
    const search = page.getByRole('combobox', {
      name: 'Search government services',
    });
    await search.fill('business');
    await expect(
      page.getByRole('listbox', { name: 'Matching services' })
    ).toBeVisible();

    await search.press('ArrowDown');
    await search.press('Enter');
    await expect(page).toHaveURL(/\/services\/[a-z0-9-]+$/);
  });

  test('All main sections are displayed', async ({ page }) => {
    for (const name of [
      'Quick Access',
      'Government Services',
      /^Weather and Map of/,
      /^Local Government of/,
    ]) {
      await expect(
        page.getByRole('heading', { level: 2, name, exact: true })
      ).toBeVisible();
    }
  });

  test('Services section displays 8 category cards', async ({ page }) => {
    const cards = page.locator(
      '#main-content a[href*="/services?category="]:not([href$="=all"])'
    );
    await expect(cards).toHaveCount(8);
    await expect(cards.first()).toBeVisible();
  });

  test('Page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  for (const path of [
    '/services',
    '/transparency/infrastructure',
    '/government/elected-officials',
  ]) {
    test(`Links to ${path} work`, async ({ page }) => {
      await page
        .locator('#main-content')
        .locator(`a[href^="${path}"]`)
        .first()
        .click();
      await expect(page).toHaveURL(url => url.pathname.startsWith(path));
      await expect(page.locator('#main-content h1').first()).toBeVisible();
    });
  }

  test('Mobile responsive', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    await expect(
      page.getByRole('combobox', { name: 'Search government services' })
    ).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow, 'sideways scrolling').toBeLessThanOrEqual(0);
  });
});

test('Home page logs no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await open(page, '/');
  await expect(page.locator('#main-content').getByText('28°C')).toBeVisible();
  expect(errors).toEqual([]);
});
