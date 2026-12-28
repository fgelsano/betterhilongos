import { expect, open, test } from '../test-config';
import { breadcrumb } from './checks';

/** A short run through the paths a visitor depends on most */
test.describe('Core journeys', () => {
  test('search finds a service and opens it', async ({ page }) => {
    await open(page, '/services');
    await page.getByPlaceholder(/^Search for services/).fill('building permit');
    await page.getByTestId('service-card').first().click();
    await expect(page).toHaveURL(/\/services\/[a-z0-9-]+$/);
  });

  test('directory navigation should be intact', async ({ page }) => {
    await open(page, '/');
    await page
      .getByRole('link', { name: /^Government Officials & departments/ })
      .click();
    await page.getByRole('link', { name: /Municipal Departments/ }).click();
    await page.getByText('Municipal Engineering Office').last().click();

    await expect(page).toHaveURL(
      /\/government\/departments\/municipal-engineering-office$/
    );
    await expect(breadcrumb(page)).toContainText(
      'Municipal Engineering Office'
    );
  });

  test('main links meet the 44px target size', async ({ page }) => {
    await open(page, '/');
    const links = page.locator(
      '#main-content [data-testid="quick-access"] a, #main-content a[href^="/services?category="]'
    );
    for (const link of await links.all()) {
      const box = await link.boundingBox();
      expect(box!.height, await link.innerText()).toBeGreaterThanOrEqual(44);
    }
  });

  test('unknown addresses show the not found page', async ({ page }) => {
    await page.goto('/no-such-page');
    await expect(
      page.getByRole('heading', { level: 1, name: '404' })
    ).toBeVisible();
    await page.getByRole('link', { name: 'Return to Homepage' }).click();
    await expect(page).toHaveURL(url => url.pathname === '/');
  });
});
