import { test, expect } from '@playwright/test';
import { separarMusicas, escolherSons, lerArrastados } from '../js/jogo/pasta.js';
import { lerMusica } from '../js/jogo/musica.js';
import { ErroDeMusica, mensagemDoErro } from '../js/jogo/erros.js';

/* o próprio caminho faz o papel do arquivo: o que importa aqui é qual deles foi escolhido */
const files = (...paths) => paths.map((caminho) => ({ caminho, arquivo: caminho }));
const sounds = (names, main) => {
  const [song] = separarMusicas(files('notes.chart', ...names));
  return escolherSons(song, main);
};
const refusal = (run) => {
  try { run(); } catch (error) {
    expect(error).toBeInstanceOf(ErroDeMusica);
    for (const language of ['pt', 'en']) expect(mensagemDoErro(error, language)).not.toMatch(/hero|undefined/i);
    return error.codigo;
  }
  return null;
};

test('a folder becomes one song with its chart and its song.ini, whatever the letter case', () => {
  const songs = separarMusicas(files('Banda - Faixa/Notes.CHART', 'Banda - Faixa/Song.ini', 'Banda - Faixa/song.ogg', 'Banda - Faixa/album.png'));
  expect(songs).toHaveLength(1);
  expect(songs[0]).toMatchObject({ nome: 'Banda - Faixa', chart: 'Banda - Faixa/Notes.CHART', ini: 'Banda - Faixa/Song.ini' });
});

test('loose files count as one song and song.ini may be missing', () => {
  const [song] = separarMusicas(files('notes.chart', 'song.ogg'));
  expect(song.chart).toBe('notes.chart');
  expect(song.ini).toBeUndefined();
});

test('a library lists each song in name order without mixing their files', () => {
  const songs = separarMusicas(files('Songs/B/notes.chart', 'Songs/B/song.ogg', 'Songs/A/song.mp3', 'Songs/A/notes.chart', 'Songs/C/notes.mid', 'Songs/C/song.ogg', 'Songs/D.sng', 'Songs/leia.txt'));
  expect(songs.map(({ nome }) => nome)).toEqual(['A', 'B', 'C', 'D']);
  expect(songs[2]).toMatchObject({ midi: 'Songs/C/notes.mid', chart: undefined });
  expect(songs[3].sng).toBe('Songs/D.sng');
  expect(escolherSons(songs[0]).banda).toEqual(['Songs/A/song.mp3']);
  expect(escolherSons(songs[1]).banda).toEqual(['Songs/B/song.ogg']);
});

test('a folder without a readable song says why', () => {
  expect(refusal(() => separarMusicas([]))).toBe('sem-chart');
  expect(refusal(() => separarMusicas(files('Fotos/praia.jpg')))).toBe('sem-chart');
  expect(refusal(() => sounds(['capa.png']))).toBe('sem-audio');
  expect(refusal(() => sounds(['preview.ogg']))).toBe('sem-audio');
});

test('the lead guitar stays apart from the band, and the preview never plays', () => {
  expect(sounds(['song.ogg', 'guitar.ogg', 'bass.ogg', 'preview.ogg', 'album.jpg'])).toEqual({ banda: ['song.ogg', 'bass.ogg'], guitarra: 'guitar.ogg' });
});

test('a guitar file on its own is the whole song', () => {
  expect(sounds(['guitar.ogg'])).toEqual({ banda: ['guitar.ogg'], guitarra: null });
});

test('numbered drums and vocals replace the single file', () => {
  const { banda } = sounds(['song.ogg', 'drums.ogg', 'drums_1.ogg', 'drums_2.ogg', 'vocals.ogg', 'vocals_1.ogg']);
  expect(banda.sort()).toEqual(['drums_1.ogg', 'drums_2.ogg', 'song.ogg', 'vocals_1.ogg']);
});

test('the same track in two formats plays once', () => {
  expect(sounds(['song.mp3', 'song.ogg']).banda).toEqual(['song.ogg']);
});

test('without the usual names, the file named by the chart plays, then any audio', () => {
  expect(sounds(['Outra.ogg', 'Minha Faixa.ogg'], 'C:\\Musicas\\minha faixa.ogg').banda).toEqual(['Minha Faixa.ogg']);
  expect(sounds(['Faixa.mp3', 'preview.mp3'], 'sumiu.ogg').banda).toEqual(['Faixa.mp3']);
});

test('the reader passes on the audio named by the chart and the time of each beat', () => {
  const chart = (stream, notes) => new TextEncoder().encode(`[Song]\n{\nResolution = 192\nOffset = 0.25\n${stream}\n}\n[SyncTrack]\n{\n0 = B 120000\n384 = B 60000\n}\n[ExpertSingle]\n{\n${notes}\n}\n`);
  const song = lerMusica({ chart: chart('MusicStream = "faixa.ogg"', '0 = N 0 0\n600 = N 0 0') });
  expect(song.audio).toBe('faixa.ogg');
  expect(song.batidas).toEqual([0.25, 0.75, 1.25, 2.25]); // ticks 0, 192, 384 e 576
  expect(lerMusica({ chart: chart('', '0 = N 0 0') }).audio).toBeNull();
  // um tick absurdo não pode gerar bilhões de batidas
  expect(lerMusica({ chart: chart('', '0 = N 0 0\n999999999999 = N 0 0') }).batidas.length).toBeLessThanOrEqual(20000);
});

test('dropped folders are read whole, even in batches', async () => {
  const file = (fullPath) => ({ isFile: true, fullPath, file: (ok) => ok('conteúdo de ' + fullPath) });
  const folder = (fullPath, batches) => ({ isDirectory: true, fullPath, createReader: () => { const left = [...batches]; return { readEntries: (ok) => ok(left.shift() || []) }; } });
  const tree = folder('/X', [[file('/X/notes.chart')], [folder('/X/sub', [[file('/X/sub/a.txt')]]), file('/X/song.ogg')]]);
  const items = [tree, file('/solto.ini')].map((entrada) => ({ entrada }));
  const list = await lerArrastados([...items, { entrada: null, arquivo: { name: 'avulso.ogg' } }, { entrada: false, arquivo: false }]);
  expect(list.map(({ caminho }) => caminho).sort()).toEqual(['X/notes.chart', 'X/song.ogg', 'X/sub/a.txt', 'avulso.ogg', 'solto.ini']);
  expect(list.find(({ caminho }) => caminho === 'solto.ini').arquivo).toBe('conteúdo de /solto.ini');
});
