/* Junta os arquivos de uma música no que o jogo precisa para tocar. Recebe bytes e não mexe na página. */
import { lerChart } from './chart.js';

export function lerMusica({ chart }) {
  return lerChart(new TextDecoder().decode(chart));
}
