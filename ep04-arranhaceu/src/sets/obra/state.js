// ESTADO DA OBRA — a única fonte de "o que está construído", "o que está funcionando" e "o que a didática mostra".
// state(t) é FUNÇÃO PURA de t. Os módulos leem S e NÃO inventam tempos de obra: sub-fases saem de S.build.x
// (ex.: estaca da frente: S.hero.drill 0..1 = profundidade). Use t só para movimento contínuo (giro do kelly, tambor
// da betoneira, rodas, poeira, partículas, setas, vento).

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const lin = (a, b, x) => clamp01((x - a) / (b - a));
const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
export const pulse = (t, a, b, fi = 0.3, fo = 0.3) => ss(a, a + fi, t) * (1 - ss(b - fo, b, t));
/** curva por quadros-chave [[t, v], ...] com transição suave entre chaves */
export function keys(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { const [a, va] = K[i], [b, vb] = K[i + 1]; return va + (vb - va) * ss(a, b, t); }
  return K[K.length - 1][1];
}
/** igual a keys, mas linear entre chaves (para contagens que não devem "parar" em cada chave) */
export function lkeys(K, t) {
  if (t <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) if (t <= K[i + 1][0]) { const [a, va] = K[i], [b, vb] = K[i + 1]; return va + (vb - va) * lin(a, b, t); }
  return K[K.length - 1][1];
}
export { clamp01, ss, lin, io };

/* ---------- relógio da história ----------
   0 – 10,8 s: o PRESENTE — arranha-céu pronto (gancho, revelação da fundação, simulação hipotética ao lado).
   10,8 – 12,4 s: REBOBINA — st volta de PRESENT a 12,4: a obra se desfaz em ordem inversa (fachada, andares, núcleo,
   radier, estacas, cava) até sobrar o LOTE VAZIO com mato. 12,4 s em diante: st = t (cada etapa quando a narração chega). */
export const PRESENT = 200, REWIND = [10.8, 12.4];
export function storyTime(t) {
  if (t < REWIND[0]) return PRESENT;
  if (t < REWIND[1]) return PRESENT + (REWIND[1] - PRESENT) * io(lin(REWIND[0], REWIND[1], t));
  return t;
}

/** progresso das obras (0 = nada, 1 = pronto), em tempo da história st */
export function builds(st) {
  return {
    // sondagem (S.sond tem as sub-fases)
    sondRig: lin(13.4, 17.4, st),        // .0–.45 caminhão chega e manobra · .45–1 tripé/torre montado no furo 1
    sondGone: lin(28.0, 29.0, st),       // equipamento de sondagem sai do lote
    // preparação
    clear: lin(28.6, 29.4, st),          // limpeza do lote (mato some, tapume completo, portão)
    dwall: lin(28.7, 30.8, st),          // parede diafragma, painel a painel (guia → escavação sob lama → armadura → concreto)
    excav: lin(29.6, 31.9, st),          // escavação da cava: profundidade = excav · (0 − PIT.bottom) (o terreno lê isto)
    lean0: lin(31.6, 32.1, st),          // regularização do fundo da cava (brita / plataforma de trabalho)
    // estacas
    rigIn: lin(32.2, 33.4, st),          // perfuratriz desce a rampa e posiciona o mastro no furo da estaca da frente
    piles: lin(45.0, 47.0, st),          // time-lapse das outras 63 estacas (PILE_ORDER: estaca k pronta quando piles > k/63)
    arras: lin(46.3, 47.4, st),          // arrasamento: corte do concreto excedente, esperas à mostra
    rigOut: lin(46.9, 47.6, st),         // perfuratriz e guindaste de esteira saem
    // radier
    raftLean: lin(59.9, 60.6, st),       // concreto magro (lastro) sobre o fundo e as cabeças
    raftBot: lin(60.6, 62.2, st),        // malha inferior (barras numa direção, depois na outra) + espaçadores/caranguejos
    raftTop: lin(62.2, 63.6, st),        // malha superior
    raftStart: lin(63.6, 64.2, st),      // arranques do núcleo e dos pilares
    raftPour: lin(64.2, 66.2, st),       // concretagem por camadas (frente de concreto avançando), bomba-lança + betoneiras
    raftCure: lin(66.2, 67.4, st),       // cura úmida (lâmina d'água / mantas), brilho de molhado
    // estrutura
    crane: lin(69.4, 71.0, st),          // grua montada (base, mastro em seções, giratória, lança, contralança, lastro)
    basement: lin(70.5, 72.6, st),       // pilares e lajes do subsolo (B2→B1→térreo), escadas
    floors: lkeys([[71.6, 0], [73.0, 1], [79.5, 6], [83.0, 30], [84.6, 40]], st),   // nº de LAJES prontas (0..40), com fração
    core: lkeys([[72.0, 0], [72.9, 3], [79.5, 10], [83.0, 34], [84.4, 41]], st),    // nº de pavimentos do núcleo (à frente das lajes)
    cols: lkeys([[71.2, 0], [72.8, 2], [79.5, 7], [83.0, 31], [84.6, 40]], st),     // pilares (um pavimento à frente da laje)
    crown: lin(84.2, 86.0, st),          // coroamento, casa de máquinas, para-raios
    facade: lkeys([[79.6, 0], [82.0, 3], [84.6, 16], [96.0, 33], [107.6, 40]], st), // pavimentos com fachada de vidro
    craneOff: lin(106.0, 110.0, st),     // desmontagem da grua (lança, contralança, mastro de cima para baixo)
    finish: lin(108.0, 111.0, st),       // acabamento do térreo: marquise, calçada nova, paisagismo, tapume retirado
    lights: lin(108.8, 112.0, st)        // luzes acesas nas janelas e na rua (entardecer)
  };
}

