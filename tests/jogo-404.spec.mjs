import { test, expect } from '@playwright/test';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { wav, chart, saveSong, midi, named, note, sng } from './arquivos-de-musica.mjs';

const DEEP = 'http://127.0.0.1:4173/Portifolio/qualquer/coisa';
const button = (page, name) => page.getByRole('button', { name, exact: true });

/* O relógio do áudio fica na mão do teste: nada depende da velocidade da máquina */
const holdClock = (page) => page.addInitScript(() => {
  window.audioNow = 10;
  Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => window.audioNow });
  Object.defineProperty(AudioContext.prototype, 'outputLatency', { get: () => 0 });
  /* o relógio da tela e o dos toques andam junto com o do áudio: máquina lenta não muda o julgamento */
  const quadro = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (chamar) => quadro(() => chamar(window.audioNow * 1000));
  performance.now = () => window.audioNow * 1000;
  Object.defineProperty(Event.prototype, 'timeStamp', { get: () => window.audioNow * 1000 });
  const start = AudioBufferSourceNode.prototype.start;
  window.starts = [];
  AudioBufferSourceNode.prototype.start = function (when) { window.starts.push(when); return start.call(this); };
});
const open = async (page, folder) => {
  await page.goto(DEEP);
  // no celular a página pede arquivos: entrega os da pasta, um a um
  const emArquivos = await page.locator('#pasta').evaluate((e) => !e.webkitdirectory);
  await page.locator('#pasta').setInputFiles(emArquivos ? (await readdir(folder)).map((nome) => path.join(folder, nome)) : folder);
};
const play = async (page) => {
  await button(page, 'Jogar').click();
  await expect(button(page, 'Pausar')).toBeVisible();
};
/* Leva o áudio até um segundo da música e diz se há desenho em um ponto da pista (x e y de 0 a 1) */
const painted = async (page, second, points) => {
  // lê logo depois do quadro que recebeu o salto: nos seguintes o relógio da tela já andou sozinho um pouco
  return page.evaluate(async ([s, list]) => {
    window.audioNow = window.starts.at(-1) + s;
    await new Promise((ok) => requestAnimationFrame(ok));
    const canvas = document.querySelector('#pista-do-jogo');
    return list.map(([x, y]) => canvas.getContext('2d').getImageData(Math.round(x * canvas.width), Math.round(y * canvas.height), 1, 1).data[3] > 60);
  }, [second, points]);
};
const TARGET_1 = [0.169, 0.80], TARGET_5 = [0.86, 0.80];

test('choosing a folder shows the song, its credits and its difficulties', async ({ page }, testInfo) => {
  await open(page, await saveSong(testInfo.outputPath('Banda - Faixa')));
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  await expect(page.locator('#painel')).toContainText('Fulana');
  await expect(page.locator('#painel')).toContainText('chart de Beltrano');
  await expect(page.getByRole('radio')).toHaveCount(2);
  await expect(page.getByRole('radio', { name: 'Fácil' })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Expert' })).toBeVisible();
  await expect(button(page, 'Jogar')).toBeFocused();
  await expect(page.getByRole('link', { name: 'Voltar ao início' })).toBeInViewport({ ratio: 1 });
});

test('the button opens the folder picker and nothing is sent anywhere', async ({ page }, testInfo) => {
  const folder = await saveSong(testInfo.outputPath('Faixa'));
  await page.goto(DEEP);
  const sent = [];
  page.on('request', (request) => { if (request.method() !== 'GET' || !/^(blob:|http:\/\/127\.0\.0\.1:4173\/Portifolio\/(js|assets)\/)/.test(request.url())) sent.push(request.url()); });
  const chooser = page.waitForEvent('filechooser');
  await button(page, 'Use sua música').click();
  await (await chooser).setFiles(folder);
  await play(page);
  expect(sent).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((key) => /musica|song/i.test(key)))).toEqual([]);
});

test('each note crosses its own target at its own time', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await page.getByRole('radio', { name: 'Expert' }).check();
  await play(page);
  // a nota da pista 1 está em 1 s; a da pista 5, em 2 s
  expect(await painted(page, 0.7, [TARGET_1, TARGET_5])).toEqual([false, false]);
  // 0,3 s antes do alvo, em perspectiva, a nota da pista 1 está mais longe e mais perto do centro
  expect(await painted(page, 0.7, [[0.359, 0.338], [0.641, 0.338]])).toEqual([true, false]);
  expect(await painted(page, 0.99, [TARGET_1, TARGET_5])).toEqual([true, false]);
  expect(await painted(page, 1.5, [TARGET_1, TARGET_5])).toEqual([false, false]);
  expect(await painted(page, 1.99, [TARGET_1, TARGET_5])).toEqual([false, true]);
});

test('the chosen difficulty decides which notes come down', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await page.getByRole('radio', { name: 'Fácil' }).check();
  await play(page);
  expect(await painted(page, 0.99, [TARGET_1])).toEqual([true]);
  expect(await painted(page, 1.99, [TARGET_5])).toEqual([false]);
});

