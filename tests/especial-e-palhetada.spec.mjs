import { test, expect } from '@playwright/test';
import { criarPartida, ESPACO } from '../js/jogo/partida.js';

const nota = (tempo, pistas, aberta = false) => ({ tempo, pistas, aberta });
const segurando = (...teclas) => new Set(teclas);

test('a chord counts when one key is already held and the other is pressed on time', () => {
  const jogo = criarPartida([nota(1, [0, 1]), nota(2, [0, 1])]);
  jogo.apertar(1, 1, segurando(0, 1));
  expect(jogo.combo).toBe(1);
  expect(jogo.pontos).toBe(200);
  // só segurar não vale: a nota seguinte precisa de um toque novo
  jogo.passar(2.5);
  expect(jogo.combo).toBe(0);
});

test('strumming hits the note of the held keys, and a strum with nothing to hit costs nothing', () => {
  const jogo = criarPartida([nota(1, [0]), nota(2, [0]), nota(3, [1, 2]), nota(4, [], true)]);
  expect(jogo.palhetar(1, segurando(0))).toBe(true);
  expect(jogo.palhetar(2, segurando(0))).toBe(true);
  expect(jogo.palhetar(2.02, segurando(0))).toBe(false);
  expect(jogo.palhetar(3, segurando(1, 2))).toBe(true);
  expect(jogo.palhetar(4, segurando())).toBe(true); // nota aberta: palhetada sem nada apertado
  expect(jogo.combo).toBe(4);
  expect(ESPACO).toBe(5);
});

test('the special fills with streaks, doubles the multiplier while it lasts and then ends', () => {
  const jogo = criarPartida(Array.from({ length: 22 }, (_, i) => nota(1 + i * 0.5, [0])));
  for (let i = 0; i < 9; i++) jogo.apertar(0, 1 + i * 0.5);
  expect(jogo.especial).toBe(0);
  expect(jogo.ativar(5)).toBe(false);
  for (let i = 9; i < 20; i++) jogo.apertar(0, 1 + i * 0.5);
  expect(jogo.especial).toBe(0.5);
  expect(jogo.ativar(10.6)).toBe(true);
  expect(jogo.ativo).toBe(true);
  expect(jogo.multiplicador).toBe(6); // 3x do combo, em dobro
  const antes = jogo.pontos;
  jogo.apertar(0, 11);
  expect(jogo.pontos - antes).toBe(600);
  jogo.passar(20);
  expect(jogo.ativo).toBe(false);
  expect(jogo.especial).toBe(0);
});

test('on the page, M strums, H fires the special and the button appears when it is ready', async ({ page }, testInfo) => {
  const { saveSong, chart, wav } = await import('./arquivos-de-musica.mjs');
  await page.addInitScript(() => {
    window.audioNow = 10;
    Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => window.audioNow });
    Object.defineProperty(AudioContext.prototype, 'outputLatency', { get: () => 0 });
    const start = AudioBufferSourceNode.prototype.start;
    window.starts = [];
    AudioBufferSourceNode.prototype.start = function (when) { window.starts.push(when); return start.call(this); };
  });
  const notas = Array.from({ length: 21 }, (_, i) => `${384 + i * 192} = N 0 0`).join('\n');
  await page.goto('http://127.0.0.1:4173/Portifolio/qualquer/coisa');
  await page.locator('#pasta').setInputFiles(await saveSong(testInfo.outputPath('Faixa'), { 'notes.chart': chart({ ExpertSingle: notas }), 'song.wav': wav(20) }));
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pausar', exact: true })).toBeVisible();
  // segura o Z e palheta cada nota no tempo dela (uma a cada meio segundo, a partir de 1 s)
  await page.evaluate(async () => {
    const tecla = (tipo, key) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key, bubbles: true, cancelable: true }));
    const quadro = () => new Promise((ok) => requestAnimationFrame(ok));
    for (let i = 0; i < 20; i++) {
      window.audioNow = window.starts.at(-1) + 1 + i * 0.5;
      await quadro();
      if (i === 0) { tecla('keydown', 'z'); } else { tecla('keydown', 'm'); tecla('keyup', 'm'); }
      await quadro();
    }
  });
  await expect(page.locator('#combo')).toHaveText('20');
  const botao = page.locator('#usar-especial');
  await expect(botao).toBeVisible();
  await page.keyboard.press('h');
  await expect(botao).toBeHidden();
  await expect(page.locator('#multiplicador')).toHaveText('6x');
});

