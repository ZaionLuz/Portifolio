/* Service worker: sem internet, mostra o jogo de ritmo da 404 com uma música já guardada. */
var CACHE = 'zaion-offline-v14';
var CACHE_MUSICA = 'zaion-musica'; // nome fixo: a troca de versão não apaga a música já baixada
var SHELL = ['404.html', 'css/base.css', 'css/pagina-404.css', 'js/pagina-404.js', 'assets/favicon.svg', 'assets/fonts/geist-latin.woff2', 'assets/fonts/geist-mono-latin.woff2']
  .concat(['acervo', 'cena', 'chart', 'erros', 'faiscas', 'guardadas', 'jogo', 'midi', 'musica', 'partida', 'pasta', 'pista', 'recorde', 'sng', 'som', 'song-ini', 'sorteio', 'tempo'].map(function (n) { return 'js/jogo/' + n + '.js'; }));
/* A música pesa uns 3,4 MB: fica fora da instalação, para a versão nova assumir logo mesmo em internet lenta. */
var MUSICA = ['song.mp3', 'guitar.mp3', 'notes.mid', 'song.ini', 'License.txt'].map(function (n) { return 'assets/musicas/metal-madness/' + n; });

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(SHELL.map(function (u) { return c.add(u).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return /^zaion-/.test(k) && k !== CACHE && k !== CACHE_MUSICA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); })
    .then(function () { guardarMusica(); })); // sem esperar: as páginas não ficam paradas pelo download
});

/* Baixa o que ainda falta da música. Se já está tudo guardado, não gasta internet. */
var baixando = null;
function guardarMusica() {
  baixando = baixando || caches.open(CACHE_MUSICA).then(function (c) {
    return Promise.all(MUSICA.map(function (u) { return c.match(u).then(function (ja) { return ja || c.add(u); }).catch(function () {}); }));
  }).then(function () { baixando = null; });
  return baixando;
}

self.addEventListener('message', function (e) {
  if (e.data === 'guardar-musica') e.waitUntil(guardarMusica());
});

/* A página 404 guardada, marcada para ela falar de falta de internet em vez de endereço errado. */
function semInternet() {
  return caches.match('404.html').then(function (r) {
    if (!r) return Response.error();
    return r.text().then(function (t) {
      return new Response(t.replace('<html ', '<html data-offline '), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    });
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) { e.waitUntil(guardarMusica()); return res; }, semInternet));
    return;
  }
  e.respondWith(fetch(req).then(function (res) {
    if (res && res.status === 200 && SHELL.some(function (u) { return req.url.indexOf(u) !== -1; })) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () { return caches.match(req); }));
});
