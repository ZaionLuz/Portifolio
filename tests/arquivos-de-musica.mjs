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