const longa = (tempo, pistas, duracao, frase) => ({ tempo, pistas, aberta: false, duracao, frase });

test('after the first strum, fretting early costs nothing', () => {
  const jogo = criarPartida([nota(1, [0]), nota(2, [1]), nota(3, [2])]);
  jogo.palhetar(1, segurando(0));
  jogo.apertar(1, 1.6, segurando(1));
  jogo.palhetar(2, segurando(1));
  jogo.apertar(2, 2.6, segurando(2));
  jogo.palhetar(3, segurando(2));
  expect(jogo.combo).toBe(3);
});

test('holding every key and strumming does not hit, and an empty strum breaks the streak', () => {
  const jogo = criarPartida([nota(1, [2]), nota(2, [0]), nota(3, [1, 2])]);
  expect(jogo.palhetar(1, segurando(0, 2))).toBe(true); // uma nota sozinha aceita teclas mais baixas seguradas
  expect(jogo.palhetar(2, segurando(0, 1, 2, 3, 4))).toBe(false);
  expect(jogo.combo).toBe(0);
  expect(jogo.palhetar(3, segurando(0, 1, 2))).toBe(false); // acorde pede exatamente as teclas dele
});

test('every long note can be shaken, but only a star one pays extra for it', () => {
  const jogo = criarPartida([longa(1, [0], 2, 0), longa(5, [0], 2)]);
  jogo.palhetar(1, segurando(0));
  expect(jogo.especial).toBe(0.25);
  jogo.passar(2);
  expect(jogo.pontos).toBe(150); // 100 da nota e 50 por segundo segurado
  const antes = jogo.pontos, carga = jogo.especial;
  expect(jogo.tremer(2.1)).toBe(true);
  expect(jogo.pontos).toBeGreaterThan(antes + 9);
  expect(jogo.especial).toBeGreaterThan(carga);
  jogo.soltar(0, 2.5);
  const solta = jogo.pontos;
  jogo.passar(4);
  expect(jogo.pontos).toBe(solta);
  expect(jogo.tremer(4)).toBe(false);
  jogo.palhetar(5, segurando(0));
  const comum = jogo.pontos, especial = jogo.especial;
  expect(jogo.tremer(5.5)).toBe(true);
  expect(jogo.pontos - comum).toBeLessThan(30); // só o tempo segurado, sem extra
  expect(jogo.especial).toBe(especial);
  expect(jogo.combo).toBe(2);
});

test('an extra strum right after a long note ends is forgiven, and shaking keeps tap rules', () => {
  const jogo = criarPartida([longa(1, [0], 1), nota(5, [1])]);
  jogo.apertar(0, 1);
  jogo.palhetar(1.5, segurando(0)); // só tremeu: quem joga no toque continua sendo punido por toque errado
  jogo.apertar(3, 1.6);
  expect(jogo.combo).toBe(0);
  jogo.apertar(1, 5);
  const outro = criarPartida([longa(1, [0], 1)]);
  outro.palhetar(1, segurando(0));
  outro.passar(2.05);
  outro.palhetar(2.1, segurando(0));
  expect(outro.combo).toBe(1);
});

test('star phrases fill the special only when whole, and replace the streak rule', () => {
  const notas = [{ ...nota(1, [0]), frase: 0 }, { ...nota(2, [0]), frase: 0 }, { ...nota(3, [0]), frase: 1 }, { ...nota(4, [0]), frase: 1 }];
  const jogo = criarPartida(notas);
  jogo.apertar(0, 1); jogo.apertar(0, 2);
  expect(jogo.especial).toBe(0.25);
  jogo.apertar(0, 4);
  expect(jogo.especial).toBe(0.25);
});

