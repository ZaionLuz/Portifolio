import { test, expect } from '@playwright/test';
import path from 'node:path';
import { wav, chart, saveSong } from './arquivos-de-musica.mjs';

const DEEP = 'http://127.0.0.1:4173/Portifolio/qualquer/coisa';
const button = (page, name) => page.getByRole('button', { name, exact: true });

/* O relógio do áudio fica na mão do teste: nada depende da velocidade da máquina */
const holdClock = (page) => page.addInitScript(() => {
  window.audioNow = 10;
  Object.defineProperty(BaseAudioContext.prototype, 'currentTime', { get: () => window.audioNow });
  Object.defineProperty(AudioContext.prototype, 'outputLatency', { get: () => 0 });
  const start = AudioBufferSourceNode.prototype.start;
  window.starts = [];
  AudioBufferSourceNode.prototype.start = function (when) { window.starts.push(when); return start.call(this); };
});
const open = async (page, folder) => {
  await page.goto(DEEP);
  await page.locator('#pasta').setInputFiles(folder);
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
  expect(await painted(page, 1.03, [TARGET_1, TARGET_5])).toEqual([true, false]);
  expect(await painted(page, 1.5, [TARGET_1, TARGET_5])).toEqual([false, false]);
  expect(await painted(page, 2.03, [TARGET_1, TARGET_5])).toEqual([false, true]);
});

test('the chosen difficulty decides which notes come down', async ({ page }, testInfo) => {
  await holdClock(page);
  await open(page, await saveSong(testInfo.outputPath('Faixa')));
  await page.getByRole('radio', { name: 'Fácil' }).check();
  await play(page);
  expect(await painted(page, 1.03, [TARGET_1])).toEqual([true]);
  expect(await painted(page, 2.03, [TARGET_5])).toEqual([false]);
});

test('the delay chosen by the player shifts the notes and is remembered', async ({ page }, testInfo) => {
  await holdClock(page);
  const folder = await saveSong(testInfo.outputPath('Faixa'));
  await open(page, folder);
  await page.getByLabel(/Atraso do som/).fill('300');
  await play(page);
  expect(await painted(page, 1.03, [TARGET_1])).toEqual([false]);
  expect(await painted(page, 1.33, [TARGET_1])).toEqual([true]);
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

test('the song can be muted, left and ends by itself', async ({ page }, testInfo) => {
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
  await play(page);
  await painted(page, 4, []);
  await expect(button(page, 'Jogar')).toBeVisible();
});

test('a folder with several songs lets the player pick one, even after a broken one', async ({ page }, testInfo) => {
  const library = testInfo.outputPath('Songs');
  await saveSong(path.join(library, 'A quebrada'), { 'notes.chart': 'nada' });
  await saveSong(path.join(library, 'B boa'));
  await open(page, library);
  await expect(page.getByRole('alert')).toContainText('Não consegui ler o notes.chart');
  await expect(button(page, 'Jogar')).toBeDisabled();
  await page.getByLabel('Música', { exact: true }).selectOption('B boa');
  await expect(page.getByRole('heading', { name: 'Título' })).toBeVisible();
  await expect(page.locator('#aviso')).toBeEmpty();
  await expect(button(page, 'Jogar')).toBeEnabled();
});

test('a song that cannot be opened explains why, in the language of the page, and another can be tried', async ({ page }, testInfo) => {
  const cases = [
    [{ 'notes.chart': null, 'notes.mid': 'MThd' }, /notes\.mid/],
    [{ 'song.wav': null }, /não o áudio/],
    [{ 'notes.chart': '' }, /Não consegui ler/]
  ];
  for (const [i, [files, message]] of cases.entries()) {
    await open(page, await saveSong(testInfo.outputPath('caso' + i), files));
    await expect(page.getByRole('alert')).toContainText(message);
    await expect(button(page, 'Use sua música')).toBeVisible();
  }
  await page.getByRole('button', { name: /inglês/ }).click();
  await expect(page.getByRole('alert')).toContainText('I couldn\'t read notes.chart');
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
  });
}
