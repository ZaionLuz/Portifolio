// Gera projetos/<slug>/ (português) e projetos/<slug>/en/ (inglês) a partir de js/content.js.
// O site não tem build: rode `node scripts/gerar-paginas.mjs` e versione o resultado.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://zaionluz.github.io/Portifolio/';
const window = {};
new Function('window', fs.readFileSync(path.join(raiz, 'js/content.js'), 'utf8'))(window);
const C = window.ZaionContent;

// id no content.js -> pasta pública
export const SLUGS = { rota304: 'rota304', barbermanager: 'barbermanager', fantasy: 'fantasy', libras: 'libras', leitorlabial: 'leitorlabial', helly: 'helly', marta: 'marta', seudente: 'corte-navalha', palheta: 'palheta-solar' };
const SISTEMAS = new Set(['rota304', 'barbermanager', 'fantasy', 'libras', 'leitorlabial', 'palheta']);
const TAMANHOS = { rota304: [1600, 1000], barbermanager: [1600, 1000], fantasy: [1600, 1000], libras: [1600, 1000], leitorlabial: [1600, 1000], helly: [909, 909], marta: [2160, 1350], seudente: [2160, 1350], palheta: [1600, 1000] };
const CORES = {
  rota304: ['#2A1608', '#8A4A12'], barbermanager: ['#17123A', '#4A3AA8'], fantasy: ['#0D1730', '#B4561C'], libras: ['#2C061C', '#A8701A'], leitorlabial: ['#2C001F', '#8A1247'],
  helly: ['#14110A', '#7A5C1E'], marta: ['#7A3B48', '#E0A98A'], seudente: ['#1B2D52', '#B51F33'], palheta: ['#200B2B', '#C2410C']
};
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const ui = {
  pt: {
    lang: 'pt-BR', og: 'pt_BR', home: 'Início', back: 'Voltar aos projetos', skip: 'Ir para o conteúdo', switchTo: 'EN', switchLabel: 'EN, read this page in English', theme: 'Alternar tema claro e escuro',
    nav: 'Navegação principal', study: 'Estudo de caso', tech: 'Tecnologias utilizadas', numbers: 'Números do projeto, contados no código',
    before: 'Antes', after: 'Depois', compare: 'Versão anterior e atual do site, lado a lado.', site: 'Visitar o site', demo: 'Explorar a demo', repo: 'Ver o código', talk: 'Conversar sobre este projeto',
    footer: 'Ideias em soluções reais.', madeBy: 'Criado por Zaion Araújo', imgPrev: 'Versão anterior do site', imgNow: 'Versão atual do site',
    sec: { overview: 'Visão geral', context: 'Contexto e objetivo', visual: 'Conceito e direção visual', build: 'Desenvolvimento e implementação', features: 'Funcionalidades', challenges: 'Desafios e soluções', result: 'Resultado e status' },
    sys: { problem: 'O problema', built: 'O que eu construí', challenge: 'Desafio técnico e solução', visual: 'Direção visual', result: 'Resultado e status' }
  },
  en: {
    lang: 'en', og: 'en_US', home: 'Home', back: 'Back to projects', skip: 'Skip to content', switchTo: 'PT', switchLabel: 'PT, ler esta página em português', theme: 'Toggle light and dark theme',
    nav: 'Main navigation', study: 'Case study', tech: 'Technologies used', numbers: 'Project numbers, counted in the code',
    before: 'Before', after: 'After', compare: 'Previous and current version of the site, side by side.', site: 'Visit the site', demo: 'Explore the demo', repo: 'View the code', talk: 'Talk about this project',
    footer: 'Ideas into real solutions.', madeBy: 'Made by Zaion Araújo', imgPrev: 'Previous version of the site', imgNow: 'Current version of the site',
    sec: { overview: 'Overview', context: 'Context and goal', visual: 'Concept and visual direction', build: 'Development and implementation', features: 'Features', challenges: 'Challenges and solutions', result: 'Result and status' },
    sys: { problem: 'The problem', built: 'What I built', challenge: 'Technical challenge and solution', visual: 'Visual direction', result: 'Result and status' }
  }
};

