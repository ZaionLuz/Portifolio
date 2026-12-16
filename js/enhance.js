/* Zaion portfolio: camada de micro-interações (progresso, brilho, magnetismo, revelações). */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;

  function el(tag, cls, html) { var n = doc.createElement(tag); n.className = cls; if (html) n.innerHTML = html; return n; }

  function init() {
    root.classList.add("fx-ready");

    /* Progresso de leitura + header + botão topo */
    var bar = el("div", "fx-progress"); bar.setAttribute("aria-hidden", "true");
    var top = el("button", "fx-top", '<svg viewBox="0 0 46 46" aria-hidden="true"><circle cx="23" cy="23" r="22"/></svg><svg class="fx-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>');
    top.type = "button";
    top.setAttribute("aria-label", root.lang && root.lang.indexOf("en") === 0 ? "Back to top" : "Voltar ao topo");
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); });
    doc.body.appendChild(bar); doc.body.appendChild(top);

    var ticking = false, lastP = -1;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = root.scrollHeight - innerHeight, y = scrollY;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        var pq = Math.round(p * 100); if (pq !== lastP) { lastP = pq; root.style.setProperty("--fx-progress", (pq / 100).toFixed(2)); }
        root.classList.toggle("fx-scrolled", y > 24);
        top.classList.toggle("is-on", y > innerHeight * 0.8);
      });
    }
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    onScroll();

    /* Revelação de títulos e listas em sequência */
    var targets = doc.querySelectorAll(".content-section h2, .content-section .eyebrow, #services-grid, #project-filters, .hero-actions");
    var staggers = ["services-grid", "project-filters"];
    staggers.forEach(function (id) {
      var g = doc.getElementById(id); if (!g) return;
      g.classList.add("fx-stagger");
      Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--fx-i", i); });
    });
    if ("IntersectionObserver" in window && !reduced) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { (e.target.__fx || e.target).classList.add("fx-in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
      Array.prototype.forEach.call(targets, function (t) {
        /* h2 recortado tem área zero: observa o contêiner */
        if (t.tagName === "H2" && t.parentElement) { t.parentElement.__fx = t; io.observe(t.parentElement); }
        else io.observe(t);
      });
    } else {
      Array.prototype.forEach.call(targets, function (t) { t.classList.add("fx-in"); });
    }
    /* Grades preenchidas depois (conteúdo dinâmico) recebem índices também */
    if ("MutationObserver" in window) {
      staggers.forEach(function (id) {
        var g = doc.getElementById(id); if (!g) return;
        new MutationObserver(function () {
          Array.prototype.forEach.call(g.children, function (c, i) { c.style.setProperty("--fx-i", i); });
        }).observe(g, { childList: true });
      });
    }

    if (reduced || !fine) return;

    /* Botões magnéticos */
    doc.addEventListener("pointermove", function (e) {
      var b = e.target.closest && e.target.closest(".button-primary, .button-secondary");
      if (!b) return;
      var r = b.getBoundingClientRect();
      b.style.setProperty("--fx-mx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
      b.style.setProperty("--fx-my", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px");
    }, { passive: true });
    doc.addEventListener("pointerout", function (e) {
      var b = e.target.closest && e.target.closest(".button-primary, .button-secondary");
      if (b && !b.contains(e.relatedTarget)) { b.style.removeProperty("--fx-mx"); b.style.removeProperty("--fx-my"); }
    });
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();

/* ===== Repaginação v2: textura, faixa, numerais, spotlight, constelação, cursor ===== */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  function init() {
    /* Faixa de tecnologias logo após o hero */
    var hero = doc.getElementById("home");
    if (hero && !doc.querySelector(".fx-marquee")) {
      var words = ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Python", "Java", "Git", "UI Design", "Identidade visual", "Landing pages", "Responsivo"];
      var group = words.map(function (w) { return "<span>" + w + "</span><i></i>"; }).join("");
      var mq = doc.createElement("div");
      mq.className = "fx-marquee"; mq.setAttribute("aria-hidden", "true");
      mq.innerHTML = '<div class="fx-marquee-track"><div class="fx-marquee-group">' + group + '</div><div class="fx-marquee-group">' + group + "</div></div>";
      hero.parentNode.insertBefore(mq, hero.nextSibling);
    }

    /* Z gigante em 3D na seção Stack */
    var sv = doc.querySelector(".stack-visual");
    if (sv && !sv.querySelector(".fx-z3d")) {
      var layers = "";
      for (var k = 0; k < 22; k++) layers += '<i style="--z:' + (k - 11) * 1.6 + '"' + (k === 21 ? ' class="fx-face"' : k === 0 ? ' class="fx-face"' : "") + ">Z</i>";
      var z3 = doc.createElement("div"); z3.className = "fx-z3d"; z3.setAttribute("aria-hidden", "true");
      z3.innerHTML = '<div class="fx-z3d-spin">' + layers + "</div>";
      sv.appendChild(z3); sv.classList.add("fx-has-z");
    }

    if (reduced || !fine) return;

    /* Spotlight nos cards (inclui os gerados depois) */
    var SPOT = ".service-card, .skill-card, .process-grid > li, .contact-form";
    function mark() {
      each(doc.querySelectorAll(SPOT), function (c) { c.classList.add("fx-spot"); if (c.parentElement) c.parentElement.classList.add("fx-spot-group"); });
    }
    mark(); setTimeout(mark, 1500);
    doc.addEventListener("pointermove", function (e) {
      var g = e.target.closest && e.target.closest(".fx-spot-group");
      if (!g) return;
      each(g.querySelectorAll(".fx-spot"), function (c) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--fx-sx", (e.clientX - r.left) + "px");
        c.style.setProperty("--fx-sy", (e.clientY - r.top) + "px");
      });
    }, { passive: true });

    /* Inclinação 3D nas mídias dos projetos */
    doc.addEventListener("pointermove", function (e) {
      var m = e.target.closest && e.target.closest(".project-media");
      if (!m) return;
      var r = m.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      m.style.setProperty("--fx-ry", (x * 8).toFixed(2) + "deg");
      m.style.setProperty("--fx-rx", (y * -8).toFixed(2) + "deg");
    }, { passive: true });
    doc.addEventListener("pointerout", function (e) {
      var m = e.target.closest && e.target.closest(".project-media");
      if (m && !m.contains(e.relatedTarget)) { m.style.removeProperty("--fx-rx"); m.style.removeProperty("--fx-ry"); }
    });

  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();

/* ===== v3: vitrine de projetos, nome interativo e CTA final ===== */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  var en = function () { return (root.lang || "").indexOf("en") === 0; };

  function init() {
    /* Primeiro projeto visível vira destaque; imagens revelam ao rolar */
    var grid = doc.getElementById("project-grid");
    if (grid) {
      var io = ("IntersectionObserver" in window && !reduced) ? new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("fx-in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -12% 0px" }) : null;
      var feature = function () {
        var cards = grid.querySelectorAll("[data-project-card]"), first = null;
        Array.prototype.forEach.call(cards, function (c) {
          if (!first && !c.hidden) first = c;
          if (!c.classList.contains("fx-in")) { if (io) io.observe(c); else c.classList.add("fx-in"); }
        });
        var k = 0; Array.prototype.forEach.call(cards, function (c) { c.classList.remove("fx-featured"); if (!c.hidden) c.style.setProperty("--k", k++); }); if (window.__fxStack) window.__fxStack();
      };
      feature();
      new MutationObserver(function () { requestAnimationFrame(feature); }).observe(grid, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    }

    /* Nome do hero: divide em letras (refaz quando o idioma reescreve o texto) */
    var h1 = doc.getElementById("hero-title");
    if (h1) {
      var mo, letters = [];
      var split = function () {
        if (mo) mo.disconnect();
        var idx = 0; letters = [];
        Array.prototype.forEach.call(h1.children, function (part) {
          if (part.querySelector(".fx-ch") && part.querySelector(".sr-only")) { Array.prototype.forEach.call(part.querySelectorAll(".fx-ch"), function (c) { letters.push(c); idx++; }); return; }
          var txt = part.textContent; part.textContent = "";
          var sr = doc.createElement("span"); sr.className = "sr-only"; sr.textContent = txt; part.appendChild(sr);
          Array.prototype.forEach.call(txt, function (ch) {
            var s = doc.createElement("span"); s.className = "fx-ch"; s.setAttribute("aria-hidden", "true");
            s.textContent = ch; s.style.setProperty("--fx-li", idx++); part.appendChild(s); letters.push(s);
          });
        });
        if (mo) mo.observe(h1, { childList: true, subtree: true, characterData: true });
      };
      mo = new MutationObserver(split);
      split();
      if (fine && !reduced) {
        var raf = 0, px = 0, py = 0, active = false;
        var apply = function () {
          raf = 0;
          if (!active) { letters.forEach(function (l) { l.style.removeProperty("--fx-w"); l.style.removeProperty("--fx-ty"); }); return; }
          /* lê todas as posições primeiro, depois escreve (sem layout thrash) */
          var ks = letters.map(function (l) {
            var r = l.getBoundingClientRect(), dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2);
            return Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy) / 260);
          });
          letters.forEach(function (l, i) {
            l.style.setProperty("--fx-w", Math.round(650 + ks[i] * 250));
            l.style.setProperty("--fx-ty", (-ks[i] * 6).toFixed(1) + "px");
          });
        };
        h1.addEventListener("pointermove", function (e) { px = e.clientX; py = e.clientY; active = true; if (!raf) raf = requestAnimationFrame(apply); });
        h1.addEventListener("pointerleave", function () { active = false; if (!raf) raf = requestAnimationFrame(apply); });
      }
    }

    /* CTA final antes do rodapé */
    var footer = doc.querySelector(".site-footer");
    if (footer && !doc.querySelector(".fx-cta")) {
      var cta = doc.createElement("section"); cta.className = "fx-cta section-shell";
      var paint = function () {
        cta.setAttribute("aria-label", en() ? "Start a project" : "Começar um projeto");
        cta.innerHTML = "<small>" + (en() ? "Next step" : "Próximo passo") + '</small><a href="#contact">' +
          (en() ? "Let’s build something" : "Vamos criar algo juntos") + ' <span class="fx-cta-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></a>';
      };
      paint(); footer.parentNode.insertBefore(cta, footer);
      new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["lang"] });
    }
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();

