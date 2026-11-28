// LAYOUT — cotas da maquete única do Ep. 04 (metros; chão da rua em y = 0; +y para cima; a câmera olha de +z).
// Edifício e fundação FICTÍCIOS: ordens de grandeza típicas (docs/CIENCIA.md), nada copiado de prédio real e
// NENHUMA destas cotas aparece na tela. Só o integrador muda este arquivo (peça no relatório).
//
//      vista de cima (x →, z ↓ em direção à câmera)
//
//   z=-80 ┌──────────────────────────── cidade ──────────────────────────────┐
//         │  quadras / prédios baixos      rua de trás (z −30…−42)            │
//   z=-30 │        ┌──────────────── lote (tapume) ────────────────┐          │
//         │  rua   │  central de lama   ┌─ parede diafragma ─┐ grua │  rua     │
//         │ x−30…  │  sondagem 1 (face) │   cava / radier    │      │  x30…42  │
//         │  −42   │  bomba estacionária│   torre 30×30      │ cont.│          │
//   z=ZF  └────────┴────────────────────┴────── FACE DE CORTE (z = ZF) ────────┘ → estúdio (câmera)
//
// A FACE DE CORTE (plano z = ZF) passa pelo EIXO da fileira da frente de estacas: elas aparecem em meia seção,
// com a armadura à mostra; o radier, o subsolo e as camadas do solo também. A cava é aberta para a câmera.

export const ZF = 15.75;                       // plano da face de corte (= eixo da fileira de estacas da frente)

/* ---------- bloco da maquete ---------- */
export const BLOCK = { x0: -70, x1: 70, z0: -80, z1: ZF, bottom: -72 };

/* ---------- solo (camadas horizontais, levemente onduladas pelo dono do terreno; topo e base de cada uma) ----------
   Perfil FICTÍCIO e didático. A resistência NÃO cresce sempre com a profundidade: a areia compacta é mais resistente
   que o topo da argila rija abaixo dela (perfil do SPT não monotônico, ver SPT.profile). A rocha só aparece abaixo
   das pontas das estacas e só é alcançada pela sondagem (ensaio rotativo no fim). */
export const LAYERS = [
  { id: 'aterro', name: 'Aterro', top: 0, bot: -2, color: '#7b6a58' },
  { id: 'argilaMole', name: 'Argila mole', top: -2, bot: -9, color: '#5d6a63' },
  { id: 'areia', name: 'Areia compacta', top: -9, bot: -20, color: '#c9a46c' },
  { id: 'argilaRija', name: 'Argila rija', top: -20, bot: -34, color: '#8a5a44' },
  { id: 'residual', name: 'Solo residual', top: -34, bot: -56, color: '#a8683f' },
  { id: 'rocha', name: 'Rocha', top: -56, bot: -72, color: '#6f7378' }
];
export const NA = -6.5;                        // nível d'água do lençol (linha tracejada azul na face, quando mostrada)
export const layerAt = (y) => LAYERS.find((l) => y <= l.top && y > l.bot) || LAYERS[LAYERS.length - 1];

/* ---------- lote, ruas e cidade ---------- */
export const LOT = { x0: -30, x1: 30, z0: -30, z1: ZF, gate: { x: 0, z: -30, w: 10 } };   // canteiro cercado por tapume
export const STREETS = [                       // faixas de rua (asfalto) com calçadas de 3 m de cada lado (dono: cidade)
  { id: 'tras', x0: -70, x1: 70, z0: -42, z1: -33 },
  { id: 'esq', x0: -42, x1: -33, z0: -80, z1: ZF },
  { id: 'dir', x0: 33, x1: 42, z0: -80, z1: ZF }
];
export const SIDEWALK = 3;
export const CITY = {                          // quadras onde o módulo cidade distribui prédios (baixos e médios: 2–18 pav.)
  blocks: [
    { x0: -70, x1: -45, z0: -30, z1: ZF },     // à esquerda (contém o prédio da simulação hipotética, na face)
    { x0: 45, x1: 70, z0: -30, z1: ZF },
    { x0: -70, x1: -45, z0: -80, z1: -45 }, { x0: -30, x1: 30, z0: -80, z1: -45 }, { x0: 45, x1: 70, z0: -80, z1: -45 }
  ],
  maxFloors: 18                                // vizinhos bem mais baixos: o arranha-céu precisa parecer gigantesco
};
/** Prédio GENÉRICO da simulação hipotética (8–10 pav.) sobre SAPATAS RASAS na argila mole, cortado pela face.
    Só ele recalca/inclina, e só na janela S.demo (rebobina sozinho). */
