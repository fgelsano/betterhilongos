import { type Page, expect } from '@playwright/test';

/** Raw colours that Button and Banner of @bettergov/kapwa set themselves */
const LIBRARY_BUTTON_CLASSES = [
  'border-gray-300',
  'text-gray-700',
  'hover:bg-gray-50',
  'hover:bg-gray-100',
  'focus:ring-gray-500',
];
const LIBRARY_BANNER = '.bg-gray-50.border-gray-200';

/**
 * Assert that the page content uses Kapwa semantic tokens and no raw Tailwind
 * colours. Code samples in <pre> are ignored, because they show wrong usage.
 */
export async function assertKapwaTokens(page: Page): Promise<void> {
  const classes = await page.locator('#main-content *').evaluateAll(
    (elements, { buttonClasses, banner }) => {
      const found = new Set<string>();
      for (const element of elements) {
        if (element.closest(`pre, ${banner}`)) continue;
        for (const name of element.classList) {
          const fromLibrary =
            element.tagName === 'BUTTON' && buttonClasses.includes(name);
          if (!fromLibrary) found.add(name);
        }
      }
      return [...found];
    },
    { buttonClasses: LIBRARY_BUTTON_CLASSES, banner: LIBRARY_BANNER }
  );

  for (const token of ['text-kapwa-text-', 'bg-kapwa-bg-']) {
    expect(
      classes.some(name => name.includes(token)),
      `${token}* is used`
    ).toBe(true);
  }
  expect(
    classes.filter(name =>
      /(text|bg|border)-(slate|gray|blue|green|red|yellow)-\d+/.test(name)
    ),
    'raw Tailwind colours'
  ).toEqual([]);
}
