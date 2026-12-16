// Gera assets/og/<slug>.jpg (1200x630) com a cor da marca de cada projeto. Uso: node scripts/gerar-og.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const window = {};
new Function('window', fs.readFileSync(path.join(raiz, 'js/content.js'), 'utf8'))(window);
const SLUGS = { rota304: 'rota304', barbermanager: 'barbermanager', fantasy: 'fantasy', helly: 'helly', marta: 'marta', seudente: 'corte-navalha' };
const CORES = { rota304: ['#2A1608', '#8A4A12'], barbermanager: ['#17123A', '#4A3AA8'], fantasy: ['#0D1730', '#B4561C'], helly: ['#14110A', '#7A5C1E'], marta: ['#4A1826', '#A8505E'], seudente: ['#1C090D', '#8E1B30'] };
const url = (f) => pathToFileURL(path.join(raiz, f)).href;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const p of window.ZaionContent.projects) {
  const slug = SLUGS[p.id]; if (!slug) continue;
  const [pc, pl] = CORES[p.id];
  const html = `<meta charset=utf-8><style>
@font-face{font-family:G;src:url(${url('assets/fonts/geist-latin.woff2')});font-weight:300 900}
@font-face{font-family:M;src:url(${url('assets/fonts/geist-mono-latin.woff2')});font-weight:400 600}
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;display:flex;align-items:center;gap:48px;padding:0 70px;font-family:G;color:#FFF4FA;background:radial-gradient(70% 90% at 78% 110%,${pl},transparent 70%),${pc};overflow:hidden}
.t{flex:1}.k{font:500 18px M;letter-spacing:.12em;text-transform:uppercase;color:#F2B8E2;margin-bottom:18px}h1{font-size:62px;line-height:1.04;letter-spacing:-.04em;margin-bottom:22px}p{font-size:26px;line-height:1.35;color:#F3D3E6}
.f{margin-top:34px;font:500 18px M;color:#CBA5C1}.i{flex:none;width:520px;border-radius:14px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(0,0,0,.7);background:#000}.i img{display:block;width:100%;height:auto;max-height:430px;object-fit:cover;object-position:top}</style>
<div class=t><div class=k>Estudo de caso</div><h1>${esc(p.title)}</h1><p>${esc(p.summary.pt)}</p><div class=f>Zaion Araújo · zaionluz.github.io/Portifolio</div></div>
<div class=i><img src="${url(p.image)}"></div>`;
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(raiz, 'assets/og', `${slug}.jpg`), type: 'jpeg', quality: 86 });
}
await browser.close();
console.log('Imagens de compartilhamento geradas.');
