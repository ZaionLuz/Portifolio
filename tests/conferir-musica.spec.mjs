import { test, expect } from '@playwright/test';
import { midi, named, note, sng } from './arquivos-de-musica.mjs';
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const script = path.resolve('scripts/conferir-musica.mjs');
const run = (...args) => new Promise((resolve) => {
  execFile(process.execPath, [script, ...args], (error, stdout, stderr) => resolve({ code: error ? error.code : 0, stdout, stderr }));
});
const save = async (folder, files) => {
  await mkdir(folder, { recursive: true });
  for (const [name, text] of Object.entries(files)) await writeFile(path.join(folder, name), text);
};
const chart = `[Song]
{
  Resolution = 192
}
[SyncTrack]
{
  0 = B 120000
}
[EasySingle]
{
  192 = N 0 0
}
[ExpertSingle]
{
  192 = N 0 0
  192 = N 1 0
  384 = N 7 0
  24960 = N 2 0
}
`;

test('checking one song folder shows its credits, difficulties and times', async ({}, testInfo) => {
  const folder = testInfo.outputPath('Uma música');
  await save(folder, { 'notes.chart': chart, 'song.ini': '[song]\nname = Título\nartist = Fulana\ncharter = Beltrano\ndelay = 500' });
  const { code, stdout } = await run(folder);
  expect(stdout).toContain('Fulana - Título (chart de Beltrano)');
  expect(stdout).toMatch(/easy: 1 nota, de 0:01\.000 a 0:01\.000/);
  expect(stdout).toMatch(/expert: 3 notas \(1 acorde, 1 aberta\), de 0:01\.000 a 1:05\.500/);
  expect(code).toBe(0);
});

test('a song without a title, or that did not open, goes by the name of its own folder', async ({}, testInfo) => {
  const folder = testInfo.outputPath('Pasta da música');
  await save(folder, { 'notes.chart': chart });
  expect((await run(folder)).stdout).toMatch(/^Pasta da música\n/);
  await save(folder, { 'notes.chart': 'nada aqui' });
  expect((await run(folder)).stdout).toContain('\nPasta da música: Não consegui ler as notas');
});

test('checking a whole library sums it up and says which songs did not open', async ({}, testInfo) => {
  const folder = testInfo.outputPath('biblioteca');
  await save(path.join(folder, 'Rock', 'Boa'), { 'Notes.chart': chart });
  await save(path.join(folder, 'Rock', 'Ruim'), { 'notes.chart': 'nada aqui' });
  await save(path.join(folder, 'Midi'), { 'notes.mid': midi([named('PART GUITAR', note(480, 96))]) });
  await save(folder, { 'Inteira.sng': sng({ name: 'Em um só' }, { 'notes.mid': midi([named('PART GUITAR', note(480, 60))]) }) });
  const { code, stdout } = await run(folder);
  expect(stdout).toContain(path.join('Rock', 'Boa'));
  expect(stdout).toMatch(/Ruim: Não consegui ler as notas/);
  expect(stdout).toContain('3 músicas lidas, 1 não abriu.');
  expect(code).toBe(1);
});

test('checking without a valid folder explains how to use it', async ({}, testInfo) => {
  const empty = testInfo.outputPath('vazia');
  await mkdir(empty, { recursive: true });
  for (const args of [[], [testInfo.outputPath('não existe')], [empty]]) {
    const { code, stdout, stderr } = await run(...args);
    expect(stdout + stderr).toContain('node scripts/conferir-musica.mjs "pasta da música"');
    expect(stderr).not.toContain('at ');
    expect(code).toBe(1);
  }
});
