/* Para o site rodar em computador fraco: o que está fora da tela fica parado, e a versão leve corta desfoque e enfeites. */
(function () {
  "use strict";
  var root = document.documentElement, n = navigator;
  var cores = n.hardwareConcurrency || 8, memoria = n.deviceMemory || 8;
  if (matchMedia("(pointer: fine)").matches && (cores <= 2 || (cores <= 4 && memoria <= 4))) root.classList.add("leve");
  if (!("IntersectionObserver" in window)) return;
  var olho = new IntersectionObserver(function (vistos) {
    vistos.forEach(function (v) { v.target.classList.toggle("fora", !v.isIntersecting); });
  }, { rootMargin: "80px" });
  document.querySelectorAll("main > section, footer").forEach(function (parte) { olho.observe(parte); });
})();
