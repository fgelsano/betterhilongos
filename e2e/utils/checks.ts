import { type Page, expect } from '@playwright/test';

/** The breadcrumb trail of the page; pages with a second copy show it further down */
export const breadcrumb = (page: Page) =>
  page.getByRole('navigation', { name: /breadcrumb/i }).last();

/** The skip link stays off screen until it gets focus, then leads to the content */
export async function expectSkipLink(page: Page) {
  const link = page.getByRole('link', { name: 'Skip to main content' }).first();
  await expect(link).not.toBeInViewport();

  await link.focus();
  await expect(link).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main-content$/);
}

/** External links open in a new tab and don't leak the address of this page */
export async function expectExternalLink(page: Page, name: string | RegExp) {
  const link = page.locator('#main-content').getByRole('link', { name });
  await expect(link).toHaveAttribute('href', /^https:\/\//);
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noreferrer/);
  return link;
}
