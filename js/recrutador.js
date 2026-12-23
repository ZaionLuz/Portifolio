/* Zaion portfolio: modo recrutador */
(function () {
  /* Modo recrutador: tudo o que importa em 30 segundos */
  var D = window.ZaionContent; if (!D) return;
  var en = function () { return document.documentElement.lang === "en"; };
  var L = function (pt, e) { return en() ? e : pt; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var dlg;
  /* função, e não lista fixa: o texto acompanha a troca de idioma */
  var picks = function () { return [
    { id: "libras", img: "assets/libras-480w.webp", line: L("Lê o alfabeto manual de Libras e 28 sinais pela webcam · redes treinadas em PyTorch · 388 testes", "Reads Libras fingerspelling and 28 signs through the webcam · networks trained in PyTorch · 388 tests"), stack: "Python · PyTorch · React · TypeScript" },
    { id: "leitorlabial", img: "assets/leitorlabial-480w.webp", line: L("Protótipo de TCC: acompanha os lábios pela webcam; ainda não reconhece palavras", "Thesis prototype: tracks the lips through the webcam; does not recognize words yet"), stack: "Python · React · TypeScript" },
    { id: "fantasy", img: "assets/fantasy-basquete-480w.webp", line: L("Fantasy com simulador próprio, app mobile e desktop · 98 rotas de API · 86 testes", "Fantasy game with its own simulator, mobile and desktop apps · 98 API routes · 86 tests"), stack: "Python · FastAPI · PySide6 · PWA" },
    { id: "rota304", img: "assets/rota304-sistema-480w.webp", line: L("Mesas e comandas em tempo real para restaurante · 72 rotas de API · 39 testes", "Real-time tables and orders for a restaurant · 72 API routes · 39 tests"), stack: "React · Node.js · TypeScript · Socket.IO" },
    { id: "barbermanager", img: "assets/barbermanager-480w.webp", line: L("Agenda SaaS para barbearias com assinatura pelo Mercado Pago · 53 testes", "SaaS booking for barbershops with Mercado Pago subscriptions · 53 tests"), stack: "Python · Django · PostgreSQL" },
    { id: "marta", img: "assets/marta-andrade-site-480w.webp", line: L("Site publicado para uma cirurgiã-dentista", "Published website for a dental surgeon"), stack: "React · TypeScript · Tailwind CSS" }
  ]; };

  function render() {
    var proj = function (id) { return (D.projects || []).filter(function (p) { return p.id === id; })[0] || {}; };
    dlg.innerHTML = '<div class="fx-rec-in">' +
      '<div class="fx-rec-top"><img src="assets/zaion-portrait.webp" alt="" width="72" height="72"><div><h2 id="fx-rec-title">' + esc(D.site.name) + '</h2><p>' + esc(L("Ciência da Computação no IFCE · 5º período · previsão de formatura em 2028", "Computer Science at IFCE · 5th semester · graduating in 2028")) + '</p></div><button type="button" class="fx-rec-close" aria-label="' + esc(L("Fechar", "Close")) + '">×</button></div>' +
      '<div class="fx-rec-pills"><span class="ok"><b aria-hidden="true">●</b> ' + esc(L("Busco estágio em desenvolvimento", "Looking for a dev internship")) + '</span><span>' + esc(L("Remoto · todo o Brasil", "Remote · Brazil")) + '</span><span>' + esc(L("Fuso de Brasília (UTC−3)", "Brasília time (UTC−3)")) + '</span><span>' + esc(L("Inglês B2 (EF SET)", "English B2 (EF SET)")) + '</span></div>' +
      '<h3>STACK</h3><div class="fx-rec-pills" style="margin-top:0">' + ["Python", "Django", "FastAPI", "Java", "TypeScript", "React", "Node.js", "PostgreSQL", "MySQL", "Prisma", "Git", "Playwright", "GitHub Actions"].map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + '</div>' +
      '<h3>' + esc(L("PROJETOS PARA OLHAR PRIMEIRO", "PROJECTS TO SEE FIRST")) + '</h3><div class="fx-rec-proj">' + picks().map(function (k) {
        var p = proj(k.id), site = p.links && p.links.site, demo = window.__fxDemo && k.id !== "marta";
        return '<article><img src="' + k.img + '" alt="" loading="lazy" width="96" height="64"><div><strong>' + esc(L(p.title, p.titleEn || p.title) || k.id) + '</strong><small>' + esc(k.line) + ' — ' + esc(k.stack) + '</small>' +
          (demo ? '<button type="button" data-rec-demo="' + k.id + '">' + esc(L("Testar ao vivo", "Try it live")) + '</button>' : site ? '<a href="' + esc(site) + '" target="_blank" rel="noopener noreferrer">' + esc(L("Ver site", "View site")) + ' ↗</a>' : '') +
          '<button type="button" data-rec-case="' + k.id + '">' + esc(L("Estudo de caso", "Case study")) + '</button>' +
          (p.links && p.links.repo ? '<a href="' + esc(p.links.repo) + '" target="_blank" rel="noopener noreferrer">' + esc(L("Código", "Code")) + ' ↗</a>' : '') + '</div></article>';
      }).join("") + '</div>' +
      '<div class="fx-rec-act"><a class="pri" href="mailto:' + esc(D.site.email) + '">' + esc(L("Enviar e-mail", "Send email")) + '</a><a href="https://www.linkedin.com/in/zaion-araujo" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="' + esc(D.site.github) + '" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://wa.me/' + esc(D.site.phone) + '" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a><a href="' + (en() ? "assets/resume-zaion-araujo.pdf" : "assets/curriculo-zaion-araujo.pdf") + '" download>' + esc(L("Baixar CV (PDF)", "Download CV (PDF)")) + '</a></div></div>';
  }
  function open() {
    if (!dlg) {
      dlg = document.createElement("dialog"); dlg.className = "fx-rec"; dlg.setAttribute("aria-labelledby", "fx-rec-title"); document.body.appendChild(dlg);
      dlg.addEventListener("click", function (e) {
        var t = e.target;
        if (t === dlg || t.closest(".fx-rec-close")) return dlg.close();
        var d = t.closest("[data-rec-demo]"); if (d) { dlg.close(); window.__fxDemo(d.getAttribute("data-rec-demo")); return; }
        var c = t.closest("[data-rec-case]"); if (c) { dlg.close(); var a = document.querySelector('[data-project-open="' + c.getAttribute("data-rec-case") + '"]'); if (a) location.assign(a.getAttribute("href")); return; }
      });
    }
    var other = document.querySelector("dialog[open]"); if (other && other !== dlg) other.close();
    render(); dlg.showModal(); dlg.querySelector(".fx-rec-close").focus();
  }
  window.__fxRecruiter = open;
  var anchor = document.getElementById("command-open");
  if (anchor) {
    var b = document.createElement("button"); b.type = "button"; b.className = "fx-rec-btn";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/></svg><span></span>';
    var lab = function () { b.querySelector("span").textContent = L("Resumo em 30s", "30s summary"); b.setAttribute("aria-label", L("Resumo em 30s: abrir para recrutadores", "30s summary: open for recruiters")); }; lab();
    new MutationObserver(lab).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    b.addEventListener("click", open); anchor.parentNode.insertBefore(b, anchor);
  }
  if (/^#(recrutador|recruiter)$/.test(location.hash) || /[?&](recrutador|recruiter)\b/.test(location.search)) {
    // o link direto (#recrutador) abre o resumo e depois sai do endereço
    try {
      var u = new URL(location.href); u.searchParams.delete("recrutador"); u.searchParams.delete("recruiter");
      history.replaceState(null, "", u.pathname + u.search + (/^#(recrutador|recruiter)$/.test(u.hash) ? "" : u.hash));
    } catch (e) {}
    setTimeout(open, 400);
  }
})();
