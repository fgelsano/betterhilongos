import { type Page, expect, open, test } from '../test-config';

const PHONE = { width: 375, height: 667 };
const DESKTOP = { width: 1280, height: 720 };

const menuButton = (page: Page) =>
  page.getByRole('button', { name: 'Menu', exact: true });
const sidebar = (page: Page) =>
  page.locator('#main-content').getByRole('complementary');

test.describe('SidebarLayout on a phone', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(PHONE);
    await open(page, '/services');
  });

  test('sidebar is closed until the menu button opens it', async ({ page }) => {
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'false');
    await expect(sidebar(page)).toBeHidden();

    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute('aria-expanded', 'true');
    await expect(sidebar(page)).toBeVisible();

    await menuButton(page).click();
    await expect(sidebar(page)).toBeHidden();
  });

  test('menu button is big enough to tap', async ({ page }) => {
    const box = await menuButton(page).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test('menu works with the keyboard', async ({ page }) => {
    await menuButton(page).focus();
    await page.keyboard.press('Enter');

    const firstItem = sidebar(page).getByRole('button', {
      name: 'All Services',
    });
    await expect(firstItem).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(firstItem).toBeFocused();
  });

  test('choosing a category filters the services', async ({ page }) => {
    await menuButton(page).click();
    await sidebar(page)
      .getByRole('button', { name: 'Health & Wellness' })
      .click();

    await expect(page).toHaveURL(/category=health/);
    await expect(page.getByTestId('service-card').first()).toContainText(
      'Health & Wellness'
    );
  });
});

test.describe('SidebarLayout on a desktop', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page, '/services');
  });

  test('sidebar shows without a menu button', async ({ page }) => {
    await expect(menuButton(page)).toBeHidden();
    await expect(sidebar(page)).toBeVisible();

    const box = await sidebar(page).boundingBox();
    expect(box!.width).toBeGreaterThan(200);
    expect(box!.width).toBeLessThan(400);
  });

  test('sidebar collapses and expands', async ({ page }) => {
    await page.getByRole('button', { name: 'Hide Menu' }).click();
    await expect(sidebar(page)).toHaveCSS('width', '0px');

    await page.getByRole('button', { name: 'Expand Menu' }).click();
    await expect(sidebar(page)).toHaveCSS('width', '288px');
  });

  test('sidebar uses Kapwa semantic tokens', async ({ page }) => {
    expect(await sidebar(page).innerHTML()).toMatch(/text-kapwa-text-/);
  });
});

for (const width of [375, 768, 1280, 1920]) {
  test(`content fits a ${width}px wide screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await open(page, '/services');

    const box = await page.locator('#layout-content').boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
  });
}
