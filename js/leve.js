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
/* Eclipse a cada troca de tema; só mexe em posição e opacidade, então toca até em computador fraco; com movimento reduzido não aparece. */
(function () {
  "use strict";
  var root = document.documentElement, atual = null, tema = root.getAttribute("data-theme"), espera = 0;
  function tocar() {
    // espera a abertura em pontos do tema terminar, senão o eclipse fica congelado embaixo dela
    if (root.hasAttribute("data-theme-transition")) { espera = setTimeout(tocar, 80); return; }
    if (atual) atual.remove();
    atual = document.createElement("div"); atual.className = "eclipse"; atual.setAttribute("aria-hidden", "true");
    atual.innerHTML = "<i></i><b></b>";
    var meu = atual;
    meu.addEventListener("animationend", function (e) { if (e.animationName === "eclipse-vida") meu.remove(); });
    document.body.appendChild(meu);
  }
  new MutationObserver(function () {
    var novo = root.getAttribute("data-theme"); if (novo === tema) return;
    var primeiro = !tema; tema = novo; clearTimeout(espera);
    if (primeiro || root.classList.contains("motion-reduced") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tocar();
  }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
})();