test('star phrases are read from chart files', async () => {
  const { lerMusica } = await import('../js/jogo/musica.js');
  const texto = '[Song]\n{\n Resolution = 192\n}\n[SyncTrack]\n{\n 0 = B 120000\n}\n[ExpertSingle]\n{\n 192 = N 0 0\n 192 = S 2 200\n 384 = N 1 0\n 768 = N 2 0\n}\n';
  const { dificuldades } = lerMusica({ chart: new TextEncoder().encode(texto) });
  expect(dificuldades[0].notas.map((n) => n.frase)).toEqual([0, 0, undefined]);
});

test('on a phone, the special button works while another finger is on the lanes', async ({ browser }, testInfo) => {
  const { saveSong, chart, wav } = await import('./arquivos-de-musica.mjs');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.audioNow = 10;
    Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => window.audioNow });
    Object.defineProperty(AudioContext.prototype, 'outputLatency', { get: () => 0 });
    const start = AudioBufferSourceNode.prototype.start;
    window.starts = [];
    AudioBufferSourceNode.prototype.start = function (when) { window.starts.push(when); return start.call(this); };
  });
  const notas = Array.from({ length: 21 }, (_, i) => `${384 + i * 192} = N 0 0`).join('\n');
  await page.goto('http://127.0.0.1:4173/Portifolio/qualquer/coisa');
  const pasta = await saveSong(testInfo.outputPath('Faixa'), { 'notes.chart': chart({ ExpertSingle: notas }), 'song.wav': wav(20) });
  const { readdirSync } = await import('node:fs');
  await page.locator('#pasta').setInputFiles(readdirSync(pasta).map((nome) => `${pasta}/${nome}`));
  await page.getByRole('button', { name: 'Jogar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pausar', exact: true })).toBeVisible();
  await page.evaluate(async () => {
    const tecla = (tipo) => document.body.dispatchEvent(new KeyboardEvent(tipo, { key: 'z', bubbles: true, cancelable: true }));
    const quadro = () => new Promise((ok) => requestAnimationFrame(ok));
    for (let i = 0; i < 20; i++) {
      window.audioNow = window.starts.at(-1) + 1 + i * 0.5;
      await quadro();
      tecla('keydown'); tecla('keyup');
      await quadro();
    }
  });
  const botao = page.locator('#usar-especial');
  await expect(botao).toBeVisible();
  const caixa = await botao.boundingBox(), cdp = await context.newCDPSession(page);
  const dedo = { x: 195, y: 700, id: 1 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [dedo] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [dedo, { x: caixa.x + caixa.width / 2, y: caixa.y + caixa.height / 2, id: 2 }] });
  await expect(botao).toBeHidden();
  await expect(page.locator('html')).toHaveClass(/com-especial/);
  await page.screenshot({ path: testInfo.outputPath('celular.png') });
  await context.close();
});

test('the score stays a whole number while a long note is held', () => {
  const jogo = criarPartida([longa(1, [0], 3)]);
  jogo.apertar(0, 1);
  jogo.passar(1.337);
  expect(Number.isInteger(jogo.pontos)).toBe(true);
  jogo.passar(4);
  expect(jogo.pontos).toBe(250);
});

test('without strumming, holding one key of the next chord long before it is free', () => {
  const jogo = criarPartida([nota(1, [2]), nota(2, [0, 1])]);
  jogo.apertar(2, 1);
  jogo.apertar(0, 1.5, segurando(0));
  jogo.apertar(1, 2, segurando(0, 1));
  expect(jogo.combo).toBe(2);
});

test('shaking a finger only shakes a star note, and never hits or penalises', () => {
  const jogo = criarPartida([longa(1, [0], 3, 0), nota(2, [1])]);
  jogo.apertar(0, 1);
  const antes = jogo.pontos;
  expect(jogo.tremer(2)).toBe(true);
  expect(jogo.pontos).toBeGreaterThan(antes);
  expect(jogo.combo).toBe(1); // a nota seguinte continua por tocar
  jogo.apertar(4, 2.5); // toque errado segue valendo como erro
  expect(jogo.combo).toBe(0);
});

