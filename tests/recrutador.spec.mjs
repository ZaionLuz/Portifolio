import { test, expect } from '@playwright/test';

test('test total on the hero matches the sum shown on the projects', async ({ page }) => {
  await page.goto('index.html?lang=pt');
  const total = await page.evaluate(() => {
    const body = JSON.stringify(window.ZaionContent);
    return ['39 testes automáticos', '86 testes automatizados'].every((t) => body.includes(t)) && /53 (testes|automated)/.test(body) ? 39 + 86 + 53 : 0;
  });
  await expect(page.locator('.hero-proof li').first()).toHaveText(`${total} testes automatizados`);
});

test('résumé link follows the language and the file exists', async ({ page, request }) => {
  await page.goto('index.html?lang=pt');
  const link = page.locator('.hero-cv');
  await expect(link).toHaveAttribute('href', 'assets/curriculo-zaion-araujo.pdf');
  await page.locator('#language-toggle').click();
  await expect(link).toHaveAttribute('href', 'assets/resume-zaion-araujo.pdf');
  expect((await request.get('assets/resume-zaion-araujo.pdf')).status()).toBe(200);
});

test('a technology leads to the project that uses it', async ({ page }) => {
  await page.goto('index.html?lang=pt');
  await page.locator('[data-skill="React"]').click();
  await expect(page.locator('[data-project-card="libras"]')).toBeInViewport({ ratio: 0.6 });
  await page.locator('[data-skill="FastAPI"]').click();
  await expect(page.locator('[data-project-card="fantasy"] h3')).toBeInViewport();
});

test('the technology cards open with the three strongest projects and leave Rota 304 out', async ({ page }) => {
  await page.goto('index.html?lang=pt');
  const usados = await page.locator('.skill-card[data-skill-project]').evaluateAll((cards) => cards.map((c) => c.dataset.skillProject));
  expect(usados.slice(0, 5)).toEqual(['libras', 'libras', 'leitorlabial', 'leitorlabial', 'fantasy']);
  expect(usados).not.toContain('rota304');
});
