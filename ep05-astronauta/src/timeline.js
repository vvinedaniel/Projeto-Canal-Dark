// Linha do tempo do Ep. 05 "Para onde vai o cocô dos astronautas?", alinhada à narração (audio/narracao.mp3, 92,9 s).
// PH[n] = frase n: { a: início, b: fim, text }. Tempos de src/phrases.js (tools/align_vosk.py). Tudo na tela é
// ancorado em PH[n].a / PH[n].b, nunca em números soltos.
import { RAW } from './phrases.js';
import { WORDS } from './words.js';
export const DUR = 94.0;           // narração + respiro no plano final
export const END_AT = 93.3;        // cartela final
export const SOURCE = null;
export const PH = [null, ...RAW.map(([a, b, text]) => ({ a, b, text }))]; // PH[1]..PH[20]

// Cenários (cortes nas pausas entre frases). Todos os cortes usam dissolve em zoom (CUTS).
export const SETS = [
  { id: 'orbita',    t0: 0,     t1: 9.0,  wscale: 1 },   // PH1–2  gancho: cocô flutuando na cabine → estação sobre a Terra, 400 km
  { id: 'apollo',    t0: 9.0,   t1: 29.6, wscale: 1 },   // PH3–6  cápsula Apollo em corte: saco com fita, germicida, 45 min, vazamentos
  { id: 'banheiro',  t0: 29.6,  t1: 47.7, wscale: 1 },   // PH7–11 banheiro da estação em corte: ventilador, fluxo de ar, funil e mangueira
  { id: 'agua',      t0: 47.7,  t1: 59.8, wscale: 1 },   // PH12–13 reciclagem da água: destilação, filtros, água de beber, 98%
  { id: 'lixo',      t0: 59.8,  t1: 74.3, wscale: 1 },   // PH14–16 saquinho → recipiente prensado → lixo → nave de carga acoplada
  { id: 'reentrada', t0: 74.3,  t1: DUR,  wscale: 1 }    // PH17–20 desacoplagem, reentrada, queima sobre o oceano, "estrela cadente"
];
export const CUTS = SETS.slice(1).map((s) => ({ at: s.t0, dur: 0.55, mode: 'in' }));

// Gancho (título no 1º quadro)
export const HOOK = ['Para onde vai', 'o <em>cocô</em> dos', '<em>astronautas</em>?'];

// Legendas: blocos curtos (1–3 palavras) com o tempo de cada palavra.
export const CAPTIONS = [];
for (let p = 1; p < PH.length; p++) {
  const timed = WORDS.filter((x) => x.p === p).map((x) => ({ w: x.w, a: Math.max(PH[p].a - 0.06, x.a - 0.06), b: x.b }));
  let cur = [];
  const flush = () => { if (cur.length) { CAPTIONS.push({ a: cur[0].a, b: cur[cur.length - 1].b, words: cur }); cur = []; } };
  for (const x of timed) {
    const len = cur.reduce((s, y) => s + y.w.length + 1, 0);
    if (cur.length >= 3 || (cur.length && len + x.w.length > 15)) flush();
    cur.push(x);
    if (/[,.:?…]$/.test(x.w)) flush();
  }
  flush();
}
CAPTIONS.forEach((c, i) => { const next = CAPTIONS[i + 1]; c.end = Math.min(c.b + 0.35, next ? next.a : c.b + 0.35); if (next && next.a - c.b < 0.5) c.end = next.a; });