export const DEMO = { x: -57.5, z: ZF - 7, w: 14, d: 14, floors: 9, floorH: 3.2, footY: -2.6, footSize: 2.6 };

/* ---------- sondagem (SPT) ---------- */
export const SPT = {
  holes: [
    { id: 1, x: -24, z: ZF, depth: -61, rotary: -56 },   // NA FACE: meia seção do furo e do amostrador; rotativa na rocha
    { id: 2, x: 10, z: -10, depth: -50 },
    { id: 3, x: -8, z: 4, depth: -50 }
  ],
  hammerKg: 65, dropCm: 75, everyM: 1, lastCm: 30,        // únicos números de ensaio que podem aparecer na tela
  /** resistência relativa 0..1 por profundidade (barras sem números): NÃO monotônica de propósito */
  profile: [[-1, 0.18], [-3, 0.07], [-6, 0.08], [-9, 0.12], [-11, 0.45], [-15, 0.62], [-19, 0.66], [-21, 0.36],
    [-26, 0.42], [-31, 0.5], [-35, 0.58], [-41, 0.7], [-47, 0.78], [-53, 0.86], [-56, 1]]
};

/* ---------- cava, contenção e escavação ---------- */
export const PIT = { x0: -19, x1: 19, z0: -19, z1: ZF, bottom: -13.5 };   // aberta para a face (sem parede na frente)
export const DWALL = { t: 0.8, bottom: -22, panel: 6.0 };               // parede diafragma: espessura, pé, largura do painel
export const RAMP = { x0: 8, x1: 16, z0: -18.2, z1: 10, top: 0 };       // rampa provisória de terra (sugestão; removida no fim)

/* ---------- estacas escavadas (fluido estabilizante) ---------- */
const XS = [-15.75, -11.25, -6.75, -2.25, 2.25, 6.75, 11.25, 15.75];
const ZS = [-15.75, -11.25, -6.75, -2.25, 2.25, 6.75, 11.25, 15.75];
export const PILE = {
  D: 1.4, top: -13.5 + 0.5, cutoff: -13.0,      // cabeça arrasada (fundo do radier), concreto magro em −13,5…−13,0
  overPour: 0.8,                                 // concreto a mais acima da cota, cortado no arrasamento
  casing: 6, cage: { bars: 20, barD: 0.032, spiralPitch: 0.25, cover: 0.075 },
  xs: XS, zs: ZS,
  list: []                                       // preenchida abaixo: { i, ix, iz, x, z, tip, ring, front }
};
// comprimentos variados: mais longas sob o núcleo e no miolo, mais curtas na borda (todas terminam NO SOLO residual)
for (let iz = 0; iz < 8; iz++) for (let ix = 0; ix < 8; ix++) {
  const ring = Math.max(Math.abs(ix - 3.5), Math.abs(iz - 3.5)) - 0.5;   // 0 = miolo (sob o núcleo), 3 = borda
  const tip = [-49, -46, -43.5, -41][ring];
  PILE.list.push({ i: PILE.list.length, ix, iz, x: XS[ix], z: ZS[iz], tip, ring, front: iz === 7 });
}
/** a estaca que é feita "em tempo real" (close da perfuração/armadura/concretagem): fileira da frente, na face */
export const HERO_PILE = PILE.list.find((p) => p.ix === 5 && p.iz === 7);    // x = 6,75, z = ZF
/** ordem de execução das outras estacas no time-lapse (0..1 por estaca): da frente para trás, alternando */
export const PILE_ORDER = PILE.list.filter((p) => p !== HERO_PILE)
  .sort((a, b) => (underRamp(a) - underRamp(b)) || (b.iz - a.iz) || (Math.abs(a.x - HERO_PILE.x) - Math.abs(b.x - HERO_PILE.x)));
