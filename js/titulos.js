/* Zaion portfolio: títulos: nome interativo, palavras, h2 e identidade 3D */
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