/* "Ver ao vivo": fica sempre ao lado do botão "Ler estudo de caso" (posição sem transformações) */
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
  var wide = window.matchMedia("all");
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
      cards.forEach(function (c, i) { c.style.setProperty("--p", ps[i].toFixed(2)); });
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.__fxStack = req;
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    if (wide.addEventListener) wide.addEventListener("change", function () { grid.querySelectorAll("[data-project-card]").forEach(function (c) { c.style.removeProperty("--p"); }); req(); });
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
  var t = document.getElementById("hero-title");
  if (t && "IntersectionObserver" in window) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { t.classList.add("fx-seen"); io.disconnect(); } }, { threshold: .3 }); io.observe(t); } else if (t) t.classList.add("fx-seen");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ps = document.querySelectorAll(".about-story p"), groups = [], busy = false;
  function split(p) {
    if (p.querySelector(".fx-w")) return;
    var txt = p.textContent; p.textContent = "";
    txt.split(/(\s+)/).forEach(function (w) { if (/^\s+$/.test(w)) p.appendChild(document.createTextNode(w)); else if (w) { var s = document.createElement("span"); s.className = "fx-w"; s.textContent = w; p.appendChild(s); } });
  }
  function build() { busy = true; groups = []; Array.prototype.forEach.call(ps, function (p) { split(p); groups.push({ p: p, w: p.querySelectorAll(".fx-w") }); }); busy = false; tick(); }
  var raf = 0, touchOnly = matchMedia("(hover: none), (pointer: coarse)").matches;
  function tick() {
    raf = 0; if (touchOnly) return; var vh = innerHeight;
    groups.forEach(function (g) { var r = g.p.getBoundingClientRect(); var pr = (vh * .88 - r.top) / (r.height + vh * .35); pr = Math.max(0, Math.min(1, pr)); var n = Math.round(pr * g.w.length); for (var i = 0; i < g.w.length; i++) g.w[i].classList.toggle("on", i < n); });
  }
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", function () { if (!raf) raf = requestAnimationFrame(tick); });
  new MutationObserver(function () { if (!busy) build(); }).observe(document.querySelector(".about-story") || document.body, { childList: true, subtree: true, characterData: true });
  build();
})();
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var secs = Array.prototype.slice.call(document.querySelectorAll("section.content-section")), items = [], busy = false, raf = 0;
  function split(h) {
    if (h.querySelector(".fx-hw")) return;
    var txt = h.textContent; h.setAttribute("aria-label", txt); h.textContent = "";
    txt.split(/(\s+)/).forEach(function (w) { if (/^\s+$/.test(w)) h.appendChild(document.createTextNode(" ")); else if (w) { var o = document.createElement("span"); o.className = "fx-hw"; o.setAttribute("aria-hidden", "true"); var i = document.createElement("span"); i.textContent = w; o.appendChild(i); h.appendChild(o); } });
  }
  function build() { busy = true; items = secs.map(function (s) { s.classList.add("fx-sec"); var h = s.querySelector("h2"); if (h) split(h); return { s: s, h: h, w: h ? h.querySelectorAll(".fx-hw>span") : [] }; }); busy = false; tick(); }
  function tick() {
    raf = 0; if (matchMedia("(hover: none), (pointer: coarse)").matches) return; var vh = innerHeight;
    items.forEach(function (it) {
      var top = it.s.getBoundingClientRect().top, p = Math.max(0, Math.min(1, (vh - top) / (vh * .55)));
      it.s.style.setProperty("--sp", p.toFixed(3));
      if (!it.h) return; var hp = Math.max(0, Math.min(1, (vh * .98 - it.h.getBoundingClientRect().top) / (vh * .18))), n = it.w.length;
      for (var i = 0; i < n; i++) { var w = Math.max(0, Math.min(1, hp * (n + 1.5) - i)); it.w[i].style.setProperty("--wp", (1 - Math.pow(1 - w, 3)).toFixed(3)); }
    });
  }
  addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
  addEventListener("resize", function () { if (!raf) raf = requestAnimationFrame(tick); });
  secs.forEach(function (s) { var h = s.querySelector("h2"); if (h) new MutationObserver(function () { if (!busy) build(); }).observe(h, { childList: true, characterData: true, subtree: true }); });
  build();
})();
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var stage = document.querySelector(".identity-stage"), card = document.getElementById("identity-card");
  if (!stage || !card) return;
  var w = document.createElement("span"); w.className = "fx-3d";
  var halo = stage.querySelector(".portrait-halo-window"); stage.insertBefore(w, halo || card);
  if (halo) w.appendChild(halo); w.appendChild(card);
  ["fx-ring", "fx-ring", "fx-glare"].forEach(function (c) { var s = document.createElement("span"); s.className = c; s.setAttribute("aria-hidden", "true"); w.appendChild(s); });
  var tx = 0, ty = 0, src = "scroll", raf = 0;
  function apply() { raf = 0; w.style.setProperty("--rx", (-ty * 16).toFixed(2) + "deg"); w.style.setProperty("--ry", (tx * 18).toFixed(2) + "deg"); w.style.setProperty("--gx", (50 + tx * 40) + "%"); w.style.setProperty("--gy", (40 + ty * 40) + "%"); w.style.setProperty("--go", src === "scroll" ? ".5" : "1"); }
  function req() { if (!raf) raf = requestAnimationFrame(apply); }
  function clamp(v) { return Math.max(-1, Math.min(1, v)); }
  if (matchMedia("(pointer: fine)").matches) {
    addEventListener("pointermove", function (e) { var r = w.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; src = "mouse"; w.classList.add("live"); tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * .9)); ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * .9)); req(); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", function () { w.classList.remove("live"); tx = ty = 0; req(); });
  }
  req();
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
  /* Estudo de caso: números contam ao aparecer; linha do tempo troca a tela conforme a rolagem */
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function wire(root) {
    if (!root || root.__fx) return; root.__fx = true;
    var scroller = root.closest("dialog") || null;
    if (!reduced) root.querySelectorAll(".case-metrics [data-count]").forEach(function (el) {
      var end = +el.getAttribute("data-count"), t0 = 0;
      var step = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 900); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      el.textContent = "0"; requestAnimationFrame(step);
    });
    var flow = root.querySelector(".case-flow"); if (!flow) return;
    var imgs = flow.querySelectorAll(".case-flow-screen img"), steps = flow.querySelectorAll(".case-flow-steps li");
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; var i = +e.target.getAttribute("data-flow"); steps.forEach(function (s, j) { s.classList.toggle("on", j === i); }); imgs.forEach(function (im, j) { im.classList.toggle("on", j === i); }); }); }, { root: null, rootMargin: "-45% 0px -45% 0px" });
    steps.forEach(function (s) { io.observe(s); });
  }
  var host = document.getElementById("project-detail-content");
  if (host) new MutationObserver(function () { var cs = host.querySelector(".case-study"); if (cs) wire(cs); }).observe(host, { childList: true, subtree: true });
})();
(function () {
  /* Modo recrutador: tudo o que importa em 30 segundos */
  var D = window.ZaionContent; if (!D) return;
  var en = function () { return document.documentElement.lang === "en"; };
  var L = function (pt, e) { return en() ? e : pt; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var dlg;
  var picks = [
    { id: "rota304", img: "assets/rota304-sistema-480w.webp", line: L("Sistema de mesas e comandas feito para o restaurante Rota 304 · 72 rotas de API · 39 testes", "Table and order system built for the Rota 304 restaurant · 72 API routes · 39 tests"), stack: "React · Node.js · TypeScript · Socket.IO" },
    { id: "fantasy", img: "assets/fantasy-basquete-480w.webp", line: L("Fantasy com simulador próprio · 98 rotas de API · app mobile, desktop e terminal", "Fantasy game with its own simulator · 98 API routes · mobile, desktop and terminal apps"), stack: "Python · FastAPI · PySide6 · PWA" },
    { id: "marta", img: "assets/marta-andrade-site-480w.webp", line: L("Site institucional publicado para uma cirurgiã-dentista", "Published website for a dental surgeon"), stack: "React · TypeScript · Tailwind CSS" }
  ];
  function render() {
    var proj = function (id) { return (D.projects || []).filter(function (p) { return p.id === id; })[0] || {}; };
    dlg.innerHTML = '<div class="fx-rec-in">' +
      '<div class="fx-rec-top"><img src="assets/zaion-portrait.webp" alt="" width="72" height="72"><div><h2 id="fx-rec-title">' + esc(D.site.name) + '</h2><p>' + esc(L("Estudante de Ciência da Computação (IFCE) · em busca de estágio", "Computer Science student (IFCE) · looking for an internship")) + '</p></div><button type="button" class="fx-rec-close" aria-label="' + esc(L("Fechar", "Close")) + '">×</button></div>' +
      '<div class="fx-rec-pills"><span class="ok"><b aria-hidden="true">●</b> ' + esc(L("Aberto a projetos e oportunidades", "Open to projects and roles")) + '</span><span>' + esc(L("Remoto · todo o Brasil", "Remote · Brazil")) + '</span><span>' + esc(L("Fuso de Brasília (UTC−3)", "Brasília time (UTC−3)")) + '</span><span>' + esc(L("Português nativo · inglês", "Portuguese (native) · English")) + '</span></div>' +
      '<h3>STACK</h3><div class="fx-rec-pills" style="margin-top:0">' + ["TypeScript", "JavaScript", "React", "Node.js", "Python", "FastAPI", "SQL / Prisma", "HTML e CSS", "Git", "Playwright", "Design de interface"].map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + '</div>' +
      '<h3>' + esc(L("3 PROJETOS PARA OLHAR PRIMEIRO", "3 PROJECTS TO SEE FIRST")) + '</h3><div class="fx-rec-proj">' + picks.map(function (k) {
        var p = proj(k.id), site = p.links && p.links.site, demo = window.__fxDemo && (k.id === "rota304" || k.id === "fantasy");
        return '<article><img src="' + k.img + '" alt="" loading="lazy" width="96" height="64"><div><strong>' + esc(p.title || k.id) + '</strong><small>' + esc(k.line) + ' — ' + esc(k.stack) + '</small>' +
          (demo ? '<button type="button" data-rec-demo="' + k.id + '">' + esc(L("Testar ao vivo", "Try it live")) + '</button>' : site ? '<a href="' + esc(site) + '" target="_blank" rel="noopener noreferrer">' + esc(L("Ver site", "View site")) + ' ↗</a>' : '') +
          '<button type="button" data-rec-case="' + k.id + '">' + esc(L("Estudo de caso", "Case study")) + '</button>' +
          (p.links && p.links.repo ? '<a href="' + esc(p.links.repo) + '" target="_blank" rel="noopener noreferrer">' + esc(L("Código", "Code")) + ' ↗</a>' : '') + '</div></article>';
      }).join("") + '</div>' +
      '<div class="fx-rec-act"><a class="pri" href="mailto:' + esc(D.site.email) + '">' + esc(L("Enviar e-mail", "Send email")) + '</a><a href="https://www.linkedin.com/in/zaion-araujo" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="' + esc(D.site.github) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://wa.me/' + esc(D.site.phone) + '" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a><a href="' + (en() ? "assets/resume-zaion-araujo.pdf" : "assets/curriculo-zaion-araujo.pdf") + '" download>' + esc(L("Baixar CV (PDF)", "Download CV (PDF)")) + '</a></div></div>';
  }
  function open() {
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.className = "fx-rec"; dlg.setAttribute("aria-labelledby", "fx-rec-title"); document.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) {
        var t = e.target;
        if (t === dlg || t.closest(".fx-rec-close")) return dlg.close();
        var d = t.closest("[data-rec-demo]"); if (d) { dlg.close(); window.__fxDemo(d.getAttribute("data-rec-demo")); return; }
        var c = t.closest("[data-rec-case]"); if (c) { dlg.close(); var a = document.querySelector('[data-project-open="' + c.getAttribute("data-rec-case") + '"]'); if (a) location.assign(a.getAttribute("href")); return; }
      });
    }
    var other = document.querySelector("dialog[open]"); if (other && other !== dlg) other.close();
    render(); dlg.showModal(); dlg.querySelector(".fx-rec-close").focus();
    try { history.replaceState(null, "", "#recrutador"); } catch (e) {}
    dlg.addEventListener("close", function once() { dlg.removeEventListener("close", once); if (location.hash === "#recrutador") try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} });
  }
  window.__fxRecruiter = open;
  var anchor = document.getElementById("command-open");
  if (anchor) {
    var b = document.createElement("button"); b.type = "button"; b.className = "fx-rec-btn";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg><span></span>';
    var lab = function () { b.querySelector("span").textContent = L("Resumo em 30s", "30s summary"); b.setAttribute("aria-label", L("Resumo em 30s: abrir para recrutadores", "30s summary: open for recruiters")); }; lab();
    new MutationObserver(lab).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    b.addEventListener("click", open); anchor.parentNode.insertBefore(b, anchor);
  }
  if (/^#(recrutador|recruiter)$/.test(location.hash) || /[?&](recrutador|recruiter)\b/.test(location.search)) setTimeout(open, 400);
})();
(function () {
  /* Ferramentas sempre visíveis em volta do retrato */
  var stage = document.querySelector(".identity-stage"); if (!stage || stage.querySelector(".fx-tools")) return;
  var tools = [["HTML e CSS", -62, -30], ["JavaScript", 58, -40], ["TypeScript", 66, 6], ["React", -64, 14], ["Node.js", 50, 42], ["Python", -46, 46], ["Git", 4, -54], ["Design", 2, 56, 1]];
  var ul = document.createElement("ul"); ul.className = "fx-tools"; ul.setAttribute("aria-label", document.documentElement.lang === "en" ? "Tools I use" : "Ferramentas que uso");
  tools.forEach(function (t, i) { var li = document.createElement("li"); li.textContent = t[0]; li.style.setProperty("--x", t[1] + "%"); li.style.setProperty("--y", t[2] + "%"); li.style.setProperty("--d", (-i * .7) + "s"); ul.appendChild(li); });
  var mobile = matchMedia("(max-width: 760px)");
  function place() { var flat = mobile.matches || ul.classList.contains("fx-flat"); var host = flat ? stage.parentNode : stage; if (ul.parentNode !== host) { if (flat) stage.parentNode.insertBefore(ul, stage.nextSibling); else stage.appendChild(ul); } }
  place(); if (mobile.addEventListener) mobile.addEventListener("change", place);
  /* Os nomes ficam num anel fora da foto: nunca entram no retrato */
  var ang = { "HTML e CSS": -148, "JavaScript": -52, "TypeScript": -8, "React": 180, "Node.js": 38, "Python": 142, "Git": -96, "Design": 90 };
  function ring() {
    ul.classList.remove("fx-flat"); place();
    if (mobile.matches) { ul.childNodes.forEach(function (li) { li.style.removeProperty("--x"); li.style.removeProperty("--y"); }); return; }
    var card = stage.querySelector(".identity-card") || stage; var R = card.offsetWidth / 2 + 34;
    var maxX = Math.max(0, (document.documentElement.clientWidth - 24) / 2), tight = false;
    var sr = stage.getBoundingClientRect(), cx = sr.left + sr.width / 2;
    ul.childNodes.forEach(function (li) {
      var a = (ang[li.textContent] || 0) * Math.PI / 180, w = li.offsetWidth, h = li.offsetHeight;
      var d = R + Math.abs(Math.cos(a)) * w / 2 + Math.abs(Math.sin(a)) * h / 2;
      var x = Math.cos(a) * d, y = Math.sin(a) * d;
      var lim = Math.min(maxX, cx - 12 - w / 2); if (x < -lim) { tight = true; x = -lim; }
      li.style.setProperty("--x", x.toFixed(1) + "px"); li.style.setProperty("--y", y.toFixed(1) + "px");
    });
    if (tight) { ul.classList.add("fx-flat"); place(); }
  }
  ring(); addEventListener("resize", ring); addEventListener("load", ring);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ring);
  if (mobile.addEventListener) mobile.addEventListener("change", ring);
})();