test('on resume, long notes whose keys were let go end', () => {
  const jogo = criarPartida([longa(1, [0], 3)]);
  jogo.apertar(0, 1);
  jogo.manter(segurando(), 2);
  const antes = jogo.pontos;
  jogo.passar(3);
  expect(jogo.pontos).toBe(antes);
});

test('star phrases are read from midi files', async () => {
  const { lerMusica } = await import('../js/jogo/musica.js');
  const bytes = (...v) => v;
  const trilha = bytes(0, 0xff, 3, 11, ...Buffer.from('PART GUITAR'), 0, 0x90, 116, 100, 0, 0x90, 96, 100, 96, 0x80, 96, 0, 96, 0x80, 116, 0, 0, 0x90, 97, 100, 96, 0x80, 97, 0, 0, 0xff, 0x2f, 0);
  const midi = Uint8Array.from([...Buffer.from('MThd'), 0, 0, 0, 6, 0, 1, 0, 1, 0, 192, ...Buffer.from('MTrk'), 0, 0, 0, trilha.length, ...trilha]);
  const { dificuldades } = lerMusica({ midi });
  expect(dificuldades.find((d) => d.id === 'expert').notas.map((n) => n.frase)).toEqual([0, undefined]);
});

test('a whole setlist is saved song by song and survives a reload', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('http://127.0.0.1:4173/Portifolio/qualquer/coisa');
  const quantas = await page.evaluate(async () => {
    const { guardar, listar } = await import('/Portifolio/js/jogo/guardadas.js');
    const audio = new Blob([new Uint8Array(3 * 1024 * 1024)]), chart = new Blob(['x']);
    const lista = [];
    for (let i = 0; i < 70; i++) lista.push({ caminho: `Set/Faixa ${i}/notes.chart`, arquivo: chart }, { caminho: `Set/Faixa ${i}/song.ogg`, arquivo: audio }, { caminho: `Set/Faixa ${i}/video.mp4`, arquivo: audio });
    const passos = [];
    await guardar(lista, (feitas, total) => passos.push(`${feitas}/${total}`));
    return [passos.length, passos.at(-1), (await listar()).length];
  });
  expect(quantas).toEqual([70, '70/70', 140]);
  await page.reload();
  expect(await page.evaluate(async () => (await (await import('/Portifolio/js/jogo/guardadas.js')).listar()).length)).toBe(140);
});

test('the whammy bends the guitar without moving it out of time', async ({ page }) => {
  await page.goto('http://127.0.0.1:4173/Portifolio/qualquer/coisa');
  const picos = await page.evaluate(async () => {
    const { criarTocador } = await import('/Portifolio/js/jogo/som.js');
    const medir = async (tremer) => {
      const contexto = new OfflineAudioContext(1, 48000, 48000);
      const faixa = contexto.createBuffer(1, 48000, 48000);
      faixa.getChannelData(0).forEach((_, i, d) => { d[i] = Math.sin(i * 2 * Math.PI * 440 / 48000) * 0.5; });
      const tocador = criarTocador(contexto, { banda: faixa, guitarra: null });
      tocador.comecar(0);
      if (tremer) tocador.tremer();
      const dado = (await contexto.startRendering()).getChannelData(0);
      let cruzamentos = [], antes = 0;
      for (let i = 1000; i < 14000; i++) { if (dado[i - 1] < 0 && dado[i] >= 0) { if (antes) cruzamentos.push(i - antes); antes = i; } }
      return Math.max(...cruzamentos) - Math.min(...cruzamentos);
    };
    return [await medir(false), await medir(true)];
  });
  expect(picos[0]).toBeLessThan(3); // parado: a nota sai igual
  expect(picos[1]).toBeGreaterThan(8); // tremendo: a altura da nota varia
});