test('the delay chosen by the player shifts the notes and is remembered', async ({ page }, testInfo) => {
  await holdClock(page);
  const folder = await saveSong(testInfo.outputPath('Faixa'));
  await open(page, folder);
  await page.getByLabel(/Atraso do som/).fill('300');
  await play(page);
  expect(await painted(page, 0.99, [TARGET_1])).toEqual([false]);
  expect(await painted(page, 1.29, [TARGET_1])).toEqual([true]);
  await open(page, folder);
  await expect(page.getByLabel(/Atraso do som/)).toHaveValue('300');
  await page.getByLabel(/Atraso do som/).fill('99999');
  await page.getByLabel(/Atraso do som/).blur();
  await expect(page.getByLabel(/Atraso do som/)).toHaveValue('500');
});

test('pausing stops the audio and going on counts 3, 2, 1', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    window.AudioContext = class extends Original { constructor(...args) { super(...args); window.audio = this; } };
  });
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await play(page);
  await page.keyboard.press('Escape');
  await expect(button(page, 'Continuar')).toBeFocused();
  await expect.poll(() => page.evaluate(() => audio.state)).toBe('suspended');
  await page.evaluate(() => {
    window.counted = [];
    const label = document.querySelector('#contagem');
    new MutationObserver(() => { if (label.textContent) window.counted.push([label.textContent, audio.state]); }).observe(label, { childList: true, characterData: true, subtree: true });
  });
  await button(page, 'Continuar').click();
  await expect.poll(() => page.evaluate(() => audio.state)).toBe('running');
  expect(await page.evaluate(() => counted)).toEqual([['3', 'suspended'], ['2', 'suspended'], ['1', 'suspended']]);
  await expect(page.locator('#contagem')).toBeHidden();
});

test('leaving the tab pauses, coming back counts again and leaving during the count cancels it', async ({ page }, testInfo) => {
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    window.AudioContext = class extends Original { constructor(...args) { super(...args); window.audio = this; } };
    window.away = false;
    Object.defineProperty(document, 'hidden', { get: () => window.away });
    window.leave = (value) => { window.away = value; document.dispatchEvent(new Event('visibilitychange')); };
  });
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await play(page);
  await page.evaluate(() => leave(true));
  await expect.poll(() => page.evaluate(() => audio.state)).toBe('suspended');
  await page.evaluate(() => leave(false));
  await expect(page.locator('#contagem')).toHaveText('3');
  await page.evaluate(() => leave(true));
  await page.waitForTimeout(2600); // mais que a contagem inteira
  expect(await page.evaluate(() => audio.state)).toBe('suspended');
  await page.evaluate(() => leave(false));
  await expect.poll(() => page.evaluate(() => audio.state)).toBe('running');
  // pausa feita pelo jogador não volta sozinha
  await page.keyboard.press('Escape');
  await page.evaluate(() => { leave(true); leave(false); });
  await page.waitForTimeout(300);
  await expect(button(page, 'Continuar')).toBeVisible();
  await expect(page.locator('#contagem')).toBeHidden();
});

test('turning the phone during the count redraws the road in its new size', async ({ page }, testInfo) => {
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await play(page);
  await page.keyboard.press('Escape');
  await button(page, 'Continuar').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('#contagem')).toBeVisible();
  await expect.poll(() => page.locator('#pista-do-jogo').evaluate((canvas) => [canvas.width - canvas.clientWidth, canvas.height - canvas.clientHeight]), { timeout: 600 }).toEqual([0, 0]);
  await expect(page.locator('#contagem')).toBeVisible();
});

test('the song can be muted and left', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa'), { 'song.wav': wav(3) }));
  await play(page);
  const mute = button(page, 'Sem som');
  await expect(mute).toHaveAttribute('aria-pressed', 'false');
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await button(page, 'Sair').click();
  await expect(button(page, 'Jogar')).toBeVisible();
  expect(await painted(page, 1.03, [TARGET_1])).toEqual([false]);
});

test('a folder with several songs lets the player pick one, even after a broken one', async ({ page }, testInfo) => {
  const library = testInfo.outputPath('Songs');
  await saveSong(path.join(library, 'A quebrada'), { 'notes.chart': 'nada' });
  await saveSong(path.join(library, 'B boa'));
  await saveSong(path.join(library, 'C boa'));
  await open(page, library);
  await expect(button(page, 'Jogar')).toBeEnabled(); // o sorteio pula a quebrada
  await page.getByLabel('Música', { exact: true }).selectOption('A quebrada');
  await expect(page.getByRole('alert')).toContainText('Não consegui ler as notas');
  await expect(button(page, 'Jogar')).toBeDisabled();
  await page.getByLabel('Música', { exact: true }).selectOption('B boa');
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  await expect(page.locator('#aviso')).toBeEmpty();
  await expect(button(page, 'Jogar')).toBeEnabled();
});

test('a song that cannot be opened explains why, in the language of the page, and another can be tried', async ({ page }, testInfo) => {
  const cases = [
    [{ 'notes.chart': null, 'notes.mid': 'MThd' }, /Não consegui ler/],
    [{ 'song.wav': null }, /não o áudio/],
    [{ 'notes.chart': '' }, /Não consegui ler/]
  ];
  for (const [i, [files, message]] of cases.entries()) {
    await open(page, await saveSong(testInfo.outputPath('caso' + i), files));
    await expect(page.getByRole('alert')).toContainText(message);
    await expect(button(page, 'Use sua música')).toBeVisible();
  }
  await page.getByRole('button', { name: /inglês/ }).click();
  await expect(page.getByRole('alert')).toContainText('I couldn\'t read this song\'s notes');
  await page.locator('#pasta').setInputFiles(await saveSong(testInfo.outputPath('ruim'), { 'song.wav': 'isto não é áudio' }));
  await button(page, 'Play').click();
  await expect(page.getByRole('alert')).toContainText('couldn\'t open this song\'s audio');
  await expect(button(page, 'Play')).toBeEnabled();
});