/* v13 vídeo real da demo no card (hover no desktop, ao centralizar no celular) */
(function () {
  var V = { rota304: "assets/video/rota304.webm", barbermanager: "assets/video/barbermanager.webm", fantasy: "assets/video/fantasy.webm" };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var touch = matchMedia("(hover: none)").matches;
  Object.keys(V).forEach(function (id) {
    var card = document.querySelector('[data-project-card="' + id + '"]'); if (!card) return;
    var media = card.querySelector(".project-media"); if (!media) return;
    var v;
    function play() {
      if (!v) { v = document.createElement("video"); v.className = "fx-vid"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none"; v.setAttribute("aria-hidden", "true"); v.src = V[id]; media.appendChild(v); }
      var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      media.classList.add("fx-vid-on");
    }
    function stop() { if (v) v.pause(); media.classList.remove("fx-vid-on"); }
    if (touch) {
      new IntersectionObserver(function (es) { es.forEach(function (e) { e.isIntersecting ? play() : stop(); }); }, { rootMargin: "-35% 0px -35% 0px" }).observe(card);
    } else {
      card.addEventListener("pointerenter", play); card.addEventListener("pointerleave", stop);
      card.addEventListener("focusin", play); card.addEventListener("focusout", stop);
    }
  });
})();

(function () {
  /* Contato rápido flutuante + bloco "Em evolução" */
  var root = document.documentElement, en = function () { return root.lang && root.lang.indexOf("en") === 0; };
  var L = function (pt, e) { return en() ? e : pt; };
  var ico = { in: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.2 8.6h3.1V19H5.2V8.6zM6.7 3.8a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6zM10.5 8.6h3v1.4h.1c.4-.8 1.4-1.7 3-1.7 3.2 0 3.8 2.1 3.8 4.8V19h-3.1v-5.2c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V19h-3.1V8.6z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/></svg>',
    gh: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5a9.5 9.5 0 0 0-3 18.5c.5.1.7-.2.7-.5v-1.7c-2.7.6-3.2-1.2-3.2-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.1-.2-4.4-1.1-4.4-4.7 0-1 .4-1.9 1-2.5-.1-.2-.4-1.2.1-2.5 0 0 .8-.3 2.6 1a9 9 0 0 1 4.8 0c1.8-1.2 2.6-1 2.6-1 .5 1.3.2 2.3.1 2.5.6.7 1 1.5 1 2.5 0 3.6-2.2 4.4-4.3 4.6.3.3.6.9.6 1.8v2.6c0 .3.2.6.7.5A9.5 9.5 0 0 0 12 2.5z"/></svg>' };
  var dock = document.createElement("nav"); dock.className = "fx-dock"; dock.setAttribute("aria-label", L("Contato rápido", "Quick contact"));
  function link(href, label, svg, ext) { var a = document.createElement("a"); a.href = href; a.setAttribute("aria-label", label); a.title = label; if (ext) { a.target = "_blank"; a.rel = "noopener noreferrer"; } a.innerHTML = svg; return a; }
  dock.appendChild(link("https://www.linkedin.com/in/zaion-araujo", "LinkedIn", ico.in, true));
  dock.appendChild(link("mailto:Zaion0301@gmail.com", L("Enviar e-mail", "Send email"), ico.mail, false));
  dock.appendChild(link("https://github.com/ZaionLuz", "GitHub", ico.gh, true));
  document.body.appendChild(dock);
  var past = false, atContact = false, inProj = false, small = matchMedia("(max-width: 640px)");
  function upd() { dock.classList.toggle("is-on", past && !atContact && !(inProj && small.matches)); }
  var hero = document.getElementById("home"), contact = document.getElementById("contact");
  if ("IntersectionObserver" in window) {
    if (hero) new IntersectionObserver(function (e) { past = !e[0].isIntersecting; upd(); }, { threshold: 0.05 }).observe(hero);
    if (contact) new IntersectionObserver(function (e) { atContact = e[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(contact);
    var projs = document.getElementById("project-grid"); if (projs) new IntersectionObserver(function (e) { inProj = e[0].isIntersecting; upd(); }, { threshold: 0 }).observe(projs);
  }

  function learn() {
    var grid = document.querySelector("#about .process-grid"), old = document.querySelector(".fx-learn"); if (old) old.remove();
    if (grid) {
    var items = [
      [L("Cursando", "Studying"), L("Ciência da Computação no IFCE", "Computer Science at IFCE")],
      [L("Backend e dados", "Backend and data"), "Django · PostgreSQL · FastAPI"],
      [L("Pagamentos e tempo real", "Payments and real time"), "Mercado Pago · Socket.IO · PWA"],
      [L("Qualidade", "Quality"), L("Testes automatizados · GitHub Actions", "Automated tests · GitHub Actions")]
    ];
    var box = document.createElement("div"); box.className = "fx-learn";
    box.innerHTML = '<div><p class="eyebrow">' + L("EM EVOLUÇÃO", "ALWAYS LEARNING") + '</p><h3>' + L("O que venho praticando.", "What I keep practising.") + '</h3></div><ul>' + items.map(function (i) { return '<li><small>' + i[0] + '</small><strong>' + i[1] + '</strong></li>'; }).join("") + '</ul>';
    grid.parentNode.insertBefore(box, grid.nextSibling);
    }
  }
  learn();
  new MutationObserver(function () { dock.setAttribute("aria-label", L("Contato rápido", "Quick contact")); dock.firstChild.nextSibling.setAttribute("aria-label", L("Enviar e-mail", "Send email")); learn(); }).observe(root, { attributes: true, attributeFilter: ["lang"] });
})();
