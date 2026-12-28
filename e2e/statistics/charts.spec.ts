import { type Page, expect, features, open, test } from '../test-config';

const chart = (page: Page) => page.locator('.recharts-wrapper');
const lines = (page: Page) => page.locator('path.recharts-line-curve');
const points = (page: Page) => page.locator('.recharts-dot');
const slices = (page: Page) => page.locator('.recharts-pie-sector');
const tooltip = (page: Page) => page.locator('.recharts-tooltip-wrapper');

/** Charts draw themselves after the page loads, so every check waits for them */
const countOf = (locator: ReturnType<typeof chart>) =>
  expect.poll(() => locator.count());

test.describe('Statistics Page Charts', () => {
  test.skip(!features.statistics, 'Statistics module is disabled');

  test.describe('Population', () => {
    test.beforeEach(async ({ page }) => {
      await open(page, '/statistics');
    });

    test('municipal chart draws one line with axes and grid', async ({
      page,
    }) => {
      await expect(lines(page)).toHaveCount(1);
      await countOf(points(page)).toBeGreaterThanOrEqual(4);
      await countOf(page.locator('.recharts-xAxis text')).toBeGreaterThan(1);
      await countOf(page.locator('.recharts-yAxis text')).toBeGreaterThan(1);
      await expect(page.locator('.recharts-cartesian-grid')).toBeAttached();
    });

    test('barangay tab draws one line for each barangay', async ({ page }) => {
      await page.getByRole('button', { name: 'Barangay Comparison' }).click();
      await countOf(lines(page)).toBeGreaterThan(1);

      await page.getByRole('button', { name: 'Municipal Growth' }).click();
      await expect(lines(page)).toHaveCount(1);
    });

    test('tooltip shows the year under the pointer', async ({ page }) => {
      await countOf(points(page)).toBeGreaterThan(0);
      await chart(page).hover();
      await expect(tooltip(page)).toBeVisible();
      await expect(tooltip(page)).toContainText(/\d/);
    });
  });

  test.describe('Municipal Income', () => {
    test.beforeEach(async ({ page }) => {
      await open(page, '/statistics/municipal-income');
    });

    test('pie chart draws a coloured slice for each source', async ({
      page,
    }) => {
      await countOf(slices(page)).toBeGreaterThanOrEqual(2);
      const colours = await slices(page)
        .locator('path')
        .evaluateAll(paths => paths.map(path => getComputedStyle(path).fill));
      expect(new Set(colours).size).toBe(colours.length);
    });

    test('tooltip names the income source', async ({ page }) => {
      await chart(page).scrollIntoViewIfNeeded();

      // The middle of a ring slice can be the hole, so find a spot on the slice.
      // Retried, because a slice has no area until it starts to grow.
      await expect(async () => {
        const spot = await slices(page)
          .first()
          .locator('path')
          .evaluate((path: SVGPathElement) => {
            const box = path.getBBox();
            for (let step = 0; step < 400; step++) {
              const point = new DOMPoint(
                box.x + (box.width * ((step % 20) + 0.5)) / 20,
                box.y + (box.height * (Math.floor(step / 20) + 0.5)) / 20
              );
              if (path.isPointInFill(point)) {
                const { x, y } = point.matrixTransform(path.getScreenCTM()!);
                return { x, y };
              }
            }
            throw new Error('The slice has no area yet');
          });
        await page.mouse.move(spot.x, spot.y);
        await expect(tooltip(page)).toBeVisible({ timeout: 500 });
      }).toPass();
      await expect(tooltip(page)).toContainText(/National|Local/);
    });
  });

  test.describe('Competitiveness', () => {
    test.beforeEach(async ({ page }) => {
      await open(page, '/statistics/competitiveness');
    });

    test('trend chart draws the overall score and the pillars', async ({
      page,
    }) => {
      await expect(lines(page)).toHaveCount(6);
      await countOf(points(page)).toBeGreaterThanOrEqual(3);
      await countOf(page.locator('.recharts-xAxis text')).toBeGreaterThan(1);
      await expect(page.locator('.recharts-cartesian-grid')).toBeAttached();

      const colours = await lines(page).evaluateAll(paths =>
        paths.map(path => getComputedStyle(path).stroke)
      );
      expect(new Set(colours).size).toBeGreaterThan(1);
    });

    test('legend names the pillars', async ({ page }) => {
      const legend = page.locator('.recharts-legend-wrapper');
      for (const name of [
        'Overall',
        'Economic Dynamism',
        'Government Efficiency',
        'Infrastructure',
        'Resiliency',
        'Innovation',
      ]) {
        await expect(legend).toContainText(name);
      }
    });

    test('pillars tab replaces the trends', async ({ page }) => {
      await expect(page.getByText('Pillar Trends')).toBeVisible();
      await page.getByRole('button', { name: 'pillars' }).click();
      await expect(page.getByText('Pillar Trends')).toBeHidden();
      await expect(
        page.getByText('Government Efficiency').first()
      ).toBeVisible();
    });

    test('tooltip shows the scores under the pointer', async ({ page }) => {
      await countOf(points(page)).toBeGreaterThan(0);
      await page.locator('.recharts-cartesian-grid').hover({ force: true });
      await expect(tooltip(page)).toBeVisible();
      await expect(tooltip(page)).toContainText('Overall');
    });
  });

  test('charts can be read with the keyboard', async ({ page }) => {
    await open(page, '/statistics');
    await countOf(points(page)).toBeGreaterThan(0);

    await chart(page).locator('[tabindex="0"]').first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tooltip(page)).toBeVisible();
  });

  for (const width of [375, 768, 1920]) {
    test(`charts fit a ${width}px wide screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const path of [
        '/statistics',
        '/statistics/municipal-income',
        '/statistics/competitiveness',
      ]) {
        await open(page, path);
        await expect(chart(page)).toBeVisible();
        const box = await chart(page).boundingBox();
        expect(box!.x, path).toBeGreaterThanOrEqual(0);
        expect(box!.x + box!.width, path).toBeLessThanOrEqual(width);
      }
    });
  }
});
