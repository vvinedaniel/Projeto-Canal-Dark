// DIREÇÃO — trilho da câmera e rótulos (só o integrador edita este arquivo).
// CAM: quadros-chave { t, p: posição, l: alvo, fov }. LABELS: { id, text, p, a, b, o }.
// Composição 9:16: marca no topo (0–8%), selo de tempo em y ≈ 180 px, assunto entre y 12–62%, legendas em y 1258–1480,
// selo didático em y ≈ 1520, interface do TikTok nos 14% de baixo e 12% à direita.
// Altura visível ≈ 0,73 · distância (fov 40); largura ≈ 0,41 · distância.
import { ZF, HERO_PILE as HP, SPT, DEMO, TOWER, RAFT, PILE } from './layout.js';

const B1 = SPT.holes[0];
const hx = HP.x;

export const CAM = [
  // 1 prédio pronto (gancho): torre inteira em contra-plongée, câmera subindo; setas de peso descem do topo
  { t: 0.0, p: [62, 18, 96], l: [0, 78, 0], fov: 46 },
  { t: 3.2, p: [50, 30, 92], l: [0, 40, 2], fov: 44 },
  // 2 revelação subterrânea: desce pela fachada e atravessa o chão até o corte da fundação
  { t: 5.0, p: [34, 2, 84], l: [0, -16, 4], fov: 42 },
  { t: 7.6, p: [22, -24, 98], l: [0, -28, 0], fov: 40 },
  // 3 simulação hipotética: prédio genérico em sapatas (esquerda) × radier estaqueado (direita, firme)
  { t: 9.2, p: [-30, 4, 112], l: [-36, -8, 0], fov: 40 },
  { t: 10.8, p: [-28, 8, 118], l: [-32, -6, 0], fov: 40 },
  // 4 rebobina até o lote vazio (vista alta)
  { t: 12.4, p: [6, 86, 104], l: [-4, -2, -8], fov: 42 },
  // 5 sondagem chega
  { t: 14.8, p: [-4, 34, 66], l: [-18, 0, 2], fov: 40 },
  { t: 17.4, p: [-10, 14, 46], l: [-23, 0, ZF - 4], fov: 40 },
  // 6 SPT: martelo, hastes e amostrador descendo no corte do furo 1; amostras nas caixas
  { t: 19.2, p: [-13, 2, 40], l: [-24, -6, ZF], fov: 40 },
  { t: 21.4, p: [-10, -24, 58], l: [-24, -32, ZF], fov: 42 },
  { t: 23.2, p: [-12, -16, 74], l: [-22, -28, ZF], fov: 42 },
  // 7 camadas do solo + perfil de resistência
  { t: 25.6, p: [-8, -22, 106], l: [-14, -32, 0], fov: 40 },
  { t: 28.3, p: [-4, -16, 108], l: [-10, -28, 0], fov: 40 },
  // 8 preparação: parede diafragma e escavação com poeira (vista alta da cava)
  { t: 29.6, p: [36, 52, 80], l: [0, -4, -2], fov: 42 },
  { t: 31.6, p: [32, 40, 72], l: [2, -8, -2], fov: 42 },
  // 9 perfuratriz desce e posiciona a camisa
  { t: 33.4, p: [26, 6, 52], l: [hx, -8, ZF - 3], fov: 40 },
  // 10 perfuração sob fluido (segue o furo no corte)
  { t: 35.2, p: [17, -14, 42], l: [hx, -20, ZF], fov: 40 },
  { t: 38.4, p: [18, -28, 54], l: [hx, -30, ZF], fov: 40 },
  // 11 gaiola içada pelo guindaste de esteira e descida no furo
  { t: 40.4, p: [30, 12, 66], l: [4, 0, 6], fov: 42 },
  { t: 43.0, p: [22, -6, 54], l: [hx, -14, ZF], fov: 40 },
  // 12 concretagem submersa (tremonha), concreto sobe e expulsa o fluido
  { t: 44.6, p: [18, -22, 50], l: [hx, -26, ZF], fov: 40 },
  // 13 time-lapse das outras estacas (raio-x do solo)
  { t: 46.8, p: [30, -8, 118], l: [0, -28, 0], fov: 40 },
  // 15 cargas numa estaca: ponta e atrito lateral
  { t: 49.4, p: [24, -24, 54], l: [hx, -27, ZF], fov: 40 },
  { t: 54.4, p: [16, -36, 38], l: [hx, -38, ZF], fov: 40 },
  { t: 58.0, p: [24, -26, 56], l: [hx, -28, ZF], fov: 40 },
  // 14 radier: lastro, malhas, arranques, concretagem com bomba-lança, cura
  { t: 60.8, p: [30, 30, 70], l: [0, -12, 0], fov: 42 },
  { t: 62.8, p: [14, -3, 40], l: [2, -12, 6], fov: 40 },
  { t: 65.6, p: [36, 20, 62], l: [6, -11, 2], fov: 42 },
  // 14b radier distribui (corte da frente com raio-x)
  { t: 68.6, p: [2, -12, 96], l: [0, -24, 0], fov: 40 },
  // 16 grua e núcleo
  { t: 71.6, p: [54, 18, 92], l: [4, 10, 0], fov: 42 },
  // 17–18 pilares, vigas, lajes; núcleo à frente; grua içando
  { t: 75.0, p: [40, 26, 58], l: [0, 18, 0], fov: 42 },
  { t: 79.2, p: [42, 44, 62], l: [0, 32, 0], fov: 42 },
  // 19 andares crescendo (time-lapse, plano geral)
  { t: 83.4, p: [150, 54, 230], l: [0, 72, 0], fov: 40 },
  // 20 vento
  { t: 86.8, p: [-150, 82, 214], l: [0, 78, 0], fov: 40 },
  // 21 oscilação controlada (frente, prédio inteiro)
  { t: 90.4, p: [0, 70, 262], l: [0, 70, 0], fov: 40 },
  { t: 94.6, p: [24, 66, 254], l: [0, 66, 0], fov: 40 },
  // recalque: corte da fundação com pinos e leitura
  { t: 97.4, p: [30, -2, 92], l: [0, -16, 2], fov: 40 },
  { t: 101.8, p: [24, -6, 84], l: [0, -18, 2], fov: 40 },
  { t: 105.4, p: [40, 10, 100], l: [0, -6, 0], fov: 42 },
  // 22–23 pronto: grua desmontada, fachada completa, luzes (órbita dourada)
  { t: 108.4, p: [140, 96, 190], l: [0, 70, 0], fov: 40 },
  { t: 112.6, p: [-36, 150, 60], l: [0, 140, 0], fov: 40 },
  // 24 do topo à fundação: desce pela fachada, atravessa pavimentos, subsolo, radier, estacas, plano geral em corte
  { t: 114.6, p: [26, 86, 44], l: [0, 78, 4], fov: 40 },
  { t: 116.4, p: [26, 8, 46], l: [0, -4, 6], fov: 40 },
  { t: 118.0, p: [26, -22, 72], l: [0, -26, 0], fov: 40 },
  { t: 121.0, p: [0, 44, 330], l: [0, 36, 0], fov: 42 }
];