const paragrafos = (v) => v.map((x) => `<p>${esc(x)}</p>`).join('');
const lista = (v) => `<ul class="case-list">${v.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
const desafios = (v) => v.map((x) => `<div class="case-challenge"><h3>${esc(x.t)}</h3><p>${esc(x.d)}</p></div>`).join('');

function secoes(p, lang, u) {
  const S = p.study[lang];
  const blocos = [];
  const add = (titulo, corpo) => { if (corpo) blocos.push([titulo, corpo]); };
  if (SISTEMAS.has(p.id)) {
    add(u.sys.problem, S.context && paragrafos(S.context));
    add(u.sys.built, (S.overview ? paragrafos(S.overview) : '') + (S.build ? paragrafos(S.build) : '') + (S.features ? lista(S.features) : ''));
    if (p.flow) {
      // f = [imagem, {pt,en} título, {pt,en} texto, largura, altura]; sem JavaScript vale a lista, com ele a tela fica fixa ao lado
      const img = (f, extra) => `<img src="${rel}${f[0]}" alt="" loading="lazy" width="${f[3] || 1200}" height="${f[4] || 750}"${extra || ''}>`;
      const telas = p.flow.map((f, i) => img(f, i ? '' : ' class="on"')).join('');
      const passos = p.flow.map((f, i) => `<li${i ? '' : ' class="on"'}><figure>${img(f)}</figure><strong>${esc(f[1][lang])}</strong><p>${esc(f[2][lang])}</p></li>`).join('');
      blocos.push([p.flowTitle[lang], `<div class="case-flow"><div class="case-flow-screen" aria-hidden="true">${telas}</div><ol class="case-flow-steps">${passos}</ol></div>`, ' case-block--wide']);
    }
    add(u.sys.challenge, S.challenges && desafios(S.challenges));
    add(u.sys.visual, S.visual && paragrafos(S.visual));
    add(u.sys.result, S.result && paragrafos(S.result));
  } else {
    for (const k of ['overview', 'context', 'visual', 'build', 'features', 'challenges', 'result']) {
      const v = S[k]; if (!v || !v.length) continue;
      add(u.sec[k], k === 'features' ? lista(v) : k === 'challenges' ? desafios(v) : paragrafos(v));
    }
  }
  if (p.tech && p.tech.length) {
    blocos.push([u.tech, `<ul class="case-tech">${p.tech.map((x) => `<li><strong>${esc(x.n)}</strong><span>${esc(x.r[lang])}</span></li>`).join('')}</ul>`]);
  }
  return blocos.map(([t, c, extra = ''], i) => `<section class="case-block${extra}"><h2><span>${String(i + 1).padStart(2, '0')}</span>${esc(t)}</h2><div>${c}</div></section>`).join('\n');
}

let rel = '';
function pagina(p, lang) {
  const slug = SLUGS[p.id];
  const u = ui[lang];
  const en = lang === 'en';
  rel = en ? '../../../' : '../../';
  const urlPt = `${BASE}projetos/${slug}/`, urlEn = `${BASE}projetos/${slug}/en/`;
  const canonica = en ? urlEn : urlPt;
  const outra = en ? '../' : 'en/';
  const og = `${BASE}assets/og/${slug}.jpg`;
  const nome = (en && p.titleEn) || p.title;
  const titulo = `${nome} · Zaion Araújo`;
  const desc = p.summary[lang];
  const [pc, pl] = CORES[p.id];
  const links = p.links || {};
  const botoes = [
    links.site && `<a class="button button-primary" href="${esc(links.site)}" target="_blank" rel="noopener noreferrer">${esc(p.statusCode === 'demo' || /\/demos\//.test(links.site) ? u.demo : u.site)} ↗</a>`,
    links.repo && `<a class="button button-secondary" href="${esc(links.repo)}" target="_blank" rel="noopener noreferrer">${esc(u.repo)} ↗</a>`,
    `<a class="button button-secondary" href="${rel}${en ? '?lang=en' : ''}#contact">${esc(u.talk)}</a>`
  ].filter(Boolean).join('');
  const guia = p.demoGuide ? `<aside class="demo-guide" aria-label="${esc(p.demoGuide.title[lang])}"><h2>${esc(p.demoGuide.title[lang])}</h2><ol>${p.demoGuide.steps[lang].map((x) => `<li>${esc(x)}</li>`).join('')}</ol><p><a href="${esc(p.demoGuide.booking.href)}" target="_blank" rel="noopener noreferrer">${esc(p.demoGuide.booking.label[lang])} ↗</a></p><p class="demo-note">${esc(p.demoGuide.note[lang])}</p></aside>` : '';
  const metricas = p.metrics ? `<div class="case-metrics" aria-label="${esc(u.numbers)}">${p.metrics.map((m) => `<div><strong>${m[0]}</strong><span>${esc(m[1][lang])}</span></div>`).join('')}</div>` : '';
  const comparar = p.compare ? `<figure class="case-ba" style="--cut:50%"><div class="case-ba-box"><img src="${rel}${p.compare.now}" alt="${esc(u.imgNow)}" width="${p.compare.width}" height="${p.compare.height}" loading="lazy"><img class="case-ba-old" src="${rel}${p.compare.before}" alt="${esc(u.imgPrev)}" width="${p.compare.width}" height="${p.compare.height}" loading="lazy"><span class="case-ba-tag l">${esc(u.before)}</span><span class="case-ba-tag r">${esc(u.after)}</span></div><figcaption>${esc(u.compare)}</figcaption></figure>` : '';
  const ld = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: nome, description: desc, url: canonica, image: og, inLanguage: u.lang, author: { '@type': 'Person', name: 'Zaion Araújo', url: BASE }, keywords: p.tags[lang].join(', ') };
  if (links.repo) ld.codeRepository = links.repo;
  // Tamanho real de cada foto principal. As versões -480w e -800w em .webp ficam ao lado dela.
  const [imgW, imgH] = TAMANHOS[p.id];
  const img = `${rel}${p.image.replace(/\.(jpg|png|webp)$/, '')}`;
  return `<!DOCTYPE html>
<html lang="${u.lang}" data-theme="dark">
<head>
 <meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${esc(titulo)}</title>
 <meta name="description" content="${esc(desc)}">
 <meta name="theme-color" content="#200B2B">
 <link rel="canonical" href="${canonica}">
 <link rel="alternate" hreflang="pt-BR" href="${urlPt}">
 <link rel="alternate" hreflang="en" href="${urlEn}">
 <link rel="alternate" hreflang="x-default" href="${urlPt}">
 <meta property="og:type" content="article">
 <meta property="og:site_name" content="Zaion Araújo">
 <meta property="og:locale" content="${u.og}">
 <meta property="og:url" content="${canonica}">
 <meta property="og:title" content="${esc(titulo)}">
 <meta property="og:description" content="${esc(desc)}">
 <meta property="og:image" content="${og}">
 <meta property="og:image:type" content="image/jpeg">
 <meta property="og:image:width" content="1200">
 <meta property="og:image:height" content="630">
 <meta property="og:image:alt" content="${esc(p.imageAlt[lang])}">
 <meta name="twitter:card" content="summary_large_image">
 <meta name="twitter:title" content="${esc(titulo)}">
 <meta name="twitter:description" content="${esc(desc)}">
 <meta name="twitter:image" content="${og}">
 <link rel="icon" type="image/svg+xml" href="${rel}assets/favicon.svg" sizes="any">
 <link rel="apple-touch-icon" href="${rel}assets/apple-touch-icon.png">
 <link rel="manifest" href="${rel}site.webmanifest">
 <link rel="preload" href="${rel}assets/fonts/geist-latin.woff2" as="font" type="font/woff2" crossorigin>
 <script>(function(){var t;try{t=localStorage.getItem('zaion.theme')}catch(e){}if(t!=='light'&&t!=='dark')t=matchMedia&&matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';document.documentElement.dataset.theme=t})()</script>
 <style>@font-face{font-family:'Geist';font-style:normal;font-weight:300 900;font-display:swap;src:url(${rel}assets/fonts/geist-latin.woff2) format('woff2')}@font-face{font-family:'Geist Mono';font-style:normal;font-weight:400 600;font-display:swap;src:url(${rel}assets/fonts/geist-mono-latin.woff2) format('woff2')}</style>
 <link rel="stylesheet" href="${rel}css/base.css">
 <link rel="stylesheet" href="${rel}css/topo.css">
 <link rel="stylesheet" href="${rel}css/projetos.css">
 <link rel="stylesheet" href="${rel}css/pagina-projeto.css">
 <script type="application/ld+json">${JSON.stringify(ld)}</script>
 <script defer src="${rel}js/projeto.js"></script>
</head>
<body class="project-page" style="--pc:${pc};--pl:${pl}">
 <a class="skip-link" href="#conteudo">${esc(u.skip)}</a>
 <header class="project-bar">
  <div class="project-bar-inner">
   <a class="wordmark" href="${rel}${en ? '?lang=en' : ''}" aria-label="Zaion Araújo — ${esc(u.home)}"><span class="brand-initial" aria-hidden="true">Z</span><span class="sr-only">Zaion Araújo</span></a>
   <nav aria-label="${esc(u.nav)}"><a class="project-back" href="${rel}${en ? '?lang=en' : ''}#projects"><span aria-hidden="true">←</span> ${esc(u.back)}</a></nav>
   <div class="project-bar-actions">
    <a class="icon-button project-lang" href="${outra}" hreflang="${en ? 'pt-BR' : 'en'}" lang="${en ? 'pt-BR' : 'en'}" aria-label="${esc(u.switchLabel)}" data-lang-link="${en ? 'pt' : 'en'}">${u.switchTo}</a>
    <button class="icon-button" type="button" id="theme-toggle" data-js-only aria-label="${esc(u.theme)}"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg></button>
   </div>
  </div>
 </header>
 <main id="conteudo" class="project-main">
  <article>
   <header class="project-head">
    <div class="project-head-copy">
     <span class="status-badge status-badge--${esc(p.statusCode)}">${esc(p.status[lang])}</span>
     <h1>${esc(nome)}</h1>
     <p class="project-lead">${esc(S0(p, lang))}</p>
     <ul class="project-tags" aria-label="Tags">${p.tags[lang].map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
     <div class="case-links project-links">${botoes}</div>${guia}
    </div>
    <figure class="project-stage"><img src="${img}.webp" srcset="${img}-480w.webp 480w, ${img}-800w.webp 800w, ${img}.webp ${imgW}w" sizes="(max-width: 900px) 92vw, (max-width: 1290px) 46vw, 570px" alt="${esc(p.imageAlt[lang])}" width="${imgW}" height="${imgH}" style="view-transition-name:proj-${slug}" fetchpriority="high"></figure>
   </header>
   <div class="case-study project-study">
    ${metricas}
    ${comparar}
    ${secoes(p, lang, u)}
   </div>
  </article>
 </main>
 <footer class="project-footer"><a class="wordmark" translate="no" href="${rel}${en ? '?lang=en' : ''}">Zaion</a><p>${esc(u.footer)}</p><p>© <span id="year">2026</span> · ${esc(u.madeBy)}</p></footer>
</body>
</html>
`;
}
function S0(p, lang) { return p.study[lang].intro || p.summary[lang]; }

