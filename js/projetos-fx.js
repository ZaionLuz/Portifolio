/* Zaion portfolio: projetos: vitrine, 'ver ao vivo', demo, vídeos dos cards */
(function () {
  var grid = document.getElementById("project-grid"); if (!grid) return;
  function offset(el, root) { var x = 0, y = 0; while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x: x, y: y }; }
  function place() {
    grid.querySelectorAll(".fx-live").forEach(function (a) {
      var card = a.closest(".project-card"), f = card && card.querySelector(".project-card-footer");
      if (!f || !f.offsetParent) return;
      var o = offset(f, card), left = o.x + f.offsetWidth + 10, fits = left + a.offsetWidth <= card.clientWidth;
      a.style.right = "auto"; a.style.bottom = "auto";
      a.style.left = (fits ? left : o.x) + "px";
      a.style.top = (fits ? o.y : o.y + f.offsetHeight + 10) + "px";
      card.style.paddingBottom = fits || matchMedia("(min-width: 901px)").matches ? "" : (a.offsetHeight + 10) + "px";
    });
  }
  var raf = 0, sched = function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
  window.addEventListener("resize", sched);
  new MutationObserver(sched).observe(grid, { subtree: true, attributes: true, attributeFilter: ["hidden"], childList: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched);
  sched(); setTimeout(sched, 600);
})();