// estacas sob a rampa provisória (x 11–19, z até 10) ficam por último no time-lapse
function underRamp(p) { return p.ix >= 6 && p.iz <= 5 ? 1 : 0; }

/* ---------- radier ---------- */
export const RAFT = { x0: -18, x1: 18, z0: -18, z1: ZF, bot: -13.0, top: -10.0, lean: -13.5, cover: 0.075,
  mats: { bot: -12.8, top: -10.2, spacing: 0.3, barD: 0.032 } };

/* ---------- subsolo ---------- */
export const BASEMENT = { levels: [-10.0, -5.0], ground: 0.0 };   // pisos B2 (= topo do radier), B1; laje térrea em 0

/* ---------- torre ---------- */
const FLOORS = 40, LOBBY = 6, STORY = 3.5;
export const TOWER = {
  x0: -15, x1: 15, z0: -15, z1: 15,             // projeção da laje (a fachada fica 0,3 m para fora)
  floors: FLOORS, lobby: LOBBY, story: STORY,
  roof: LOBBY + STORY * (FLOORS - 1),            // 142,5 m: laje de cobertura
  crown: 150,                                    // coroamento / casa de máquinas / para-raios
  slabT: 0.28, facadeOff: 0.3,
  core: { x0: -6, x1: 6, z0: -6, z1: 6, wall: 0.6, top: 148 },     // núcleo de concreto (escadas, elevadores)
  colsX: [-15, -7.5, 0, 7.5, 15], colsZ: [-15, -7.5, 0, 7.5, 15],  // pilares de periferia (no contorno) e internos fora do núcleo
  colSize: (level) => 1.3 - 0.6 * (level / FLOORS)                 // pilar afina com a altura
};
/** cota da laje do pavimento k (0 = térreo, 1 = 1º andar, …, 40 = cobertura) */
export const levelY = (k) => (k <= 0 ? 0 : LOBBY + STORY * (k - 1));

/* ---------- equipamentos de obra (posições de base; donos indicados) ---------- */
export const SITE = {
  towerCrane: { x: 24.5, z: -6, base: 0, jib: 58, counterJib: 18 },     // torre: grua ao lado do edifício, ancorada nas lajes
  hoist: { x: 15.9, z: 4 },                                             // torre: elevador de cremalheira na fachada direita
  statPump: { x: -25, z: -22 },                                         // torre: bomba estacionária (tubulação sobe pelo núcleo)
  boomPump: { x: 24, z: 9 },                                            // radier: caminhão bomba-lança na borda da cava
  slurryPlant: { x: -25, z: -12 },                                      // escavação: central de fluido estabilizante (tanques, desarenador)
  rigPark: { x: -4, z: -12 },                                           // estacas: onde a perfuratriz espera na cava
  crawler: { x: 1, z: 6 },                                              // estacas: guindaste de esteira que iça a gaiola
  offices: { x: 26, z: -25 },                                           // cidade: contêineres do canteiro
  gate: LOT.gate
};

/* ---------- cores de leitura (setas e destaques didáticos) ---------- */
export const COL = {
  load: '#ffcf3a',        // amarelo: carga / peso descendo
  tip: '#ff8a3d',         // laranja: resistência de PONTA
  side: '#4fd6ff',        // ciano: resistência LATERAL (atrito do fuste)
  raft: '#7dff8a',        // verde: contribuição do RADIER (contato radier–solo)
  warn: '#ff5a4e', good: '#57e389',
  slurry: '#8c7a5c', concrete: '#bdb8ad', steel: '#5b5f66', rebar: '#8a4b2a', glassTint: '#9fc3d6',
  xray: '#7fe6ff'
};
