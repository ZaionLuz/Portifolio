import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const BASE = '/Portifolio/';
const SLUGS = ['rota304', 'barbermanager', 'fantasy', 'libras', 'leitorlabial', 'helly', 'marta', 'corte-navalha', 'palheta-solar'];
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
  for (const slug of ['rota304', 'barbermanager', 'fantasy', 'libras', 'leitorlabial']) {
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

test('sitemap lists the home page and the eighteen project pages', async () => {
  const xml = fs.readFileSync('sitemap.xml', 'utf8');
  expect((xml.match(/<loc>/g) || []).length).toBe(19);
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

test('the line beside the steps of a case fills as they are read', async ({ page }) => {
  await page.goto(BASE + 'projetos/rota304/');
  const list = page.locator('.case-flow-steps').first();
  await list.scrollIntoViewIfNeeded();
  await list.locator('li').last().evaluate((step) => step.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect.poll(() => list.evaluate((el) => new DOMMatrix(getComputedStyle(el, '::after').transform).d)).toBeGreaterThan(.9);
});

test('card videos are small enough and linked from their cards', async () => {
  for (const nome of ['barbermanager', 'rota304']) {
    expect(fs.statSync(`assets/video/${nome}.webm`).size, nome).toBeLessThanOrEqual(200 * 1024);
    expect(fs.readFileSync('js/projetos-fx.js', 'utf8')).toContain(`assets/video/${nome}.webm`);
  }
});

test.describe('card video', () => {
  test.use({ reducedMotion: 'no-preference', contextOptions: { reducedMotion: 'no-preference' } });

  test('plays on hover for a system and goes back to the photo', async ({ page }) => {
    await page.goto(BASE + 'index.html');
    for (const id of ['barbermanager']) {
      const card = page.locator(`[data-project-card="${id}"]`), media = card.locator('.project-media');
      await card.scrollIntoViewIfNeeded();
      await card.dispatchEvent('pointerenter');
      await expect(media).toHaveClass(/fx-vid-on/);
      await expect.poll(() => media.locator('video').evaluate((v) => v.currentTime)).toBeGreaterThan(0);
      await card.dispatchEvent('pointerleave');
      await expect(media).not.toHaveClass(/fx-vid-on/);
    }
  });

  test('the website cards stay still photos', async ({ page }) => {
    await page.goto(BASE + 'index.html');
    for (const id of ['marta', 'seudente']) {
      const card = page.locator(`[data-project-card="${id}"]`);
      await card.scrollIntoViewIfNeeded();
      await card.dispatchEvent('pointerenter');
      await expect(card.locator('video')).toHaveCount(0);
    }
  });

  test('the photo stays when the video cannot load', async ({ page }) => {
    await page.route('**/js/projetos-fx.js*', async (route) => {
      const resposta = await route.fetch();
      await route.fulfill({ response: resposta, body: (await resposta.text()).replace('assets/video/barbermanager.webm', 'assets/video/nao-existe.webm') });
    });
    await page.goto(BASE + 'index.html');
    const card = page.locator('[data-project-card="barbermanager"]'), media = card.locator('.project-media');
    await card.scrollIntoViewIfNeeded();
    await card.dispatchEvent('pointerenter');
    await expect(media.locator('video')).toHaveCount(1);
    await expect.poll(() => media.locator('video').evaluate((v) => v.error !== null)).toBe(true);
    await expect(media).not.toHaveClass(/fx-vid-on/);
  });
});

test('card photos are never narrower than the space they fill', async ({ page }) => {
  for (const width of [1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(BASE + 'index.html');
    const fotos = await page.locator('[data-project-card] .project-media img').evaluateAll((imgs) => Promise.all(imgs.map(async (img) => {
      img.loading = 'eager';
      await img.decode();
      const arquivo = new Image();
      arquivo.src = img.currentSrc;
      await arquivo.decode();
      return { foto: img.currentSrc.split('/').pop(), arquivo: arquivo.naturalWidth, espaco: img.offsetWidth };
    })));
    expect(fotos).toHaveLength(9);
    for (const f of fotos) expect(f.arquivo, `${f.foto} em ${width}px`).toBeGreaterThanOrEqual(f.espaco);
  }
});

test('both websites compare the previous and the current version', async ({ page }) => {
  for (const [slug, antes, agora] of [['marta', 'marta-antes', 'marta-andrade-site'], ['corte-navalha', 'corte-navalha-antes', 'corte-navalha-demo']]) {
    await page.goto(`${BASE}projetos/${slug}/index.html`);
    const box = page.locator('.case-ba-box');
    await box.scrollIntoViewIfNeeded();
    await expect(box.locator('img').nth(0)).toHaveAttribute('src', new RegExp(`/${agora}\\.webp$`));
    await expect(box.locator('img').nth(1)).toHaveAttribute('src', new RegExp(`/${antes}\\.webp$`));
    for (const img of await box.locator('img').all()) await expect.poll(() => img.evaluate((i) => Math.round((i.naturalWidth / i.naturalHeight) * 100))).toBe(160);
    await box.locator('input').fill('80');
    await expect(page.locator('.case-ba')).toHaveCSS('--cut', '80%');
  }
});

test('home cards repeat the text, photo description and real photo size of the content file', async ({ page }) => {
  const html = fs.readFileSync('index.html', 'utf8');
  const janela = {};
  new Function('window', fs.readFileSync('js/content.js', 'utf8'))(janela);
  await page.goto(BASE + 'index.html');
  for (const id of ['marta', 'seudente']) {
    const p = janela.ZaionContent.projects.find((x) => x.id === id);
    const bloco = html.slice(html.indexOf(`data-project-card="${id}"`)).split('</article>')[0];
    expect(bloco).toContain(`<p data-project-summary>${p.card.pt}</p>`);
    expect(bloco).toContain(`alt="${p.imageAlt.pt}"`);
    const [w, h] = await page.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); return [i.naturalWidth, i.naturalHeight]; }, p.image);
    expect(bloco).toContain(`width="${w}" height="${h}"`);
    expect(bloco).toContain(`.webp ${w}w"`);
  }
});

test('only the code portrait opens the page: no intro screen or curtain, and name and projects button show at once', async ({ page }) => {
  await page.addInitScript(() => { window.__first = null; const t = () => { const h = document.querySelector('#hero-title'), b = document.querySelector('.hero .button-primary'); if (h && b && window.__first === null) { const ok = [...h.querySelectorAll('.fx-ch'), h, b].every((e) => +getComputedStyle(e).opacity === 1) && b.getBoundingClientRect().top < innerHeight; if (ok) window.__first = Math.round(performance.now()); } requestAnimationFrame(t); }; t(); });
  await page.goto(BASE + 'index.html');
  await expect(page.locator('#intro')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.classList.contains('fx-intro'))).toBe(false);
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.__first)).toBeLessThan(1000);
});
