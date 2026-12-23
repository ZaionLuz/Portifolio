import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { batidasFortes, nivelDasRachas } from '../js/jogo/cena.js';
import { criarFaiscas } from '../js/jogo/faiscas.js';

const read = (name) => readFile(new URL('../' + name, import.meta.url), 'utf8');

test('the number never pulses more than two and a half times per second, whatever the song', () => {
  const every = (gap) => Array.from({ length: 200 }, (_, i) => i * gap);
  expect(batidasFortes(every(0.5))).toEqual(every(0.5));
  for (const gap of [0.05, 0.2, 0.31, 0.39]) {
    const strong = batidasFortes(every(gap));
    for (let i = 1; i < strong.length; i++) expect(strong[i] - strong[i - 1]).toBeGreaterThanOrEqual(0.4 - 1e-9);
  }
  expect(batidasFortes([])).toEqual([]);
});

test('cracks open as the energy falls and only close with some room to spare', () => {
  expect([0.5, 0.31, 0.29, 0.17, 0.05, 0].map((energy) => nivelDasRachas(energy, 0))).toEqual([0, 0, 1, 2, 3, 3]);
  expect(nivelDasRachas(0.32, 1)).toBe(1);
  expect(nivelDasRachas(0.4, 1)).toBe(0);
  expect(nivelDasRachas(0.5, 3)).toBe(0);
  expect(nivelDasRachas(0.2, 3)).toBe(2);
});

test('sparks come out of the lane that was hit, fade within half a second and never pile up', () => {
  const sparks = criarFaiscas();
  sparks.soltar(2, 10, true);
  const at = (now) => { const seen = []; sparks.ver(now, (spark) => seen.push(spark)); return seen; };
  expect(at(10.1).length).toBeGreaterThan(3);
  for (const { pista, forca, y } of at(10.1)) { expect(pista).toBe(2); expect(forca).toBeGreaterThan(0); expect(forca).toBeLessThanOrEqual(1); expect(y).toBeGreaterThan(0); }
  expect(at(10.6)).toEqual([]);
  for (let i = 0; i < 500; i++) sparks.soltar(i % 5, 20, true);
  expect(at(20.1).length).toBeLessThanOrEqual(60);
  sparks.limpar();
  expect(at(20.1)).toEqual([]);
});

test('the script and the styles agree on what a touch screen is, even for phones that claim to have a mouse', async () => {
  const query = '(hover:none),(pointer:coarse)';
  expect(await read('css/pagina-404.css')).toContain(`@media ${query}{`);
  expect(await read('js/jogo/pista.js')).toContain(`matchMedia('${query}')`);
});
