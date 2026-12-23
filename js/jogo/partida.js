/* As regras do jogo, sem tela nem som: recebe teclas com o segundo da música em que foram apertadas e diz o que valeu.
   Teclas de 0 a 4 são as pistas; ESPACO é a nota aberta. */
export const ESPACO = 5;
const PERFEITO = 0.045, BOM = 0.1; // segundos de folga para cada lado
const PERDAO = 0.25; // a tecla que chega atrasada, logo depois de perder a nota, não é punida de novo
const FOLGA = 1e-6; // arredondamento
const PONTOS = { perfeito: 100, bom: 50 }; // por tecla da nota
const ENERGIA = { perfeito: 0.02, bom: 0.01, errou: -0.05, fora: -0.02 };

export function criarPartida(originais, aoJulgar = () => {}) {
  const notas = originais.map((nota) => ({ ...nota, estado: null, faltam: new Set(nota.aberta ? [...nota.pistas, ESPACO] : nota.pistas), teclas: nota.pistas.length + (nota.aberta ? 1 : 0), desvio: 0 }));
  const contagem = { perfeito: 0, bom: 0, errou: 0 };
  let proxima = 0; // primeira nota ainda sem resultado
  let pontos = 0, combo = 0, maiorCombo = 0, energia = 0.5;

  const multiplicador = () => Math.min(4, 1 + Math.floor(combo / 10));

  function julgar(resultado, nota) {
    energia = Math.max(0, Math.min(1, energia + ENERGIA[resultado]));
    if (nota) {
      nota.estado = resultado;
      contagem[resultado]++;
    }
    if (PONTOS[resultado]) {
      combo++;
      maiorCombo = Math.max(maiorCombo, combo);
      pontos += PONTOS[resultado] * nota.teclas * multiplicador();
    } else combo = 0;
    aoJulgar(resultado, nota);
  }

  /* Dá por perdidas as notas cuja janela inteira já passou. */
  function passar(agora) {
    while (proxima < notas.length && (notas[proxima].estado || notas[proxima].tempo + BOM + FOLGA < agora)) {
      const nota = notas[proxima++];
      if (!nota.estado) julgar('errou', nota);
    }
  }

  function perdoar(tecla, tempo) {
    for (let i = proxima - 1; i >= 0 && notas[i].tempo + PERDAO > tempo; i--) {
      if (notas[i].estado === 'errou' && notas[i].faltam.delete(tecla)) return true;
    }
    return false;
  }

  return {
    notas,
    passar,
    apertar(tecla, tempo) {
      passar(tempo);
      for (let i = proxima; i < notas.length && notas[i].tempo - BOM - FOLGA <= tempo; i++) {
        const nota = notas[i];
        if (nota.estado || !nota.faltam.delete(tecla)) continue;
        nota.desvio = Math.max(nota.desvio, Math.abs(tempo - nota.tempo)); // no acorde vale a pior tecla
        if (!nota.faltam.size) julgar(nota.desvio <= PERFEITO + FOLGA ? 'perfeito' : 'bom', nota);
        return;
      }
      if (!perdoar(tecla, tempo)) julgar('fora', null);
    },
    get pontos() { return pontos; },
    get combo() { return combo; },
    get maiorCombo() { return maiorCombo; },
    get multiplicador() { return multiplicador(); },
    get energia() { return energia; },
    get contagem() { return { ...contagem }; },
    /* Perfeito vale 1, Bom vale meio e Errou vale 0; tecla fora de hora não entra na conta. */
    get precisao() {
      const total = contagem.perfeito + contagem.bom + contagem.errou;
      return total ? (contagem.perfeito + contagem.bom / 2) / total : 0;
    }
  };
}