test('dropping a folder opens the song and never leaves the page', async ({ page }) => {
  await page.goto(DEEP);
  await page.evaluate(([notes, sound]) => {
    const data = new DataTransfer();
    data.items.add(new File([notes], 'notes.chart'));
    data.items.add(new File([new Uint8Array(sound)], 'song.wav'));
    for (const type of ['dragenter', 'dragover', 'drop']) {
      const event = new DragEvent(type, { dataTransfer: data, bubbles: true, cancelable: true });
      document.querySelector('h1').dispatchEvent(event);
      if (type !== 'dragenter' && !event.defaultPrevented) throw new Error(type + ' abriria o arquivo no lugar da página');
    }
  }, [chart(), [...wav(1)]]);
  await expect(button(page, 'Jogar')).toBeVisible();
  await expect(page).toHaveURL(DEEP);
});

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
  test(`the game fits a ${viewport.width}x${viewport.height} screen with the five targets and the way back in sight`, async ({ page }, testInfo) => {
    // a pasta entra antes de estreitar: o Playwright não entrega pastas a janelas com menos de 400 px, nem em página vazia
    await open(page, await saveSong(testInfo.outputPath('Faixa'), { 'song.ini': '[song]\nname = Um título bem comprido que ocupa mais de uma linha\nartist = Uma banda de nome longo' }));
    await expect(button(page, 'Jogar')).toBeEnabled();
    await page.setViewportSize(viewport);
    const wide = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    await expect.poll(wide).toBe(0);
    await play(page);
    await expect.poll(wide).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(0);
    await expect(page.getByRole('link', { name: 'Voltar ao início' })).toBeInViewport({ ratio: 1 });
    for (const name of ['Pausar', 'Sem som', 'Sair']) await expect(button(page, name)).toBeInViewport({ ratio: 1 });
    const boxes = await page.evaluate(() => [...document.querySelectorAll('.pista .alvo')].map((target) => { const { left, right, bottom } = target.getBoundingClientRect(); return { left, right, bottom }; }));
    expect(boxes).toHaveLength(5);
    expect(Math.min(...boxes.map(({ left }) => left))).toBeGreaterThanOrEqual(0);
    expect(Math.max(...boxes.map(({ right }) => right))).toBeLessThanOrEqual(viewport.width);
    expect(Math.max(...boxes.map(({ bottom }) => bottom))).toBeLessThanOrEqual(viewport.height);
    const covered = await page.evaluate(() => { const road = document.querySelector('.pista'); return getComputedStyle(road).maskImage || 'none'; });
    expect(covered).toBe('none');
    const overlaps = await page.evaluate(() => {
      const box = (item) => item.getBoundingClientRect(), road = box(document.querySelector('.pista')), centre = road.left + road.width / 2;
      const pieces = [...document.querySelectorAll('.placar > *, .comandos button')].map(box);
      const onRoad = pieces.filter(({ left, right, bottom }) => { const half = road.width / 2 * Math.max(0, bottom - road.top) / road.height; return bottom > road.top && left < centre + half && right > centre - half; });
      const together = pieces.flatMap((a, i) => pieces.slice(i + 1).filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom));
      const outside = pieces.filter(({ left, right, top, bottom }) => left < 0 || right > innerWidth || top < 0 || bottom > innerHeight);
      return [onRoad.length, together.length, outside.length];
    });
    expect(overlaps).toEqual([0, 0, 0]);
  });
}

/* Põe o áudio no segundo pedido e aperta as teclas no mesmo instante */
const press = (page, second, ...keys) => page.evaluate(async ([s, list]) => {
  window.audioNow = window.starts.at(-1) + s;
  await new Promise((ok) => requestAnimationFrame(ok));
  for (const type of ['keydown', 'keyup']) for (const key of list) document.activeElement.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
  await new Promise((ok) => requestAnimationFrame(ok));
}, [second, keys]);
const score = (page) => page.evaluate(() => ['pontos', 'combo', 'multiplicador'].map((id) => document.getElementById(id).textContent));
const withNotes = (body, seconds = 20) => ({ 'notes.chart': chart({ ExpertSingle: body }), 'song.wav': wav(seconds) });

test('each key plays its own lane, in any case, and chords need all their keys', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 0 0\n768 = N 1 0\n1152 = N 2 0\n1536 = N 3 0\n1920 = N 4 0\n2304 = N 7 0\n2688 = N 0 0\n2688 = N 4 0')));
  await play(page);
  expect(await score(page)).toEqual(['0', '0', '1x']);
  for (const [i, key] of ['z', 'X', 'j', 'K', 'l', ' '].entries()) {
    await press(page, 1 + i, key);
    expect(await score(page)).toEqual([String((i + 1) * 100), String(i + 1), '1x']);
  }
  await press(page, 7, 'z');
  expect((await score(page))[1]).toBe('6');
  await press(page, 7.02, 'l');
  expect(await score(page)).toEqual(['800', '7', '1x']);
  await expect(page.locator('#julgamento')).toHaveText('Perfeito');
});

