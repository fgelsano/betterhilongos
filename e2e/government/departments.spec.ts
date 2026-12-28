import { type Page, expect, open, test } from '../test-config';
import { breadcrumb, expectSkipLink } from '../utils/checks';
import { assertKapwaTokens } from '../utils/kapwa';

const cards = (page: Page) =>
  page.getByRole('link', { name: /^View details for/ });

test.describe('Departments Index Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/government/departments');
  });

  test('departments index page uses Kapwa semantic tokens', async ({
    page,
  }) => {
    await assertKapwaTokens(page);
  });

  test('departments index displays all department cards', async ({ page }) => {
    await expect(cards(page)).toHaveCount(3);
    await expect(cards(page).first()).toContainText(
      'Municipal Engineering Office'
    );
  });

  test('department card shows department head when available', async ({
    page,
  }) => {
    const health = cards(page).filter({ hasText: 'Municipal Health Office' });
    await expect(health).toContainText('Department Head');
    await expect(health).toContainText('Sample Health Officer');

    const records = cards(page).filter({ hasText: 'Sample Records Office' });
    await expect(records).not.toContainText('Department Head');
  });

  test('departments search functionality works', async ({ page }) => {
    const search = page.getByPlaceholder('Search departments');

    await search.fill('Health');
    await expect(cards(page)).toHaveCount(1);
    await expect(cards(page)).toContainText('Municipal Health Office');

    await search.fill('');
    await expect(cards(page)).toHaveCount(3);
  });

  test('department card opens its detail page', async ({ page }) => {
    await cards(page).first().getByRole('heading').click();
    await expect(page).toHaveURL(
      /\/government\/departments\/municipal-engineering-office$/
    );
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: 'Municipal Engineering Office',
      })
    ).toBeVisible();
  });
});

test.describe('Department Detail Page', () => {
  test.beforeEach(async ({ page }) => {
    await open(page, '/government/departments/municipal-health-office');
  });

  test('department detail page uses semantic tokens', async ({ page }) => {
    await assertKapwaTokens(page);
  });

  test('department detail page has breadcrumbs', async ({ page }) => {
    await expect(
      breadcrumb(page).getByRole('link', { name: 'Home' })
    ).toHaveAttribute('href', '/');

    await breadcrumb(page).getByRole('link', { name: 'Departments' }).click();
    await expect(page).toHaveURL(/\/government\/departments$/);
  });

  test('department detail page displays contact information', async ({
    page,
  }) => {
    await expect(
      page.getByRole('link', { name: '(053) 555-0103' })
    ).toHaveAttribute('href', 'tel:+63535550103');
    await expect(
      page.getByRole('link', { name: 'health@example.com' })
    ).toHaveAttribute('href', 'mailto:health@example.com');
    await expect(page.getByRole('link', { name: 'Website' })).toHaveAttribute(
      'href',
      'https://example.com/health'
    );
  });

  test('department detail page has accessible skip link', async ({ page }) => {
    await expectSkipLink(page);
  });

  test('department detail page shows associated services', async ({ page }) => {
    await page
      .getByRole('group', { name: 'Department Services' })
      .getByText('Animal Bite Treatment Center')
      .click();
    await expect(page).toHaveURL(/\/services\/animal-bite-treatment-center$/);
  });

  test('department detail page displays leadership section', async ({
    page,
  }) => {
    const leadership = page.getByRole('group', { name: 'Office Leadership' });
    await expect(leadership).toContainText(/sample health officer/i);
    await expect(leadership).toContainText('Department Head');
  });
});
