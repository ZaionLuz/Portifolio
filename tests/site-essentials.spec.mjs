import { test, expect } from '@playwright/test';

const BASE = 'http://127.0.0.1:4173/Portifolio/';

test('unknown pages return a real 404 with the custom page in Portuguese', async ({ page }) => {
  const response = await page.goto(BASE + 'pagina-que-nao-existe');
  expect(response.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Página não encontrada.');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('#trace')).toContainText('GET /Portifolio/pagina-que-nao-existe');
  await expect(page.locator('#trace')).toContainText('404 Not Found');
});

test('404 page follows the saved language and theme, and its links lead home', async ({ page }) => {
  await page.addInitScript(() => {
    try { localStorage.setItem('zaion.lang', 'en'); localStorage.setItem('zaion.theme', 'light'); } catch (e) {}
  });
  await page.goto(BASE + 'nested/missing/path');
  await expect(page.locator('h1')).toHaveText('Page not found.');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  // base href keeps assets and links working from nested missing paths
  const styled = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(styled).not.toBe('rgba(0, 0, 0, 0)');
  await page.getByRole('link', { name: 'Back to home' }).click();
  await expect(page).toHaveURL(/\/Portifolio\/(\?.*)?$/);
  await expect(page.locator('#hero-title')).toBeVisible();
});

test('404 page shows the wrong address as plain text, never as code', async ({ page }) => {
  await page.goto(BASE + 'xss%3Cscript%3Ealert(1)%3C/script%3E');
  expect(await page.locator('script', { hasText: 'alert(1)' }).count()).toBe(0);
  await expect(page.locator('#trace')).toContainText('<script>');
});

test('robots.txt and sitemap.xml are served and point to the site', async ({ request }) => {
  const robots = await request.get(BASE + 'robots.txt');
  expect(robots.status()).toBe(200);
  const robotsText = await robots.text();
  expect(robotsText).toContain('User-agent: *');
  expect(robotsText).toContain('Sitemap: https://zaionluz.github.io/Portifolio/sitemap.xml');
  const sitemap = await request.get(BASE + 'sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toContain('xml');
  expect(await sitemap.text()).toContain('<loc>https://zaionluz.github.io/Portifolio/</loc>');
});

test('web manifest is valid and every icon it lists exists', async ({ request, page }) => {
  await page.goto(BASE);
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute('href', 'site.webmanifest');
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute('href', 'assets/apple-touch-icon.png');
  const manifestResponse = await request.get(BASE + 'site.webmanifest');
  expect(manifestResponse.status()).toBe(200);
  const manifest = await manifestResponse.json();
  expect(manifest.short_name).toBe('Zaion');
  expect(manifest.icons.length).toBeGreaterThanOrEqual(3);
  for (const icon of manifest.icons) {
    const res = await request.get(BASE + icon.src);
    expect(res.status(), icon.src).toBe(200);
    expect(res.headers()['content-type']).toContain('image/png');
  }
});

test('structured data parses and describes the person and the business', async ({ page }) => {
  await page.goto(BASE);
  const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
  const data = JSON.parse(raw);
  const byType = Object.fromEntries(data['@graph'].map((node) => [node['@type'], node]));
  expect(byType.Person.name).toBe('Zaion Araújo');
  expect(byType.Person.address.addressCountry).toBe('BR');
  expect(byType.ProfessionalService).toBeUndefined();
  expect(byType.Person.jobTitle).toBe('Estudante de Ciência da Computação e desenvolvedor de software');
  expect(byType.WebSite.url).toBe('https://zaionluz.github.io/Portifolio/');
});

test('social tags are complete and the portfolio lists exactly the eight curated projects', async ({ page }) => {
  await page.goto(BASE);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', /og-zaion-card\.jpg$/);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveCount(1);
  await expect(page.locator('[data-project-card]')).toHaveCount(8);
  await expect(page.locator('body')).not.toContainText('Vértice');
});

test('social preview image exists as a 1200x630 JPEG and the card text no longer names the old brand', async ({ page, request }) => {
  await page.goto(BASE);
  const image = await request.get(BASE + 'assets/og-zaion-card.jpg');
  expect(image.status()).toBe(200);
  expect(image.headers()['content-type']).toContain('image/jpeg');
  const bytes = await image.body();
  expect(bytes.length).toBeLessThan(300 * 1024);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://zaionluz.github.io/Portifolio/assets/og-zaion-card.jpg');
  await expect(page.locator('meta[property="og:description"]')).not.toHaveAttribute('content', /ZAION Soluções Digitais/);
});

for (const viewport of [{ width: 360, height: 780 }, { width: 1440, height: 860 }]) {
  test(`hero glow spans the full viewport width at ${viewport.width}px, so it has no boxed edge`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(BASE);
    const box = await page.locator('.hero-atmosphere').boundingBox();
    expect(box.x).toBeLessThanOrEqual(0.5);
    expect(box.x + box.width).toBeGreaterThanOrEqual(viewport.width - 0.5);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
  });
}

test('without internet the service worker shows the rhythm game, with a song already saved', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(BASE + 'index.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await expect.poll(() => page.evaluate(async () => !!(await caches.match('assets/musicas/metal-madness/guitar.mp3'))), { timeout: 15000 }).toBe(true);
  await context.setOffline(true);
  await page.goto(BASE + 'qualquer/endereco').catch(() => {});
  await expect(page.locator('h1')).toHaveText('Você está sem internet.');
  await expect(page.locator('#snake')).toHaveCount(0);
  await page.locator('#jogar-agora').click();
  await expect(page.locator('#musica-titulo')).not.toBeEmpty({ timeout: 15000 });
  await expect(page.locator('#jogar')).toBeEnabled({ timeout: 15000 });
  await context.close();
});

test('on phones the back of the portrait turns without 3D, so the text stays sharp', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto(BASE + 'index.html?lang=pt');
  await expect(page.locator('html')).toHaveClass(/app-ready/);
  await page.locator('#identity-card').tap();
  await expect(page.locator('.identity-back')).toHaveCSS('opacity', '1');
  await expect(page.locator('.identity-back')).toHaveCSS('transform', 'none');
  await expect(page.locator('.identity-flipper')).toHaveCSS('transform', 'none');
  await expect(page.locator('.identity-front')).toHaveCSS('opacity', '0');
  const fora = await page.locator('.orb-tools-list>span').evaluateAll((spans) => {
    const c = document.querySelector('.identity-back').getBoundingClientRect(), r = c.width / 2;
    return spans.filter((s) => { const b = s.getBoundingClientRect(); return [[b.left, b.top], [b.right, b.top], [b.left, b.bottom], [b.right, b.bottom]].some(([x, y]) => Math.hypot(x - c.left - r, y - c.top - r) > r - 6); }).map((s) => s.textContent);
  });
  expect(fora).toEqual([]);
  await context.close();
});

