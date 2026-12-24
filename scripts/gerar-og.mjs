// Gera as imagens de compartilhamento (1200x630): assets/og-zaion-card.jpg, com o nome em vidro, e assets/og/<slug>.jpg, com a cor de cada projeto. Uso: node scripts/gerar-og.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const window = {};
new Function('window', fs.readFileSync(path.join(raiz, 'js/content.js'), 'utf8'))(window);
const SLUGS = { rota304: 'rota304', barbermanager: 'barbermanager', fantasy: 'fantasy', libras: 'libras', leitorlabial: 'leitorlabial', helly: 'helly', marta: 'marta', seudente: 'corte-navalha', palheta: 'palheta-solar' };
const CORES = { rota304: ['#2A1608', '#8A4A12'], barbermanager: ['#17123A', '#4A3AA8'], fantasy: ['#0D1730', '#B4561C'], libras: ['#2C061C', '#A8701A'], leitorlabial: ['#2C001F', '#8A1247'], helly: ['#14110A', '#7A5C1E'], marta: ['#7A3B48', '#E0A98A'], seudente: ['#1B2D52', '#B51F33'], palheta: ['#200B2B', '#C2410C'] };
// Os arquivos do repositório são entregues neste endereço falso: uma página sem endereço não pode ler file://
const ORIGEM = 'http://og.local/';
const url = (f) => ORIGEM + f;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
let atual = '';
await page.route(ORIGEM + '**', (rota) => {
  const f = decodeURIComponent(new URL(rota.request().url()).pathname.slice(1));
  if (!f) return rota.fulfill({ contentType: 'text/html', body: '<!doctype html>' + atual });
  // Aqui o vidro precisa ser desenhado em resolução cheia mesmo sem placa de vídeo
  if (f === 'js/vidro.js') return rota.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(raiz, f), 'utf8').replace('soft = /swift', 'soft = false && /swift') });
  return rota.fulfill({ path: path.join(raiz, f) });
});
async function foto(html, destino, pronto) {
  atual = html;
  await page.goto(ORIGEM, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  if (pronto) { await page.waitForSelector(pronto); await page.waitForTimeout(3500); }
  const falhas = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
  if (falhas.length) throw new Error('Imagem não carregou: ' + falhas.join(', '));
  await page.screenshot({ path: path.join(raiz, destino), type: 'jpeg', quality: 88 });
}
const FONTES = `@font-face{font-family:G;src:url(${url('assets/fonts/geist-latin.woff2')});font-weight:300 900}
@font-face{font-family:M;src:url(${url('assets/fonts/geist-mono-latin.woff2')});font-weight:400 600}
*{box-sizing:border-box;margin:0}`;

await foto(`<html data-theme=dark><meta charset=utf-8><style>${FONTES}
@font-face{font-family:Geist;src:url(${url('assets/fonts/geist-latin.woff2')});font-weight:300 900}
@font-face{font-family:'Geist Mono';src:url(${url('assets/fonts/geist-mono-latin.woff2')});font-weight:400 600}
body{width:1200px;height:630px;overflow:hidden;background:#200B2B;color:#FFF0E4;font-family:G}
#home{position:relative;width:1200px;height:630px;isolation:isolate}.hero-atmosphere{position:absolute;inset:0;z-index:-1}.hero-vidro{width:100%;height:100%;display:block}
.hero-eyebrow{position:absolute;left:64px;top:52px;font:500 21px M}
#hero-title{position:absolute;left:50px;top:104px;width:690px;font-weight:650;letter-spacing:-.06em}#hero-title span{display:block}#hero-title span:first-child{aspect-ratio:1280/404;color:transparent}
#hero-title span:last-child{font-size:104px;line-height:1;color:#FFB067;padding-left:14px;margin-top:4px}
p{position:absolute;left:64px;top:462px;width:660px;font-size:37px;line-height:1.28;letter-spacing:-.02em}
img{position:absolute;right:66px;top:140px;width:350px;height:350px;border-radius:50%;object-fit:cover;outline:2px solid #FFB067;outline-offset:13px}</style>
<section id=home><div class=hero-atmosphere></div><div class=hero-eyebrow>Estudante de Ciência da Computação</div><h1 id=hero-title><span>Zaion</span><span>Araújo</span></h1><p>Busco meu primeiro estágio em desenvolvimento de software.</p><img src="${url('assets/zaion-portrait.png')}"></section>
<script src="${url('js/vidro.js')}"></script>`, 'assets/og-zaion-card.jpg', '#hero-title.is-vidro');
for (const p of window.ZaionContent.projects) {
  const slug = SLUGS[p.id]; if (!slug) continue;
  const [pc, pl] = CORES[p.id];
  const html = `<meta charset=utf-8><style>
${FONTES}
body{width:1200px;height:630px;display:flex;align-items:center;gap:48px;padding:0 70px;font-family:G;color:#FFF9F3;background:radial-gradient(70% 90% at 78% 110%,${pl},transparent 70%),${pc};overflow:hidden}
.t{flex:1}.k{font:500 18px M;letter-spacing:.12em;text-transform:uppercase;color:#FFB067;margin-bottom:18px}h1{font-size:62px;line-height:1.04;letter-spacing:-.04em;margin-bottom:22px}p{font-size:26px;line-height:1.35;color:#FFF0E4}
.f{margin-top:34px;font:500 18px M;color:#E3CDC4}.i{flex:none;width:520px;border-radius:14px;overflow:hidden;box-shadow:0 30px 60px -20px rgba(0,0,0,.7);background:#000}.i img{display:block;width:100%;height:auto;max-height:430px;object-fit:cover;object-position:top}</style>
<div class=t><div class=k>Estudo de caso</div><h1>${esc(p.title)}</h1><p>${esc(p.summary.pt)}</p><div class=f>Zaion Araújo · zaionluz.github.io/Portifolio</div></div>
<div class=i><img src="${url(p.image)}"${p.id === 'helly' ? ' style="object-fit:contain;padding:18px"' : ''}></div>`;
  await foto(html, `assets/og/${slug}.jpg`);
}
await browser.close();
console.log('Imagens de compartilhamento geradas.');
