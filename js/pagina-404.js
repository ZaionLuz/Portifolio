/* Página 404: troca de idioma e de tema sem sair do lugar e o endereço que não foi encontrado. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var textos = {
    pt: { pagina: 'Página não encontrada — Zaion Araújo', marca: 'Zaion Araújo — início', voltar: 'Voltar ao início', titulo: 'Página não encontrada.', convite: 'Mas já que você tá aqui...', projetos: 'Ver projetos', idioma: 'EN, ver todo o site em inglês', claro: 'Ativar tema claro', escuro: 'Ativar tema escuro' },
    en: { pagina: 'Page not found — Zaion Araújo', marca: 'Zaion Araújo — home', voltar: 'Back to home', titulo: 'Page not found.', convite: 'But since you\'re here...', projetos: 'See projects', idioma: 'PT, view the entire website in Portuguese', claro: 'Enable light theme', escuro: 'Enable dark theme' }
  };
  var botaoIdioma = doc.getElementById('trocar-idioma'), botaoTema = doc.getElementById('trocar-tema');

  function guardar(chave, valor) { try { localStorage.setItem(chave, valor); } catch (e) {} }
  function idioma() { return root.lang === 'en' ? 'en' : 'pt'; }

  function mostrarTema() {
    var claro = root.dataset.theme === 'light';
    botaoTema.setAttribute('aria-label', textos[idioma()][claro ? 'escuro' : 'claro']);
    doc.querySelector('meta[name="theme-color"]').content = claro ? '#FFCB92' : '#200B2B';
  }
  function mostrarIdioma() {
    var t = textos[idioma()];
    doc.title = t.pagina;
    doc.querySelectorAll('[data-texto]').forEach(function (el) { el.textContent = t[el.dataset.texto]; });
    doc.querySelectorAll('[data-rotulo]').forEach(function (el) { el.setAttribute('aria-label', t[el.dataset.rotulo]); });
    botaoIdioma.textContent = idioma() === 'en' ? 'PT' : 'EN';
    botaoIdioma.setAttribute('aria-label', t.idioma);
    mostrarTema();
  }

  botaoIdioma.addEventListener('click', function () {
    root.lang = idioma() === 'en' ? 'pt-BR' : 'en';
    guardar('zaion.lang', idioma());
    mostrarIdioma();
  });
  botaoTema.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    guardar('zaion.theme', root.dataset.theme);
    mostrarTema();
  });

  /* o endereço entra como texto puro: nada escrito nele vira HTML */
  var caminho = location.pathname + location.search;
  try { caminho = decodeURIComponent(caminho); } catch (e) {}
  if (caminho.length > 90) caminho = caminho.slice(0, 89) + '…';
  var resposta = doc.createElement('b');
  resposta.textContent = '→ 404 Not Found';
  var rastro = doc.getElementById('trace');
  rastro.append('GET\u00a0');
  /* deixa a linha quebrar depois de cada barra, em vez de no meio de uma palavra */
  caminho.match(/[^/]*\/|[^/]+/g).forEach(function (parte) { rastro.append(parte, doc.createElement('wbr')); });
  rastro.append(' ', resposta);

  mostrarIdioma();
})();
