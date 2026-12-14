// Peças locais do cenário `banheiro`: baia do banheiro (divisórias com objetos presos), rack da máquina de reciclagem
// (frente visível no corredor) e o caminho do xixi por trás da parede (tubo + tanque de pré-tratamento).
import * as Mt from '../comum/materials.js';
import { makeKit } from '../comum/modulo.js';

/** Divisórias da baia (em coordenadas do vaso: origem no piso sob o assento, pessoa olhando para +x, parede em −z). */
export function makeStall(L, { xa = -0.8, xb = 0.88, z0 = -0.5, z1 = 0.45, h = 1.97 } = {}) {
  const { THREE } = L, g = new THREE.Group(), kit = makeKit(L);
  const M = {
    wall: Mt.panelWhite('#eceae3', { key: 'stw' }), frame: Mt.steel('#a6adb4', { key: 'stf' }), dark: Mt.plastic('#2c3035', { key: 'std' }),
    soft: Mt.fabric('#e9e4d6', { key: 'sts', scale: 0.5, bump: 0.05, pores: 0.05, color: 0.1 }), label: Mt.plastic('#ffffff', { key: 'stl' }),
    rail: Mt.paint('#e4b62c', { key: 'str' })
  };
  for (const x of [xa, xb]) {
    kit.add(M.wall, new L.RoundedBoxGeometry(0.035, h, z1 - z0, 2, 0.012), { p: [x, h / 2, (z0 + z1) / 2] });
    kit.add(M.frame, new THREE.BoxGeometry(0.05, h, 0.04), { p: [x, h / 2, z1] });
    for (let i = 0; i < 3; i++) kit.add(M.frame, new THREE.BoxGeometry(0.045, 0.02, z1 - z0), { p: [x, 0.35 + i * 0.6, (z0 + z1) / 2] });
  }
  const sIn = (x) => (x < 0 ? 1 : -1); // lado de dentro
  // objetos presos por dentro da divisória de trás (−x): lenços umedecidos, caixa de luvas, sacos, espelho
  const wx = xa + sIn(xa) * 0.03;
  kit.add(M.soft, new L.RoundedBoxGeometry(0.05, 0.13, 0.2, 2, 0.02), { p: [wx + 0.025, 1.25, -0.15] }, '#d8ecf6');               // lenços
  kit.add(M.label, new THREE.BoxGeometry(0.006, 0.05, 0.1), { p: [wx + 0.053, 1.27, -0.15] }, '#3f7fc7');
  kit.add(M.label, new L.RoundedBoxGeometry(0.06, 0.12, 0.17, 2, 0.01), { p: [wx + 0.03, 1.05, 0.15] }, '#f4f2ec');                // luvas
  kit.add(M.label, new THREE.BoxGeometry(0.006, 0.04, 0.06), { p: [wx + 0.062, 1.08, 0.15] }, '#7dc4e8');
  kit.add(M.soft, new L.RoundedBoxGeometry(0.04, 0.24, 0.14, 2, 0.02), { p: [wx + 0.02, 1.0, -0.3] }, '#f2efe6');                // saquinhos de reposição
  for (let i = 0; i < 4; i++) kit.add(M.dark, new THREE.BoxGeometry(0.006, 0.04, 0.05), { p: [wx + 0.005, 1.5 + (i % 2) * 0.12, -0.3 + i * 0.12] }, '#8f8a7c'); // velcro
  kit.add(M.rail, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, -0.22], [0.07, 0, -0.18], [0.07, 0, 0.18], [0, 0, 0.22]].map((p) => new THREE.Vector3(...p))), 16, 0.015, 8), { p: [wx, 1.55, 0] });
  // a divisória da frente (+x) tem um corrimão e uma luz
  const ex = xb + sIn(xb) * 0.03;
  kit.add(M.rail, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, -0.22], [-0.07, 0, -0.18], [-0.07, 0, 0.18], [0, 0, 0.22]].map((p) => new THREE.Vector3(...p))), 16, 0.015, 8), { p: [ex, 1.15, 0] });
  kit.add(M.dark, new L.RoundedBoxGeometry(0.6, 0.03, 0.16, 2, 0.01), { p: [(xa + xb) / 2, h - 0.04, z0 + 0.25] });
  const lm = L.mat('#fff4e2', { emissive: '#fff1da', emissiveIntensity: 1.6 });
  g.add(L.box(0.54, 0.012, 0.12, lm, (xa + xb) / 2, h - 0.06, z0 + 0.25));
  kit.build(g);
  return g;
}

