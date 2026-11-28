// Linha do tempo do Ep. 04, alinhada às pausas da narração (audio/narracao.mp3, 119,72 s).
// PH[n] = frase n: { a: início, b: fim, text }. Tudo na tela é ancorado em PH[n].a / PH[n].b.
export const DUR = 121.0;          // narração + respiro no plano final
export const END_AT = 120.3;       // cartela final entra aqui (depois do plano final do sistema completo)
export const SOURCE = null;        // fontes aparecem como rodapé nos trechos de sondagem e de cargas (direction.js)

const raw = [
  [0.00, 5.42, 'Como um prédio que pesa milhares de toneladas consegue ficar de pé sem afundar no chão?'],
  [6.06, 10.79, 'O segredo está numa gigantesca estrutura que você nunca consegue enxergar.'],
  [11.72, 17.42, 'Antes de construir um arranha-céu, os engenheiros precisam descobrir o que existe debaixo do terreno.'],
  [17.94, 23.25, 'Para isso, máquinas perfuram o solo e coletam amostras de diferentes profundidades.'],
  [23.77, 28.35, 'Essas informações ajudam a descobrir quanto peso o terreno consegue suportar.'],
  [28.88, 31.68, 'Depois, começa a preparação da fundação.'],
  [32.17, 38.54, 'Grandes máquinas perfuram o solo, criando espaços que podem atingir dezenas de metros de profundidade.'],
  [38.95, 47.11, 'Dentro dessas perfurações, são instaladas enormes estruturas de aço, que recebem concreto e formam as chamadas estacas.'],
  [47.64, 50.88, 'Mas como essas estacas conseguem sustentar tanto peso?'],
  [51.38, 59.46, 'Parte da carga pode ser transferida pela ponta da estaca, enquanto outra parte é distribuída pelo contato das suas laterais com o solo.'],
  [59.90, 66.36, 'Sobre essas estacas, pode ser construída uma gigantesca base de concreto armado, chamada radier.'],
  [66.91, 69.99, 'Essa estrutura ajuda a distribuir o peso do edifício.'],
  [70.52, 72.96, 'Agora começa a construção dos andares.'],
  [73.34, 79.47, 'Guindastes transportam materiais, enquanto pilares, vigas, lajes e o núcleo estrutural vão tomando forma.'],
  [79.70, 87.49, 'Mas quanto mais alto o prédio fica, maior também pode ser o desafio de enfrentar a força do vento.'],
  [87.94, 94.75, 'Por isso, sua estrutura é projetada para resistir a essas forças e permitir pequenas movimentações controladas.'],
  [95.17, 100.99, 'Até mesmo edifícios gigantescos podem apresentar pequenos deslocamentos e acomodações no solo.'],
  [101.40, 105.44, 'O importante é manter esses movimentos dentro de limites seguros.'],
  [105.96, 112.45, 'E depois de milhares de toneladas de concreto, aço e vidro, o arranha-céu finalmente está pronto.'],
  [112.90, 119.72, 'Mas a parte responsável por transmitir todo esse peso ao terreno continua escondida debaixo dos seus pés.']
];
export const PH = [null, ...raw.map(([a, b, text]) => ({ a, b, text }))]; // PH[1]..PH[20]

// Um único cenário: a mesma maquete do terreno vazio ao arranha-céu pronto (exigência de continuidade).
export const SETS = [{ id: 'obra', t0: 0, t1: DUR, wscale: 0.32 }];
export const CUTS = [];

// Gancho (título no 1º quadro)
export const HOOK = ['Por que os', '<em>arranha-céus</em>', 'não afundam?'];

// Legendas: blocos curtos com o tempo de cada palavra (src/words.js, gerado por tools/align.py).
import { WORDS } from './words.js';
export const CAPTIONS = [];
let wi = 0;
for (const ph of raw) {
  const words = ph[2].split(' ');
  const timed = words.map((w) => { const x = WORDS[wi++]; return { w, a: Math.max(ph[0] - 0.06, x.a - 0.06), b: x.b }; });
  let cur = [];
  const flush = () => { if (cur.length) { CAPTIONS.push({ a: cur[0].a, b: cur[cur.length - 1].b, words: cur }); cur = []; } };
  for (const x of timed) {
    const len = cur.reduce((s, y) => s + y.w.length + 1, 0);
    if (cur.length >= 3 || (cur.length && len + x.w.length > 15)) flush();
    cur.push(x);
    if (/[,.:?]$/.test(x.w)) flush();
  }
  flush();
}
CAPTIONS.forEach((c, i) => { const next = CAPTIONS[i + 1]; c.end = Math.min(c.b + 0.35, next ? next.a : c.b + 0.35); if (next && next.a - c.b < 0.5) c.end = next.a; });
