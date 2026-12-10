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

/* ===== Repaginação v2: textura, faixa, numerais, spotlight, constelação, cursor ===== */
(function () {
  "use strict";
  var doc = document, root = doc.documentElement;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  function init() {
    /* Textura */
    var grain = doc.createElement("div"); grain.className = "fx-grain"; grain.setAttribute("aria-hidden", "true");
    doc.body.appendChild(grain);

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

    /* Numerais gigantes a partir do número do eyebrow (01, 02…) */
    var sections = doc.querySelectorAll(".content-section");
    each(sections, function (s, i) { s.setAttribute("data-fx-num", (i + 1 < 10 ? "0" : "") + (i + 1)); });
    if (!reduced) {
      var tick = false;
      addEventListener("scroll", function () {
        if (tick) return; tick = true;
        requestAnimationFrame(function () {
          tick = false;
          each(sections, function (s) {
            var r = s.getBoundingClientRect();
            if (r.bottom < 0 || r.top > innerHeight) return;
            s.style.setProperty("--fx-shift", ((r.top - innerHeight / 2) * -0.15).toFixed(1));
          });
        });
      }, { passive: true });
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

    /* Cursor anel */
    var ring = doc.createElement("div"); ring.className = "fx-ring"; ring.setAttribute("aria-hidden", "true");
    doc.body.appendChild(ring);
    var tx = -99, ty = -99, cx = -99, cy = -99, ringRun = false;
    function ringLoop() {
      cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
      ring.style.setProperty("--fx-rx2", cx.toFixed(1) + "px");
      ring.style.setProperty("--fx-ry2", cy.toFixed(1) + "px");
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) requestAnimationFrame(ringLoop); else ringRun = false;
    }
    addEventListener("pointermove", function (e) {
      tx = e.clientX; ty = e.clientY; ring.classList.add("is-on");
      var hot = e.target.closest && e.target.closest("a, button, [role='button'], input, select, textarea, .project-media");
      ring.classList.toggle("is-hover", !!hot);
      if (!ringRun) { ringRun = true; requestAnimationFrame(ringLoop); }
    }, { passive: true });
    doc.addEventListener("pointerleave", function () { ring.classList.remove("is-on"); });

    /* Constelação interativa no hero */
    var atm = doc.querySelector(".hero-atmosphere");
    if (!atm || !atm.getContext && !doc.createElement("canvas").getContext) return;
    var cv = doc.createElement("canvas"); cv.className = "fx-constellation"; cv.setAttribute("aria-hidden", "true");
    atm.appendChild(cv);
    var ctx = cv.getContext("2d"); if (!ctx) return;
    var W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), pts = [], mouse = { x: -9999, y: -9999 }, rgb = "213,139,190", visible = true, frame = 0;
    function color() { rgb = (getComputedStyle(root).getPropertyValue("--accent-rgb") || rgb).trim(); }
    function size() {
      var r = atm.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, W * H / 16000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25, r: Math.random() * 1.6 + 0.6 });
    }
    function draw() {
      frame = 0;
      if (!visible || doc.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 22000) { var f = (22000 - d2) / 22000 * 0.6; p.x += dx / Math.sqrt(d2 + 1) * f; p.y += dy / Math.sqrt(d2 + 1) * f; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = "rgba(" + rgb + ",.75)"; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ex = p.x - q.x, ey = p.y - q.y, e2 = ex * ex + ey * ey;
          if (e2 < 15000) { ctx.strokeStyle = "rgba(" + rgb + "," + (0.28 * (1 - e2 / 15000)).toFixed(3) + ")"; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        if (d2 < 30000) { ctx.strokeStyle = "rgba(" + rgb + "," + (0.4 * (1 - d2 / 30000)).toFixed(3) + ")"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
      frame = requestAnimationFrame(draw);
    }
    function start() { if (!frame) frame = requestAnimationFrame(draw); }
    color(); size(); cv.classList.add("is-on"); start();
    addEventListener("resize", function () { size(); }, { passive: true });
    hero.addEventListener("pointermove", function (e) { var r = atm.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    hero.addEventListener("pointerleave", function () { mouse.x = mouse.y = -9999; });
    new MutationObserver(color).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(hero);
    doc.addEventListener("visibilitychange", function () { if (!doc.hidden) start(); });
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", init); else init();
})();
