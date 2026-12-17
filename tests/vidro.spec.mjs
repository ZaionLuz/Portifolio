import { test, expect } from '@playwright/test';

const open = async (page) => { await page.goto('index.html?lang=pt'); await expect(page.locator('html.fx-ready')).toHaveCount(1); };

test('glass name sits on the title, which keeps its real text', async ({ page }) => {
  await open(page);
  await expect(page.locator('.hero-atmosphere .hero-vidro')).toHaveCount(1);
  await expect(page.locator('#hero-title')).toHaveClass(/is-vidro/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Zaion');
  await page.locator('#language-toggle').click();
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('#hero-title')).toHaveClass(/is-vidro/);
});

test('without WebGL the title stays as readable text', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, { apply: (f, self, args) => /webgl/.test(args[0]) ? null : Reflect.apply(f, self, args) }); });
  await open(page); await page.waitForTimeout(1500);
  await expect(page.locator('.hero-vidro')).toHaveCount(0);
  await expect(page.locator('#hero-title')).not.toHaveClass(/is-vidro/);
  expect(await page.locator('#hero-title > span').first().evaluate((e) => getComputedStyle(e).color)).not.toBe('rgba(0, 0, 0, 0)');
});

test('labels decode on language change and always end on the exact text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await open(page); await page.waitForTimeout(800);
  const label = page.locator('.hero-eyebrow [data-t]'), pt = await label.textContent();
  for (let i = 0; i < 2; i++) { await page.locator('#language-toggle').click(); await page.waitForTimeout(90); }
  await expect(label).toHaveText(pt);
});
