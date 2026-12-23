/* Desenha as notas em um canvas por cima da pista em SVG da página, com a mesma perspectiva.
   z é a distância: 1 na beira de baixo da tela, crescendo até o horizonte. X vai de -1 a 1 na largura da pista. */
const ALVO = 1.22; // onde ficam os alvos: a nota passa ali no seu tempo exato
const FUNDO = 13;
const VELOCIDADE = 5.4; // quanto z diminui por segundo; a nota aparece uns 2 s antes
export const ANTECEDENCIA = (FUNDO - ALVO) / VELOCIDADE;
const BRILHO = 0.12; // segundos que o alvo fica aceso depois da nota

const centro = (pista) => -0.8 + pista * 0.4;
const contorno = (n, raio) => Array.from({ length: n }, (_, i) => [Math.cos(i * 2 * Math.PI / n) * raio, Math.sin(i * 2 * Math.PI / n) * raio]);
/* cada pista tem a sua forma, para não depender só da cor: losango, triângulo, círculo, quadrado e cruz */
const FORMAS = [
  [[-1, 0], [0, -1], [1, 0], [0, 1]],
  [[-1, 0.85], [0, -1], [1, 0.85]],
  contorno(20, 1),
  [[-0.85, 0.85], [-0.85, -0.85], [0.85, -0.85], [0.85, 0.85]],
  [[-0.35, -1], [0.35, -1], [0.35, -0.35], [1, -0.35], [1, 0.35], [0.35, 0.35], [0.35, 1], [-0.35, 1], [-0.35, 0.35], [-1, 0.35], [-1, -0.35], [-0.35, -0.35]]
];

const escurecer = (cor) => { // mistura com o vinho do fundo, como a lateral das notas do SVG
  const parte = (hex, i) => parseInt(hex.slice(i, i + 2), 16);
  return `rgb(${[1, 3, 5].map((i) => Math.round(parte(cor, i) * 0.55 + parte('#200B2B', i) * 0.45)).join()})`;
};

export function criarPista(tela) {
  const pincel = tela.getContext('2d');
  let cores, tema, largura = 0, altura = 0, notas = [], batidas = [], primeira = 0;

  function lerCores() {
    const estilo = getComputedStyle(document.documentElement), cor = (nome) => estilo.getPropertyValue(nome).trim();
    const pistas = [1, 2, 3, 4, 5].map((n) => cor('--faixa-' + n));
    cores = { pistas, lados: pistas.map(escurecer), aberta: cor('--faixa-aberta'), ladoAberta: escurecer(cor('--faixa-aberta')), sinal: cor('--sinal'), linha: cor('--linha') };
    tema = document.documentElement.dataset.theme;
  }
  function medir() {
    const escala = Math.min(devicePixelRatio || 1, 2);
    const novaLargura = Math.round(tela.clientWidth * escala), novaAltura = Math.round(tela.clientHeight * escala);
    if (novaLargura === largura && novaAltura === altura) return;
    tela.width = largura = novaLargura;
    tela.height = altura = novaAltura;
  }

  const px = (X, z) => largura * (0.5 + 0.5 * X / z);
  const py = (z, alto = 0) => altura * (1 - alto) / z;
  function poligono(pontos) {
    pincel.beginPath();
    for (const [x, y] of pontos) pincel.lineTo(x, y);
    pincel.fill();
  }
  const chapa = (X, meia, perto, longe, alto) => poligono([[px(X - meia, perto), py(perto, alto)], [px(X - meia, longe), py(longe, alto)], [px(X + meia, longe), py(longe, alto)], [px(X + meia, perto), py(perto, alto)]]);

  function bloco(X, meia, z, alto, cor, lado) {
    const fundura = Math.min(z * 0.1, 0.32), perto = z - fundura, longe = z + fundura;
    pincel.fillStyle = lado;
    poligono([[px(X - meia, perto), py(perto)], [px(X - meia, perto), py(perto, alto)], [px(X + meia, perto), py(perto, alto)], [px(X + meia, perto), py(perto)]]);
    pincel.fillStyle = cor;
    chapa(X, meia, perto, longe, alto);
  }
  function forma(pista, z) {
    const x = px(centro(pista), z), y = py(z, 0.04), rx = largura * 0.037 / z, ry = altura * 0.034 / z;
    pincel.fillStyle = cores.sinal;
    poligono(FORMAS[pista].map(([fx, fy]) => [x + fx * rx, y + fy * ry]));
  }
  const distancia = (tempo, agora) => ALVO + (tempo - agora) * VELOCIDADE;
  const sumindo = (z) => Math.max(0, Math.min(1, (FUNDO - z) / 2)); // nasce aos poucos lá no fundo

  function desenharNota(nota, agora) {
    const z = distancia(nota.tempo, agora), passou = nota.tempo <= agora;
    const lugares = nota.pistas.map((pista) => ({ X: centro(pista), cor: cores.pistas[pista] }));
    if (nota.duracao > 0) {
      const de = Math.max(z, ALVO), ate = Math.min(distancia(nota.tempo + nota.duracao, agora), FUNDO);
      if (ate > de) {
        pincel.globalAlpha = 0.7 * sumindo(de);
        if (nota.aberta) { pincel.fillStyle = cores.aberta; pincel.globalAlpha *= 0.35; chapa(0, 0.9, de, ate, 0); pincel.globalAlpha /= 0.35; }
        for (const { X, cor } of lugares) { pincel.fillStyle = cor; chapa(X, 0.05, de, ate, 0); }
      }
    }
    if (passou) {
      if (agora - nota.tempo > Math.max(BRILHO, nota.duracao)) return;
      pincel.globalAlpha = 0.6;
      if (nota.aberta) { pincel.fillStyle = cores.aberta; chapa(0, 0.97, ALVO - 0.05, ALVO + 0.06, 0); }
      for (const { X, cor } of lugares) { pincel.fillStyle = cor; chapa(X, 0.165, 1.1, 1.34, 0); }
      return;
    }
    pincel.globalAlpha = sumindo(z);
    if (nota.aberta) bloco(0, 0.97, z, 0.022, cores.aberta, cores.ladoAberta);
    for (const pista of nota.pistas) {
      bloco(centro(pista), 0.145, z, 0.04, cores.pistas[pista], cores.lados[pista]);
      forma(pista, z);
    }
  }

  function limpar() { pincel.clearRect(0, 0, largura, altura); }

  return {
    preparar(musica) { ({ notas, batidas } = musica); primeira = 0; },
    limpar,
    desenhar(agora) {
      medir();
      if (tema !== document.documentElement.dataset.theme) lerCores();
      limpar();
      const limite = agora + ANTECEDENCIA;
      pincel.globalAlpha = 1;
      pincel.strokeStyle = cores.linha;
      pincel.lineWidth = Math.max(1, largura / 700);
      pincel.beginPath();
      for (const tempo of batidas) {
        if (tempo > limite) break;
        const z = distancia(tempo, agora);
        if (z < 1) continue;
        pincel.moveTo(px(-1, z), py(z));
        pincel.lineTo(px(1, z), py(z));
      }
      pincel.stroke();
      while (primeira < notas.length && notas[primeira].tempo + Math.max(BRILHO, notas[primeira].duracao) < agora) primeira++;
      let ultima = primeira;
      while (ultima < notas.length && notas[ultima].tempo < limite) ultima++;
      for (let i = ultima - 1; i >= primeira; i--) desenharNota(notas[i], agora); // do fundo para a frente
      pincel.globalAlpha = 1;
    }
  };
}
