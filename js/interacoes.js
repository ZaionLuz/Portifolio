/* Zaion portfolio: micro-interações: progresso, textura, marquee, brilho e cursor */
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

    /* Direto nos dois elementos: uma variável na raiz recalcularia a página inteira a cada passo da rolagem */
    var ticking = false, lastP = -1, arc = top.querySelector("circle");
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = root.scrollHeight - innerHeight, y = scrollY;
        var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        var pq = Math.round(p * 100); if (pq !== lastP) { lastP = pq; bar.style.transform = "scaleX(" + pq / 100 + ")"; arc.style.strokeDashoffset = 138.2 * (1 - pq / 100); }
        root.classList.toggle("fx-scrolled", y > 24);
        top.classList.toggle("is-on", y > innerHeight * 0.8);
      });
    }
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll, { passive: true });
    onScroll();

    /* Revelação de títulos e listas em sequência */
    var targets = doc.querySelectorAll(".content-section h2, .content-section .eyebrow, #project-filters, .hero-actions");
    var staggers = ["project-filters"];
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
    var SPOT = ".skill-card, .process-grid > li, .contact-form";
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