/** Rack da recuperação de água na parede do fundo (face do módulo: o = centro, U = +x, V = +y, N = +z). */
export function makeRecycler(L, { x = 2.45, w = 1.0, h = 1.36 } = {}) {
  const { THREE } = L, g = new THREE.Group(), kit = makeKit(L);
  g.position.set(x, 0, -1);
  const M = {
    face: Mt.panelWhite('#d4d8d9', { key: 'rcf' }), frame: Mt.steel('#9ba3ab', { key: 'rcm' }), dark: Mt.plastic('#2a2e33', { key: 'rcd' }),
    label: Mt.plastic('#ffffff', { key: 'rcl' }), yellow: Mt.paint('#f0b323', { key: 'rcy' }), blue: Mt.paint('#2f6fb8', { key: 'rcb' })
  };
  kit.add(M.frame, new THREE.BoxGeometry(w, h, 0.03), { p: [0, 0, 0.02] });
  kit.add(M.face, new L.RoundedBoxGeometry(w - 0.08, h * 0.36, 0.05, 2, 0.012), { p: [0, h * 0.3, 0.05] }, '#dfe3e4');
  kit.add(M.face, new L.RoundedBoxGeometry(w - 0.08, h * 0.24, 0.05, 2, 0.012), { p: [0, -h * 0.34, 0.05] }, '#d0d5d7');
  // janela de inspeção redonda com o tambor do destilador (gira)
  kit.add(M.frame, new THREE.TorusGeometry(0.205, 0.03, 10, 40), { p: [-0.18, -0.02, 0.11] });
  g.add(L.cyl(0.2, 0.2, 0.06, L.mat('#1b2229', { roughness: 0.6 }), -0.18, -0.02, 0.0, 40)); g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  const drum = new THREE.Group(); drum.position.set(-0.18, -0.02, 0.045); g.add(drum);
  const dm = L.metal('#c3c9cf', { roughness: 0.3 });
  drum.add(L.cyl(0.15, 0.15, 0.05, dm, 0, 0, 0, 32)); drum.children[0].rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const b = L.box(0.07, 0.016, 0.012, dm, 0, 0, 0); const a = i / 8 * Math.PI * 2; b.position.set(Math.cos(a) * 0.095, Math.sin(a) * 0.095, 0.03); b.rotation.z = a; drum.add(b); }
  drum.add(L.cyl(0.03, 0.03, 0.03, M.dark, 0, 0, 0.03, 20)); drum.children[drum.children.length - 1].rotation.x = Math.PI / 2;
  const gl = new THREE.Mesh(new THREE.CircleGeometry(0.19, 40), L.glass('#bfe6ff', 0.12)); gl.position.set(-0.18, -0.02, 0.125); g.add(gl);
  // tanquinhos, tubos e válvulas à direita
  for (let i = 0; i < 3; i++) {
    kit.add(M.frame, new THREE.CylinderGeometry(0.05, 0.05, 0.34, 20), { p: [0.16 + i * 0.12, 0.02, 0.1] });
    kit.add(i === 0 ? M.yellow : M.blue, new THREE.CylinderGeometry(0.052, 0.052, 0.05, 20), { p: [0.16 + i * 0.12, 0.12 - i * 0.05, 0.1] });
  }
  kit.add(M.frame, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.02, 0.17, 0.1], [0.16, 0.24, 0.1], [0.4, 0.24, 0.1], [0.42, 0.1, 0.1]].map((p) => new THREE.Vector3(...p))), 20, 0.014, 8));
  // painel com LEDs e etiquetas
  for (let i = 0; i < 5; i++) kit.add(M.label, new THREE.BoxGeometry(0.018, 0.018, 0.01), { p: [-0.36 + i * 0.05, h * 0.38, 0.08] }, i === 2 ? '#46e07a' : '#f2c230');
  kit.add(M.label, new THREE.BoxGeometry(0.22, 0.05, 0.004), { p: [0.15, h * 0.4, 0.077] }, '#f7f7f2');
  kit.add(M.label, new THREE.BoxGeometry(0.12, 0.04, 0.004), { p: [-0.3, h * 0.2, 0.077] }, '#3f7fc7');
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) kit.add(M.dark, new THREE.BoxGeometry(0.03, 0.03, 0.02), { p: [sx * (w / 2 - 0.08), sy * (h / 2 - 0.06), 0.08] });
  // bocal de entrada (vem de trás da parede, à esquerda)
  kit.add(M.yellow, new THREE.CylinderGeometry(0.035, 0.035, 0.04, 16).rotateX(Math.PI / 2), { p: [-w / 2 + 0.08, -0.38, 0.08] });
  kit.build(g);
  const inlet = new THREE.Object3D(); inlet.position.set(-w / 2 + 0.08, -0.38, 0.06); g.add(inlet);
  const window = new THREE.Object3D(); window.position.set(-0.18, -0.02, 0.1); g.add(window);
  return { root: g, drum, inlet, window };
}

/** Tanque de pré-tratamento atrás da parede (cilindro deitado em x, translúcido, com nível de urina). */
export function makeTank(L, { x = 0.85, y = -0.45, z = -1.42, len = 0.7, r = 0.17 } = {}) {
  const { THREE } = L, g = new THREE.Group(); g.position.set(x, y, z);
  const shell = L.lathe([[0, -len / 2], [r * 0.8, -len / 2], [r, -len / 2 + 0.05], [r, len / 2 - 0.05], [r * 0.8, len / 2], [0, len / 2]], L.mat('#d9e2e6', { transparent: true, opacity: 0.4, depthWrite: false, roughness: 0.2, side: THREE.DoubleSide }), 32);
  shell.rotation.z = Math.PI / 2; shell.renderOrder = 4; g.add(shell);
  const liq = L.cyl(r * 0.92, r * 0.92, len - 0.08, L.water('#e8b92a', 0.85), 0, 0, 0, 32); liq.rotation.z = Math.PI / 2; liq.scale.set(1, 1, 1); g.add(liq);
  for (const s of [-1, 1]) { const b = L.torus(r + 0.004, 0.012, Mt.steel('#9ba3ab', { key: 'tkb' }), s * len * 0.3, 0, 0); b.rotation.y = Math.PI / 2; g.add(b); }
  return { root: g, liq };
}
