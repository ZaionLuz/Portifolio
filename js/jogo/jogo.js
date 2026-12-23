/* O jogo da página 404: junta a música, o som e a pista e cuida dos botões. */
import { lerMusica } from './musica.js';
import { separarMusicas, escolherSons, lerArrastados } from './pasta.js';
import { abrirSom, criarTocador } from './som.js';
import { criarPista, ANTECEDENCIA } from './pista.js';
import { mensagemDoErro } from './erros.js';

const TEXTOS = {
  pt: { jogar: 'Jogar', abrindo: 'Abrindo o áudio...', continuar: 'Continuar', outra: 'Outra música', sair: 'Sair', autor: 'chart de ', semTitulo: 'Música sem título', easy: 'Fácil', medium: 'Médio', hard: 'Difícil', expert: 'Expert' },
  en: { jogar: 'Play', abrindo: 'Opening the audio...', continuar: 'Continue', outra: 'Another song', sair: 'Leave', autor: 'chart by ', semTitulo: 'Untitled song', easy: 'Easy', medium: 'Medium', hard: 'Hard', expert: 'Expert' }
};
const CHAVE_ATRASO = 'zaion.atraso';
const PASSO_DA_CONTAGEM = 700;

const $ = (id) => document.getElementById(id);
const idioma = () => (document.documentElement.lang === 'en' ? 'en' : 'pt');
const pista = criarPista($('pista-do-jogo'));

let estado = 'inicio'; // inicio, pronta, abrindo, tocando, contagem ou pausada
let musicas = [], musica = null, dificuldade = null, erro = null;
let contexto = null, som = null, tocador = null;
let vez = 0; // muda a cada escolha, pausa ou saída: o que estava em andamento percebe e desiste
let pausadaPelaAba = false;

function mudar(novo) {
  estado = novo;
  const emJogo = ['tocando', 'contagem', 'pausada'].includes(estado);
  document.body.classList.toggle('em-jogo', emJogo);
  document.body.classList.toggle('jogando', emJogo && estado !== 'pausada');
  document.body.classList.toggle('com-painel', ['pronta', 'abrindo', 'pausada'].includes(estado));
  $('convite').hidden = estado !== 'inicio';
  $('painel').hidden = !['pronta', 'abrindo', 'pausada'].includes(estado);
  $('comandos').hidden = !['tocando', 'contagem'].includes(estado);
  $('contagem').hidden = estado !== 'contagem';
  traduzir();
}

export function traduzir() {
  const t = TEXTOS[idioma()];
  $('aviso').textContent = erro ? mensagemDoErro(erro, idioma()) : '';
  $('jogar').textContent = estado === 'abrindo' ? t.abrindo : estado === 'pausada' ? t.continuar : t.jogar;
  $('jogar').disabled = !musica || estado === 'abrindo';
  $('outra').textContent = estado === 'pausada' ? t.sair : t.outra;
  $('campo-musica').hidden = musicas.length < 2 || estado === 'pausada';
  $('dificuldades').hidden = !musica || estado === 'pausada';
  $('musica-titulo').textContent = musica ? musica.titulo || musica.pasta || t.semTitulo : $('qual-musica').value;
  $('musica-credito').textContent = musica ? [musica.artista, musica.autor && t.autor + musica.autor].filter(Boolean).join(', ') : '';
  for (const nome of $('opcoes').querySelectorAll('[data-dificuldade]')) nome.textContent = t[nome.dataset.dificuldade];
}

function mostrarDificuldades() {
  const ids = musica.dificuldades.map(({ id }) => id);
  if (!ids.includes(dificuldade)) dificuldade = ids.includes('medium') ? 'medium' : ids[0];
  $('opcoes').replaceChildren(...ids.map((id) => {
    const opcao = document.createElement('label'), botao = document.createElement('input'), nome = document.createElement('span');
    Object.assign(botao, { type: 'radio', name: 'dificuldade', value: id, checked: id === dificuldade });
    botao.addEventListener('change', () => { dificuldade = id; });
    nome.dataset.dificuldade = id;
    opcao.append(botao, nome);
    return opcao;
  }));
}

function largarSom() {
  if (tocador) tocador.parar();
  tocador = som = null;
}

/* Lê o chart da música escolhida. O áudio, mais pesado, só abre no "Jogar". */
async function escolher(escolhida) {
  const minha = ++vez;
  largarSom();
  musica = erro = null;
  try {
    const [chart, ini] = await Promise.all([escolhida.chart.arrayBuffer(), escolhida.ini && escolhida.ini.arrayBuffer()]);
    if (minha !== vez) return;
    const lida = lerMusica({ chart, ini });
    musica = { ...lida, pasta: escolhida.nome, sons: escolherSons(escolhida, lida.audio) };
    mostrarDificuldades();
  } catch (falha) {
    if (minha !== vez) return;
    erro = falha;
  }
  mudar(musica || musicas.length > 1 ? 'pronta' : 'inicio');
}

