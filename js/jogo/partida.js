/* As regras do jogo, sem tela nem som: recebe teclas com o segundo da música em que foram apertadas e diz o que valeu.
   Teclas de 0 a 4 são as pistas; ESPACO é a nota aberta. */
export const ESPACO = 5;
const PERFEITO = 0.045, BOM = 0.1; // segundos de folga para cada lado
const PERDAO = 0.25; // a tecla que chega atrasada, logo depois de perder a nota, não é punida de novo
const FOLGA = 1e-6; // arredondamento
const PONTOS = { perfeito: 100, bom: 50 }; // por tecla da nota
const ENERGIA = { perfeito: 0.02, bom: 0.01, errou: -0.05, fora: -0.02 };
/* Especial: cada 10 notas seguidas enchem um quarto. Com metade já dá para usar; cheio, dura 16 segundos com o multiplicador em dobro. */
const CADA = 10, CARGA = 0.25, MINIMO = 0.5, DURACAO = 16;
/* Nota longa: paga enquanto é segurada. Nas de estrela, palhetar de novo (tremer) rende pontos e especial. */
const PREPARO = 0.6, LONGA = 0.2, POR_SEGUNDO = 50, TREMIDA = 10, TREMIDA_CARGA = 0.02, ENTRE_TREMIDAS = 0.08, LOGO_DEPOIS = 0.1;

