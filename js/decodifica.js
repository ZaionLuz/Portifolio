/* Texto que se decodifica: rótulos embaralham por um instante ao entrar na tela e na troca PT/EN. */
(function () {
  "use strict";
  var root = document.documentElement, SIGNS = "ABCDEFGHJKLMNPRSTUVXZ0123456789#%&/<>*+=";
  /* só rótulos em fonte mono: a largura não muda e nada em volta se mexe */
  var TARGETS = ".eyebrow [data-t], .hero-location [data-t], .project-kind";
  var live = new Map(), timer = 0;
  function calm() { return root.classList.contains("motion-reduced") || matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function inView(el) { var r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 0 && r.top < innerHeight; }
  function tick() {
    live.forEach(function (job, el) {
      /* alguém mudou o texto no meio do caminho: respeita o texto novo */
      if (el.textContent !== job.shown) { live.delete(el); return; }
      job.step++; var done = Math.floor(job.step * job.text.length / 12), out = "";
      for (var i = 0; i < job.text.length; i++) out += i < done || /[\s·]/.test(job.text[i]) ? job.text[i] : SIGNS[Math.random() * SIGNS.length | 0];
      if (done >= job.text.length) { out = job.text; live.delete(el); }
      el.textContent = job.shown = out;
    });
    if (!live.size) { clearInterval(timer); timer = 0; }
  }
  function decode(el) {
    if (el.children.length) return; var old = live.get(el), text = old && old.shown === el.textContent ? old.text : el.textContent;
    if (!text.trim()) return;
    live.set(el, { text: text, shown: el.textContent, step: 0 }); if (!timer) timer = setInterval(tick, 40);
  }
  document.addEventListener("portfolio:languagechange", function () {
    if (!ready || calm()) return;
    document.querySelectorAll(TARGETS).forEach(function (el) { if (inView(el)) decode(el); });
  });
  var ready = false; addEventListener("load", function () { setTimeout(function () { ready = true; }, 300); });
  if (!("IntersectionObserver" in window) || calm()) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); if (!calm()) decode(e.target); } }); }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".content-section .eyebrow [data-t]").forEach(function (el) { io.observe(el); });
})();
