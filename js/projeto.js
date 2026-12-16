/* Páginas de projeto: troca de tema, comparador antes/depois e ano. A página lê sem JavaScript. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');
  var toggle = doc.getElementById('theme-toggle');
  if (toggle) toggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('zaion.theme', next); } catch (e) {}
  });
  var year = doc.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  Array.prototype.forEach.call(doc.querySelectorAll('.case-ba-box'), function (box) {
    var range = doc.createElement('input');
    range.type = 'range'; range.min = 0; range.max = 100; range.value = 50;
    range.setAttribute('aria-label', doc.documentElement.lang === 'en' ? 'Compare previous and current version' : 'Comparar versão anterior e atual');
    range.addEventListener('input', function () { box.closest('.case-ba').style.setProperty('--cut', range.value + '%'); });
    box.appendChild(range);
  });
  try { localStorage.setItem('zaion.lang', root.lang === 'en' ? 'en' : 'pt'); } catch (e) {}
})();
