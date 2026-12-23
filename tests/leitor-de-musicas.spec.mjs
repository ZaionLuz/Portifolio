import { test, expect } from '@playwright/test';
import { lerMusica } from '../js/jogo/musica.js';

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
