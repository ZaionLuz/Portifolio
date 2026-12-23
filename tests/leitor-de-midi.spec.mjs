import { test, expect } from '@playwright/test';
import { lerMidi } from '../js/jogo/midi.js';
import { abrirSng } from '../js/jogo/sng.js';
import { lerMusica } from '../js/jogo/musica.js';
import { separarMusicas } from '../js/jogo/pasta.js';
import { midi, track, named, tempo, note, text, sng } from './arquivos-de-musica.mjs';

const read = (tracks, options = {}, delay) => lerMidi(midi(tracks, options), delay);
const refusal = (run) => { try { run(); } catch (error) { return error.codigo || String(error); } return null; };
const shape = (notes) => notes.map(({ tempo: time, pistas, aberta }) => [Number(time.toFixed(4)), pistas.join(''), aberta]);

test('ticks become seconds through every tempo change', () => {
  const { dificuldades, batidas } = read([track(tempo(0, 120), tempo(960, 60)), named('PART GUITAR', note(0, 96), note(480, 97), note(960, 98), note(1440, 100))]);
  expect(dificuldades).toHaveLength(1);
  expect(dificuldades[0].id).toBe('expert');
  expect(shape(dificuldades[0].notas)).toEqual([[0, '0', false], [0.5, '1', false], [1, '2', false], [2, '4', false]]);
  expect(batidas).toEqual([0, 0.5, 1, 2]);
});

test('each difficulty has its own notes and the markers around them are not notes', () => {
  const { dificuldades } = read([named('PART GUITAR', note(0, 60), note(0, 73), note(0, 86), note(0, 99), ...[59, 65, 101, 102, 103, 104, 105, 116, 120, 126, 40].map((key) => note(0, key)))]);
  expect(dificuldades.map(({ id, notas }) => [id, notas[0].pistas])).toEqual([['easy', [0]], ['medium', [1]], ['hard', [2]], ['expert', [3]]]);
  expect(dificuldades.every(({ notas }) => notas.length === 1 && !notas[0].aberta)).toBe(true);
});

test('chords keep together even a few ticks apart, and only long notes have a tail', () => {
  const { dificuldades: [{ notas }] } = read([named('PART GUITAR', note(480, 96, 60), note(484, 98, 960), note(960, 97, 160), note(1440, 97, 240))]);
  expect(shape(notas)).toEqual([[0.5, '02', false], [1, '1', false], [1.5, '1', false]]);
  expect(notas.map(({ duracao }) => Number(duracao.toFixed(3)))).toEqual([1.004, 0, 0.25]);
});

test('open notes come from the enhanced marker or from the phrase that turns notes into open ones', () => {
  const phrase = (tick, level, on) => [tick, 0xf0, 8, 0x50, 0x53, 0, 0, level, 1, on, 0xf7];
  expect(shape(read([named('PART GUITAR', text(0, '[ENHANCED_OPENS]'), note(480, 95), note(960, 96))]).dificuldades[0].notas)).toEqual([[0.5, '', true], [1, '0', false]]);
  expect(shape(read([named('PART GUITAR', note(480, 96), note(960, 95))]).dificuldades[0].notas)).toEqual([[0.5, '0', false]]);
  const opened = read([named('PART GUITAR', phrase(480, 3, 1), phrase(600, 3, 0), note(480, 96), note(480, 84), note(960, 96))]).dificuldades;
  expect(shape(opened.find(({ id }) => id === 'expert').notas)).toEqual([[0.5, '', true], [1, '0', false]]);
  expect(shape(opened.find(({ id }) => id === 'hard').notas)).toEqual([[0.5, '0', false]]);
});

test('the lead guitar is found by its name, and an unnamed track only counts when it is the only choice', () => {
  const lanes = (...tracks) => read(tracks).dificuldades[0].notas[0].pistas;
  expect(lanes(named('PART BASS', note(0, 96)), named('PART GUITAR', note(0, 98)))).toEqual([2]);
  expect(lanes(track(tempo(0, 120)), named('T1 GEMS', note(0, 97)))).toEqual([1]);
  expect(lanes(track(tempo(0, 120)), named('Sampler (MIDI)', note(0, 99)))).toEqual([3]);
  expect(refusal(() => lanes(named('PART DRUMS', note(0, 96))))).toBe('sem-guitarra');
  expect(refusal(() => lanes(named('BEAT', note(0, 12)), named('PART VOCALS', note(0, 60))))).toBe('sem-guitarra');
});