/* ===== v4: projetos em pilha + faixa que reage à rolagem ===== */
(function () {
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var grid = document.getElementById("project-grid");
  var wide = window.matchMedia("(min-width: 901px)"); // no celular os cards só empilham: recalcular escala e sombra a cada rolagem travava
  if (grid) {
    var ticking = false;
    var update = function () {
      ticking = false;
      if (!wide.matches || reduced) return;
      var cards = Array.prototype.filter.call(grid.querySelectorAll("[data-project-card]"), function (c) { return !c.hidden; });
      var rects = cards.map(function (c) { return c.getBoundingClientRect(); });
      var ps = cards.map(function (c, i) {
        var next = rects[i + 1]; if (!next) return 0;
        var h = c.offsetHeight || 1;
        return Math.max(0, Math.min(1, 1 - (next.top - rects[i].top) / h));
      });
      cards.forEach(function (c, i) { var p = ps[i].toFixed(2); if (c.__p !== p) { c.__p = p; c.style.setProperty("--p", p); } });
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.__fxStack = req;
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    if (wide.addEventListener) wide.addEventListener("change", function () { grid.querySelectorAll("[data-project-card]").forEach(function (c) { c.__p = null; c.style.removeProperty("--p"); }); req(); });
    req();
  }

  /* Faixa de tecnologias: acelera com a rolagem e inverte ao subir */
  if (reduced) return;
  var track, anim, last = window.scrollY, v = 0, dir = 1, raf = 0;
  var find = function () { track = document.querySelector(".fx-marquee-track"); anim = track && track.getAnimations ? track.getAnimations()[0] : null; };
  var loop = function () {
    raf = 0;
    if (!anim) { find(); if (!anim) return; }
    v *= 0.9;
    anim.playbackRate = dir * (1 + Math.min(v, 60) / 6);
    if (v > 0.05) raf = requestAnimationFrame(loop); else anim.playbackRate = dir;
  };
  window.addEventListener("scroll", function () {
    var y = window.scrollY, d = y - last; last = y;
    if (d) dir = d > 0 ? 1 : -1;
    v = Math.max(v, Math.abs(d));
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
})();
(function () {
  var en = function () { return document.documentElement.lang === "en"; };
  var demos = { rota304: "demos/rota304/index.html", barbermanager: "demos/barbermanager/index.html", fantasy: "demos/fantasy/index.html" };
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Demo dentro do site */
  var dlg;
  function openDemo(id) {
    var url = demos[id]; if (!url) return false;
    var card = document.querySelector('[data-project-card="' + id + '"]'), title = card ? card.querySelector("h3").textContent : id;
    if (!dlg) { dlg = document.createElement("dialog"); dlg.className = "fx-demo"; document.body.appendChild(dlg); dlg.addEventListener("close", function () { dlg.innerHTML = ""; }); dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); }); }
    dlg.setAttribute("aria-label", "Demo: " + title);
    dlg.innerHTML = '<div class="fx-demo-bar"><span class="fx-live-dot" aria-hidden="true"></span><strong></strong><a target="_blank" rel="noopener noreferrer"></a><button type="button"></button></div><iframe loading="eager"></iframe>';
    dlg.querySelector("strong").textContent = title + (en() ? " · live demo" : " · demo ao vivo");
    var a = dlg.querySelector("a"); a.href = url; a.textContent = en() ? "New tab ↗" : "Nova aba ↗";
    var b = dlg.querySelector("button"); b.textContent = en() ? "Close" : "Fechar"; b.onclick = function () { dlg.close(); };
    var f = dlg.querySelector("iframe"); f.title = title; f.src = url;
    var open = document.querySelector("dialog[open]:not(.fx-demo)"); if (open) open.close();
    dlg.showModal(); b.focus(); return true;
  }
  window.__fxDemo = openDemo;
  var tries = [];
  Object.keys(demos).forEach(function (id) {
    var card = document.querySelector('[data-project-card="' + id + '"]'); if (!card) return;
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "fx-try";
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg><span></span>';
    var label = function () { btn.querySelector("span").textContent = en() ? "Try it here" : "Testar aqui"; }; label();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    btn.addEventListener("click", function () { openDemo(id); });
    card.appendChild(btn); tries.push({ card: card, btn: btn });
  });
  function place() { tries.forEach(function (t) { var m = t.card.querySelector(".project-media"); if (!m) return; var x = 0, y = 0, el = m; while (el && el !== t.card) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } t.btn.style.left = (x + 14) + "px"; t.btn.style.top = (y + 14) + "px"; }); }
  place(); addEventListener("resize", place); addEventListener("load", place);

  /* Lupa nas imagens dos projetos */
  if (!reduced && matchMedia("(pointer: fine)").matches) {
    var lens = document.createElement("div"); lens.className = "fx-lens"; lens.setAttribute("aria-hidden", "true"); lens.innerHTML = "<span></span>"; document.body.appendChild(lens);
    document.documentElement.classList.add("fx-lensable");
    var cur = null, Z = 2.2, nat = {};
    document.addEventListener("pointermove", function (e) {
      var m = e.target.closest && e.target.closest(".project-media");
      if (!m || e.target.closest(".fx-try") || m.querySelector(".fx-vid")) { if (cur) { lens.classList.remove("on"); cur = null; } return; }
      var img = m.querySelector("img"); if (!img) return;
      if (cur !== img) { cur = img; var hi = img.src; lens.style.backgroundImage = 'url("' + hi + '")'; if (!nat[hi]) { var pi = new Image(); pi.onload = function () { nat[hi] = pi.naturalWidth; }; pi.src = hi; } lens.querySelector("span").textContent = en() ? "Read case study" : "Ler estudo de caso"; }
      var r = img.getBoundingClientRect();
      Z = Math.max(1.6, Math.min(2.4, (nat[img.src] || 0) / r.width || 2));
      lens.style.backgroundSize = (r.width * Z) + "px " + (r.height * Z) + "px";
      lens.style.backgroundPosition = (-(e.clientX - r.left) * Z + 95) + "px " + (-(e.clientY - r.top) * Z + 95) + "px";
      lens.style.left = e.clientX + "px"; lens.style.top = e.clientY + "px"; lens.classList.add("on");
    }, { passive: true });
    addEventListener("scroll", function () { if (cur) { lens.classList.remove("on"); cur = null; } }, { passive: true });
  }

})();
(function () {
  var V = { rota304: "assets/video/rota304.webm", barbermanager: "assets/video/barbermanager.webm", fantasy: "assets/video/fantasy.webm", seudente: "assets/video/corte-navalha.webm" };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var touch = matchMedia("(hover: none)").matches;
  var videos = {}; // por card: como tocar e como parar
  Object.keys(V).forEach(function (id) {
    var card = document.querySelector('[data-project-card="' + id + '"]'); if (!card) return;
    var media = card.querySelector(".project-media"); if (!media) return;
    var v, quer = false;
    function play() {
      quer = true;
      if (!v) { v = document.createElement("video"); v.className = "fx-vid"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.setAttribute("aria-hidden", "true"); v.src = V[id]; media.appendChild(v); }
      // a foto só sai quando o vídeo começa de verdade: sem rede ou sem suporte ao formato, ela continua lá
      var mostra = function () { if (quer) media.classList.add("fx-vid-on"); }, pr = v.play();
      if (pr && pr.then) pr.then(mostra, function () {}); else mostra();
    }
    function stop() { quer = false; if (v) v.pause(); media.classList.remove("fx-vid-on"); }
    if (touch) {
      videos[id] = { play: play, stop: stop, freeze: function () { if (v) v.pause(); } };
    } else {
      card.addEventListener("pointerenter", play); card.addEventListener("pointerleave", stop);
      card.addEventListener("focusin", play); card.addEventListener("focusout", stop);
    }
  });
  if (!touch) return;

  /* No celular os cards ficam empilhados, e os cobertos continuam na tela, embaixo: só o de cima toca.
     Durante a rolagem ele fica congelado e volta quando ela para: abrir e tocar vídeo no meio do gesto trava a tela. */
  var cards = Array.prototype.slice.call(document.querySelectorAll("[data-project-card]")), naFaixa = [], doTopo = null, espera = 0, ultima = 0;
  function tocar() {
    espera = 0;
    var falta = 180 - (performance.now() - ultima);
    if (falta > 0) espera = setTimeout(tocar, falta); else if (videos[doTopo]) videos[doTopo].play();
  }
  addEventListener("scroll", function () {
    ultima = performance.now();
    if (espera || !videos[doTopo]) return;
    videos[doTopo].freeze();
    espera = setTimeout(tocar, 180);
  }, { passive: true });
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { naFaixa[cards.indexOf(e.target)] = e.isIntersecting; });
    var i = naFaixa.lastIndexOf(true), novo = i < 0 ? null : cards[i].getAttribute("data-project-card");
    if (novo === doTopo) return;
    if (videos[doTopo]) videos[doTopo].stop();
    doTopo = novo;
    if (!espera) espera = setTimeout(tocar, 180);
  }, { rootMargin: "-35% 0px -35% 0px" });
  cards.forEach(function (c) { io.observe(c); });
})();

/* Demos no Render (Fantasy e BarberManager): a hospedagem gratuita dorme sem uso, então avisa antes de abrir */
(function () {
  var t;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="fantasy-basquete.onrender.com"],a[href*="barbermanager-yk8b.onrender.com"]'); if (!a) return;
    var bm = a.href.indexOf("barbermanager-yk8b") > -1;
    var node = document.getElementById("toast"); if (!node) return;
    var en = document.documentElement.lang.indexOf("en") === 0;
    node.textContent = en ? (bm ? "Sign in with barber@gmail.com / barber123. The free host may take up to a minute to wake up." : "The free host may take up to 40 seconds to wake up on the first visit.") : (bm ? "Entre com barber@gmail.com / barber123. A hospedagem gratuita pode levar até 1 minuto para acordar." : "A hospedagem gratuita pode levar até 40 segundos para acordar na primeira visita.");
    node.hidden = false; node.classList.add("is-visible");
    clearTimeout(t); t = setTimeout(function () { node.classList.remove("is-visible"); node.hidden = true; }, bm ? 10000 : 6000);
  });
})();
