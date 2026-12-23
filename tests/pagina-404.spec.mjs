import { test, expect } from '@playwright/test';

const BASE = 'http://127.0.0.1:4173/Portifolio/';
const DEEP = BASE + 'qualquer/coisa';

const save = (page, values) => page.addInitScript((entries) => {
  for (const [key, value] of Object.entries(entries)) if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
}, values);

for (const javaScriptEnabled of [true, false]) {
  test(`404 at a deep address answers 404 and loads every file ${javaScriptEnabled ? 'with' : 'without'} JavaScript`, async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled });
    const page = await context.newPage();
    const broken = [];
    const loaded = [];
    page.on('response', (response) => {
      if (response.request().isNavigationRequest()) return;
      (response.status() >= 400 ? broken : loaded).push(response.url());
    });
    const response = await page.goto(DEEP, { waitUntil: 'networkidle' });
    expect(response.status()).toBe(404);
    expect(broken).toEqual([]);
    expect(loaded.some((url) => url === BASE + 'css/pagina-404.css')).toBe(true);
    expect(loaded.some((url) => url === BASE + 'assets/fonts/geist-latin.woff2')).toBe(true);
    await expect(page.locator('h1')).toHaveText('Página não encontrada.');
    await expect(page.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', './');
    await expect(page.getByRole('button')).toHaveCount(javaScriptEnabled ? 4 : 0); // idioma, tema, "Jogar agora" e "Use sua música"
    expect(loaded.filter((url) => url.includes('/js/jogo/'))).toEqual([]); // o jogo só baixa se alguém for jogar
    await context.close();
  });
}

test('404 follows the system theme until a theme is chosen, and the toggle saves the choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto(DEEP);
  const html = page.locator('html');
  const themeColor = page.locator('meta[name="theme-color"]');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(themeColor).toHaveAttribute('content', '#FFCB92');
  await page.getByRole('button', { name: 'Ativar tema escuro' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(themeColor).toHaveAttribute('content', '#200B2B');
  await expect(page.getByRole('button', { name: 'Ativar tema claro' })).toBeVisible();
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.goto(BASE);
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('404 switches language in place and the site keeps the choice', async ({ page }) => {
  await page.goto(DEEP);
  await page.getByRole('button', { name: /inglês/ }).click();
  await expect(page).toHaveURL(DEEP);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page).toHaveTitle('Page not found — Zaion Araújo');
  await expect(page.locator('h1')).toHaveText('Page not found.');
  await expect(page.getByRole('link', { name: 'Back to home' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'See projects' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Enable light theme' })).toBeVisible();
  await page.goto(BASE);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goto(DEEP);
  await expect(page.locator('h1')).toHaveText('Page not found.');
  await page.getByRole('button', { name: /Portuguese/ }).click();
  await expect(page.locator('h1')).toHaveText('Página não encontrada.');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
});

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 820, height: 1180 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
  test(`404 fits a ${viewport.width}x${viewport.height} screen with the way back always in sight`, async ({ page }) => {
    await page.setViewportSize(viewport);
    for (const lang of ['pt', 'en']) {
      await page.goto(DEEP + '/com/um/endereco-bem-comprido-que-nao-pode-empurrar-a-pagina-para-o-lado?x=' + 'a'.repeat(60));
      if (lang === 'en') await page.getByRole('button', { name: /inglês/ }).click();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBe(0);
      const back = page.getByRole('link', { name: /Voltar ao início|Back to home/ });
      await expect(back).toBeInViewport({ ratio: 1 });
      expect((await back.boundingBox()).height).toBeGreaterThanOrEqual(44);
      // rolagem instantânea: com a suave, o teste olharia antes de a página sair do lugar
      const scroll = await page.evaluate(() => {
        scrollTo({ top: 1e6, behavior: 'instant' });
        return { moved: scrollY, room: document.documentElement.scrollHeight - innerHeight };
      });
      expect(Math.abs(scroll.moved - scroll.room)).toBeLessThanOrEqual(1);
      expect((await back.boundingBox()).y).toBeGreaterThanOrEqual(0);
      await expect(back).toBeInViewport({ ratio: 1 });
    }
  });
}

test('404 keeps the text off the road on wide screens', async ({ page }) => {
  for (const viewport of [{ width: 1024, height: 768 }, { width: 1100, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await page.goto(DEEP);
    const gaps = await page.evaluate(() => {
      const road = document.querySelector('.pista').getBoundingClientRect();
      const centre = road.left + road.width / 2;
      const items = [...document.querySelectorAll('.convite h1, .convite p, .convite a, .convite button, #trace')];
      return items.map((item) => {
        const words = document.createRange();
        words.selectNodeContents(item);
        const box = (item.matches('.button, .dica, #trace') ? item : words) // a dica e o endereço podem encher a caixa, conforme a fonte
          .getBoundingClientRect();
        const halfRoad = road.width / 2 * Math.max(0, box.bottom - road.top) / road.height;
        return box.left < centre ? centre - halfRoad - box.right : box.left - centre - halfRoad;
      });
    });
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(8);
  }
});

test('404 holds still when the system or the site asks for less motion', async ({ page }) => {
  const running = () => page.evaluate(() => document.getAnimations().length);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(DEEP);
  expect(await running()).toBe(0);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await save(page, { 'zaion.motion': 'reduce' });
  await page.goto(DEEP);
  expect(await running()).toBe(0);
});
