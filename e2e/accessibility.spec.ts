import AxeBuilder from '@axe-core/playwright';

import { expect, open, test } from './test-config';

const PAGES = [
  '/',
  '/services',
  '/services/solo-parents-cash-subsidy',
  '/government/elected-officials',
  '/government/elected-officials/committees',
  '/government/departments',
  '/government/departments/municipal-health-office',
  '/government/barangays',
  '/government/barangays/sample-east',
  '/government/barangays/sample-upland-barangay',
  '/transparency',
  '/transparency/infrastructure',
  '/transparency/infrastructure/SAMPLE-0001',
  '/transparency/procurement',
  '/openlgu',
  '/about',
  '/accessibility',
  '/contact',
  '/contribute',
  '/ideas',
  '/join-us',
  '/search',
  '/sitemap',
  '/admin',
  '/admin/audit-logs',
  '/admin/documents',
  '/admin/errors',
  '/admin/reconcile',
  '/admin/review-queue',
];

/**
 * WCAG 2.1 A and AA rules on every page, except colour contrast. Many Kapwa
 * text colours are lighter than AA allows, which needs a design decision
 * first. Remove the exception once the palette is fixed.
 */
for (const path of PAGES) {
  test(`${path} passes accessibility checks @a11y`, async ({ page }) => {
    await open(page, path);
    await page.waitForLoadState('networkidle');

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .disableRules(['color-contrast'])
      .analyze();
    expect(
      violations.flatMap(({ id, nodes }) =>
        nodes.map(node => `${id}: ${node.html.slice(0, 160)}`)
      )
    ).toEqual([]);
  });
}
