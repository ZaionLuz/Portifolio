import { test, expect } from '@playwright/test';

const BASE = 'http://127.0.0.1:4173/Portifolio/';

test('the sun follows the theme and stays still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto(BASE + 'index.html');
  const dia = page.locator('.hero-bottom .sol-dia'), noite = page.locator('.hero-bottom .sol-noite');
  await expect(noite).toHaveCSS('opacity', '1');
  await expect(dia).toHaveCSS('opacity', '0');
  await page.locator('#theme-toggle').click();
  await expect(dia).toHaveCSS('opacity', '1');
  await expect(noite).toHaveCSS('opacity', '0');
  expect(await page.locator('.hero-bottom .sol-dia i').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await expect(page.locator('.sol-rodape')).toHaveCount(1);
});