test('running status, single-track files and a second file glued to the end are read', () => {
  const run = track([0, 0x90, 96, 100], [0, 97, 100], [240, 96, 0], [240, 97, 0], [480, 98, 100], [500, 98, 0]);
  const file = midi([run], { format: 0 });
  expect(shape(lerMidi(new Uint8Array([...file, ...file])).dificuldades[0].notas)).toEqual([[0, '01', false], [0.5, '2', false]]);
});

test('song.ini moves the notes and its sustain limit is respected', () => {
  const file = midi([named('PART GUITAR', note(480, 96, 100))]);
  const song = (ini) => lerMusica({ midi: file, ini: new TextEncoder().encode('[song]\nname = Nome\n' + ini) });
  expect(song('delay = 250').dificuldades[0].notas[0].tempo).toBeCloseTo(0.75, 6);
  expect(song('sustain_cutoff_threshold = 40').dificuldades[0].notas[0].duracao).toBeGreaterThan(0);
  expect(song('').dificuldades[0].notas[0].duracao).toBe(0);
  expect(song('').titulo).toBe('Nome');
});

test('broken midi files say so instead of freezing', () => {
  const good = midi([named('PART GUITAR', note(0, 96), note(480, 97))]);
  expect(refusal(() => lerMidi(new Uint8Array()))).toBe('arquivo-ilegivel');
  expect(refusal(() => lerMidi(new TextEncoder().encode('isto não é um midi')))).toBe('arquivo-ilegivel');
  expect(refusal(() => lerMidi(midi([track()], { division: 0xe728 })))).toBe('sem-resolucao');
  expect(refusal(() => lerMidi(midi([track()], { division: 0 })))).toBe('sem-resolucao');
  expect(refusal(() => lerMidi(midi([track([0, 0xff, 0x51, 3, 0, 0, 0]), named('PART GUITAR', note(0, 96))])))).toBe('bpm-invalido');
  for (let size = 0; size < good.length; size++) expect(['arquivo-ilegivel', 'sem-guitarra', null]).toContain(refusal(() => lerMidi(good.slice(0, size))));
});

test('a single-file song opens with its details, its notes and each of its tracks', async () => {
  const notes = midi([named('PART GUITAR', note(480, 96))]);
  const file = new Blob([sng({ name: 'Nome é', artist: 'Fulana', delay: '100' }, { 'notes.mid': notes, 'song.opus': new Uint8Array(700).map((_, i) => i), 'guitar.opus': new Uint8Array([9, 8, 7]) })]);
  const [listed] = separarMusicas([{ caminho: 'Pasta/Fulana - Nome.SNG', arquivo: file }]);
  expect(listed.nome).toBe('Fulana - Nome');
  const song = await abrirSng(listed.sng);
  const lida = lerMusica({ midi: await song.midi.arrayBuffer(), ini: await song.ini.arrayBuffer() });
  expect(lida).toMatchObject({ titulo: 'Nome é', artista: 'Fulana' });
  expect(lida.dificuldades[0].notas[0].tempo).toBeCloseTo(0.6, 6);
  expect([...new Uint8Array(await song.arquivos.get('song.opus').arrayBuffer())]).toEqual(Array.from({ length: 700 }, (_, i) => i % 256));
  expect([...new Uint8Array(await song.arquivos.get('guitar.opus').arrayBuffer())]).toEqual([9, 8, 7]);
});

test('a single-file song with a long list of details still opens, and a broken one says so', async () => {
  const whole = sng({ name: 'X', loading_phrase: 'a'.repeat(200000) }, { 'notes.chart': new Uint8Array([1]) });
  expect(await (await abrirSng(new Blob([whole]))).chart.arrayBuffer()).toHaveProperty('byteLength', 1);
  const code = async (bytes) => abrirSng(new Blob([bytes])).then(() => null, (error) => error.codigo || String(error));
  const small = sng({ name: 'X' }, { 'notes.chart': new Uint8Array([1, 2, 3]) });
  for (let size = 0; size < small.length; size++) expect(await code(small.slice(0, size))).toBe('sng-invalido');
  const huge = small.slice(); huge.fill(0xff, 26, 34);
  expect(await code(huge)).toBe('sng-invalido');
  expect(await code(sng({ name: 'X' }, { 'song.ogg': new Uint8Array([1]) }))).toBe('sem-chart');
});
