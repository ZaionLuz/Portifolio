import { test, expect } from '@playwright/test';

const BASE = 'http://127.0.0.1:4173/Portifolio/?lang=pt&focus=all';
const repos = Array.from({ length: 9 }, (_, i) => ({
  name: 'repo-' + i, full_name: 'ZaionLuz/repo-' + i, private: false, description: '', language: 'HTML',
  stargazers_count: 0, forks_count: 0, updated_at: '2026-10-0' + (i + 1) + 'T00:00:00Z', pushed_at: '2026-10-0' + (i + 1) + 'T00:00:00Z',
  html_url: 'https://github.com/ZaionLuz/repo-' + i, languages_url: 'https://api.github.com/repos/ZaionLuz/repo-' + i + '/languages', fork: false, archived: false
}));
test.beforeEach(async ({ page }) => {
  await page.route('https://api.github.com/**', (route) => route.fulfill({
    headers: { 'access-control-allow-origin': '*' }, json: route.request().url().includes('/users/') ? repos : { HTML: 10 }
  }));
});

test('reduced motion keeps the plain photo, with no code canvas', async ({ page }) => {
  await page.goto(BASE);
  await expect(page.locator('html')).toHaveClass(/app-ready/);
  await page.waitForTimeout(500);
  await expect(page.locator('.portrait-code')).toHaveCount(0);
  await expect(page.locator('.identity-photo')).toBeVisible();
});
test('code portrait sits on the photo and never blocks turning the card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(BASE);
  const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl'));
  test.skip(!webgl, 'WebGL unavailable in this browser');
  await expect(page.locator('.identity-front .portrait-code')).toHaveCount(1);
  await page.locator('#identity-card').click();
  await expect(page.locator('#identity-card')).toHaveAttribute('aria-pressed', 'true');
});
test('repository list shows six rows until expanded', async ({ page }) => {
  await page.goto(BASE);
  const rows = page.locator('.gh-table tbody tr:visible');
  await expect(rows).toHaveCount(6);
  await page.locator('.gh-more').click();
  await expect(rows).toHaveCount(9);
  await expect(page.locator('.gh-more')).toHaveText('Mostrar menos');
});