test('a missed note and a key out of time drop the combo and say so', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 0 0\n768 = N 0 0\n1152 = N 0 0')));
  await play(page);
  const energy = () => page.locator('#energia').evaluate((bar) => new DOMMatrix(getComputedStyle(bar).transform).a);
  await press(page, 1, 'z');
  const before = await energy();
  await press(page, 1.5, 'j');
  await expect(page.locator('#julgamento')).toHaveText('Fora de hora');
  expect((await score(page))[1]).toBe('0');
  await press(page, 2, 'z');
  await press(page, 3.2);
  await expect(page.locator('#julgamento')).toHaveText('Errou');
  expect(await score(page)).toEqual(['200', '0', '1x']);
  await expect.poll(energy).toBeLessThan(before);
});

test('keys do nothing outside the song, and shortcuts of the browser are left alone', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await page.getByLabel(/Atraso do som/).fill('');
  await page.getByLabel(/Atraso do som/).pressSequentially('20');
  await expect(page.getByLabel(/Atraso do som/)).toHaveValue('20');
  await play(page);
  const taken = (init) => page.evaluate((options) => !document.body.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...options })), init);
  expect(await taken({ key: 'z' })).toBe(true);
  expect(await taken({ key: 'z', ctrlKey: true })).toBe(false);
  expect(await taken({ key: 'x', metaKey: true })).toBe(false);
  expect(await taken({ key: 'q' })).toBe(false);
  expect(await taken({ key: 'Tab' })).toBe(false);
  await page.keyboard.press('Escape');
  expect(await taken({ key: 'z' })).toBe(false);
});

test('the space bar plays the open note even right after using a button', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 7 0')));
  await play(page);
  await button(page, 'Sem som').click();
  await press(page, 1); // só leva o áudio até a nota
  await page.keyboard.press('Space');
  await expect(page.locator('#combo')).toHaveText('1');
  await expect(button(page, 'Sem som')).toHaveAttribute('aria-pressed', 'true');
});

test('several fingers play a chord and the open note has its own button', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 900, height: 700 }, reducedMotion: 'reduce' }), page = await context.newPage();
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 0 0\n384 = N 2 0\n384 = N 4 0\n768 = N 7 0')));
  await expect(button(page, 'Jogar')).toBeEnabled();
  await page.setViewportSize({ width: 390, height: 844 });
  await play(page);
  const fingers = await context.newCDPSession(page);
  const touch = async (second, points) => {
    await page.evaluate((s) => { window.audioNow = window.starts.at(-1) + s; }, second);
    await fingers.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points.map(({ x, y }, id) => ({ x, y, id })) });
    await fingers.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  // a pista se ajusta um instante depois de mudar o tamanho: medir antes disso põe o dedo no lugar errado
  await expect.poll(() => page.locator('.pista .alvo').first().evaluate((alvo) => alvo.getBoundingClientRect().left)).toBeGreaterThanOrEqual(0);
  const targets = await page.evaluate(() => [...document.querySelectorAll('.pista .alvo')].map((target) => { const box = target.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; }));
  await touch(1, [targets[0], targets[2], targets[4]]);
  await expect(page.locator('#combo')).toHaveText('1');
  const bar = await page.locator('#barra').boundingBox();
  await touch(2, [{ x: bar.x + bar.width / 2, y: bar.y + bar.height / 2 }]);
  await expect(page.locator('#combo')).toHaveText('2');
  await expect(page.locator('#pontos')).toHaveText('400');
  await context.close();
});

