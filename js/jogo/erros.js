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
  },
  'sem-chart': {
    pt: 'Não achei um notes.chart aí. Escolha a pasta da música, com o notes.chart e o áudio dentro.',
    en: 'I couldn\'t find a notes.chart there. Choose the song\'s folder, with notes.chart and the audio inside.'
  },
  'so-midi': {
    pt: 'Essa música usa notes.mid, que o jogo ainda não lê. Tente uma que tenha notes.chart.',
    en: 'This song uses notes.mid, which the game can\'t read yet. Try one that has notes.chart.'
  },
  'sem-audio': {
    pt: 'Achei as notas, mas não o áudio. Ele precisa estar junto do notes.chart, como song.ogg ou song.mp3.',
    en: 'I found the notes but not the audio. It has to be next to notes.chart, as song.ogg or song.mp3.'
  },
  'audio-nao-suportado': {
    pt: 'Este navegador não conseguiu abrir o áudio dessa música. Tente em outro navegador ou com um arquivo .mp3.',
    en: 'This browser couldn\'t open this song\'s audio. Try another browser or an .mp3 file.'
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