const gerados = [];
for (const p of C.projects) {
  const slug = SLUGS[p.id];
  if (!slug) continue;
  for (const lang of ['pt', 'en']) {
    const dir = path.join(raiz, 'projetos', slug, lang === 'en' ? 'en' : '');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), pagina(p, lang));
    gerados.push(`projetos/${slug}/${lang === 'en' ? 'en/' : ''}`);
  }
}

// sitemap.xml: página inicial + uma entrada por projeto, com os dois idiomas
const hoje = new Date().toISOString().slice(0, 10);
const alt = (pt, en) => `    <xhtml:link rel="alternate" hreflang="pt-BR" href="${pt}"/>\n    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${pt}"/>`;
let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n  <url>\n    <loc>${BASE}</loc>\n    <lastmod>${hoje}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>1.0</priority>\n${alt(BASE + '?lang=pt', BASE + '?lang=en')}\n  </url>\n`;
for (const p of C.projects) {
  const slug = SLUGS[p.id]; if (!slug) continue;
  for (const lang of ['pt', 'en']) {
    const loc = `${BASE}projetos/${slug}/${lang === 'en' ? 'en/' : ''}`;
    xml += `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${hoje}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n${alt(`${BASE}projetos/${slug}/`, `${BASE}projetos/${slug}/en/`)}\n  </url>\n`;
  }
}
fs.writeFileSync(path.join(raiz, 'sitemap.xml'), xml + '</urlset>\n');
console.log(`${gerados.length} páginas geradas.`);