for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 740, height: 360 }]) {
  test(`on a ${viewport.width}x${viewport.height} touch screen the bar, the targets, the judgement and the result have their own room`, async ({ browser }, testInfo) => {
    const context = await browser.newContext({ hasTouch: true, viewport: { width: 900, height: 700 }, reducedMotion: 'reduce' }), page = await context.newPage();
    await holdClock(page);
    await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 7 0\n768 = N 0 0', 5)));
    await expect(button(page, 'Jogar')).toBeEnabled();
    await page.setViewportSize(viewport);
    await play(page);
    await press(page, 1.5, 'j');
    const { targets, bar, words, road } = await page.evaluate(() => {
      const box = (item) => { const { top, bottom } = item.getBoundingClientRect(); return { top, bottom }; }, all = [...document.querySelectorAll('.pista .alvo')].map(box);
      return { targets: { top: Math.min(...all.map(({ top }) => top)), bottom: Math.max(...all.map(({ bottom }) => bottom)) }, bar: box(document.querySelector('#barra')), words: box(document.querySelector('#julgamento')), road: box(document.querySelector('.pista')) };
    });
    expect(targets.bottom).toBeLessThanOrEqual(bar.top);
    expect(bar.bottom - bar.top).toBeGreaterThanOrEqual(44);
    expect(bar.bottom).toBeLessThanOrEqual(viewport.height);
    expect(words.bottom).toBeLessThanOrEqual(targets.top);
    expect(road.bottom - road.top).toBeGreaterThan(viewport.height * 0.42);
    await press(page, 5.6);
    await expect(page.locator('#resultado')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
    for (const name of ['Jogar de novo', 'Outra música']) { await button(page, name).scrollIntoViewIfNeeded(); await expect(button(page, name)).toBeInViewport({ ratio: 1 }); }
    await context.close();
  });
}

test('the end of the song shows the result, keeps the best score and lets the player go again', async ({ page }, testInfo) => {
  await holdClock(page);
  const folder = await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 0 0\n768 = N 1 0\n1152 = N 2 0\n1536 = N 3 0', 5));
  await open(page, folder);
  await play(page);
  await press(page, 1, 'z'); await press(page, 2, 'x'); await press(page, 3, 'j'); await press(page, 5.6);
  const result = page.locator('#resultado');
  await expect(page.getByRole('heading', { name: 'Recorde novo!' })).toBeFocused();
  await expect(result).toContainText('300');
  await expect(result).toContainText('75%');
  for (const [term, value] of [['Maior combo', '3'], ['Recorde', '300'], ['Perfeito', '3'], ['Bom', '0'], ['Errou', '1']]) await expect(result.locator('div', { has: page.getByText(term, { exact: true }) }).locator('dd')).toHaveText(value);
  await page.keyboard.press('Space'); // a última tecla da música não pode recomeçar sozinha
  await expect(result).toBeVisible();
  await page.getByRole('button', { name: /inglês/ }).click();
  await expect(result).toContainText('Best combo');
  await expect(page.getByRole('heading', { name: 'New best score!' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('zaion.recordes'))).not.toMatch(/Título|Fulana/);
  await button(page, 'Play again').click();
  await expect(button(page, 'Pause')).toBeVisible();
  expect(await score(page)).toEqual(['0', '0', '1x']);
  await press(page, 1, 'z'); await press(page, 5.6);
  await expect(page.getByRole('heading', { name: 'End of the song' })).toBeVisible();
  await expect(result.locator('div', { has: page.getByText('Best score', { exact: true }) }).locator('dd')).toHaveText('300');
  await expect(button(page, 'Another song')).toBeVisible();
});

test('leaving in the middle keeps no score', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await play(page);
  await press(page, 1, 'z');
  await button(page, 'Sair').click();
  await expect(page.locator('#resultado')).toBeHidden();
  expect(await page.evaluate(() => localStorage.getItem('zaion.recordes'))).toBeNull();
});

test('a robot that plays in time with the real audio hits every note, and nobody playing misses them all', async ({ page }, testInfo) => {
  const notes = Array.from({ length: 24 }, (_, i) => [384 + i * 36, i % 5]);
  await page.addInitScript(() => {
    const Original = window.AudioContext, start = AudioBufferSourceNode.prototype.start;
    window.AudioContext = class extends Original { constructor(...args) { super(...args); window.audio = this; } };
    AudioBufferSourceNode.prototype.start = function (when) { window.startedAt = when; return start.call(this, when); };
  });
  await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes(notes.map(([tick, lane]) => `${tick} = N ${lane} 0`).join('\n'), 4)));
  await play(page);
  await page.evaluate(async (list) => {
    for (const [tick, lane] of list) {
      while (audio.currentTime - audio.outputLatency - startedAt < tick / 384) await new Promise((ok) => setTimeout(ok, 1));
      for (const type of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(type, { key: 'zxjkl'[lane], bubbles: true, cancelable: true }));
    }
  }, notes);
  const count = (term) => page.locator('#resultado div', { has: page.getByText(term, { exact: true }) }).locator('dd');
  await expect(count('Errou')).toHaveText('0');
  await expect(count('Maior combo')).toHaveText('24');
  await button(page, 'Jogar de novo').click();
  await expect(count('Errou')).toHaveText('24', { timeout: 15000 });
  await expect(page.locator('#resultado')).toContainText('0%');
});

const picked = (page) => page.getByLabel('Música', { exact: true }).inputValue();

test('"Another song" draws from the folder without repeating, and nothing about it is kept', async ({ page }, testInfo) => {
  const library = testInfo.outputPath('Songs'), names = ['Alfa', 'Beta', 'Gama'];
  for (const name of names) await saveSong(path.join(library, name), { 'song.ini': `[song]\nname = ${name}` });
  await open(page, library);
  const drawn = [];
  for (let i = 0; i < 7; i++) {
    await expect(button(page, 'Jogar')).toBeEnabled();
    const name = await picked(page);
    await expect(page.getByRole('heading', { name })).toBeVisible();
    drawn.push(name);
    await button(page, 'Outra música').click();
    await expect.poll(() => picked(page)).not.toBe(name);
  }
  expect([...drawn.slice(0, 3)].sort()).toEqual(names);
  expect([...drawn.slice(3, 6)].sort()).toEqual(names);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toMatch(/Alfa|Beta|Gama/);
});

