/* Lê o texto de um notes.chart: o mapa de tempo e as notas da guitarra solo.
   Formato: https://github.com/TheNathannator/GuitarGame_ChartFormats */
import { ErroDeMusica } from './erros.js';

const DIFICULDADES = [['easy', 'EasySingle'], ['medium', 'MediumSingle'], ['hard', 'HardSingle'], ['expert', 'ExpertSingle']];
const ULTIMA_PISTA = 4;
const NOTA_ABERTA = 7;
const MAXIMO_DE_BATIDAS = 20000; // mais de duas horas de música; segura arquivos com um tick absurdo

/* "[Nome]" abre uma seção e "}" fecha; o que estiver fora delas é ignorado */
function separarSecoes(texto) {
  const secoes = new Map();
  let atual = null;
  for (const bruta of texto.split('\n')) {
    const linha = bruta.trim();
    const titulo = /^\[([^\]]+)\]/.exec(linha);
    if (titulo) {
      atual = secoes.get(titulo[1]) || [];
      secoes.set(titulo[1], atual);
    } else if (linha === '}') atual = null;
    else if (atual) atual.push(linha);
  }
  return secoes;
}

function lerCampos(linhas) {
  const campos = new Map();
  for (const linha of linhas) {
    const campo = /^(\w+)\s*=\s*(.*)$/.exec(linha);
    if (campo) campos.set(campo[1], campo[2].replace(/^"(.*)"$/, '$1')); // só as aspas das pontas
  }
  return campos;
}

/* Devolve a função que troca ticks por segundos do áudio. Cada trecho guarda quando começa e quanto dura um tick nele. */
function criarRelogio(resolucao, atraso, linhas) {
  const duracaoDoTick = (bpm) => 60 / (bpm * resolucao);
  const mudancas = [];
  for (const linha of linhas) {
    const mudanca = /^(\d{1,12})\s*=\s*B\s+(\d{1,12})/.exec(linha);
    if (mudanca) mudancas.push({ tick: Number(mudanca[1]), bpm: Number(mudanca[2]) / 1000 });
  }
  mudancas.sort((a, b) => a.tick - b.tick);

  const trechos = [{ tick: 0, inicio: atraso, porTick: duracaoDoTick(120) }]; // sem BPM escrito, o formato manda usar 120
  const noTrecho = (trecho, tick) => trecho.inicio + (tick - trecho.tick) * trecho.porTick;
  for (const { tick, bpm } of mudancas) {
    if (!bpm) throw new ErroDeMusica('bpm-invalido');
    trechos.push({ tick, inicio: noTrecho(trechos[trechos.length - 1], tick), porTick: duracaoDoTick(bpm) });
  }

  return (tick) => {
    let de = 0, ate = trechos.length - 1; // busca binária pelo último trecho que já começou
    while (de < ate) {
      const meio = Math.ceil((de + ate) / 2);
      if (trechos[meio].tick <= tick) de = meio; else ate = meio - 1;
    }
    return noTrecho(trechos[de], tick);
  };
}

/* Notas no mesmo tick são um acorde só. A duração do acorde é a da nota mais longa dele. */
function lerNotas(linhas, segundos) {
  const acordes = new Map();
  for (const linha of linhas) {
    const nota = /^(\d{1,12})\s*=\s*N\s+(\d+)\s+(\d{1,12})/.exec(linha);
    if (!nota) continue;
    const [tick, tipo, comprimento] = nota.slice(1).map(Number);
    if (tipo > ULTIMA_PISTA && tipo !== NOTA_ABERTA) continue; // 5 e 6 marcam palhetada e tap, que o jogo não usa
    const acorde = acordes.get(tick) || { tipos: new Set(), comprimento: 0 };
    acorde.tipos.add(tipo);
    acorde.comprimento = Math.max(acorde.comprimento, comprimento);
    acordes.set(tick, acorde);
  }
  return [...acordes].sort(([a], [b]) => a - b).map(([tick, { tipos, comprimento }]) => {
    const tempo = segundos(tick);
    return {
      tempo,
      duracao: segundos(tick + comprimento) - tempo,
      pistas: [...tipos].filter((tipo) => tipo !== NOTA_ABERTA).sort(),
      aberta: tipos.has(NOTA_ABERTA)
    };
  });
}

/* O segundo de cada batida (um quarto de nota), do começo até a última nota. */
function lerBatidas(resolucao, segundos, fim) {
  const batidas = [];
  while (batidas.length < MAXIMO_DE_BATIDAS) {
    const tempo = segundos(batidas.length * resolucao);
    if (tempo > fim) break;
    batidas.push(tempo);
  }
  return batidas;
}

/* O atraso empurra as notas para depois no áudio. O delay do song.ini vem em milissegundos e, quando existe,
   vale no lugar do Offset do chart, que vem em segundos. Os dois não se somam: é a mesma regra do YARG. */
export function lerChart(texto, delay = 0) {
  const secoes = separarSecoes(texto);
  if (!secoes.has('Song')) throw new ErroDeMusica('arquivo-ilegivel');
  const campos = lerCampos(secoes.get('Song'));
  const resolucao = Number(campos.get('Resolution'));
  if (!(resolucao > 0)) throw new ErroDeMusica('sem-resolucao');
  const atraso = delay ? delay / 1000 : Number(campos.get('Offset')) || 0;
  const segundos = criarRelogio(resolucao, atraso, secoes.get('SyncTrack') || []);
  const dificuldades = DIFICULDADES
    .map(([id, secao]) => ({ id, notas: lerNotas(secoes.get(secao) || [], segundos) }))
    .filter(({ notas }) => notas.length);
  if (!dificuldades.length) throw new ErroDeMusica('sem-guitarra');
  const fim = Math.max(...dificuldades.map(({ notas }) => notas[notas.length - 1].tempo));
  return { campos, dificuldades, batidas: lerBatidas(resolucao, segundos, fim) };
}
