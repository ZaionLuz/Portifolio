/* Motivos para uma música não abrir. O código fica no erro; o texto muda com o idioma da página. */
const MENSAGENS = {
  'arquivo-ilegivel': {
    pt: 'Não consegui ler o notes.chart. Ele parece vazio, corrompido ou de outro formato.',
    en: 'I couldn\'t read notes.chart. It looks empty, corrupted or in another format.'
  },
  'sem-resolucao': {
    pt: 'O notes.chart não diz a resolução das notas (Resolution), então não dá para saber o tempo delas.',
    en: 'notes.chart doesn\'t state the note resolution (Resolution), so the timing can\'t be worked out.'
  },
  'bpm-invalido': {
    pt: 'O notes.chart tem um trecho com BPM zero, então não dá para saber o tempo das notas.',
    en: 'notes.chart has a section with a BPM of zero, so the timing can\'t be worked out.'
  },
  'sem-guitarra': {
    pt: 'Essa música não tem notas de guitarra solo de 5 pistas. Tente outra.',
    en: 'This song has no 5-lane lead guitar notes. Try another one.'
  }
};
const INESPERADO = {
  pt: 'Algo deu errado ao abrir essa música. Tente outra.',
  en: 'Something went wrong while opening this song. Try another one.'
};

export class ErroDeMusica extends Error {
  constructor(codigo) {
    super(MENSAGENS[codigo].pt);
    this.name = 'ErroDeMusica';
    this.codigo = codigo;
  }
}

export function mensagemDoErro(erro, idioma) {
  const textos = erro instanceof ErroDeMusica ? MENSAGENS[erro.codigo] : INESPERADO;
  return textos[idioma];
}
