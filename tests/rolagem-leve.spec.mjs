import { test, expect, devices } from '@playwright/test';

const { defaultBrowserType, ...celular } = devices['Pixel 7'];
test.use(celular);
test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'no-preference' }));

const rolar = (page, y) => page.evaluate((y) => new Promise((ok) => { scrollTo({ top: y, behavior: 'instant' }); requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))); }), y);

test('reading progress moves without touching the style of the whole page', async ({ page }) => {
  await page.goto('/Portifolio/');
  await page.waitForSelector('.fx-progress', { state: 'attached' });
  const antes = await page.evaluate(() => document.documentElement.getAttribute('style'));
  await rolar(page, await page.evaluate(() => (document.documentElement.scrollHeight - innerHeight) / 2));
  expect(await page.evaluate(() => document.documentElement.getAttribute('style'))).toBe(antes);
  const barra = await page.locator('.fx-progress').evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  expect(barra).toBeGreaterThan(.4); expect(barra).toBeLessThan(.6);
  const arco = await page.locator('.fx-top circle').evaluate((el) => parseFloat(getComputedStyle(el).strokeDashoffset));
  expect(arco).toBeGreaterThan(55); expect(arco).toBeLessThan(83);
});

test('stacked cards shrink and darken without restyling what is inside them', async ({ page }) => {
  await page.goto('/Portifolio/');
  await page.waitForSelector('html.fx-ready');
  await rolar(page, await page.evaluate(() => { const c = document.querySelector('[data-project-card="barbermanager"]'); return c.getBoundingClientRect().top + scrollY - 250; }));
  const card = await page.locator('[data-project-card="rota304"]').evaluate((c) => ({
    escala: new DOMMatrix(getComputedStyle(c).transform).a, sombra: +getComputedStyle(c, '::after').opacity,
    dentro: getComputedStyle(c.querySelector('h3')).getPropertyValue('--p').trim()
  }));
  expect(card.escala).toBeLessThan(.99); expect(card.sombra).toBeGreaterThan(.1); expect(card.dentro).toBe('0');
});

test('card video waits for the scroll to stop on phones', async ({ page }) => {
  await page.goto('/Portifolio/');
  await page.waitForSelector('html.fx-ready');
  const topo = await page.evaluate(() => document.querySelector('[data-project-card="rota304"]').getBoundingClientRect().top + scrollY - 80);
  const durante = await page.evaluate(async (topo) => {
    for (let i = 0; i < 40; i++) { scrollTo({ top: topo - 60 + i * 3, behavior: 'instant' }); await new Promise((ok) => setTimeout(ok, 16)); }
    return document.querySelectorAll('.fx-vid').length;
  }, topo);
  expect(durante).toBe(0);
  await expect(page.locator('[data-project-card="rota304"] .fx-vid')).toHaveCount(1);
});
