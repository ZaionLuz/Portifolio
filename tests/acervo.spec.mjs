import { test, expect } from '@playwright/test';
import { readFile, readdir } from 'node:fs/promises';
import { ACERVO, abrirDoAcervo } from '../js/jogo/acervo.js';
import { criarSorteio } from '../js/jogo/sorteio.js';
import { lerMusica } from '../js/jogo/musica.js';

const FOLDER = new URL('../assets/musicas/', import.meta.url);

test('every song of the site opens, is credited and carries its licence', async () => {
  expect((await readdir(FOLDER)).sort()).toEqual(ACERVO.map(({ pasta }) => pasta).sort());
  const credits = await readFile(new URL('../CREDITOS.md', import.meta.url), 'utf8');
  for (const { pasta, licenca, texto } of ACERVO) {
    const file = (name) => readFile(new URL(`${pasta}/${name}`, FOLDER));
    const song = lerMusica({ midi: await file('notes.mid'), ini: await file('song.ini') });
    expect(song.dificuldades.length).toBeGreaterThanOrEqual(2);
    for (const { notas } of song.dificuldades) expect(notas.length).toBeGreaterThan(100);
    expect(credits).toContain(song.titulo);
    expect(credits).toContain(song.artista);
    expect(credits).toContain(licenca);
    expect((await file(texto)).toString()).toMatch(licenca === 'MIT' ? /Permission is hereby granted, free of charge[\s\S]*without\s+restriction/ : /Attribution-ShareAlike 3\.0/);
    expect((await readdir(new URL(pasta + '/', FOLDER))).filter((name) => name.endsWith('.mp3'))).toEqual([...abrirDoAcervo({ pasta, licenca, texto }).arquivos.keys()].sort());
  }
});

test('the draw plays everything once per round and never the same song twice in a row', () => {
  for (const size of [2, 3, 5]) for (let last = -1; last < size; last++) for (let seed = 0; seed < 40; seed++) {
    let state = seed + 1;
    const next = criarSorteio(size, last, () => (state = state * 48271 % 2147483647) / 2147483647);
    const drawn = Array.from({ length: size * 4 }, next);
    [last, ...drawn].forEach((value, i, all) => { if (i) expect(value).not.toBe(all[i - 1]); });
    for (let round = 0; round < 4; round++) expect(new Set(drawn.slice(round * size, round * size + size)).size).toBe(size);
  }
  const alone = criarSorteio(1, 0);
  expect([alone(), alone()]).toEqual([0, 0]);
});

test('a site song tells how much of the audio has arrived, both files together', async () => {
  const real = globalThis.fetch, seen = [];
  const part = (n) => new Uint8Array(n).fill(7);
  globalThis.fetch = async (url) => {
    const parts = String(url).endsWith('guitar.mp3') ? [part(100)] : [part(100), part(200)];
    return new Response(new ReadableStream({ async pull(c) { await new Promise((ok) => setTimeout(ok, 5)); const p = parts.shift(); if (p) c.enqueue(p); else c.close(); } }), { headers: { 'content-length': String(url).endsWith('guitar.mp3') ? '100' : '300' } });
  };
  try {
    const song = abrirDoAcervo(ACERVO[0]);
    song.adiantar((share) => seen.push(share));
    const files = await Promise.all([...song.arquivos.values()].map((file) => file.arrayBuffer()));
    expect(files.map((file) => file.byteLength)).toEqual([300, 100]);
    expect(new Uint8Array(files[0]).every((byte) => byte === 7)).toBe(true);
    expect(seen.at(-1)).toBe(1);
    expect(seen.length).toBeGreaterThan(1);
    expect([...seen].sort((a, b) => a - b)).toEqual(seen);
  } finally { globalThis.fetch = real; }
});
