// DIREÇÃO — trilho da câmera e rótulos (só o integrador edita este arquivo).
// CAM: quadros-chave { t, p: posição, l: alvo, fov }. LABELS: { id, text, p, a, b, o }.
// Composição 9:16: marca no topo (0–8%), selo de tempo em y ≈ 180 px, assunto entre y 12–62%, legendas em y 1258–1480,
// selo didático em y ≈ 1520, interface do TikTok nos 14% de baixo e 12% à direita.
// Altura visível ≈ 0,73 · distância (fov 40); largura ≈ 0,41 · distância.
import { ZF, HERO_PILE as HP, SPT, DEMO, TOWER, RAFT, PILE } from './layout.js';

const B1 = SPT.holes[0];
const hx = HP.x;

export const CAM = [
  // 1 prédio pronto (gancho): vidro dourado, contra-plongée
  { t: 0.0, p: [95, 12, 150], l: [0, 64, 0], fov: 46 },
  { t: 1.6, p: [84, 18, 134], l: [0, 58, 0], fov: 46 },
  { t: 3.2, p: [70, 24, 118], l: [0, 46, 0], fov: 46 },
  // 2 revelação: olhando a janela de raio-x de cima e descendo até o corte da fundação
  { t: 5.2, p: [44, 32, 92], l: [0, -12, 0], fov: 42 },
  { t: 7.6, p: [22, -24, 98], l: [0, -28, 0], fov: 40 },
  // 3 simulação hipotética: prédio genérico inteiro inclinando × radier estaqueado firme
  { t: 9.2, p: [-40, 10, 165], l: [-40, -2, 0], fov: 40 },
  { t: 10.8, p: [-37, 12, 166], l: [-38, -2, 0], fov: 40 },
  // 4 rebobina até o lote vazio
  { t: 12.4, p: [6, 86, 104], l: [-4, -2, -8], fov: 42 },
  // 5–6 sondagem
  { t: 14.8, p: [-4, 34, 66], l: [-18, 0, 2], fov: 40 },
  { t: 16.2, p: [-10, 9, 40], l: [-21, 1.5, 10], fov: 40 },
  { t: 18.6, p: [-15.5, 2.5, 31], l: [-22.5, 0.8, 14], fov: 40 },
  { t: 20.0, p: [-17, -6, 33], l: [-23.3, -7.5, ZF], fov: 40 },
  { t: 21.0, p: [-17.5, -44, 32], l: [-23.5, -49, ZF], fov: 40 },
  { t: 21.8, p: [-19.5, -53, 27], l: [-23.8, -57, ZF], fov: 38 },
  { t: 23.0, p: [-6, 22, 42], l: [-11, 0, 1], fov: 42 },
  // 7 camadas + perfil de resistência
  { t: 25.6, p: [-8, -22, 106], l: [-14, -32, 0], fov: 40 },
  { t: 27.4, p: [-10, -24, 92], l: [-17, -30, 0], fov: 40 },
  // 8 parede diafragma e escavação
  { t: 28.9, p: [-12, 12, 56], l: [-19, -1, 4], fov: 42 },
  { t: 29.6, p: [-6, 16, 57], l: [-17, -2, 3], fov: 42 },
  { t: 30.1, p: [10, 34, 64], l: [-8, -3, -3], fov: 42 },
  { t: 30.8, p: [8, 62, 58], l: [0, -9, -2], fov: 42 },
  { t: 31.6, p: [14, 56, 60], l: [2, -8, -3], fov: 42 },
  { t: 32.2, p: [26, 40, 58], l: [6, -9, -4], fov: 42 },
  // 9–12 estaca da frente
  { t: 33.0, p: [28, 2, 46], l: [8, -9, 6], fov: 42 },
  { t: 34.0, p: [24, -2, 42], l: [7, -9, 11], fov: 40 },
  { t: 35.4, p: [17, -12, 42], l: [hx, -18, 13], fov: 40 },
  { t: 37.4, p: [16, -22, 46], l: [hx, -28, 14], fov: 40 },
  { t: 38.6, p: [18, -14, 52], l: [hx, -20, 12], fov: 40 },
  { t: 39.6, p: [18, 6, 60], l: [-2, 2, 2], fov: 42 },
  { t: 40.8, p: [22, 6, 62], l: [2, 2, 6], fov: 42 },
  { t: 42.4, p: [22, -4, 58], l: [6, -12, 10], fov: 40 },
  { t: 43.8, p: [17, -14, 44], l: [hx, -20, 13], fov: 40 },
  { t: 44.8, p: [14, -24, 40], l: [hx, -28, 14], fov: 40 },
  // 13 time-lapse com raio-x
  { t: 46.4, p: [30, -12, 112], l: [0, -31, 0], fov: 40 },
  // 15 cargas: peso, ponta, atrito
  { t: 47.8, p: [24, -16, 76], l: [hx, -27, 15], fov: 40 },
  { t: 50.6, p: [22, -20, 72], l: [hx, -29, 15], fov: 40 },
  { t: 53.6, p: [16, -37, 52], l: [hx, -41, 15], fov: 40 },
  { t: 55.6, p: [14, -39, 50], l: [hx, -41.5, 15], fov: 40 },
  { t: 57.4, p: [24, -28, 92], l: [hx, -34, 14], fov: 40 },
  { t: 59.4, p: [27, -27, 96], l: [hx, -34, 14], fov: 40 },
  // 14 radier
  { t: 60.8, p: [30, 30, 70], l: [0, -12, 0], fov: 42 },
  { t: 62.8, p: [14, -3, 40], l: [2, -12, 6], fov: 40 },
  { t: 64.6, p: [46, 20, 62], l: [8, -10, 2], fov: 44 },
  { t: 66.3, p: [30, 14, 50], l: [2, -10.5, 4], fov: 42 },
  { t: 68.4, p: [8, -10, 46], l: [4, -15, 2], fov: 40 },
  { t: 70.0, p: [6, -10, 48], l: [3, -15.5, 2], fov: 40 },
  // 16–19 grua, núcleo, andares
  { t: 71.6, p: [54, 22, 80], l: [8, 12, -2], fov: 42 },
  { t: 74.2, p: [44, 30, 52], l: [2, 16, 0], fov: 42 },
  { t: 77.0, p: [36, 34, 44], l: [0, 20, 2], fov: 40 },
  { t: 79.2, p: [46, 48, 58], l: [2, 30, 0], fov: 42 },
  { t: 83.4, p: [150, 54, 230], l: [0, 72, 0], fov: 40 },
  // 20–21 vento e oscilação
  { t: 86.8, p: [-150, 82, 214], l: [0, 78, 0], fov: 40 },
  { t: 90.4, p: [0, 70, 262], l: [0, 70, 0], fov: 40 },
  { t: 94.6, p: [24, 66, 254], l: [0, 66, 0], fov: 40 },
  // recalque
  { t: 96.2, p: [34, -2, 118], l: [4, -18, 4], fov: 40 },
  { t: 98.6, p: [37, 4.5, 42], l: [20, 1.2, 12], fov: 40 },
  { t: 101.6, p: [40, 5, 52], l: [19, 0, 10], fov: 40 },
  { t: 104.8, p: [46, 4, 78], l: [12, -6, 6], fov: 40 },
  // 22–23 grua desmontada, pronto
  { t: 107.0, p: [120, 48, 170], l: [0, 64, 0], fov: 40 },
  { t: 110.0, p: [60, 16, 92], l: [6, 30, 0], fov: 42 },
  { t: 112.2, p: [78, 116, 124], l: [0, 122, 0], fov: 40 },
  // 24 do topo à fundação e plano geral em corte
  { t: 113.4, p: [44, 156, 70], l: [0, 138, 0], fov: 40 },
  { t: 115.0, p: [42, 92, 66], l: [0, 80, 0], fov: 40 },
  { t: 116.4, p: [40, 30, 66], l: [0, 18, 2], fov: 40 },
  { t: 117.6, p: [30, -8, 62], l: [0, -22, 0], fov: 40 },
  { t: 118.4, p: [44, -6, 92], l: [0, -24, 0], fov: 42 },
  { t: 120.0, p: [160, 62, 256], l: [0, 30, 0], fov: 46 },
  { t: 121.0, p: [168, 64, 264], l: [0, 31, 0], fov: 46 }
];