test('"Another song" never brings back the one picked by hand', async ({ page }, testInfo) => {
  const library = testInfo.outputPath('Songs');
  for (const name of ['Alfa', 'Beta']) await saveSong(path.join(library, name), { 'song.ini': `[song]\nname = ${name}` });
  await open(page, library);
  for (let i = 0; i < 4; i++) {
    await expect(button(page, 'Jogar')).toBeEnabled();
    const other = await picked(page) === 'Alfa' ? 'Beta' : 'Alfa', first = other === 'Alfa' ? 'Beta' : 'Alfa';
    await page.getByLabel('Música', { exact: true }).selectOption(other);
    await expect(page.getByRole('heading', { name: other })).toBeVisible();
    await button(page, 'Outra música').click();
    await expect(page.getByRole('heading', { name: first })).toBeVisible();
  }
});

test('the draw keeps looking until it finds the only song that opens', async ({ page }, testInfo) => {
  const library = testInfo.outputPath('Songs');
  for (const name of ['A', 'B', 'C']) await saveSong(path.join(library, name), { 'notes.chart': 'nada' });
  await saveSong(path.join(library, 'Boa'), { 'song.ini': '[song]\nname = Boa' });
  await open(page, library);
  for (let i = 0; i < 12; i++) {
    await expect(page.getByRole('heading', { name: 'Boa' })).toBeVisible();
    await page.evaluate(() => { document.querySelector('#musica-titulo').textContent = 'antes'; });
    await button(page, 'Outra música').click();
  }
  await expect(page.locator('#aviso')).toBeEmpty();
});

test('a folder where nothing opens says why', async ({ page }, testInfo) => {
  const library = testInfo.outputPath('Songs');
  for (const name of ['A', 'B']) await saveSong(path.join(library, name), { 'notes.chart': 'nada' });
  await open(page, library);
  await expect(page.getByRole('alert')).toContainText('Não consegui ler as notas');
  await expect(button(page, 'Jogar')).toBeDisabled();
  await expect(page.getByLabel('Música', { exact: true })).toBeFocused();
});

test('songs with notes.mid and single-file songs play like the others', async ({ page }, testInfo) => {
  await holdClock(page);
  const notes = midi([named('PART GUITAR', note(960, 96), note(1920, 100))]), library = testInfo.outputPath('Songs');
  await saveSong(path.join(library, 'Midi'), { 'notes.chart': null, 'notes.mid': notes });
  await open(page, path.join(library, 'Midi'));
  await play(page);
  await press(page, 1, 'z');
  expect((await score(page))[1]).toBe('1');
  await mkdir(path.join(library, 'Um'), { recursive: true });
  await writeFile(path.join(library, 'Um', 'Inteira.sng'), sng({ name: 'Em um só arquivo', artist: 'Fulana' }, { 'notes.mid': notes, 'song.wav': wav(5), 'guitar.wav': wav(5) }));
  await open(page, path.join(library, 'Um'));
  await expect(page.getByRole('heading', { name: 'Em um só arquivo' })).toBeVisible();
  await play(page);
  await press(page, 2, 'l');
  expect((await score(page))[1]).toBe('1');
});

test('the site draws one of its own songs, and its audio is only downloaded when the game starts', async ({ page }) => {
  const asked = [];
  page.on('request', (request) => { const song = /assets\/musicas\/([^/]+)\/(.+)$/.exec(request.url()); if (song) asked.push(song.slice(1)); });
  await page.goto(DEEP, { waitUntil: 'networkidle' });
  expect(asked).toEqual([]);
  await button(page, 'Jogar agora').click();
  await expect(button(page, 'Jogar')).toBeFocused();
  await expect(page.locator('#musica-credito')).toHaveText(/Sectoid|Muldjord/);
  await expect(page.getByLabel('Música', { exact: true })).toBeHidden();
  const licence = page.getByRole('link', { name: /^Licença (MIT|CC BY-SA 3\.0)$/ });
  expect((await page.request.get(await licence.getAttribute('href'))).status()).toBe(200);
  await page.waitForLoadState('networkidle');
  expect(asked.map(([, file]) => file).sort()).toEqual(['notes.mid', 'song.ini']);
  await play(page);
  expect(new Set(asked.map(([song]) => song)).size).toBe(1);
  expect(asked.map(([, file]) => file).sort()).toEqual(['guitar.mp3', 'notes.mid', 'song.ini', 'song.mp3']);
  await button(page, 'Sair').click();
  const before = await page.locator('#musica-titulo').textContent();
  await button(page, 'Outra música').click();
  await expect(page.locator('#musica-titulo')).not.toHaveText(before);
  const last = await page.locator('#musica-titulo').textContent();
  for (let visit = 0; visit < 3; visit++) {
    await page.goto(DEEP);
    await page.evaluate(() => { Math.random = () => 0.999; }); // sem embaralhar: a rodada começaria sempre pela primeira
    await button(page, 'Jogar agora').click();
    await expect(button(page, 'Jogar')).toBeEnabled();
    if (!visit) await expect(page.locator('#musica-titulo')).not.toHaveText(last);
  }
});

test('the player can go from the site songs to a folder and back', async ({ page }, testInfo) => {
  await page.goto(DEEP);
  await button(page, 'Jogar agora').click();
  await expect(button(page, 'Jogar')).toBeFocused();
  const chooser = page.waitForEvent('filechooser');
  await button(page, 'Use sua música').click();
  await (await chooser).setFiles(await saveSong(testInfo.outputPath('Faixa')));
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  await expect(page.locator('#musica-licenca')).toBeHidden();
  await button(page, 'Músicas do site').click();
  await expect(page.locator('#musica-credito')).toHaveText(/Sectoid|Muldjord/);
});

