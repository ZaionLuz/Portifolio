import { test, expect } from '@playwright/test';
import { lerMusica } from '../js/jogo/musica.js';
import { ErroDeMusica, mensagemDoErro } from '../js/jogo/erros.js';

const bytes = (text) => new TextEncoder().encode(text);

/* Monta um notes.chart mínimo; cada teste troca só a parte que interessa. */
const chart = ({ song = 'Resolution = 192', sync = '0 = B 120000', tracks = { ExpertSingle: '0 = N 0 0' }, eol = '\n' } = {}) => {
  const section = (name, body) => [`[${name}]`, '{', ...body.trim().split('\n').map((line) => `  ${line.trim()}`), '}'];
  return [
    ...section('Song', song), ...section('SyncTrack', sync), ...section('Events', '0 = E "section Intro"'),
    ...Object.entries(tracks).flatMap(([name, body]) => section(name, body))
  ].join(eol) + eol;
};
const read = (parts, ini) => lerMusica({ chart: bytes(chart(parts)), ini: ini === undefined ? undefined : bytes(ini) });
const notes = (parts, ini) => read(parts, ini).dificuldades[0].notas;
const expectTimes = (list, seconds) => {
  expect(list).toHaveLength(seconds.length);
  seconds.forEach((value, i) => expect(list[i].tempo).toBeCloseTo(value, 6));
};

test.describe('ticks to seconds', () => {
  test('a note is placed by the tempo and the resolution of the file', () => {
    // 120 BPM: uma batida (192 ticks) dura 0,5 s
    expectTimes(notes({ tracks: { ExpertSingle: '0 = N 0 0\n192 = N 1 0\n288 = N 2 0' } }), [0, 0.5, 0.75]);
    expectTimes(notes({ song: 'Resolution = 480', tracks: { ExpertSingle: '480 = N 0 0\n1200 = N 1 0' } }), [0.5, 1.25]);
  });

  test('each tempo change counts only from its own tick', () => {
    // 4 batidas a 120 = 2 s; depois 60 BPM, 1 s por batida; depois 150,325 BPM
    const sync = '0 = TS 4\n0 = B 120000\n768 = TS 7 4\n768 = B 60000\n1104 = B 150325';
    expectTimes(
      notes({ sync, tracks: { ExpertSingle: '576 = N 0 0\n768 = N 0 0\n960 = N 0 0\n1104 = N 0 0\n1296 = N 0 0' } }),
      [1.5, 2, 3, 3.75, 4.149135]
    );
  });

  test('tempo changes out of order, repeated or missing at the start still give the right time', () => {
    const tracks = { ExpertSingle: '960 = N 0 0' };
    expectTimes(notes({ sync: '768 = B 60000\n0 = B 120000', tracks }), [3]);
    expectTimes(notes({ sync: '0 = B 120000\n768 = B 200000\n768 = B 60000', tracks }), [3]); // vale o último do mesmo tick
    expectTimes(notes({ sync: '768 = B 60000', tracks }), [3]); // sem BPM no começo, vale 120
  });

  test('tempo anchors are ignored', () => {
    const sync = '0 = B 120000\n768 = A 2250000\n768 = B 60000';
    expectTimes(notes({ sync, tracks: { ExpertSingle: '768 = N 0 0' } }), [2]);
  });

  test('a long note that crosses a tempo change ends at the right time', () => {
    const [note] = notes({ sync: '0 = B 120000\n768 = B 60000', tracks: { ExpertSingle: '576 = N 3 384' } });
    expect(note.tempo).toBeCloseTo(1.5, 6);
    expect(note.duracao).toBeCloseTo(1.5, 6); // 0,5 s a 120 BPM e 1 s a 60 BPM
  });
});

test.describe('notes', () => {
  test('notes on the same tick become one chord', () => {
    const list = notes({ tracks: { ExpertSingle: '0 = N 4 0\n0 = N 0 0\n0 = N 2 96\n192 = N 1 0' } });
    expect(list.map((note) => note.pistas)).toEqual([[0, 2, 4], [1]]);
    expect(list.map((note) => note.duracao)).toEqual([0.25, 0]);
  });

  test('the same note written twice counts once and keeps the longest length', () => {
    const list = notes({ tracks: { ExpertSingle: '0 = N 1 192\n0 = N 1 0' } });
    expect(list).toEqual([{ tempo: 0, duracao: 0.5, pistas: [1], aberta: false }]);
  });

  test('an open note uses no lane and can share a chord with one', () => {
    const list = notes({ tracks: { ExpertSingle: '0 = N 7 0\n192 = N 7 0\n192 = N 3 0' } });
    expect(list.map(({ pistas, aberta }) => ({ pistas, aberta }))).toEqual([
      { pistas: [], aberta: true }, { pistas: [3], aberta: true }
    ]);
  });

  test('strum and tap markers, phrases and unknown types never become notes', () => {
    const body = '0 = N 0 0\n0 = N 5 0\n0 = N 6 0\n0 = S 2 192\n96 = N 5 0\n192 = N 8 0\n288 = N 10 0\n384 = E solo\n480 = N 2 0';
    const list = notes({ tracks: { ExpertSingle: body } });
    expect(list.map((note) => note.pistas)).toEqual([[0], [2]]);
  });

  test('notes out of order come back in playing order', () => {
    expectTimes(notes({ tracks: { ExpertSingle: '384 = N 0 0\n0 = N 0 0\n192 = N 0 0' } }), [0, 0.5, 1]);
  });
});

