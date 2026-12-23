/* O áudio da música e o relógio do jogo. O tempo vem sempre do AudioContext: é ele que diz o que já tocou. */
import { ErroDeMusica } from './erros.js';

/* Soma várias faixas em uma só. Abrir uma por vez evita guardar dez faixas inteiras na memória. */
async function misturar(contexto, arquivos) {
  let mistura = null;
  for (const arquivo of arquivos) {
    let faixa;
    const bytes = await arquivo.arrayBuffer(); // fora do try: não baixar é outro problema, com outro aviso
    try { faixa = await contexto.decodeAudioData(bytes); }
    catch { throw new ErroDeMusica('audio-nao-suportado'); }
    if (arquivos.length === 1) return faixa;
    if (!mistura || mistura.length < faixa.length) {
      const maior = contexto.createBuffer(2, faixa.length, contexto.sampleRate);
      if (mistura) for (const canal of [0, 1]) maior.copyToChannel(mistura.getChannelData(canal), canal);
      mistura = maior;
    }
    for (const canal of [0, 1]) {
      const soma = mistura.getChannelData(canal), som = faixa.getChannelData(Math.min(canal, faixa.numberOfChannels - 1));
      for (let i = 0; i < som.length; i++) soma[i] += som[i];
    }
  }
  return mistura;
}

export async function abrirSom(contexto, { banda, guitarra }) {
  const som = { banda: await misturar(contexto, banda), guitarra: guitarra && await misturar(contexto, [guitarra]) };
  som.duracao = Math.max(som.banda.duration, som.guitarra ? som.guitarra.duration : 0);
  return som;
}

export function criarTocador(contexto, som) {
  const volume = contexto.createGain();
  volume.connect(contexto.destination);
  let fontes = [], volumeDaGuitarra = null, inicio = 0, latencia = 0, ajuste = 0;
  let suave = null; // última posição mostrada e quando, para andar liso entre um passo e outro do áudio

  function parar() {
    for (const fonte of fontes) { fonte.stop(); fonte.disconnect(); }
    fontes = [];
    volumeDaGuitarra = null;
  }

  return {
    parar,
    /* começa a tocar daqui a "entrada" segundos; até lá a posição é negativa */
    comecar(entrada) {
      parar();
      suave = null;
      inicio = contexto.currentTime + entrada;
      fontes = [som.banda, som.guitarra].filter(Boolean).map((faixa) => {
        const fonte = contexto.createBufferSource();
        const proprio = contexto.createGain();
        fonte.buffer = faixa;
        fonte.connect(proprio).connect(volume);
        fonte.start(inicio);
        if (faixa === som.guitarra) volumeDaGuitarra = proprio;
        return fonte;
      });
    },
    /* Segundo da música que está saindo na caixa de som agora. O currentTime anda aos saltos, então entre um salto e
       outro vale o relógio da tela, puxado de volta para o do áudio aos poucos. */
    posicao(agora = performance.now()) {
      if (contexto.state === 'running' || !suave) {
        latencia = contexto.outputLatency || latencia; // logo depois de uma pausa o navegador pode responder zero
        const medida = contexto.currentTime - inicio - latencia;
        const prevista = suave ? suave.posicao + (agora - suave.quando) / 1000 : medida;
        const erro = medida - prevista;
        suave = { posicao: Math.abs(erro) > 0.06 ? medida : prevista + erro * 0.1, quando: agora };
      } else suave.quando = agora;
      return suave.posicao - ajuste;
    },
    /* Segundo da música no momento de um evento (evento.timeStamp). Só lê: não mexe no relógio dos quadros. */
    instante(quando) {
      if (!suave) return this.posicao();
      return suave.posicao + (contexto.state === 'running' ? (quando - suave.quando) / 1000 : 0) - ajuste;
    },
    /* Erro abafa só a guitarra; com tudo em um arquivo só, não há o que abafar. */
    abafar(sim) {
      if (volumeDaGuitarra) volumeDaGuitarra.gain.setTargetAtTime(sim ? 0.12 : 1, contexto.currentTime, 0.012);
    },
    ajustar(ms) { ajuste = ms / 1000; },
    silenciar(sim) { volume.gain.value = sim ? 0 : 1; }
  };
}