test('while the audio comes the button shows how much is left, and the phone treats the game as media', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'audioSession', { value: { type: 'auto' } });
    const real = window.fetch;
    window.fetch = async (url, options) => {
      if (!String(url).endsWith('.mp3')) return real(url, options);
      const data = new Uint8Array(await (await real(url, options)).arrayBuffer()), half = Math.ceil(data.length / 2);
      return new Response(new ReadableStream({ async start(c) { c.enqueue(data.slice(0, half)); await new Promise((ok) => { (window.finish ||= []).push(ok); }); c.enqueue(data.slice(half)); c.close(); } }), { headers: { 'content-length': data.length } });
    };
  });
  await page.goto(DEEP);
  await button(page, 'Jogar agora').click();
  await button(page, 'Jogar').click();
  await expect(page.locator('#jogar')).toHaveText('Baixando a música: 50%');
  expect(await page.evaluate(() => navigator.audioSession.type)).toBe('playback');
  await page.evaluate(() => finish.forEach((ok) => ok()));
  await expect(page.locator('#comandos')).toBeVisible({ timeout: 20000 });
  await button(page, 'Sair').click();
  await expect(page.locator('#jogar')).toHaveText('Jogar');
  expect(await page.evaluate(() => navigator.audioSession.type)).toBe('auto');
});

test('without internet the site song says so and can be tried again', async ({ page }) => {
  await page.goto(DEEP);
  await page.route('**/assets/musicas/**', (route) => route.abort());
  await button(page, 'Jogar agora').click();
  await expect(page.getByRole('alert')).toContainText('Não consegui baixar essa música');
  await expect(button(page, 'Jogar agora')).toBeFocused();
  await page.unroute('**/assets/musicas/**');
  await page.route('**/*.mp3', (route) => route.abort());
  await button(page, 'Jogar agora').click();
  await button(page, 'Jogar').click();
  await expect(page.getByRole('alert')).toContainText('Não consegui baixar essa música');
  await page.unroute('**/*.mp3');
  await play(page);
});

const scale = (page) => page.evaluate(() => { const { a, d } = new DOMMatrix(getComputedStyle(document.querySelector('.numeros')).transform); return Math.max(a, d); });
const at = (page, second) => page.evaluate(async (s) => { window.audioNow = window.starts.at(-1) + s; for (let i = 0; i < 2; i++) await new Promise((ok) => requestAnimationFrame(ok)); }, second);
const cracks = (page) => page.evaluate(() => document.querySelector('.numeros').dataset.rachas || '0');
const line = (from, count, step = 96) => Array.from({ length: count }, (_, i) => `${from + i * step} = N ${i % 5} 0`).join('\n');

