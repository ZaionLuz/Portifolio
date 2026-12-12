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

    var ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = root.scrollHeight - innerHeight, y = scrollY;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        root.style.setProperty("--fx-progress", p.toFixed(4));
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
        Array.prototype.forEach.call(cards, function (c) { c.classList.toggle("fx-featured", c === first); });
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

/* "Ver ao vivo": fica sempre ao lado do botão "Ler estudo de caso" */
(function () {
  var grid = document.getElementById("project-grid"); if (!grid) return;
  function place() {
    grid.querySelectorAll(".fx-live").forEach(function (a) {
      var card = a.closest(".project-card"), f = card && card.querySelector(".project-card-footer");
      if (!f) return;
      var c = card.getBoundingClientRect(), r = f.getBoundingClientRect();
      var left = r.right - c.left + 10, fits = left + a.offsetWidth <= c.width;
      a.style.right = "auto";
      a.style.left = (fits ? left : r.left - c.left) + "px";
      a.style.top = (fits ? r.top - c.top : r.bottom - c.top + 10) + "px";
      a.style.bottom = "auto";
      card.style.paddingBottom = fits ? "" : (a.offsetHeight + 10) + "px";
    });
  }
  var raf = 0, sched = function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
  window.addEventListener("resize", sched);
  new MutationObserver(sched).observe(grid, { subtree: true, attributes: true, attributeFilter: ["class", "hidden"], childList: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sched);
  sched(); setTimeout(sched, 600);
})();
