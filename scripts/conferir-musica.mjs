/* Confere se o leitor do jogo entende uma música ou uma biblioteca inteira do Clone Hero no seu computador.
   Uso: node scripts/conferir-musica.mjs "pasta da música"
   Só lê os arquivos: nada é copiado, alterado nem enviado. */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { lerMusica } from '../js/jogo/musica.js';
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
const arquivos = raiz ? await readdir(raiz, { recursive: true }).catch(() => []) : [];
const pastas = new Map(); // pasta -> nome em minúsculas -> caminho completo
for (const arquivo of arquivos) {
  const pasta = path.dirname(arquivo);
  if (!pastas.has(pasta)) pastas.set(pasta, new Map());
  pastas.get(pasta).set(path.basename(arquivo).toLowerCase(), path.join(raiz, arquivo));
}

let lidas = 0, soMidi = 0;
const recusadas = [];
for (const [pasta, nomes] of pastas) {
  if (!nomes.has('notes.chart')) { soMidi += nomes.has('notes.mid'); continue; }
  const nome = pasta === '.' ? path.basename(path.resolve(raiz)) : pasta;
  try {
    const { titulo, artista, autor, dificuldades } = lerMusica({
      chart: await readFile(nomes.get('notes.chart')),
      ini: nomes.has('song.ini') ? await readFile(nomes.get('song.ini')) : undefined
    });
    console.log(`${artista && titulo ? `${artista} - ${titulo}` : titulo || nome}${autor ? ` (chart de ${autor})` : ''}`);
    console.log(dificuldades.map(resumir).join('\n'));
    lidas++;
  } catch (erro) { recusadas.push(`${nome}: ${mensagemDoErro(erro, 'pt')}`); }
}

if (recusadas.length) console.log(`\nNão abriram:\n${recusadas.join('\n')}`);
if (lidas + recusadas.length + soMidi) {
  console.log(`\n${contar(lidas, 'música lida', 'músicas lidas')}, ${contar(recusadas.length, 'não abriu', 'não abriram')}, ${soMidi} só com notes.mid (esse formato fica para depois).`);
} else console.log(`Nenhuma música encontrada.\n${USO}`);
process.exitCode = lidas && !recusadas.length ? 0 : 1;