test.describe('difficulties', () => {
  test('only lead guitar difficulties with notes are listed, from easy to expert', () => {
    const { dificuldades } = read({ tracks: {
      ExpertSingle: '0 = N 0 0\n192 = N 1 0', ExpertDrums: '0 = N 0 0', ExpertDoubleBass: '0 = N 0 0',
      HardSingle: '0 = S 2 192', EasySingle: '0 = N 0 0', ExpertGHLGuitar: '0 = N 0 0'
    } });
    expect(dificuldades.map(({ id, notas }) => [id, notas.length])).toEqual([['easy', 1], ['expert', 2]]);
  });
});

test.describe('delay between notes and audio', () => {
  const first = (song, ini) => notes({ song: `Resolution = 192${song ? '\n' + song : ''}`, tracks: { ExpertSingle: '192 = N 0 0' } }, ini)[0].tempo;

  test('Offset, in seconds, moves the notes along the audio', () => {
    expect(first('Offset = 0.56')).toBeCloseTo(1.06, 6);
    expect(first('Offset = -0.2')).toBeCloseTo(0.3, 6);
  });

  test('delay of song.ini, in milliseconds, replaces Offset instead of adding to it', () => {
    expect(first('', '[song]\ndelay = 500')).toBeCloseTo(1, 6);
    expect(first('Offset = 0.56', '[song]\ndelay = 500')).toBeCloseTo(1, 6);
    expect(first('Offset = 0.56', '[song]\ndelay = -700')).toBeCloseTo(-0.2, 6);
  });

  test('a delay that is zero, missing or not a number leaves Offset in charge', () => {
    for (const ini of ['[song]\ndelay = 0', '[song]\nname = X', '[song]\ndelay = abc', '[song]\ndelay =']) {
      expect(first('Offset = 0.56', ini)).toBeCloseTo(1.06, 6);
    }
    expect(first('Offset = abc')).toBeCloseTo(0.5, 6);
  });

  test('the delay changes when a long note starts, not how long it lasts', () => {
    const [note] = notes({ tracks: { ExpertSingle: '192 = N 0 192' } }, '[song]\ndelay = 250');
    expect(note.tempo).toBeCloseTo(0.75, 6);
    expect(note.duracao).toBeCloseTo(0.5, 6);
  });
});

test.describe('title and credits', () => {
  const credits = (song, ini) => {
    const { titulo, artista, autor } = read({ song: `Resolution = 192\n${song}` }, ini);
    return [titulo, artista, autor];
  };
  const inChart = 'Name = "Do chart"\nArtist = "Artista do chart"\nCharter = "Autor do chart"';

  test('song.ini wins over the chart, and the chart fills what is missing', () => {
    expect(credits(inChart)).toEqual(['Do chart', 'Artista do chart', 'Autor do chart']);
    expect(credits(inChart, '[song]\nname = Do ini\nartist =\n')).toEqual(['Do ini', 'Artista do chart', 'Autor do chart']);
    expect(credits('Genre = "rock"')).toEqual([null, null, null]);
  });

  test('song.ini is read with any letter case, spacing, comments and "=" in the value', () => {
    const ini = '; feito num editor\r\n# outro comentário\r\n[Song]\r\nName=1 + 1 = 2\r\n  ARTIST  =  Fulano  \r\nlinha solta\r\n[video]\r\nname = errado\r\n';
    expect(credits('', ini).slice(0, 2)).toEqual(['1 + 1 = 2', 'Fulano']);
  });

  test('the chart author can come from the old "frets" field', () => {
    expect(credits('', '[song]\nfrets = Antigo')[2]).toBe('Antigo');
    expect(credits('', '[song]\ncharter = Novo\nfrets = Antigo')[2]).toBe('Novo');
  });

  test('formatting tags are removed without eating normal text', () => {
    const ini = '[song]\nname = <b>Eu <3 você</b>\nartist = <Banda>\ncharter = <color=#00FF00>Ful</color><#ff0000>ano';
    expect(credits('', ini)).toEqual(['Eu <3 você', '<Banda>', 'Fulano']);
  });

  test('quotation marks inside a title are kept', () => {
    expect(credits('Name = "A "melhor" de todas"')[0]).toBe('A "melhor" de todas');
  });
});