const pt = (x, y, z = ZF) => [x, y, z];
export const LABELS = [
  // gancho / revelação
  { id: 'radierH', text: 'Radier', p: [0, RAFT.top, ZF], a: 6.0, b: 8.0, o: { cls: 'accent' } },
  { id: 'estacasH', text: 'Estacas', p: pt(-11.25, -32), a: 6.5, b: 8.0, o: { cls: 'accent' } },
  // simulação hipotética
  { id: 'sapata', text: 'Sapatas rasas na argila mole', p: [-57.5, -2.6, ZF], a: 8.6, b: 10.6, o: { cls: 'warn' } },
  { id: 'estaq', text: 'Radier estaqueado', p: [-17, -11, ZF], a: 9.2, b: 10.6, o: { cls: 'good' } },
  // sondagem
  { id: 'spt', text: 'Sondagem (SPT)', p: [B1.x, 7, B1.z], a: 15.4, b: 17.6, o: { cls: 'accent', dx: 110 } },
  { id: 'martelo', text: 'Martelo de 65 kg', p: [-24, 2.6, ZF], a: 18.4, b: 20.2, o: { cls: 'plain' } },
  { id: 'amostra', text: 'Amostra do solo', p: [-24, -8, ZF], a: 20.0, b: 21.0, o: { cls: 'plain' } },
  { id: 'rocha', text: 'Rocha (ensaio rotativo)', p: [-24, -58.5, ZF], a: 21.6, b: 22.7, o: { cls: 'plain' } },
  // camadas (no máximo duas ao mesmo tempo)
  { id: 'l1', text: 'Aterro', p: pt(-12, -1), a: 23.9, b: 25.0, o: { cls: 'plain', stem: 30 } },
  { id: 'l2', text: 'Argila mole', p: pt(-6, -5.5), a: 24.4, b: 25.5, o: { cls: 'plain', stem: 30 } },
  { id: 'l3', text: 'Areia compacta', p: pt(-12, -14.5), a: 25.0, b: 26.1, o: { cls: 'plain', stem: 30 } },
  { id: 'l4', text: 'Argila rija', p: pt(-6, -27), a: 25.5, b: 26.6, o: { cls: 'plain', stem: 30 } },
  { id: 'l5', text: 'Solo residual', p: pt(-12, -38), a: 26.1, b: 27.3, o: { cls: 'plain', stem: 30 } },
  { id: 'l6', text: 'Rocha', p: pt(-6, -57), a: 26.6, b: 27.8, o: { cls: 'plain', stem: 30 } },
  { id: 'resist', text: 'Resistência medida', p: pt(B1.x + 5, -20), a: 27.4, b: 28.6, o: { cls: 'accent' } },
  // preparação
  { id: 'dwall', text: 'Parede diafragma', p: [-19.4, -8, ZF], a: 29.0, b: 30.2, o: { cls: 'accent', dx: 120 } },
  { id: 'cava', text: 'Tirantes', p: [4, -7, -18.9], a: 31.2, b: 32.0, o: { cls: 'plain' } },
  // estaca da frente
  { id: 'perf', text: 'Perfuratriz', p: [6.75, 12, 11.25], a: 32.6, b: 34.2, o: { cls: 'accent' } },
  { id: 'camisa', text: 'Camisa metálica', p: pt(hx, -12), a: 33.8, b: 35.2, o: { cls: 'plain' } },
  { id: 'kelly', text: 'Barra kelly', p: pt(hx, -6), a: 35.0, b: 36.6, o: { cls: 'plain' } },
  { id: 'fluido', text: 'Fluido estabilizante', p: pt(hx, -24), a: 35.8, b: 38.6, o: { cls: 'accent' } },
  { id: 'gaiola', text: 'Armadura de aço', p: [-5, 8, 10], a: 39.4, b: 40.9, o: { cls: 'accent' } },
  { id: 'gaiola2', text: 'Armadura de aço', p: [4, 4, 12], a: 41.1, b: 42.6, o: { cls: 'accent' } },
  { id: 'tremonha', text: 'Tubo tremonha', p: pt(hx, -16), a: 43.2, b: 44.6, o: { cls: 'plain' } },
  { id: 'sobe', text: 'Concreto sobe e expulsa o fluido', p: pt(hx, -22), a: 43.9, b: 45.4, o: { cls: 'accent' } },
  { id: 'estacas', text: 'Estacas', p: pt(-11.25, -30), a: 45.8, b: 47.4, o: { cls: 'accent' } },
  // cargas
  { id: 'ponta', text: 'Resistência de ponta', p: pt(hx - 2, -43), a: 53.8, b: 57.4, o: { cls: 'accent', dx: -100, stem: 30 } },
  { id: 'lateral', text: 'Atrito lateral', p: pt(8.6, -24), a: 57.6, b: 59.6, o: { cls: 'plain', dx: 120 } },
  // radier
  { id: 'magro', text: 'Concreto magro', p: [0, RAFT.lean, 6], a: 60.0, b: 61.0, o: { cls: 'plain' } },
  { id: 'malhas', text: 'Duas malhas de aço', p: [2, -11.5, 8], a: 61.2, b: 63.4, o: { cls: 'accent' } },
  { id: 'arranq', text: 'Arranques dos pilares', p: [7.5, -8.5, 7.5], a: 63.6, b: 64.6, o: { cls: 'plain' } },
  { id: 'bomba', text: 'Bomba-lança', p: [24, 8, 11], a: 64.4, b: 65.8, o: { cls: 'plain', dx: -110 } },
  { id: 'radier', text: 'Radier', p: [0, -10.5, ZF], a: 65.8, b: 67.4, o: { cls: 'accent' } },
  { id: 'dEst', text: 'Estacas', p: pt(-11.25, -30), a: 67.6, b: 70.2, o: { cls: 'accent' } },
  { id: 'dSolo', text: 'Contato radier–solo', p: pt(13.5, -13.6), a: 68.6, b: 70.2, o: { cls: 'good' } },
  // estrutura
  { id: 'grua', text: 'Grua', p: [24.5, 46, -6], a: 71.0, b: 72.8, o: { cls: 'accent' } },
  { id: 'guind', text: 'Grua içando materiais', p: [16, 30, -6], a: 73.4, b: 75.2, o: { cls: 'plain' } },
  { id: 'pilar', text: 'Pilares', p: [15, 12, 15], a: 75.5, b: 76.6, o: { cls: 'plain' } },
  { id: 'viga', text: 'Vigas', p: [7.5, 18, 15], a: 76.1, b: 77.0, o: { cls: 'plain' } },
  { id: 'laje', text: 'Lajes', p: [-7.5, 20, 15], a: 76.7, b: 77.8, o: { cls: 'plain' } },
  { id: 'nucleo', text: 'Núcleo', p: [0, 24, 6], a: 77.3, b: 79.4, o: { cls: 'accent' } },
  // vento e oscilação
  { id: 'vento', text: 'Vento', p: [-40, 120, 0], a: 85.4, b: 87.6, o: { cls: 'accent' } },
  { id: 'alto', text: 'Mais forte no alto', p: [-24, 140, 0], a: 86.0, b: 87.8, o: { cls: 'plain' } },
  { id: 'resiste', text: 'Núcleo e pilares resistem', p: [0, 60, 15], a: 90.2, b: 92.6, o: { cls: 'good' } },
  // recalque
  { id: 'pino', text: 'Pino de recalque', p: [15.3, 0.6, 14.35], a: 96.6, b: 98.4, o: { cls: 'plain' } },
  { id: 'leitura', text: 'Leitura topográfica', p: [27.4, 1.7, 13.2], a: 98.6, b: 100.8, o: { cls: 'accent' } },
  { id: 'limite', text: 'Dentro do limite de projeto', p: [22.2, 6.5, ZF], a: 102.0, b: 105.4, o: { cls: 'good' } },
  // final
  { id: 'radierF', text: 'Radier', p: [0, RAFT.top, ZF], a: 117.3, b: 118.9, o: { cls: 'accent' } },
  { id: 'estacasF', text: 'Estacas', p: pt(-11.25, -34), a: 117.7, b: 118.9, o: { cls: 'accent' } }
];
void TOWER; void PILE;