for (const calm of [false, true]) {
  test(`the number ${calm ? 'stays still for who asks for less motion' : 'jumps on the beat and rests between beats'}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: calm ? 'reduce' : 'no-preference' });
    await holdClock(page);
    await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 0 0\n3840 = N 1 0')));
    await play(page);
    await at(page, 2.02);
    if (calm) expect(await scale(page)).toBe(1); else expect(await scale(page)).toBeGreaterThan(1.01);
    await at(page, 2.44);
    expect(await scale(page)).toBe(1);
    await at(page, 3.02);
    await button(page, 'Sair').click();
    expect(await scale(page)).toBe(1);
  });
}

test('the number cracks when the player misses a lot, heals with hits and starts whole again', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes(line(384, 10) + '\n' + line(1920, 30))));
  await play(page);
  await at(page, 1);
  expect(await cracks(page)).toBe('0');
  await at(page, 2.4); // cinco perdidas
  expect(await cracks(page)).toBe('1');
  await at(page, 4);
  expect(await cracks(page)).toBe('3');
  await expect(page.locator('.racha-3').first()).toBeVisible();
  for (let i = 0; i < 25; i++) await press(page, 5 + i * 0.25, 'zxjkl'[i % 5]);
  expect(await cracks(page)).toBe('0');
  await expect(page.locator('.racha-1').first()).toBeHidden();
  await at(page, 19);
  expect(Number(await cracks(page))).toBeGreaterThan(0);
  await button(page, 'Sair').click();
  expect(await cracks(page)).toBe('0');
});

for (const calm of [false, true]) {
  test(`a hit ${calm ? 'throws no sparks for who asks for less motion' : 'throws sparks above the target'}`, async ({ page }, testInfo) => {
    await page.emulateMedia({ reducedMotion: calm ? 'reduce' : 'no-preference' });
    await holdClock(page);
    await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes('384 = N 2 0\n3840 = N 1 0')));
    await play(page);
    await press(page, 1, 'j');
    // conta o desenho acima do alvo do meio, longe das linhas da batida
    const drawn = await page.evaluate(async () => {
      window.audioNow += 0.24;
      for (let i = 0; i < 2; i++) await new Promise((ok) => requestAnimationFrame(ok));
      const canvas = document.querySelector('#pista-do-jogo'), { width, height } = canvas;
      const { data } = canvas.getContext('2d').getImageData(Math.round(width * 0.4), Math.round(height * 0.55), Math.round(width * 0.2), Math.round(height * 0.18));
      let count = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 60 && data[i] > 200 && data[i + 1] < 160) count++; // coral, a cor da pista do meio
      return count;
    });
    if (calm) expect(drawn).toBe(0); else expect(drawn).toBeGreaterThan(20);
  });
}

test('a 40 combo at 4x finds the page, once per match', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa'), withNotes(line(384, 42))));
  await play(page);
  const found = page.locator('#achado'), trace = page.locator('#trace');
  const hit = (i) => press(page, 1 + i * 0.25, 'zxjkl'[i % 5]);
  for (let i = 0; i < 39; i++) await hit(i);
  await expect(found).toBeEmpty();
  await expect(trace).toContainText('404 Not Found');
  await hit(39);
  expect((await score(page)).slice(1)).toEqual(['40', '4x']);
  await expect(found).toHaveText('Combo 40 com 4x dá 404. Página encontrada!');
  await expect(trace).toContainText('200 OK');
  await page.getByRole('button', { name: /inglês/ }).click();
  await expect(found).toHaveText('A 40 combo at 4x makes 404. Page found!');
  for (const viewport of [{ width: 320, height: 568 }, { width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    const overlap = () => page.evaluate(() => {
      const box = (name) => document.querySelector(name).getBoundingClientRect(), me = box('#achado');
      return ['.topo .voltar', '#pausar', '#mudo', '#sair', '#placar b', '#multiplicador'].filter((name) => { const other = box(name); return me.left < other.right && other.left < me.right && me.top < other.bottom && other.top < me.bottom; }).concat(me.left < 0 || me.right > innerWidth || !me.width ? ['fora da tela'] : []);
    });
    await expect.poll(overlap).toEqual([]);
  }
  await at(page, 21);
  await expect(page.locator('#resultado-titulo')).toHaveText(/^Page found! /);
  await expect(trace).toContainText('200 OK');
  await button(page, 'Play again').click();
  await expect(found).toBeEmpty();
  await expect(trace).toContainText('404 Not Found');
});

test('on phones the song is picked as files, such as a single .sng, not as a folder', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto(DEEP);
  await expect(page.locator('#pasta')).not.toHaveAttribute('webkitdirectory', /.*/);
  await expect(page.locator('[data-texto="dicaPasta"]')).toContainText('arquivo .sng');
  const arquivo = testInfo.outputPath('Inteira.sng'), notes = midi([named('PART GUITAR', note(480, 60))]);
  await mkdir(path.dirname(arquivo), { recursive: true });
  await writeFile(arquivo, sng({ name: 'Em um só arquivo', artist: 'Fulana' }, { 'notes.mid': notes, 'song.wav': wav(5) }));
  await page.locator('#pasta').setInputFiles(arquivo);
  await expect(page.getByRole('heading', { name: 'Em um só arquivo' })).toBeVisible();
  await context.close();
});

for (const [onde, opcoes, texto, outro] of [['a computer', {}, 'Teclas Z, X, J, K e L', 'Toque nas pistas'], ['a phone', { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } }, 'Toque nas pistas', 'Teclas Z, X, J, K e L']]) {
  test(`the first screen says how to play on ${onde}`, async ({ browser }) => {
    const context = await browser.newContext(opcoes), page = await context.newPage();
    await page.goto(DEEP);
    await expect(page.locator('#como-jogar')).toContainText(texto);
    await expect(page.locator('#como-jogar')).not.toContainText(outro, { useInnerText: true });
    await context.close();
  });
}

/* a gravação no aparelho termina um pouco depois de a música abrir */
const salvas = (page, pasta) => expect.poll(() => page.evaluate(async (nome) => (await (await import('/Portifolio/js/jogo/guardadas.js')).listar()).some(({ caminho }) => caminho.startsWith(nome + '/')), pasta)).toBe(true);

test('imported songs stay on the device, add up across imports and can be forgotten', async ({ page }, testInfo) => {
  await page.goto(DEEP);
  await expect(page.locator('#minhas-musicas')).toBeHidden();
  await open(page, await saveSong(testInfo.outputPath('Primeira')));
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  await salvas(page, 'Primeira');
  await page.reload();
  await page.locator('#pasta').setInputFiles(await saveSong(testInfo.outputPath('Segunda')));
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  await salvas(page, 'Segunda');
  await page.reload();
  await page.locator('#minhas-musicas').click();
  await expect(page.locator('#qual-musica option')).toHaveText(['Primeira', 'Segunda']);
  await expect(page.locator('#jogar')).toBeEnabled();
  await page.reload();
  await page.locator('#esquecer-musicas').click();
  await expect(page.locator('#minhas-musicas')).toBeHidden();
  await page.reload();
  await expect(page.locator('#jogar-agora')).toBeVisible();
  await expect(page.locator('#minhas-musicas')).toBeHidden();
});

test('a song picked as loose files on a phone is kept too', async ({ browser }, testInfo) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await open(page, await saveSong(testInfo.outputPath('Solta')));
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  // a gravação continua depois que a tela aparece: só recarrega quando terminou
  await expect.poll(() => page.evaluate(() => localStorage.getItem('zaion.jogo.guardadas'))).toBeTruthy();
  await page.reload();
  await page.locator('#minhas-musicas').click();
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  await expect(page.locator('#jogar')).toBeEnabled();
  await context.close();
});
