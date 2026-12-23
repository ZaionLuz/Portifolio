/* Confere se o leitor do jogo entende uma música ou uma biblioteca inteira do Clone Hero no seu computador.
   Uso: node scripts/conferir-musica.mjs "pasta da música"
   Só lê os arquivos: nada é copiado, alterado nem enviado. */
import { openAsBlob } from 'node:fs';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { lerMusica } from '../js/jogo/musica.js';
import { separarMusicas } from '../js/jogo/pasta.js';
import { abrirSng } from '../js/jogo/sng.js';
import { mensagemDoErro } from '../js/jogo/erros.js';

const USO = 'Uso: node scripts/conferir-musica.mjs "pasta da música"';
const contar = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const relogio = (segundos) => {
  const ms = Math.round(Math.abs(segundos) * 1000);
  return `${segundos < 0 ? '-' : ''}${Math.floor(ms / 60000)}:${(ms % 60000 / 1000).toFixed(3).padStart(6, '0')}`;
};

function resumir({ id, notas }) {
  const acordes = notas.filter(({ pistas, aberta }) => pistas.length + aberta > 1).length;
  const abertas = notas.filter(({ aberta }) => aberta).length;
  const extras = [acordes && contar(acordes, 'acorde', 'acordes'), abertas && contar(abertas, 'aberta', 'abertas')].filter(Boolean);
  return `  ${id}: ${contar(notas.length, 'nota', 'notas')}${extras.length ? ` (${extras.join(', ')})` : ''}, ` +
    `de ${relogio(notas[0].tempo)} a ${relogio(notas[notas.length - 1].tempo)}`;
}

const raiz = process.argv[2];
const nomes = raiz ? await readdir(raiz, { recursive: true, withFileTypes: true }).catch(() => []) : [];
const arquivos = nomes.filter((item) => item.isFile()).map((item) => {
  const completo = path.join(item.parentPath, item.name);
  const caminho = path.join(path.basename(path.resolve(raiz)), path.relative(raiz, completo)).split(path.sep).join('/');
  const abrir = () => openAsBlob(completo); // só abre do disco a música que está sendo conferida
  return { caminho, arquivo: { abrir, arrayBuffer: async () => (await abrir()).arrayBuffer() } };
});
let musicas = [];
try { musicas = separarMusicas(arquivos); } catch { /* nenhuma música: cai na explicação de uso */ }

let lidas = 0;
const recusadas = [];
for (const musica of musicas) {
  try {
    const { chart, midi, ini } = musica.sng ? await abrirSng(await musica.sng.abrir()) : musica;
    const [notas, notasMidi, extra] = await Promise.all([chart, midi, ini].map((arquivo) => arquivo && arquivo.arrayBuffer()));
    const { titulo, artista, autor, dificuldades } = lerMusica({ chart: notas, midi: notasMidi, ini: extra });
    console.log(`${artista && titulo ? `${artista} - ${titulo}` : titulo || musica.caminho}${autor ? ` (chart de ${autor})` : ''}`);
    console.log(dificuldades.map(resumir).join('\n'));
    lidas++;
  } catch (erro) { recusadas.push(`${musica.caminho}: ${mensagemDoErro(erro, 'pt')}`); }
}

if (recusadas.length) console.log(`\nNão abriram:\n${recusadas.join('\n')}`);
if (musicas.length) console.log(`\n${contar(lidas, 'música lida', 'músicas lidas')}, ${contar(recusadas.length, 'não abriu', 'não abriram')}.`);
else console.log(`Nenhuma música encontrada.\n${USO}`);
process.exitCode = lidas && !recusadas.length ? 0 : 1;
