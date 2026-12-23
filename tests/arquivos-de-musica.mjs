/* Arquivos de música criados na hora: nenhum áudio ou chart entra no repositório. */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

/* WAV mono com um bipe curto em cada instante pedido */
export const wav = (seconds, beeps = [], level = 0.8, rate = 44100) => {
  const samples = Math.round(seconds * rate), data = Buffer.alloc(44 + samples * 2);
  data.write('RIFF', 0); data.writeUInt32LE(36 + samples * 2, 4); data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16); data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22); data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34); data.write('data', 36); data.writeUInt32LE(samples * 2, 40);
  for (const beep of beeps) for (let i = 0; i < rate * 0.05; i++) data.writeInt16LE(Math.round(Math.cos(i * 0.3) * level * 32767), 44 + (Math.round(beep * rate) + i) * 2);
  return data;
};

/* 120 BPM com 192 ticks por batida: 384 ticks são 1 segundo */
export const chart = (tracks = { EasySingle: '384 = N 0 0', ExpertSingle: '384 = N 0 0\n768 = N 4 0' }) =>
  `[Song]\n{\nResolution = 192\n}\n[SyncTrack]\n{\n0 = B 120000\n}\n` + Object.entries(tracks).map(([name, body]) => `[${name}]\n{\n${body}\n}\n`).join('');

export const saveSong = async (folder, files = {}) => {
  await mkdir(folder, { recursive: true });
  const all = { 'notes.chart': chart(), 'song.ini': '[song]\nname = Título\nartist = Fulana\ncharter = Beltrano', 'song.wav': wav(20), ...files };
  for (const [name, content] of Object.entries(all)) if (content !== null) await writeFile(path.join(folder, name), content);
  return folder;
};

/* MIDI: cada evento é [tick, ...bytes] */
const number = (value, size) => Array.from({ length: size }, (_, i) => Math.floor(value / 256 ** (size - 1 - i)) % 256);
const length = (value) => { const bytes = [value & 127]; while ((value >>= 7)) bytes.unshift(value & 127 | 128); return bytes; };
const letters = (value) => [...new TextEncoder().encode(value)];
export const text = (tick, value, type = 1) => [tick, 0xff, type, ...length(letters(value).length), ...letters(value)];
export const tempo = (tick, bpm) => [tick, 0xff, 0x51, 3, ...number(Math.round(6e7 / bpm), 3)];
export const note = (tick, key, duration = 10) => [[tick, 0x90, key, 100], [tick + duration, 0x80, key, 0]];
export const track = (...events) => {
  let now = 0;
  const flat = events.flatMap((event) => (Array.isArray(event[0]) ? event : [event])).sort(([a], [b]) => a - b);
  return [...flat.flatMap(([tick, ...bytes]) => { const wait = tick - now; now = tick; return [...length(wait), ...bytes]; }), 0, 0xff, 0x2f, 0];
};
export const named = (name, ...events) => track(text(0, name, 3), ...events);
export const midi = (tracks, { format = 1, division = 480 } = {}) => new Uint8Array([
  ...letters('MThd'), ...number(6, 4), ...number(format, 2), ...number(tracks.length, 2), ...number(division, 2),
  ...tracks.flatMap((body) => [...letters('MTrk'), ...number(body.length, 4), ...body])
]);

/* .sng: tudo em um arquivo só, com os conteúdos embaralhados. https://github.com/mdsitton/SngFileFormat */
export const sng = (details, files) => {
  const little = (value, size) => number(value, size).reverse(), mask = Array.from({ length: 16 }, (_, i) => i * 37 + 11 & 255);
  const pairs = Object.entries(details).flatMap((pair) => pair.flatMap((value) => [...little(letters(value).length, 4), ...letters(value)]));
  const names = Object.keys(files), index = names.reduce((sum, name) => sum + 17 + letters(name).length, 8);
  let place = 26 + 16 + pairs.length + 8 + index + 8;
  const entries = names.flatMap((name) => { const size = files[name].length, at = place; place += size; return [letters(name).length, ...letters(name), ...little(size, 8), ...little(at, 8)]; });
  const contents = names.flatMap((name) => Array.from(files[name], (byte, i) => byte ^ mask[i % 16] ^ i & 255));
  return new Uint8Array([...letters('SNGPKG'), ...little(1, 4), ...mask, ...little(pairs.length + 8, 8), ...little(Object.keys(details).length, 8), ...pairs,
    ...little(index, 8), ...little(names.length, 8), ...entries, ...little(contents.length, 8), ...contents]);
};