/** estaca da frente, em tempo real (close no corte): sub-fases 0..1 */
export function hero(st) {
  return {
    casing: lin(33.4, 34.3, st),         // camisa-guia metálica cravada/girada no topo do furo
    drill: lin(34.3, 38.5, st),          // profundidade do furo 0..1 (até a ponta da estaca); o fluido acompanha
    clean: lin(38.5, 39.0, st),          // limpeza do fundo / troca do fluido
    cageLift: lin(39.0, 41.0, st),       // guindaste de esteira ergue a gaiola na vertical
    cageDown: lin(41.0, 43.3, st),       // gaiola desce no furo cheio de fluido
    tremie: lin(43.3, 43.7, st),         // tubo tremonha montado até o fundo, funil no topo
    pour: lin(43.6, 45.0, st),           // concreto sobe de baixo para cima e expulsa o fluido (recolhido)
    casingOut: lin(45.0, 45.5, st)       // camisa retirada
  };
}

/** sondagem: sub-fases 0..1 */
export function sond(st) {
  return {
    spt1: lin(17.9, 21.6, st),           // furo 1 (na face): profundidade 0..1 até SPT.holes[0].rotary; golpes do martelo
    rotary: lin(21.0, 21.9, st),         // trecho rotativo na rocha (só no furo 1)
    spt23: lin(21.4, 23.3, st),          // furos 2 e 3 em time-lapse
    samples: lin(19.6, 23.3, st),        // amostras saindo do amostrador e indo para as caixas
    layers: lin(23.8, 26.4, st),         // camadas do corte acendem uma a uma, com nome
    profile: lin(25.4, 27.8, st)         // perfil de resistência (barras sem número) ao lado do furo 1
  };
}

