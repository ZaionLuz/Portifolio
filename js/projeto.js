/* Páginas de projeto: tema, passo a passo com tela fixa, contagem dos números, comparador antes/depois e ano. A página lê sem JavaScript. */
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
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var watch = 'IntersectionObserver' in window;
  Array.prototype.forEach.call(doc.querySelectorAll('.case-flow'), function (flow) {
    var shots = flow.querySelectorAll('.case-flow-screen img'), steps = flow.querySelectorAll('.case-flow-steps li'), list = flow.querySelector('.case-flow-steps');
    function show(i) {
      Array.prototype.forEach.call(shots, function (s, k) { s.classList.toggle('on', k === i); });
      Array.prototype.forEach.call(steps, function (s, k) { s.classList.toggle('on', k === i); });
      list.style.setProperty('--p', ((i + 1) / steps.length).toFixed(3));
    }
    show(0);
    if (!watch) return;
    /* a etapa ativa é a que cruza a faixa de leitura; no celular ela fica abaixo da tela fixa */
    var narrow = matchMedia('(max-width: 760px)').matches;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) show(Array.prototype.indexOf.call(steps, e.target)); });
    }, { rootMargin: narrow ? '-58% 0px -32% 0px' : '-46% 0px -46% 0px' });
    Array.prototype.forEach.call(steps, function (s) { io.observe(s); });
  });
  /* números do estudo de caso contam uma vez, ao aparecer */
  if (!still && watch) {
    var counter = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        counter.unobserve(e.target);
        var el = e.target, to = Number(el.getAttribute('data-to')), start = null;
        requestAnimationFrame(function step(now) {
          start = start || now;
          var k = Math.min(1, (now - start) / 1100);
          el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        });
      });
    }, { threshold: 0.6 });
    Array.prototype.forEach.call(doc.querySelectorAll('.case-metrics strong'), function (el) {
      var to = Number(el.textContent);
      if (!(to > 0)) return;
      el.setAttribute('data-to', to);
      el.textContent = '0';
      counter.observe(el);
    });
  }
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