export async function abrir(lista) {
  sair();
  musicas = [];
  musica = erro = null;
  try { musicas = separarMusicas(lista); }
  catch (falha) { erro = falha; mudar('inicio'); return; }
  $('qual-musica').replaceChildren(...musicas.map(({ nome }, i) => new Option(nome, nome, i === 0, i === 0)));
  await escolher(musicas[0]);
  if (musica) $('jogar').focus();
}

export async function abrirArrastados(itens) {
  let lista = [];
  try { lista = await lerArrastados(itens); } catch { /* pasta que o navegador não deixou ler: cai na mensagem de pasta sem música */ }
  return abrir(lista);
}

async function jogar() {
  const minha = ++vez;
  erro = null;
  // criado e ligado ainda dentro do clique: sem isso, celulares não deixam o som sair
  contexto ||= criarContexto();
  contexto.resume();
  if (!som) {
    mudar('abrindo');
    try {
      const aberto = await abrirSom(contexto, musica.sons);
      if (minha !== vez) return;
      som = aberto;
      tocador = criarTocador(contexto, som);
    } catch (falha) {
      if (minha !== vez) return;
      erro = falha;
      mudar('pronta');
      return;
    }
  }
  const { notas } = musica.dificuldades.find(({ id }) => id === dificuldade);
  pista.preparar({ notas, batidas: musica.batidas });
  tocador.ajustar(lerAtraso());
  tocador.silenciar($('mudo').getAttribute('aria-pressed') === 'true');
  mudar('tocando');
  tocador.comecar(Math.max(1, ANTECEDENCIA + 0.3 - notas[0].tempo)); // tempo de ver a primeira nota chegando
  $('comandos').focus();
  if (document.hidden) pausar(true); else quadro();
}

function criarContexto() {
  const novo = new AudioContext();
  // ligação, fone desconectado ou outro app tomando o som: o sistema para o áudio sozinho
  novo.addEventListener('statechange', () => { if (estado === 'tocando' && novo.state !== 'running') pausar(); });
  return novo;
}

let proximo = 0;
function quadro() {
  cancelAnimationFrame(proximo);
  if (estado !== 'tocando' && estado !== 'contagem') return; // na contagem o tempo está parado, mas a tela pode girar
  const agora = tocador.posicao();
  if (agora > som.duracao + 0.5) { sair(); return; }
  pista.desenhar(agora);
  proximo = requestAnimationFrame(quadro);
}

function pausar(pelaAba = false) {
  if (estado !== 'tocando' && estado !== 'contagem') return;
  vez++;
  pausadaPelaAba = pelaAba;
  mudar('pausada');
  contexto.suspend();
  $('jogar').focus();
}

async function continuar() {
  const minha = ++vez;
  tocador.ajustar(lerAtraso());
  mudar('contagem');
  quadro();
  $('comandos').focus();
  for (const numero of ['3', '2', '1']) {
    $('contagem').textContent = numero;
    await new Promise((ok) => setTimeout(ok, PASSO_DA_CONTAGEM));
    if (minha !== vez) return;
  }
  $('contagem').textContent = '';
  await Promise.race([contexto.resume(), new Promise((ok) => setTimeout(ok, 1000))]);
  if (minha !== vez) return;
  if (contexto.state !== 'running') { pausar(); return; } // o navegador quer outro toque antes de soltar o som
  mudar('tocando');
}

/* Volta para o painel com a música ainda aberta. */
function sair() {
  vez++;
  if (tocador) tocador.parar();
  if (contexto) contexto.suspend();
  pista.limpar();
  mudar(musica ? 'pronta' : 'inicio');
  if (musica) $('jogar').focus();
}

function lerAtraso() {
  const campo = $('atraso'), valor = Math.round(Number(campo.value)) || 0;
  return Math.max(Number(campo.min), Math.min(Number(campo.max), valor));
}
function guardarAtraso() {
  $('atraso').value = lerAtraso();
  try { localStorage.setItem(CHAVE_ATRASO, $('atraso').value); } catch { /* sem armazenamento, vale só nesta visita */ }
}

try { $('atraso').value = Number(localStorage.getItem(CHAVE_ATRASO)) || 0; } catch { /* idem */ }
$('atraso').addEventListener('change', guardarAtraso);
$('jogar').addEventListener('click', () => { if (estado === 'pausada') continuar(); else jogar(); });
$('outra').addEventListener('click', () => { 
  if (estado === 'pausada') { sair(); return; }
  if (estado === 'abrindo') sair();
  $('pasta').click();
});
$('qual-musica').addEventListener('change', (evento) => escolher(musicas[evento.target.selectedIndex]));
$('pausar').addEventListener('click', () => pausar());
$('sair').addEventListener('click', sair);
$('mudo').addEventListener('click', () => {
  const sim = $('mudo').getAttribute('aria-pressed') !== 'true';
  $('mudo').setAttribute('aria-pressed', sim);
  if (tocador) tocador.silenciar(sim);
});
addEventListener('keydown', (evento) => { if (evento.key === 'Escape') pausar(); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pausar(true);
  else if (estado === 'pausada' && pausadaPelaAba) continuar();
});