test('the offline song survives a new version and comes back on any online visit, without opening the home again', async ({ browser }) => {
  const context = await browser.newContext();
  const page = await context.newPage();
  const faltando = () => page.evaluate(async () => (await Promise.all(['song.mp3', 'guitar.mp3', 'notes.mid', 'song.ini', 'License.txt']
    .map(async (n) => (await caches.match('assets/musicas/metal-madness/' + n)) ? null : n))).filter(Boolean));
  await page.goto(BASE + 'index.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await expect.poll(faltando, { timeout: 15000 }).toEqual([]);
  // fica num cache com nome fixo, que a troca de versão não apaga
  expect(await page.evaluate(async () => !!(await (await caches.open('zaion-musica')).match('assets/musicas/metal-madness/song.mp3')))).toBe(true);
  await page.evaluate(() => caches.delete('zaion-musica'));
  await page.goto(BASE + 'um/endereco/qualquer');
  await expect.poll(faltando, { timeout: 15000 }).toEqual([]);
  await context.setOffline(true);
  await page.goto(BASE + 'qualquer/endereco').catch(() => {});
  await page.locator('#jogar-agora').click();
  await expect(page.locator('#jogar')).toBeEnabled({ timeout: 15000 });
  await page.locator('#jogar').click();
  await expect(page.locator('#pausar')).toBeVisible({ timeout: 15000 });
  await context.close();
});
