import { test, expect } from '@playwright/test';
import { criarTocador } from '../js/jogo/som.js';
import { wav } from './arquivos-de-musica.mjs';

/* AudioContext de mentira, só com o relógio na mão do teste */
const fakeContext = () => {
  const node = () => ({ gain: { value: 1, setTargetAtTime(value) { this.value = value; } }, connect(next) { this.next = next; return next; }, disconnect() {} });
  const started = [], sources = [];
  return {
    sources,
    currentTime: 10, outputLatency: 0, baseLatency: 0, state: 'running', destination: {}, started,
    createGain: node,
    createBufferSource() { const source = { ...node(), start(when) { started.push(when); }, stop() {} }; sources.push(source); return source; }
  };
};
const sound = { banda: {}, guitarra: {}, duracao: 60 };

test.describe('game clock', () => {
  test('starts before zero and reaches zero when the audio starts', () => {
    const context = fakeContext();
    const player = criarTocador(context, sound);
    player.comecar(2);
    expect(context.started).toEqual([12, 12]); // banda e guitarra no mesmo instante
    expect(player.posicao(0)).toBeCloseTo(-2, 6);
    context.currentTime = 12;
    expect(player.posicao(2000)).toBeCloseTo(0, 6);
  });

  test('discounts the time the sound takes to come out, and the delay chosen by the player', () => {
    const context = fakeContext();
    context.outputLatency = 0.2;
    const player = criarTocador(context, sound);
    player.comecar(0);
    context.currentTime = 15;
    expect(player.posicao(0)).toBeCloseTo(4.8, 6);
    player.ajustar(120);
    expect(player.posicao(0)).toBeCloseTo(4.68, 6);
  });

  test('moves smoothly between audio steps and stays with the audio', () => {
    const context = fakeContext();
    const player = criarTocador(context, sound);
    player.comecar(0);
    const steps = [];
    let last = player.posicao(0);
    for (let ms = 10; ms <= 4000; ms += 10) {
      context.currentTime = 10 + Math.floor(ms / 40) * 0.04; // áudio que só anda de 40 em 40 ms
      const now = player.posicao(ms);
      if (ms > 1000) steps.push(now - last);
      last = now;
    }
    expect(Math.min(...steps)).toBeGreaterThan(0.004);
    expect(Math.max(...steps)).toBeLessThan(0.016);
    expect(Math.abs(last - 4)).toBeLessThan(0.04);
  });

  test('stands still while the audio is suspended and goes on from the same place', () => {
    const context = fakeContext();
    const player = criarTocador(context, sound);
    player.comecar(0);
    context.currentTime = 13;
    expect(player.posicao(3000)).toBeCloseTo(3, 6);
    context.state = 'suspended';
    expect(player.posicao(9000)).toBeCloseTo(3, 6);
    context.state = 'running';
    expect(player.posicao(9010)).toBeCloseTo(3, 1);
  });

  test('tells the song time of a key by the moment it was pressed, without disturbing the clock', () => {
    const context = fakeContext();
    const player = criarTocador(context, sound);
    player.comecar(0);
    context.currentTime = 13;
    player.ajustar(100);
    player.posicao(3000);
    expect(player.instante(3012)).toBeCloseTo(2.912, 6); // depois do último quadro
    expect(player.instante(2990)).toBeCloseTo(2.89, 6); // antes dele
    context.currentTime = 13.016;
    expect(player.posicao(3016)).toBeCloseTo(2.916, 6);
    context.state = 'suspended';
    expect(player.instante(9000)).toBeCloseTo(2.916, 6);
  });

  test('a miss lowers only the guitar, a hit brings it back and a new start forgets it', () => {
    const context = fakeContext();
    const player = criarTocador(context, sound);
    player.comecar(0);
    const level = () => context.sources.slice(-2).map((source) => source.next.gain.value);
    player.abafar(true);
    expect(level()[0]).toBe(1);
    expect(level()[1]).toBeLessThan(0.3);
    player.abafar(false);
    expect(level()).toEqual([1, 1]);
    player.abafar(true);
    player.comecar(0);
    expect(level()).toEqual([1, 1]);
  });

  test('a song in a single file is never lowered by a miss', () => {
    const context = fakeContext();
    const player = criarTocador(context, { banda: {}, guitarra: null, duracao: 60 });
    player.comecar(0);
    player.abafar(true);
    expect(context.sources.at(-1).next.gain.value).toBe(1);
  });
});

