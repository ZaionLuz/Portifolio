/* As músicas que vêm com o site. Créditos, licenças e o que foi adaptado: CREDITOS.md.
   O "delay" no song.ini de cada uma foi medido no áudio, para as notas caírem junto com a bateria. */
import { ErroDeMusica } from './erros.js';

const RAIZ = new URL('../../assets/musicas/', import.meta.url);
export const ACERVO = [
  { pasta: 'escape-from-chaosland', licenca: 'MIT', texto: 'License.txt' },
  { pasta: 'feelings', licenca: 'MIT', texto: 'License.txt' },
  { pasta: 'metal-madness', licenca: 'MIT', texto: 'License.txt' },
  { pasta: 'war-of-freedom', licenca: 'MIT', texto: 'License.txt' },
  { pasta: 'armygeddon', licenca: 'CC BY-SA 3.0', texto: 'license.txt' }
];

/* Um arquivo do site com a mesma cara de um do computador. Só baixa quando alguém pede, e uma vez só. */
function remoto(endereco, sinal) {
  let conteudo = null;
  const baixar = async () => {
    try {
      const resposta = await fetch(endereco, { signal: sinal });
      if (resposta.ok) return await resposta.blob();
    } catch { /* sem internet: o mesmo aviso de quando o arquivo não vem */ }
    throw new ErroDeMusica('sem-rede');
  };
  return {
    async arrayBuffer() {
      conteudo ||= baixar();
      try { return await (await conteudo).arrayBuffer(); }
      catch (erro) { conteudo = null; throw erro; } // na próxima, tenta de novo
    }
  };
}

/* Devolve a música no formato de pasta.js, mais a licença e "largar", que cancela o que ainda estiver baixando. */
export function abrirDoAcervo({ pasta, licenca, texto }) {
  const cancelar = new AbortController(), arquivo = (nome) => remoto(new URL(`${pasta}/${nome}`, RAIZ), cancelar.signal);
  const audios = new Map(['song.mp3', 'guitar.mp3'].map((nome) => [nome, arquivo(nome)]));
  return {
    nome: pasta, midi: arquivo('notes.mid'), ini: arquivo('song.ini'), arquivos: audios,
    licenca: { nome: licenca, endereco: new URL(`${pasta}/${texto}`, RAIZ).href },
    adiantar() { for (const audio of audios.values()) audio.arrayBuffer().catch(() => {}); }, // banda e guitarra baixam juntas; quem for abrir avisa se falhar
    largar: () => cancelar.abort()
  };
}
