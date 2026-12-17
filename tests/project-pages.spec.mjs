import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const BASE = '/Portifolio/';
const SLUGS = ['rota304', 'barbermanager', 'fantasy', 'helly', 'marta', 'corte-navalha'];
const SITE = 'https://zaionluz.github.io/Portifolio/';

for (const slug of SLUGS) {
  for (const lang of ['pt', 'en']) {
    const path = `${BASE}projetos/${slug}/${lang === 'en' ? 'en/' : ''}index.html`;
    test(`project page ${slug} (${lang}) has metadata, content and works without JavaScript`, async ({ browser }) => {
      const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
      const page = await context.newPage();
      await page.goto(path);
      const canonical = `${SITE}projetos/${slug}/${lang === 'en' ? 'en/' : ''}`;
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', canonical);
      await expect(page.locator('link[hreflang="pt-BR"]')).toHaveAttribute('href', `${SITE}projetos/${slug}/`);
      await expect(page.locator('link[hreflang="en"]')).toHaveAttribute('href', `${SITE}projetos/${slug}/en/`);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE}assets/og/${slug}.jpg`);
      expect((await page.locator('meta[name=description]').getAttribute('content')).length).toBeGreaterThan(40);
      await expect(page.locator('html')).toHaveAttribute('lang', lang === 'en' ? 'en' : 'pt-BR');
      await expect(page.locator('h1')).toBeVisible();
      expect(await page.locator('.case-block').count()).toBeGreaterThanOrEqual(3);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await context.close();
    });
  }
}

test('system pages open with problem, what was built and technical challenge', async ({ page }) => {
  for (const slug of ['rota304', 'barbermanager', 'fantasy']) {
    await page.goto(`${BASE}projetos/${slug}/index.html`);
    const titles = await page.locator('.case-block h2').allTextContents();
    expect(titles[0]).toMatch(/O problema/);
    expect(titles[1]).toMatch(/O que eu construí/);
    expect(titles.join('|')).toMatch(/Desafio técnico e solução/);
  }
});

test('theme toggle persists on a project page and the language link reaches the other page', async ({ page }) => {
  await page.goto(`${BASE}projetos/rota304/index.html`);
  const html = page.locator('html');
  const start = await html.getAttribute('data-theme');
  await page.locator('#theme-toggle').click();
  await expect(html).not.toHaveAttribute('data-theme', start);
  await page.reload();
  await expect(html).not.toHaveAttribute('data-theme', start);
  await page.locator('.project-lang').click();
  await expect(page).toHaveURL(/projetos\/rota304\/en\/$/);
});

test('sitemap lists the home page and the twelve project pages', async () => {
  const xml = fs.readFileSync('sitemap.xml', 'utf8');
  expect((xml.match(/<loc>/g) || []).length).toBe(13);
  for (const slug of SLUGS) {
    expect(xml).toContain(`${SITE}projetos/${slug}/</loc>`);
    expect(xml).toContain(`${SITE}projetos/${slug}/en/</loc>`);
  }
});

test('generated pages are in sync with js/content.js', async () => {
  const { execFileSync } = await import('node:child_process');
  const before = SLUGS.map((s) => fs.readFileSync(`projetos/${s}/index.html`, 'utf8'));
  execFileSync('node', ['scripts/gerar-paginas.mjs']);
  const after = SLUGS.map((s) => fs.readFileSync(`projetos/${s}/index.html`, 'utf8'));
  expect(after).toEqual(before);
});

test('BarberManager demo: pick service, barber and time, then see it on the day agenda', async ({ page }) => {
  await page.goto(`${BASE}demos/barbermanager/index.html`);
  await expect(page.locator('.demo-faixa')).toContainText('dados fictícios');
  await page.locator('[data-servico="3"]').click();
  await page.locator('[data-barbeiro="2"]').click();
  await page.locator('[data-dia]').nth(1).click();
  const hora = page.locator('[data-hora]').nth(3);
  const texto = (await hora.textContent()).trim();
  await hora.click();
  await page.locator('#nome').fill('Cliente Exemplo');
  await page.locator('#form-cliente button[type=submit]').click();
  await expect(page.getByRole('heading', { name: 'Horário marcado!' })).toBeVisible();
  await page.locator('[data-ver-agenda]').click();
  const item = page.locator('.agenda li', { hasText: 'Cliente Exemplo' });
  await expect(item).toContainText(texto);
  await expect(item).toContainText('marcou online');
  await expect(item).toContainText('R$ 65,00');
  // o mesmo horário não aparece mais para o mesmo barbeiro
  await page.locator('#aba-cliente').click();
  await page.locator('[data-novo]').click();
  await page.locator('[data-servico="3"]').click();
  await page.locator('[data-barbeiro="2"]').click();
  await page.locator('[data-dia]').nth(1).click();
  await expect(page.locator(`[data-hora="${await page.evaluate((t) => { const [h, m] = t.split(':'); return +h * 60 + +m; }, texto)}"]`)).toHaveCount(0);
});

test('BarberManager demo video is small enough and linked from the card', async () => {
  expect(fs.statSync('assets/video/barbermanager.webm').size).toBeLessThanOrEqual(200 * 1024);
  expect(fs.readFileSync('js/projetos-fx.js', 'utf8')).toContain('assets/video/barbermanager.webm');
});

test('only the code portrait opens the page: no intro screen or curtain, and name and projects button show at once', async ({ page }) => {
  await page.addInitScript(() => { window.__first = null; const t = () => { const h = document.querySelector('#hero-title'), b = document.querySelector('.hero .button-primary'); if (h && b && window.__first === null) { const ok = [...h.querySelectorAll('.fx-ch'), h, b].every((e) => +getComputedStyle(e).opacity === 1) && b.getBoundingClientRect().top < innerHeight; if (ok) window.__first = Math.round(performance.now()); } requestAnimationFrame(t); }; t(); });
  await page.goto(BASE + 'index.html');
  await expect(page.locator('#intro')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.classList.contains('fx-intro'))).toBe(false);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__first)).toBeLessThan(1000);
});