export function criarPartida(originais, aoJulgar = () => {}) {
  const notas = originais.map((nota) => ({ ...nota, estado: null, faltam: new Set(nota.aberta ? [...nota.pistas, ESPACO] : nota.pistas), teclas: nota.pistas.length + (nota.aberta ? 1 : 0), desvio: 0 }));
  const contagem = { perfeito: 0, bom: 0, errou: 0 };
  let proxima = 0; // primeira nota ainda sem resultado
  let pontos = 0, combo = 0, maiorCombo = 0, energia = 0.5;

  let especial = 0, ativo = false, relogio = 0;
  let longas = [], palheta = false, ultimoAcerto = -1, ultimaTremida = -1;
  const frases = new Map(); // frase de estrela -> notas que faltam
  for (const n of notas) if (n.frase !== undefined) frases.set(n.frase, (frases.get(n.frase) || 0) + 1);

  const multiplicador = () => Math.min(4, 1 + Math.floor(combo / 10)) * (ativo ? 2 : 1);
  function gastar(agora) {
    if (ativo) {
      especial = Math.max(0, especial - (agora - relogio) / DURACAO);
      ativo = especial > 0;
    }
    relogio = agora;
  }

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
      // música sem frases de estrela enche por sequência de acertos
      if (!frases.size && combo % CADA === 0) encher(CARGA);
      if (frases.has(nota.frase)) {
        frases.set(nota.frase, frases.get(nota.frase) - 1);
        if (!frases.get(nota.frase)) encher(CARGA);
      }
      ultimoAcerto = nota.tempo;
      if (nota.duracao > LONGA) longas.push({ nota, ate: nota.tempo, fim: nota.tempo + nota.duracao });
    } else combo = 0;
    aoJulgar(resultado, nota);
  }

  const encher = (quanto) => { especial = Math.min(1, especial + quanto); };

  function pagar(agora) {
    for (const longa of longas) {
      const ate = Math.min(agora, longa.fim);
      if (ate > longa.ate) {
        pontos += (ate - longa.ate) * POR_SEGUNDO * longa.nota.teclas * multiplicador();
        longa.ate = ate;
      }
    }
    longas = longas.filter((longa) => longa.ate < longa.fim);
  }

  function tremida(tempo) {
    const estrela = longas.find((longa) => longa.nota.frase !== undefined);
    if (!estrela || tempo - ultimaTremida < ENTRE_TREMIDAS) return false;
    ultimaTremida = tempo;
    estrela.nota.tremida = tempo;
    pontos += TREMIDA * multiplicador();
    encher(TREMIDA_CARGA);
    return true;
  }

  /* Dá por perdidas as notas cuja janela inteira já passou. */
  function passar(agora) {
    pagar(agora);
    gastar(Math.max(agora, relogio));
    while (proxima < notas.length && (notas[proxima].estado || notas[proxima].tempo + BOM + FOLGA < agora)) {
      const nota = notas[proxima++];
      if (!nota.estado) julgar('errou', nota);
    }
  }

  const fechar = (nota) => julgar(nota.desvio <= PERFEITO + FOLGA ? 'perfeito' : 'bom', nota);
  const aoAlcance = (tempo) => {
    const lista = [];
    for (let i = proxima; i < notas.length && notas[i].tempo - BOM - FOLGA <= tempo; i++) if (!notas[i].estado) lista.push(notas[i]);
    return lista;
  };

  function perdoar(tecla, tempo) {
    for (let i = proxima - 1; i >= 0 && notas[i].tempo + PERDAO > tempo; i--) {
      if (notas[i].estado === 'errou' && notas[i].faltam.delete(tecla)) return true;
    }
    return false;
  }

  return {
    notas,
    passar,
    /* "seguradas" são as teclas apertadas agora: no acorde, a que já estava segurada conta junto com a nova. */
    apertar(tecla, tempo, seguradas = []) {
      passar(tempo);
      const nota = aoAlcance(tempo).find((n) => n.faltam.has(tecla));
      if (!nota) {
        // quem palheta prepara os dedos antes da nota: isso não é erro
        // nem segurar cedo uma tecla do próximo acorde, para completar na hora
        const vem = notas.slice(proxima).find((n) => !n.estado);
        const preparando = vem && vem.pistas.length > 1 && vem.pistas.includes(tecla) && vem.tempo - tempo > BOM && vem.tempo - tempo < PREPARO;
        if (!perdoar(tecla, tempo) && !palheta && !preparando) julgar('fora', null);
        return;
      }
      nota.faltam.delete(tecla);
      for (const outra of seguradas) nota.faltam.delete(outra);
      nota.desvio = Math.max(nota.desvio, Math.abs(tempo - nota.tempo)); // no acorde vale a pior tecla
      if (!nota.faltam.size) fechar(nota);
    },
    /* Palhetada: acerta a nota ao alcance que as teclas seguradas formam. Sem nota, treme a longa de estrela ou erra. */
    palhetar(tempo, seguradas) {
      passar(tempo);
      palheta = true;
      // as teclas que sustentam uma nota longa não atrapalham a próxima
      const presas = new Set(longas.flatMap((longa) => longa.nota.pistas));
      const tem = [...new Set(seguradas)].filter((t) => t !== ESPACO);
      const forma = (n, teclas) => {
        if (!n.pistas.length) return !teclas.length;
        if (n.pistas.length > 1) return teclas.length === n.pistas.length && n.pistas.every((p) => teclas.includes(p));
        return teclas.length > 0 && Math.max(...teclas) === n.pistas[0];
      };
      const nota = aoAlcance(tempo).find((n) => forma(n, tem) || forma(n, tem.filter((t) => !presas.has(t))));
      if (nota) {
        nota.faltam.clear();
        nota.desvio = Math.max(nota.desvio, Math.abs(tempo - nota.tempo));
        fechar(nota);
        return true;
      }
      if (longas.length) return tremida(tempo);
      if (Math.abs(tempo - ultimoAcerto) > LOGO_DEPOIS) julgar('fora', null);
      return false;
    },
    /* Só sacode a nota de estrela que está sendo segurada: nunca acerta nem erra nada. */
    tremer(tempo) {
      passar(tempo);
      return tremida(tempo);
    },
    /* Na volta da pausa, encerra as longas cujas teclas não estão mais seguradas. */
    manter(seguradas, tempo) {
      const tem = new Set(seguradas);
      for (const longa of [...longas]) for (const t of longa.nota.aberta ? [...longa.nota.pistas, ESPACO] : longa.nota.pistas) if (!tem.has(t)) this.soltar(t, tempo);
    },
    /* Soltar a tecla encerra a nota longa que dependia dela. */
    soltar(tecla, tempo) {
      passar(tempo);
      longas = longas.filter((longa) => {
        const depende = longa.nota.pistas.includes(tecla) || (longa.nota.aberta && tecla === ESPACO);
        if (depende) longa.nota.solta = true;
        return !depende;
      });
    },
    ativar(tempo) {
      passar(tempo);
      if (ativo || especial < MINIMO) return false;
      ativo = true;
      relogio = tempo;
      return true;
    },
    get especial() { return especial; },
    get ativo() { return ativo; },
    get sustentando() { return longas.length > 0; },
    get pontos() { return Math.floor(pontos + FOLGA); },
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
