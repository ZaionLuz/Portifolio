/* Zaion portfolio: seções: ferramentas, bloco de estudo e contato */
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