const bytes = (...args) => [...wav(...args)];

test.describe('real audio in the browser', () => {
  test('tracks are mixed together, the guitar stays apart and the longest one sets the length', async ({ page }) => {
    await page.goto('./');
    const result = await page.evaluate(async ([a, b, g]) => {
      const { abrirSom } = await import('/Portifolio/js/jogo/som.js');
      const file = (bytes) => new Blob([new Uint8Array(bytes)]);
      const context = new AudioContext();
      const { banda, guitarra, duracao } = await abrirSom(context, { banda: [file(a), file(b)], guitarra: file(g) });
      const loud = (buffer, second) => Math.max(...buffer.getChannelData(buffer.numberOfChannels - 1).slice(second * buffer.sampleRate + 200, second * buffer.sampleRate + 900));
      return { duracao, first: loud(banda, 0.25), second: loud(banda, 1), quiet: loud(banda, 0.6), guitar: loud(guitarra, 0.6) };
    }, [bytes(0.5, [0.25], 0.5), bytes(1.5, [0.25, 1], 0.25), bytes(1, [0.6], 0.5)]);
    expect(result.duracao).toBeCloseTo(1.5, 2);
    expect(result.first).toBeCloseTo(0.75, 1);
    expect(result.second).toBeCloseTo(0.25, 1);
    expect(result.quiet).toBe(0);
    expect(result.guitar).toBeCloseTo(0.5, 1);
  });

  test('a file that is not audio is refused with a clear reason', async ({ page }) => {
    await page.goto('./');
    const code = await page.evaluate(async () => {
      const { abrirSom } = await import('/Portifolio/js/jogo/som.js');
      return abrirSom(new AudioContext(), { banda: [new Blob(['nada'])], guitarra: null }).then(() => null, (error) => error.codigo);
    });
    expect(code).toBe('audio-nao-suportado');
  });

  test('a beep at 2 s is heard when the clock says 2 s, also after a pause', async ({ page }) => {
    await page.goto('./');
    const heard = await page.evaluate(async (song) => {
      const { abrirSom, criarTocador } = await import('/Portifolio/js/jogo/som.js');
      const context = new AudioContext(), ear = context.createAnalyser(), samples = new Float32Array(ear.fftSize = 32768) /* 0,7 s: não perde o bipe com a máquina ocupada */;
      const connect = AudioNode.prototype.connect;
      AudioNode.prototype.connect = function (to, ...rest) { if (to === context.destination) connect.call(this, ear); return connect.call(this, to, ...rest); };
      const player = criarTocador(context, await abrirSom(context, { banda: [new Blob([new Uint8Array(song)])], guitarra: null }));
      const beeps = [];
      let paused = false, quietUntil = 0;
      player.comecar(0.3);
      await new Promise((done) => {
        const listen = async () => {
          const clock = player.posicao(), now = context.currentTime;
          ear.getFloatTimeDomainData(samples);
          const at = samples.findIndex((value) => Math.abs(value) > 0.2);
          if (at > 0 && now > quietUntil) {
            // quando o bipe saiu, no relógio do áudio, trazido para o relógio do jogo
            const ago = (samples.length - at) / context.sampleRate;
            beeps.push(clock - ago + (context.outputLatency || 0));
            quietUntil = now + 0.8;
          }
          if (!paused && clock > 1.3) {
            paused = true;
            await context.suspend();
            await new Promise((ok) => setTimeout(ok, 400));
            await context.resume();
          }
          if (beeps.length === 2 || clock > 4) done(); else setTimeout(listen, 8);
        };
        listen();
      });
      return beeps;
    }, bytes(3, [1, 2]));
    expect(heard).toHaveLength(2);
    expect(Math.abs(heard[0] - 1)).toBeLessThan(0.03);
    expect(Math.abs(heard[1] - 2)).toBeLessThan(0.03);
  });
});
