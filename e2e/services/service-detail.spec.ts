import { expect, open, test } from '../test-config';
import { breadcrumb, expectExternalLink } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

test.describe('Service Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/services/animal-bite-treatment-center');
  });

  test('service detail page uses Kapwa semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('service detail page displays quick info section', async ({ page }) => {
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Animal Bite Treatment Center',
      })
    ).toBeVisible();
    await expect(page.getByText('Processing Time')).toBeVisible();
    await expect(page.getByText('Appointment Type')).toBeVisible();
  });

  test('service detail page has breadcrumb navigation', async ({ page }) => {
    await expect(breadcrumb(page)).toContainText(
      'Animal Bite Treatment Center'
    );

    await breadcrumb(page).getByRole('link', { name: 'Services' }).click();
    await expect(page).toHaveURL(/\/services$/);
  });

  test('service detail page links to the responsible office', async ({
    page,
  }) => {
    await page.getByRole('link', { name: /^Municipal Health Office/ }).click();
    await expect(page).toHaveURL(
      /\/government\/departments\/municipal-health-office$/
    );
  });

  test('service detail page has proper external links', async ({ page }) => {
    await expectExternalLink(page, 'Suggest an Edit');
  });
});

test('service detail page displays the process steps', async ({ page }) => {
  await open(page, '/services/solo-parents-cash-subsidy');
  await expect(page.getByText('Process Steps')).toBeVisible();
  await expect(
    page.getByText('Register as a Solo Parent with the MSWDO.')
  ).toBeVisible();
});

test('service detail page handles not found gracefully', async ({ page }) => {
  await page.goto('/services/nonexistent-service-12345');
  await expect(page.getByText(/service not found/i)).toBeVisible();
});
