import { test, expect } from '@playwright/test';
import { criarPartida, ESPACO } from '../js/jogo/partida.js';
import { codigoDaMusica, lerRecorde, guardarRecorde } from '../js/jogo/recorde.js';

const note = (tempo, ...pistas) => ({ tempo, duracao: 0, pistas, aberta: false });
const start = (...notes) => {
  const judged = [];
  return { judged, game: criarPartida(notes, (what) => judged.push(what)) };
};

test.describe('judgement', () => {
  for (const [ms, expected] of [[0, 'perfeito'], [45, 'perfeito'], [-45, 'perfeito'], [46, 'bom'], [-46, 'bom'], [100, 'bom'], [-100, 'bom'], [-101, 'fora']]) {
    test(`a key ${ms} ms from the note is ${expected}`, () => {
      const { game, judged } = start(note(83.7, 2));
      game.apertar(2, 83.7 + ms / 1000);
      expect(judged).toEqual([expected]);
    });
  }

  test('a note is only missed after its whole window has passed', () => {
    const { game, judged } = start(note(5, 0));
    game.passar(5.1);
    expect(judged).toEqual([]);
    game.passar(5.101);
    game.passar(6);
    expect(judged).toEqual(['errou']);
  });

  test('the first key after a missed note is not punished again, the second one is', () => {
    const { game, judged } = start(note(5, 0), note(9, 0));
    game.apertar(0, 5.15);
    expect(judged).toEqual(['errou']);
    game.apertar(0, 5.2);
    expect(judged).toEqual(['errou', 'fora']);
  });

  test('a chord needs all its keys and is judged by the worst one', () => {
    const { game, judged } = start(note(5, 0, 2, 4), note(6, 1, 3));
    game.apertar(0, 5); game.apertar(4, 4.99);
    expect(judged).toEqual([]);
    game.apertar(2, 5.06);
    expect(judged).toEqual(['bom']);
    expect(game.combo).toBe(1);
    game.apertar(1, 6);
    game.passar(6.2);
    expect(judged).toEqual(['bom', 'errou']);
  });

  test('a wrong key during a chord breaks the combo but the chord can still be hit', () => {
    const { game, judged } = start(note(4, 0), note(5, 0, 1));
    game.apertar(0, 4); game.apertar(0, 5); game.apertar(3, 5); 
    expect(game.combo).toBe(0);
    game.apertar(1, 5.01);
    expect(judged).toEqual(['perfeito', 'fora', 'perfeito']);
    expect(game.combo).toBe(1);
  });

  test('pressing the same key twice does not complete a chord', () => {
    const { game, judged } = start(note(5, 0, 1));
    game.apertar(0, 5); game.apertar(0, 5.02);
    expect(judged).toEqual(['fora']);
  });

  test('fast repeated notes in one lane are taken one by one, in order', () => {
    const { game, judged } = start(note(5, 1), note(5.07, 1), note(5.14, 1));
    game.apertar(1, 5.04); game.apertar(1, 5.11); game.apertar(1, 5.18);
    expect(judged).toEqual(['perfeito', 'perfeito', 'perfeito']);
  });

  test('open notes answer to the space bar, alone or together with other lanes', () => {
    const { game, judged } = start({ ...note(5), aberta: true }, { ...note(6, 1), aberta: true });
    game.apertar(0, 5);
    game.apertar(ESPACO, 5);
    game.apertar(ESPACO, 6); game.apertar(1, 6);
    expect(judged).toEqual(['fora', 'perfeito', 'perfeito']);
  });

  test('long notes count only at their start', () => {
    const { game, judged } = start({ ...note(5, 1), duracao: 3 });
    game.apertar(1, 5);
    game.passar(20);
    expect(judged).toEqual(['perfeito']);
  });

  test('mashing every key does not pay off', () => {
    const notes = Array.from({ length: 40 }, (_, i) => note(5 + i / 2, i % 5));
    const { game } = start(...notes);
    for (let t = 4; t < 26; t += 0.12) for (let key = 0; key <= 5; key++) game.apertar(key, t);
    expect(game.maiorCombo).toBeLessThan(3);
    expect(game.energia).toBe(0);
  });
});

