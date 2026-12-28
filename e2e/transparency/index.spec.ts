import { expect, features, open, test } from '../test-config';
import { expectSkipLink } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

/** The sections this portal shows, following the feature flags */
const SECTIONS = [
  '/transparency/infrastructure',
  '/transparency/procurement',
  ...(features.financialReports ? ['/transparency/financial'] : []),
];

test.describe('Transparency Index Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/transparency');
  });

  test('transparency index page uses Kapwa semantic tokens', async ({
    page,
  }) => {
    await expect(
      page.getByRole('heading', { level: 1, name: 'Transparency Portal' })
    ).toBeVisible();
    await assertKapwaTokens(page);
  });

  for (const path of SECTIONS) {
    test(`transparency index card opens ${path}`, async ({ page }) => {
      await page
        .locator(`#layout-content a[href="${path}"]`)
        .getByRole('heading')
        .click();
      await expect(page).toHaveURL(url => url.pathname === path);
      await expect(
        page.locator('#layout-content').getByRole('heading').first()
      ).toBeVisible();
    });
  }

  test('transparency index has sidebar navigation', async ({ page }) => {
    const sidebar = page.getByRole('navigation', { name: 'Transparency' });
    await expect(sidebar.getByRole('link')).toHaveCount(SECTIONS.length);
  });

  test('transparency index says it is not an official portal', async ({
    page,
  }) => {
    await expect(
      page.getByText('not an official government portal').first()
    ).toBeVisible();
  });

  test('transparency index has accessible skip link', async ({ page }) => {
    await expectSkipLink(page);
  });
});
