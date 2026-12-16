/* Demo estática do BarberManager. Dados fictícios, tudo na memória da página.
   As regras (passo de 30 min, conflito por barbeiro, horário de funcionamento, valor congelado) seguem agenda/servicos.py do projeto. */
(function () {
  'use strict';
  var PASSO = 30, DIAS_NAV = 14;
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var barbearia = { nome: 'Barbearia Exemplo', abertura: 9 * 60, fechamento: 19 * 60 };
  var servicos = [
    { id: 1, nome: 'Corte', preco: 40, min: 30 },
    { id: 2, nome: 'Barba', preco: 30, min: 30 },
    { id: 3, nome: 'Corte e barba', preco: 65, min: 60 }
  ];
  var barbeiros = [
    { id: 1, nome: 'Barbeiro 1', esp: 'Cortes clássicos' },
    { id: 2, nome: 'Barbeiro 2', esp: 'Barba e degradê' },
    { id: 3, nome: 'Barbeiro 3', esp: '' }
  ];
  var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  var agora = function () { return new Date(); };
  var chave = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  var somar = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
  var abre = function (d) { return d.getDay() !== 0; };
  var hhmm = function (min) { return String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0'); };
  var moeda = function (v) { return 'R$ ' + v.toFixed(2).replace('.', ','); };
  var curto = function (d) { return DIAS[d.getDay()] + ', ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); };

  // agendamentos: { id, dia (chave), ini (min), fim (min), barbeiro, servico, cliente, valor, status, online }
  var seq = 1, ags = [];
  function semear() {
    var base = [['Cliente A', 1, 1, 9 * 60 + 30], ['Cliente B', 3, 2, 10 * 60], ['Cliente C', 2, 1, 11 * 60], ['Cliente D', 1, 3, 14 * 60], ['Cliente E', 2, 2, 15 * 60 + 30], ['Cliente F', 3, 1, 16 * 60]];
    var d = abre(hoje) ? hoje : somar(hoje, 1);
    base.forEach(function (b) {
      var s = servicos.filter(function (x) { return x.id === b[2]; })[0];
      ags.push({ id: seq++, dia: chave(d), ini: b[3], fim: b[3] + s.min, barbeiro: b[1], servico: b[2], cliente: b[0], valor: s.preco, status: 'AGENDADO', online: false });
    });
  }
  semear();

  function livres(barbeiro, servico, dia) {
    if (!abre(dia)) return [];
    var ocup = ags.filter(function (a) { return a.barbeiro === barbeiro && a.status === 'AGENDADO' && a.dia === chave(dia); });
    var out = [], agoraMin = agora().getHours() * 60 + agora().getMinutes(), ehHoje = chave(dia) === chave(hoje);
    for (var ini = barbearia.abertura; ini + servico.min <= barbearia.fechamento; ini += PASSO) {
      var fim = ini + servico.min;
      if (ehHoje && ini <= agoraMin) continue;
      if (ocup.some(function (o) { return o.ini < fim && o.fim > ini; })) continue;
      out.push(ini);
    }
    return out;
  }

  var $ = function (id) { return document.getElementById(id); };
  var est = { servico: null, barbeiro: null, dia: null, hora: null, erro: '', feito: null };
  var painelDia = hoje;

  function dias() { var r = []; for (var i = 0; i < DIAS_NAV; i++) { var d = somar(hoje, i); if (abre(d)) r.push(d); } return r; }

  function renderCliente() {
    var h = '<div class="cab-pub"><span class="poste"></span><div><h1 style="margin:0">' + esc(barbearia.nome) + '</h1><span class="peq mut">Agende seu horário · ' + hhmm(barbearia.abertura) + ' às ' + hhmm(barbearia.fechamento) + '</span></div></div>';
    if (est.feito) {
      var a = est.feito, s = servicos.filter(function (x) { return x.id === a.servico; })[0], b = barbeiros.filter(function (x) { return x.id === a.barbeiro; })[0];
      var d = new Date(a.dia + 'T00:00');
      h += '<section class="passo" aria-live="polite"><h2>Horário marcado!</h2><p style="font-size:20px;margin:8px 0"><b>' + curto(d) + ' às ' + hhmm(a.ini) + '</b></p><p class="mut">' + esc(s.nome) + ' com ' + esc(b.nome) + ' · ' + moeda(a.valor) + '</p>' +
        '<div class="acoes"><button type="button" class="btn" data-ver-agenda>Ver na agenda do barbeiro</button> <button type="button" class="btn sec" data-novo>Marcar outro horário</button></div></section>';
      $('publico').innerHTML = h; return;
    }
    if (est.erro) h += '<div class="aviso erro" role="alert">' + esc(est.erro) + '</div>';
    h += '<section class="passo"><h2><span class="n">1</span> Serviço</h2><div class="opcoes">' + servicos.map(function (s) {
      return '<button type="button" class="opcao' + (est.servico === s.id ? ' sel' : '') + '" data-servico="' + s.id + '" aria-pressed="' + (est.servico === s.id) + '"><span><b>' + esc(s.nome) + '</b><br><span class="peq mut">' + s.min + ' min</span></span><b>' + moeda(s.preco) + '</b></button>';
    }).join('') + '</div></section>';
    if (est.servico) {
      h += '<section class="passo"><h2><span class="n">2</span> Barbeiro</h2><div class="opcoes">' + barbeiros.map(function (b) {
        return '<button type="button" class="opcao' + (est.barbeiro === b.id ? ' sel' : '') + '" data-barbeiro="' + b.id + '" aria-pressed="' + (est.barbeiro === b.id) + '"><span><b>' + esc(b.nome) + '</b>' + (b.esp ? '<br><span class="peq mut">' + esc(b.esp) + '</span>' : '') + '</span></button>';
      }).join('') + '</div></section>';
    }
    if (est.servico && est.barbeiro) {
      var s2 = servicos.filter(function (x) { return x.id === est.servico; })[0];
      h += '<section class="passo"><h2><span class="n">3</span> Dia e horário</h2><div class="chips">' + dias().map(function (d) {
        var k = chave(d); return '<button type="button" class="chip' + (est.dia === k ? ' sel' : '') + '" data-dia="' + k + '" aria-pressed="' + (est.dia === k) + '"><span>' + DIAS[d.getDay()] + '</span><b>' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '</b></button>';
      }).join('') + '</div>';
      if (est.dia) {
        var lv = livres(est.barbeiro, s2, new Date(est.dia + 'T00:00'));
        h += lv.length ? '<div class="horas" style="margin-top:12px">' + lv.map(function (m) { return '<button type="button" data-hora="' + m + '" class="' + (est.hora === m ? 'sel' : '') + '" aria-pressed="' + (est.hora === m) + '">' + hhmm(m) + '</button>'; }).join('') + '</div>'
          : '<p class="mut" style="margin-top:12px">Sem horários livres nesse dia. Tente outro dia.</p>';
      }
      h += '</section>';
    }
    if (est.hora != null) {
      var s3 = servicos.filter(function (x) { return x.id === est.servico; })[0], b3 = barbeiros.filter(function (x) { return x.id === est.barbeiro; })[0];
      h += '<section class="passo" id="confirmar"><h2><span class="n">4</span> Seus dados</h2><p class="mut">' + esc(s3.nome) + ' com ' + esc(b3.nome) + ', ' + curto(new Date(est.dia + 'T00:00')) + ' às ' + hhmm(est.hora) + ' · ' + moeda(s3.preco) + '</p>' +
        '<form id="form-cliente" novalidate><label for="nome">Seu nome (use um nome de exemplo)</label><input id="nome" name="nome" autocomplete="off" required minlength="3" maxlength="100"><div class="acoes"><button class="btn" type="submit" style="width:100%">Confirmar agendamento</button></div></form></section>';
    }
    $('publico').innerHTML = h;
  }

  function renderPainel() {
    var k = chave(painelDia), lista = ags.filter(function (a) { return a.dia === k; }).sort(function (a, b) { return a.ini - b.ini; });
    var ativos = lista.filter(function (a) { return a.status !== 'CANCELADO'; });
    var previsto = ativos.reduce(function (t, a) { return t + a.valor; }, 0);
    var h = '<div class="diasnav"><h1 style="margin:0 12px 0 0">' + (k === chave(hoje) ? 'Hoje' : curto(painelDia)) + '</h1>' +
      '<button type="button" class="btn sec peq" data-pdia="-1" aria-label="Dia anterior">‹ Anterior</button>' + (k !== chave(hoje) ? '<button type="button" class="btn sec peq" data-pdia="0">Hoje</button>' : '') +
      '<button type="button" class="btn sec peq" data-pdia="1" aria-label="Próximo dia">Próximo ›</button></div>' +
      '<div class="numeros"><div class="numero"><b>' + ativos.length + '</b><span>atendimentos</span></div><div class="numero"><b>' + moeda(previsto) + '</b><span>previsto no dia</span></div></div>' +
      '<section class="card"><h2>Agenda de ' + String(painelDia.getDate()).padStart(2, '0') + '/' + String(painelDia.getMonth() + 1).padStart(2, '0') + '/' + painelDia.getFullYear() + '</h2>';
    if (!abre(painelDia)) h += '<p class="mut">A barbearia não abre nesse dia.</p>';
    if (!lista.length) h += '<div class="vazio">Nenhum agendamento nesse dia.</div>';
    else h += '<ul class="agenda">' + lista.map(function (a) {
      var s = servicos.filter(function (x) { return x.id === a.servico; })[0], b = barbeiros.filter(function (x) { return x.id === a.barbeiro; })[0];
      var nomeStatus = { AGENDADO: 'Agendado', CONCLUIDO: 'Concluído', CANCELADO: 'Cancelado' }[a.status];
      var jaComecou = k < chave(hoje) || (k === chave(hoje) && a.ini <= agora().getHours() * 60 + agora().getMinutes());
      return '<li' + (a.status === 'CANCELADO' ? ' class="cancelado"' : '') + '><div class="h"><span>' + hhmm(a.ini) + '</span><small>até ' + hhmm(a.fim) + '</small></div><div><b>' + esc(a.cliente) + '</b> <span class="selo ' + a.status + '">' + nomeStatus + '</span>' + (a.online ? ' <span class="selo online">marcou online</span>' : '') +
        '<div class="peq mut">' + esc(s.nome) + ' com ' + esc(b.nome) + ' · ' + moeda(a.valor) + '</div></div><div class="acoes" style="margin:0">' +
        (a.status === 'AGENDADO' && jaComecou ? '<button type="button" class="btn peq azul" data-acao="concluir" data-id="' + a.id + '">Concluir</button>' : '') +
        (a.status === 'AGENDADO' ? '<button type="button" class="btn peq sec" data-acao="cancelar" data-id="' + a.id + '">Cancelar</button>' : '') + '</div></li>';
    }).join('') + '</ul>';
    $('painel').innerHTML = h + '</section>';
  }

  function aba(nome, foco) {
    var cliente = nome === 'cliente';
    $('tela-cliente').hidden = !cliente; $('tela-painel').hidden = cliente;
    [['aba-cliente', cliente], ['aba-painel', !cliente]].forEach(function (p) { var b = $(p[0]); b.setAttribute('aria-selected', String(p[1])); b.tabIndex = p[1] ? 0 : -1; if (p[1] && foco) b.focus(); });
    if (!cliente) renderPainel(); else renderCliente();
  }
  $('aba-cliente').addEventListener('click', function () { aba('cliente'); });
  $('aba-painel').addEventListener('click', function () { aba('painel'); });
  document.querySelector('.demo-abas').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); aba($('aba-cliente').getAttribute('aria-selected') === 'true' ? 'painel' : 'cliente', true); }
  });

  $('publico').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    est.erro = '';
    if (t.dataset.servico) { est.servico = +t.dataset.servico; est.hora = null; est.dia = est.dia; }
    else if (t.dataset.barbeiro) { est.barbeiro = +t.dataset.barbeiro; est.hora = null; }
    else if (t.dataset.dia) { est.dia = t.dataset.dia; est.hora = null; }
    else if (t.dataset.hora) { est.hora = +t.dataset.hora; }
    else if (t.hasAttribute('data-novo')) { est = { servico: null, barbeiro: null, dia: null, hora: null, erro: '', feito: null }; }
    else if (t.hasAttribute('data-ver-agenda')) { painelDia = new Date(est.feito.dia + 'T00:00'); aba('painel', true); return; }
    else return;
    var foco = t.dataset.servico ? '[data-servico="' + t.dataset.servico + '"]' : t.dataset.barbeiro ? '[data-barbeiro="' + t.dataset.barbeiro + '"]' : t.dataset.dia ? '[data-dia="' + t.dataset.dia + '"]' : t.dataset.hora ? '[data-hora="' + t.dataset.hora + '"]' : null;
    renderCliente();
    if (foco) { var el = document.querySelector(foco); if (el) el.focus(); }
    if (t.dataset.hora) { var c = $('confirmar'); if (c) c.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });
  $('publico').addEventListener('submit', function (e) {
    e.preventDefault();
    var nome = $('nome').value.trim();
    if (nome.length < 3) { est.erro = 'Informe um nome com pelo menos 3 letras.'; renderCliente(); var n = $('nome'); if (n) n.focus(); return; }
    var s = servicos.filter(function (x) { return x.id === est.servico; })[0];
    // mesma checagem de conflito do servidor, na hora de gravar
    if (livres(est.barbeiro, s, new Date(est.dia + 'T00:00')).indexOf(est.hora) < 0) { est.erro = 'Esse horário acabou de ser ocupado. Escolha outro.'; est.hora = null; renderCliente(); return; }
    var a = { id: seq++, dia: est.dia, ini: est.hora, fim: est.hora + s.min, barbeiro: est.barbeiro, servico: est.servico, cliente: nome, valor: s.preco, status: 'AGENDADO', online: true };
    ags.push(a); est.feito = a; renderCliente();
  });
  $('painel').addEventListener('click', function (e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.dataset.pdia != null) { var n = +t.dataset.pdia; painelDia = n === 0 ? hoje : somar(painelDia, n); renderPainel(); return; }
    if (t.dataset.acao) { var a = ags.filter(function (x) { return x.id === +t.dataset.id; })[0]; if (a) { a.status = t.dataset.acao === 'concluir' ? 'CONCLUIDO' : 'CANCELADO'; renderPainel(); } }
  });
  renderCliente();
})();
