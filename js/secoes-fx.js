/* Zaion portfolio: seções: bloco de estudo e contato */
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
