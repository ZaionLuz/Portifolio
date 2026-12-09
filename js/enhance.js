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

    /* Brilho do cursor + parallax do hero */
    var glow = el("div", "fx-glow"); glow.setAttribute("aria-hidden", "true");
    doc.body.appendChild(glow);
    var mx = 0, my = 0, gx = 0, gy = 0, running = false;
    function loop() {
      gx += (mx - gx) * 0.14; gy += (my - gy) * 0.14;
      glow.style.setProperty("--fx-x", gx.toFixed(1) + "px");
      glow.style.setProperty("--fx-y", gy.toFixed(1) + "px");
      if (Math.abs(mx - gx) > 0.3 || Math.abs(my - gy) > 0.3) requestAnimationFrame(loop); else running = false;
    }
    addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      glow.classList.add("is-on");
      root.style.setProperty("--fx-px", (mx / innerWidth - 0.5).toFixed(3));
      root.style.setProperty("--fx-py", (my / innerHeight - 0.5).toFixed(3));
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    doc.addEventListener("pointerleave", function () { glow.classList.remove("is-on"); });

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