test.describe('score', () => {
  const play = (count, offset = 0) => {
    const { game } = start(...Array.from({ length: count }, (_, i) => note(1 + i, 0)));
    for (let i = 0; i < count; i++) game.apertar(0, 1 + i + offset);
    return game;
  };

  test('the multiplier goes up every 10 notes and stops at 4x', () => {
    expect([1, 9, 10, 19, 20, 29, 30, 60].map((count) => play(count).multiplicador)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });

  test('points follow the judgement, the number of keys and the multiplier', () => {
    expect(play(9).pontos).toBe(900);
    expect(play(10).pontos).toBe(1100); // a décima já vale em dobro
    expect(play(2, 0.08).pontos).toBe(100);
    const { game } = start(note(1, 0, 1, 2));
    for (const key of [0, 1, 2]) game.apertar(key, 1);
    expect(game.pontos).toBe(300);
  });

  test('a miss drops the combo and the multiplier, and the best combo stays', () => {
    const { game } = start(...Array.from({ length: 14 }, (_, i) => note(1 + i, 0)));
    for (let i = 0; i < 12; i++) game.apertar(0, 1 + i);
    game.passar(13.5);
    expect([game.combo, game.multiplicador, game.maiorCombo]).toEqual([0, 1, 12]);
  });

  test('accuracy counts a good as half and ignores keys out of time', () => {
    const { game } = start(note(1, 0), note(2, 0), note(3, 0), note(4, 0));
    expect(game.precisao).toBe(0);
    game.apertar(0, 1); game.apertar(0, 1.5); game.apertar(0, 2.08); game.apertar(0, 3);
    game.passar(9);
    expect(game.contagem).toEqual({ perfeito: 2, bom: 1, errou: 1 });
    expect(game.precisao).toBeCloseTo(0.625, 6);
  });

  test('energy starts in the middle, rises with hits, falls with misses and stays between 0 and 1', () => {
    expect(start(note(1, 0)).game.energia).toBe(0.5);
    expect(play(200).energia).toBe(1);
    const { game } = start(...Array.from({ length: 200 }, (_, i) => note(1 + i, 0)));
    game.passar(500);
    expect(game.energia).toBe(0);
  });

  test('the original notes are left alone, so the song can be played again', () => {
    const original = note(1, 0), copy = structuredClone(original);
    const { game } = start(original);
    game.apertar(0, 1);
    expect(original).toEqual(copy);
  });
});

test.describe('best score', () => {
  const storage = (initial = {}) => ({ data: { ...initial }, getItem(key) { return this.data[key] ?? null; }, setItem(key, value) { this.data[key] = value; } });
  const chart = new TextEncoder().encode('[Song]\nName = Segredo');

  test('each chart has its own code, which does not give the song away', () => {
    const code = codigoDaMusica(chart);
    expect(codigoDaMusica(chart.slice())).toBe(code);
    expect(codigoDaMusica(new TextEncoder().encode('[Song]\nName = Segredu'))).not.toBe(code);
    expect(code).toMatch(/^[a-z0-9]{1,14}$/);
  });

  test('only a higher score replaces the best one, song by song', () => {
    const memory = storage();
    expect(guardarRecorde('a', 500, memory)).toEqual({ recorde: 500, novo: true });
    expect(guardarRecorde('a', 400, memory)).toEqual({ recorde: 500, novo: false });
    expect(guardarRecorde('a', 500, memory)).toEqual({ recorde: 500, novo: false });
    expect(guardarRecorde('b', 0, memory)).toEqual({ recorde: 0, novo: false });
    expect(guardarRecorde('a', 900, memory)).toEqual({ recorde: 900, novo: true });
    expect(lerRecorde('a', memory)).toBe(900);
  });

  test('broken or blocked storage never stops the game', () => {
    for (const bad of ['{', 'null', '[]', '{"a":"x"}']) {
      const memory = storage({ 'zaion.recordes': bad });
      expect(lerRecorde('a', memory)).toBe(0);
      expect(guardarRecorde('a', 10, memory)).toEqual({ recorde: 10, novo: true });
    }
    const blocked = { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } };
    expect(guardarRecorde('a', 10, blocked)).toEqual({ recorde: 10, novo: true });
  });
});