test.describe('text encoding', () => {
  const text = chart({ song: 'Resolution = 192\nName = "Coração"', eol: '\r\n' });
  const utf16 = (littleEndian) => {
    const view = new DataView(new ArrayBuffer(text.length * 2 + 2));
    [0xfeff, ...Array.from(text, (char) => char.charCodeAt(0))].forEach((unit, i) => view.setUint16(i * 2, unit, littleEndian));
    return view.buffer;
  };
  const files = {
    'UTF-8': bytes(text),
    'UTF-8 with a mark at the start': bytes('\ufeff' + text),
    'UTF-16 little endian': utf16(true),
    'UTF-16 big endian': utf16(false),
    'old Windows encoding': Uint8Array.from(text, (char) => char.charCodeAt(0)) // ç e ã têm o mesmo código no Unicode e no Windows-1252
  };
  for (const [name, file] of Object.entries(files)) {
    test(`accents survive in ${name}`, () => {
      const { titulo, dificuldades } = lerMusica({ chart: file });
      expect(titulo).toBe('Coração');
      expect(dificuldades[0].notas).toHaveLength(1);
    });
  }

  test('one bad byte in a file marked as UTF-8 does not lose the song', () => {
    const file = bytes('\ufeff' + chart({ song: 'Resolution = 192\nGenre = "?"\nName = "Coração"' }));
    file[file.indexOf(0x3f)] = 0xe7; // "ç" solto do Windows, que não existe em UTF-8
    expect(lerMusica({ chart: file }).titulo).toBe('Coração');
  });
});

test.describe('invalid files', () => {
  const failure = (file) => {
    try { lerMusica({ chart: file }); } catch (error) { return error; }
    return null;
  };
  const noise = Uint8Array.from({ length: 4096 }, (_, i) => (i * 197 + 31) % 256);
  const cases = [
    ['an empty file', new Uint8Array(), 'arquivo-ilegivel'],
    ['a file that is not text', noise, 'arquivo-ilegivel'],
    ['a web page saved with the wrong name', bytes('<!doctype html>\n<title>[Song]</title>'), 'arquivo-ilegivel'],
    ['a chart without resolution', bytes(chart({ song: 'Name = "X"' })), 'sem-resolucao'],
    ['a chart with resolution zero', bytes(chart({ song: 'Resolution = 0' })), 'sem-resolucao'],
    ['a chart with a negative resolution', bytes(chart({ song: 'Resolution = -192' })), 'sem-resolucao'],
    ['a chart with a tempo of zero', bytes(chart({ sync: '0 = B 120000\n768 = B 0' })), 'bpm-invalido'],
    ['a chart with other instruments only', bytes(chart({ tracks: { ExpertDrums: '0 = N 0 0' } })), 'sem-guitarra'],
    ['a chart with an empty guitar track', bytes(chart({ tracks: { ExpertSingle: '0 = S 2 192\n0 = N 5 0' } })), 'sem-guitarra']
  ];
  for (const [name, file, code] of cases) {
    test(`${name} is refused with its own message in both languages`, () => {
      const error = failure(file);
      expect(error).toBeInstanceOf(ErroDeMusica);
      expect(error.codigo).toBe(code);
      const texts = [mensagemDoErro(error, 'pt'), mensagemDoErro(error, 'en')];
      expect(new Set([...texts, mensagemDoErro(new Error('x'), 'pt'), mensagemDoErro(new Error('x'), 'en')]).size).toBe(4);
      for (const text of texts) {
        expect(text.length).toBeGreaterThan(20);
        expect(text).not.toMatch(/hero/i);
      }
    });
  }

  test('each reason has a different message', () => {
    const messages = cases.map(([, file]) => mensagemDoErro(failure(file), 'pt'));
    expect(new Set(messages).size).toBe(new Set(cases.map(([, , code]) => code)).size);
  });

  test('an unexpected error still gets a readable message', () => {
    for (const language of ['pt', 'en']) {
      const text = mensagemDoErro(new TypeError('x is undefined'), language);
      expect(text.length).toBeGreaterThan(20);
      expect(text).not.toContain('undefined');
    }
  });

  test('broken lines are skipped and the rest of the song is kept', () => {
    const body = '0 = N 0 0\nabc\n= N 1 0\n192 = N\n192 = N x 0\n-192 = N 1 0\n99999999999999999999 = N 1 0\n384=N 2 0';
    const list = notes({ tracks: { ExpertSingle: body } });
    expect(list.map(({ tempo, pistas }) => [tempo, pistas])).toEqual([[0, [0]], [1, [2]]]);
  });

  test('a file cut before the last brace keeps the notes that were read', () => {
    const cut = chart({ tracks: { ExpertSingle: '0 = N 0 0\n192 = N 1 0' } }).trimEnd().slice(0, -1);
    expect(lerMusica({ chart: bytes(cut) }).dificuldades[0].notas).toHaveLength(2);
  });
});
