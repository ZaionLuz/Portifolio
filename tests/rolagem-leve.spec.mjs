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

const pilha = async (page) => {
  await page.goto('/Portifolio/');
  await page.waitForSelector('html.fx-ready');
  await rolar(page, await page.evaluate(() => { const c = document.querySelector('[data-project-card="barbermanager"]'); return c.getBoundingClientRect().top + scrollY - 250; }));
  return page.locator('[data-project-card="rota304"]').evaluate((c) => ({
    escala: new DOMMatrix(getComputedStyle(c).transform).a, sombra: +getComputedStyle(c, '::after').opacity, proprio: c.style.getPropertyValue('--p')
  }));
};

test('on phones stacked cards just stack, with nothing recalculated while scrolling', async ({ page }) => {
  expect(await pilha(page)).toEqual({ escala: 1, sombra: 0, proprio: '' });
});

test('on wide screens stacked cards still shrink and darken', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const card = await pilha(page);
  expect(card.escala).toBeLessThan(.99); expect(card.sombra).toBeGreaterThan(.1);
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
  const video = page.locator('[data-project-card="rota304"] .fx-vid');
  await expect(video).toHaveCount(1);
  await expect.poll(() => video.evaluate((v) => v.paused)).toBe(false);
  const parado = await page.evaluate(async () => {
    for (let i = 0; i < 6; i++) { scrollBy({ top: 3, behavior: 'instant' }); await new Promise((ok) => setTimeout(ok, 16)); }
    return document.querySelector('.fx-vid').paused;
  });
  expect(parado).toBe(true);
  await expect.poll(() => video.evaluate((v) => v.paused)).toBe(false);
});

test('only the card on top plays its video, never the covered ones', async ({ page }) => {
  await page.goto('/Portifolio/');
  await page.waitForSelector('html.fx-ready');
  const irAte = (id) => page.evaluate(async (id) => {
    const alvo = () => { const c = document.querySelector(`[data-project-card="${id}"]`), antes = c.style.position; c.style.position = 'relative'; const y = c.getBoundingClientRect().top + scrollY - 90; c.style.position = antes; return y; };
    for (let y = scrollY, fim = alvo(); Math.abs(fim - y) > 1;) { y += Math.max(-180, Math.min(180, fim - y)); scrollTo({ top: y, behavior: 'instant' }); await new Promise((ok) => setTimeout(ok, 45)); }
  }, id);
  const tocando = () => page.evaluate(() => [...document.querySelectorAll('.fx-vid')].filter((v) => !v.paused).map((v) => v.closest('[data-project-card]').dataset.projectCard));
  for (const [card, esperado] of [['rota304', ['rota304']], ['fantasy', ['fantasy']], ['libras', []], ['seudente', ['seudente']], ['fantasy', ['fantasy']]]) {
    await irAte(card);
    await page.waitForTimeout(700);
    expect(await tocando(), card).toEqual(esperado);
  }
});

test('loops stop for parts of the page that are out of sight', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  // sem placa de vídeo o fundo liga a versão leve no meio do teste, e ela desliga a animação observada aqui
  await page.route('**/js/vidro.js', (route) => route.abort());
  await page.goto('http://127.0.0.1:4173/Portifolio/index.html');
  const estado = (seletor) => page.locator(seletor).first().evaluate((el) => getComputedStyle(el).animationPlayState);
  await expect.poll(() => estado('.portrait-halo')).toBe('running');
  await page.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant' }));
  await expect.poll(() => estado('.portrait-halo')).toBe('paused');
  await context.close();
});

test('a weak computer gets the light version: no blur and no decorative loops', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' });
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 4 });
    Object.defineProperty(navigator, 'deviceMemory', { get: () => 4 });
  });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/Portifolio/index.html');
  await expect(page.locator('html')).toHaveClass(/\bleve\b/);
  await expect(page.locator('.footer-wordmark')).toHaveCSS('animation-name', 'none');
  await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }));
  await expect(page.locator('#site-header')).toHaveCSS('backdrop-filter', 'none');
  await context.close();
});

test('on phones the project cards arrive complete, with no negative flash or dotted video mask', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'no-preference' });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/Portifolio/index.html');
  await expect(page.locator('html')).toHaveClass(/fx-ready/);
  const texto = page.locator('[data-project-card="seudente"] .project-copy h3');
  await expect(texto).toHaveCSS('opacity', '1', { timeout: 500 });
  const card = page.locator('[data-project-card="rota304"]');
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveClass(/fx-in/);
  await expect(card.locator('.project-media img')).toHaveCSS('animation-name', 'none');
  await expect(card.locator('.fx-vid')).toHaveCSS('mask-image', 'none');
  await context.close();
});