const pt = (x, y, z = ZF) => [x, y, z];
export const LABELS = [
  // gancho / revelação
  { id: 'radierH', text: 'Radier', p: [0, RAFT.top, ZF], a: 6.0, b: 8.0, o: { cls: 'accent' } },
  { id: 'estacasH', text: 'Estacas', p: pt(-11.25, -32), a: 6.5, b: 8.0, o: { cls: 'accent' } },
  // simulação hipotética
  { id: 'sapata', text: 'Sapatas rasas na argila mole', p: [DEMO.x, DEMO.footY, ZF], a: 8.6, b: 10.6, o: { cls: 'warn' } },
  { id: 'estaq', text: 'Radier estaqueado', p: [-14, -11, ZF], a: 9.2, b: 10.6, o: { cls: 'good' } },
  // sondagem
  { id: 'spt', text: 'Sondagem (SPT)', p: [B1.x, 7, B1.z], a: 15.4, b: 17.6, o: { cls: 'accent' } },
  { id: 'martelo', text: 'Martelo de 65 kg', p: [B1.x, 4, B1.z], a: 18.4, b: 20.2, o: { cls: 'plain' } },
  { id: 'amostra', text: 'Amostra do solo', p: [B1.x, -14, B1.z], a: 20.0, b: 21.6, o: { cls: 'plain' } },
  { id: 'rocha', text: 'Rocha (ensaio rotativo)', p: [B1.x, -58, B1.z], a: 21.6, b: 23.3, o: { cls: 'plain' } },
  // camadas (no máximo duas ao mesmo tempo)
  { id: 'l1', text: 'Aterro', p: pt(-52, -1), a: 23.9, b: 25.0, o: { cls: 'plain', stem: 30 } },
  { id: 'l2', text: 'Argila mole', p: pt(-48, -5.5), a: 24.4, b: 25.5, o: { cls: 'plain', stem: 30 } },
  { id: 'l3', text: 'Areia compacta', p: pt(-52, -14.5), a: 25.0, b: 26.1, o: { cls: 'plain', stem: 30 } },
  { id: 'l4', text: 'Argila rija', p: pt(-48, -27), a: 25.5, b: 26.6, o: { cls: 'plain', stem: 30 } },
  { id: 'l5', text: 'Solo residual', p: pt(-52, -45), a: 26.1, b: 27.3, o: { cls: 'plain', stem: 30 } },
  { id: 'l6', text: 'Rocha', p: pt(-48, -63), a: 26.6, b: 27.8, o: { cls: 'plain', stem: 30 } },
  { id: 'resist', text: 'Resistência medida', p: pt(B1.x + 5, -20), a: 27.4, b: 28.6, o: { cls: 'accent' } },
  // preparação
  { id: 'dwall', text: 'Parede diafragma', p: [-19, -4, ZF - 2], a: 29.3, b: 31.0, o: { cls: 'accent' } },
  { id: 'cava', text: 'Escavação', p: [6, -8, 0], a: 30.6, b: 31.9, o: { cls: 'plain' } },
  // estaca da frente
  { id: 'perf', text: 'Perfuratriz', p: [hx, 14, ZF - 4], a: 32.6, b: 34.2, o: { cls: 'accent' } },
  { id: 'camisa', text: 'Camisa metálica', p: pt(hx, -12), a: 33.8, b: 35.2, o: { cls: 'plain' } },
  { id: 'kelly', text: 'Barra kelly', p: pt(hx, -6), a: 35.0, b: 36.6, o: { cls: 'plain' } },
  { id: 'fluido', text: 'Fluido estabilizante', p: pt(hx, -24), a: 35.8, b: 38.6, o: { cls: 'accent' } },
  { id: 'gaiola', text: 'Armadura de aço', p: [hx, 4, ZF - 6], a: 39.6, b: 42.6, o: { cls: 'accent' } },
  { id: 'tremonha', text: 'Tubo tremonha', p: pt(hx, -16), a: 43.2, b: 44.6, o: { cls: 'plain' } },
  { id: 'sobe', text: 'Concreto sobe e expulsa o fluido', p: pt(hx, -30), a: 43.9, b: 45.4, o: { cls: 'accent' } },
  { id: 'estacas', text: 'Estacas', p: pt(-11.25, -30), a: 45.8, b: 47.4, o: { cls: 'accent' } },
  // cargas
  { id: 'ponta', text: 'Resistência de ponta', p: pt(hx, HP.tip - 0.5), a: 53.8, b: 59.6, o: { cls: 'accent', dx: -150 } },
  { id: 'lateral', text: 'Atrito lateral', p: pt(hx + 1, -24), a: 57.0, b: 59.6, o: { cls: 'plain', dx: 120 } },
  // radier
  { id: 'magro', text: 'Concreto magro', p: [0, RAFT.lean, 6], a: 60.0, b: 61.0, o: { cls: 'plain' } },
  { id: 'malhas', text: 'Duas malhas de aço', p: [2, -11.5, 8], a: 61.2, b: 63.4, o: { cls: 'accent' } },
  { id: 'arranq', text: 'Arranques dos pilares', p: [7.5, -8.5, 7.5], a: 63.6, b: 64.6, o: { cls: 'plain' } },
  { id: 'bomba', text: 'Bomba-lança', p: [24, 12, 9], a: 64.4, b: 65.8, o: { cls: 'plain' } },
  { id: 'radier', text: 'Radier', p: [0, -10.5, ZF], a: 65.8, b: 67.4, o: { cls: 'accent' } },
  { id: 'dEst', text: 'Estacas', p: pt(-11.25, -30), a: 67.6, b: 70.2, o: { cls: 'accent' } },
  { id: 'dSolo', text: 'Contato radier–solo', p: pt(13, -13.4), a: 68.6, b: 70.2, o: { cls: 'good' } },
  // estrutura
  { id: 'grua', text: 'Grua', p: [24.5, 40, -6], a: 71.0, b: 72.8, o: { cls: 'accent' } },
  { id: 'guind', text: 'Grua içando materiais', p: [12, 30, -6], a: 73.4, b: 75.2, o: { cls: 'plain' } },
  { id: 'pilar', text: 'Pilares', p: [15, 12, 15], a: 75.5, b: 76.6, o: { cls: 'plain' } },
  { id: 'viga', text: 'Vigas', p: [7.5, 18, 15], a: 76.1, b: 77.0, o: { cls: 'plain' } },
  { id: 'laje', text: 'Lajes', p: [-7.5, 20, 15], a: 76.7, b: 77.8, o: { cls: 'plain' } },
  { id: 'nucleo', text: 'Núcleo', p: [0, 36, 6], a: 77.3, b: 79.4, o: { cls: 'accent' } },
  // vento e oscilação
  { id: 'vento', text: 'Vento', p: [-40, 120, 0], a: 85.4, b: 87.6, o: { cls: 'accent' } },
  { id: 'alto', text: 'Mais forte no alto', p: [-24, 140, 0], a: 86.0, b: 87.8, o: { cls: 'plain' } },
  { id: 'resiste', text: 'Núcleo e pilares resistem', p: [0, 60, 15], a: 90.2, b: 92.6, o: { cls: 'good' } },
  // recalque
  { id: 'pino', text: 'Pino de recalque', p: [14, 0.6, ZF - 0.5], a: 96.6, b: 98.4, o: { cls: 'plain' } },
  { id: 'leitura', text: 'Leitura topográfica', p: [26, 1.6, 12], a: 98.6, b: 100.8, o: { cls: 'accent' } },
  { id: 'limite', text: 'Dentro do limite de projeto', p: [22, 4, ZF], a: 102.0, b: 105.4, o: { cls: 'good' } },
  // final
  { id: 'radierF', text: 'Radier', p: [0, RAFT.top, ZF], a: 117.4, b: 119.9, o: { cls: 'accent' } },
  { id: 'estacasF', text: 'Estacas', p: pt(-11.25, -34), a: 117.9, b: 119.9, o: { cls: 'accent' } }
];
void TOWER; void PILE;