/* ---------- estado completo em t ---------- */
export function state(t) {
  const st = storyTime(t);
  const present = t < REWIND[0];
  const S = { t, st, present, build: builds(st), hero: hero(st), sond: sond(st) };
  S.rewind = pulse(t, REWIND[0] - 0.1, REWIND[1] + 0.15, 0.15, 0.25);   // efeito de rebobinar (overlay)

  // ---- didática ----
  // raio-x do solo (faces do bloco e topo do lote translúcidos: vê-se o feixe de estacas inteiro e o radier)
  S.xray = keys([[0, 0], [3.4, 0], [4.6, 0.92], [10.4, 0.92], [11.2, 0], [44.6, 0], [45.4, 0.85], [47.4, 0.85], [48.2, 0],
    [66.6, 0], [67.2, 0.85], [70.0, 0.85], [70.8, 0], [95.0, 0], [95.8, 0.8], [105.4, 0.8], [106.2, 0], [114.4, 0], [116.0, 0.95]], t);
  // janela circular de raio-x no chão ao redor da torre (ref. 17): raio relativo 0..1
  S.window = keys([[0, 0], [3.2, 0], [4.4, 1], [10.4, 1], [11.0, 0], [115.6, 0], [117.0, 1]], t);
  // estacas "acendendo" (contorno luminoso nas armaduras) de cima para baixo: 0..1 = frente de luz descendo
  S.glow = keys([[0, 0], [4.2, 0], [7.6, 1], [10.4, 1], [11.0, 0], [45.6, 0], [47.0, 1], [47.6, 0], [116.0, 0], [118.6, 1]], t);
  // setas de peso descendo do topo pela estrutura até a fundação
  S.weight = pulse(t, 0.6, 5.8, 0.4, 0.6) + pulse(t, 113.4, 121, 0.6, 0.1);
  // simulação hipotética: prédio genérico em sapatas sobre argila mole recalca desigual e inclina (sem desabar)
  S.demo = { a: pulse(t, 8.1, 11.0, 0.3, 0.4), k: ss(8.5, 10.4, t) * (1 - ss(10.8, 11.6, t)) };
  // cargas numa estaca (close): parte pela PONTA (fala em 53,65) e parte pelo ATRITO LATERAL (fala em 58,2)
  S.load = { a: pulse(t, 47.6, 59.7, 0.5, 0.4), down: ss(48.2, 50.2, t), tip: ss(52.9, 53.9, t), side: ss(56.3, 57.6, t), both: ss(58.6, 59.3, t) };
  // radier distribui: setas entram no radier e se espalham para as estacas e direto para o solo (contribuição do radier)
  S.dist = { a: pulse(t, 66.8, 70.4, 0.4, 0.4), spread: ss(67.0, 68.8, t), soil: ss(68.4, 69.4, t) };
  // vento: linhas de escoamento, maiores no alto; setas de carga lateral na fachada
  S.wind = { a: pulse(t, 83.6, 94.9, 0.6, 0.5), gust: ss(84.4, 86.8, t) };
  // oscilação controlada (MOVIMENTO EXAGERADO PARA VISUALIZAÇÃO): deslocamento do topo, em metros na maquete
  S.sway = { a: pulse(t, 87.8, 95.0, 0.6, 0.7), top: 0 };
  S.sway.top = S.sway.a * 4.5 * Math.sin((t - 87.8) * 1.6) * (0.65 + 0.35 * Math.sin((t - 87.8) * 0.37));
  // recalque (EXAGERADO): o conjunto torre+radier+estacas desce um pouco e para; pinos lidos; faixa "limite de projeto"
  S.settle = { a: pulse(t, 95.0, 105.8, 0.5, 0.5), dy: -0.9 * keys([[95.6, 0], [100.8, 1]], t) * (1 - ss(105.8, 106.8, t)),
    pins: ss(96.2, 97.0, t), read: ss(98.2, 99.4, t), limit: ss(101.4, 102.4, t) };
  // presente: tudo pronto e funcionando
  if (present) { S.settle.dy = 0; }
  // selos didáticos e passagens de tempo (o integrador desenha; módulos não precisam ler)
  return S;
}

/** Deslocamento horizontal (x, m) de um ponto da torre na altura y por causa da oscilação didática. Use em torre,
    fachada e vento para que tudo se mova junto. Flexão de balanço (cúbica), base fixa no radier. */
export function swayDx(S, y, H = 150) { const u = clamp01((y + 10) / (H + 10)); return S.sway.top * (1.5 * u * u - 0.5 * u * u * u); }
/** rotação (rad, em torno de z) de uma laje na altura y — acompanha a inclinação da linha elástica */
export function swayRot(S, y, H = 150) { const u = clamp01((y + 10) / (H + 10)); return -S.sway.top * (3 * u - 1.5 * u * u) / (H + 10); }

/** passagens de tempo (selos no alto da tela) e selos didáticos — janelas fixas (o integrador lê) */
export const BADGES = [
  { text: 'Dias depois', a: 21.3, b: 23.0 },
  { text: 'Semanas depois', a: 29.0, b: 31.6 },
  { text: 'Dias depois', a: 45.0, b: 46.9 },
  { text: 'Semanas depois', a: 60.6, b: 63.4 },
  { text: 'Meses depois', a: 79.9, b: 83.6 },
  { text: 'Meses depois', a: 105.9, b: 108.6 }
];
export const SEALS = [
  { text: 'Cenário hipotético ilustrativo — inclinação exagerada', a: 8.2, b: 10.9 },
  { text: 'Representação didática', a: 48.0, b: 59.6 },
  { text: 'Representação didática', a: 66.9, b: 70.2 },
  { text: 'Movimento exagerado para visualização', a: 87.9, b: 94.9 },
  { text: 'Deslocamento exagerado para visualização', a: 95.6, b: 105.6 },
  { text: 'Edifício e fundação fictícios', a: 106.2, b: 112.4 },
  { text: 'Dimensões ilustrativas — não é um projeto estrutural', a: 113.2, b: 119.9 }
];
