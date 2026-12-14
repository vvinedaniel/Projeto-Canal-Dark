// Interior do laboratório da estação para o gancho do cenário `orbita` (coordenadas da ESTAÇÃO, em metros).
// Usa o módulo comum (makeModule, dono: banheiro) girado para o eixo Z da estação, com o CORTE dele virado para +X,
// e fecha esse lado com uma parede de racks própria que tem a JANELA redonda alinhada com o furo do casco
// (iss.js com porthole:true). Acrescenta anteparas com escotilhas nas pontas e os objetos que flutuam.
import * as THREE from 'three';
import * as Mt from '../comum/materials.js';
import { makeModule } from '../comum/modulo.js';
import { makePoop } from '../comum/coco.js';
import { Bake, TM } from '../comum/espaco.js';

export function makeLabInterior(L, { y = -5, zc = 8.2, length = 7.4, win = 0.5, hullR = 2.15 } = {}) {
  const g = new THREE.Group(); g.name = 'interiorLab';
  const rd = L.rng(404);
  // ---- módulo comum: eixo x dele → -z da estação; frente (z>0, corte) → +x da estação ----
  const mod = makeModule(L, { length, cut: true, window: false, seed: 5, clutter: 1, ends: false });
  mod.root.rotation.y = Math.PI / 2; mod.root.position.set(0, y, zc); g.add(mod.root);
  mod.root.traverse((m) => { if (m.isMesh && m.material && m.material.customProgramCacheKey && m.material.customProgramCacheKey() === 'grainmhull') m.visible = false; });

  const M = {
    rack: Mt.panelWhite('#ebe9e1', { key: 'oRack' }),
    door: Mt.panelWhite('#e5e2d8', { key: 'oDoor', scale: 0.6 }),
    metal: Mt.steel('#b3bac2', { key: 'oMetal', m: { roughness: 0.35 } }),
    dark: Mt.plastic('#2b2f34', { key: 'oDark' }),
    label: L.mat('#f2c230', { roughness: 0.5 }),
    blue: L.mat('#3f7fc7', { roughness: 0.5 }),
    rail: Mt.paint('#e4b62c', { key: 'oRail' }),
    bag: Mt.fabric('#ece6d4', { key: 'oBag', scale: 0.35, bump: 0.12 }),
    strap: Mt.fabric('#56606b', { key: 'oStrap', scale: 0.5, bump: 0.05 }),
    bulk: Mt.panelWhite('#dedbd2', { key: 'oBulk', m: { side: THREE.DoubleSide } }),
    light: L.mat('#fff4e2', { emissive: '#fff1da', emissiveIntensity: 1.5, roughness: 0.4 }),
    tunnel: Mt.panelWhite('#cfcbc0', { key: 'oTun', m: { side: THREE.DoubleSide } }),
    screen: L.mat('#1a3550', { emissive: '#3d7fb8', emissiveIntensity: 0.9, roughness: 0.25 })
  };
  const B = new Bake();
  const A = 1, z0 = zc - length / 2, z1 = zc + length / 2;
  // ---- parede da frente (+x = A) com furo da janela ----
  {
    const sh = new THREE.Shape([[-length / 2, -A], [length / 2, -A], [length / 2, A], [-length / 2, A]].map(([a, b]) => new THREE.Vector2(a, b)));
    const hole = new THREE.Path(); hole.absarc(0, 0, win, 0, Math.PI * 2, true); sh.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false, curveSegments: 40 });
    // forma: X → -z, Y → y, extrusão → +x
    const m = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(A, y, zc);
    B.add(geo, M.rack, m);
    // racks na parede da frente (armários com portas, puxadores e etiquetas), deixando a janela livre
    const nR = 7, rw = length / nR;
    for (let i = 0; i < nR; i++) {
      const zA = z0 + i * rw + 0.02, zB = zA + rw - 0.04, zm = (zA + zB) / 2;
      B.add(new THREE.BoxGeometry(0.03, 2 * A - 0.08, 0.025), M.metal, TM(A - 0.015, y, zA));
      if (Math.abs(zm - zc) < rw * 0.6) { // rack da janela: só moldura, corrimão em volta e uma câmera presa
        B.add(new THREE.TorusGeometry(win + 0.04, 0.035, 10, 48), M.metal, TM(A - 0.03, y, zc, 0, Math.PI / 2));
        B.add(new THREE.TorusGeometry(win + 0.13, 0.02, 8, 48), M.dark, TM(A - 0.02, y, zc, 0, Math.PI / 2));
        for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; B.add(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 8), M.metal, TM(A - 0.035, y + Math.sin(a) * (win + 0.09), zc + Math.cos(a) * (win + 0.09), 0, 0, Math.PI / 2)); }
        B.add(new THREE.BoxGeometry(0.03, 0.03, 0.9), M.rail, TM(A - 0.08, y + win + 0.28, zc));
        B.add(new THREE.BoxGeometry(0.03, 0.03, 0.9), M.rail, TM(A - 0.08, y - win - 0.28, zc));
        continue;
      }
      // portas de armário (2 a 4 por rack)
      const nd = 2 + Math.floor(rd() * 3); let ya = y - A + 0.05;
      for (let d = 0; d < nd; d++) {
        const h = (2 * A - 0.1) / nd - 0.03, yc = ya + h / 2;
        B.add(new L.RoundedBoxGeometry(0.03, h, rw - 0.12, 2, 0.012), M.door, TM(A - 0.02, yc, zm));
        B.add(new THREE.BoxGeometry(0.03, 0.025, 0.18), M.metal, TM(A - 0.045, yc + h * 0.32, zm));
        B.add(new THREE.BoxGeometry(0.004, 0.05, 0.09), rd() < 0.5 ? M.label : M.blue, TM(A - 0.037, yc - h * 0.25, zm - rw * 0.25));
        if (rd() < 0.35) B.add(new THREE.BoxGeometry(0.004, 0.035, 0.05), M.dark, TM(A - 0.037, yc - h * 0.25, zm + rw * 0.2));
        ya += h + 0.03;
      }
      if (rd() < 0.5) { // bolsa de tecido presa com velcro
        const bw = 0.35 + rd() * 0.2, bh = 0.25 + rd() * 0.1, yc = y + (rd() - 0.5) * 0.9;
        B.add(new L.RoundedBoxGeometry(0.2, bh, bw, 2, 0.04), M.bag, TM(A - 0.13, yc, zm + (rd() - 0.5) * 0.2));
        B.add(new THREE.BoxGeometry(0.21, 0.03, bw + 0.02), M.strap, TM(A - 0.13, yc + bh * 0.2, zm));
      }
    }
    // corrimãos horizontais na parede da frente
    B.add(new THREE.BoxGeometry(0.035, 0.035, length - 0.6), M.rail, TM(A - 0.1, y + A - 0.22, zc));
    B.add(new THREE.BoxGeometry(0.035, 0.035, length - 0.6), M.rail, TM(A - 0.1, y - A + 0.22, zc));
    // tela de notebook presa num braço
    B.add(new THREE.BoxGeometry(0.02, 0.24, 0.36), M.dark, TM(A - 0.28, y + 0.35, zc - 2.2, 0, 0, 0.25));
    B.add(new THREE.BoxGeometry(0.005, 0.2, 0.32), M.screen, TM(A - 0.292, y + 0.35, zc - 2.2, 0, 0, 0.25));
    B.rod([A - 0.02, y + 0.2, zc - 2.2], [A - 0.26, y + 0.3, zc - 2.2], 0.015, M.metal);
  }
  // ---- túnel da janela até o casco ----
  B.add(new THREE.CylinderGeometry(win, win, hullR - A + 0.02, 48, 1, true), M.tunnel, TM((A + hullR) / 2, y, zc, 0, 0, Math.PI / 2));
  // ---- anteparas nas pontas com escotilha aberta ----
  const hatchR = 0.58;
  for (const [ze, s] of [[z0, -1], [z1, 1]]) {
    const ring = new THREE.RingGeometry(hatchR, hullR + 0.01, 48, 1);
    B.add(ring, M.bulk, TM(0, y, ze));
    B.add(new THREE.TorusGeometry(hatchR + 0.03, 0.04, 10, 48), M.metal, TM(0, y, ze - s * 0.02));
    B.add(new THREE.TorusGeometry(hatchR + 0.16, 0.025, 8, 48), M.dark, TM(0, y, ze - s * 0.015));
    // túnel curto da escotilha e o nó iluminado depois
    B.add(new THREE.CylinderGeometry(hatchR, hatchR, 0.9, 40, 1, true), M.tunnel, TM(0, y, ze + s * 0.45, Math.PI / 2));
    B.add(new THREE.CircleGeometry(hatchR + 0.05, 40), M.bulk, TM(0, y, ze + s * 1.1, 0, s > 0 ? Math.PI : 0));
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.6; B.add(new THREE.BoxGeometry(0.16, 0.12, 0.25), k % 2 ? M.bag : M.door, TM(Math.cos(a) * 0.4, y + Math.sin(a) * 0.4, ze + s * 1.0)); }
    B.add(new THREE.BoxGeometry(0.5, 0.04, 0.02), M.light, TM(0, y + hatchR - 0.06, ze + s * 1.08));
    // tampa da escotilha aberta, encostada na antepara
    B.add(new THREE.CylinderGeometry(hatchR * 0.95, hatchR * 0.95, 0.08, 36), M.door, TM(-hatchR - 0.2, y - 0.05, ze - s * 0.06, Math.PI / 2, 0, 0, 0.9, 1, 1));
  }
  B.build(g);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

  // ---- objetos flutuando ----
  const poop = makePoop(L, { size: 1.9, seed: 3 }); g.add(poop);
  poop.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  const pen = new THREE.Group(); g.add(pen);
  {
    const PB = new Bake(), body = L.mat('#2f63b8', { roughness: 0.3 }), cap = Mt.steel('#c9ced4', { key: 'oPen' }), tip = L.mat('#1b1b1f');
    PB.add(new THREE.CylinderGeometry(0.0055, 0.0055, 0.12, 12), body, TM(0, 0, 0));
    PB.add(new THREE.CylinderGeometry(0.006, 0.006, 0.035, 12), cap, TM(0, 0.07, 0));
    PB.add(new THREE.BoxGeometry(0.003, 0.03, 0.004), cap, TM(0.0065, 0.068, 0));
    PB.add(new THREE.ConeGeometry(0.0055, 0.014, 12), tip, TM(0, -0.067, 0, Math.PI));
    PB.build(pen);
  }
  const dropMat = L.water('#bfe6ff', 0.55, { roughness: 0.02, metalness: 0.1, envMapIntensity: 2.5 });
  const drops = [];
  for (let i = 0; i < 9; i++) {
    const s = 0.008 + rd() * 0.018, m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), dropMat);
    m.scale.setScalar(s); m.castShadow = false; m.renderOrder = 4; g.add(m);
    drops.push({ m, s, base: new THREE.Vector3((rd() - 0.5) * 1.1, y + (rd() - 0.5) * 0.8, L.lerp(zc - 1.6, zc + 1.2, rd())), ph: rd() * 6, vel: new THREE.Vector3((rd() - 0.5) * 0.06, (rd() - 0.5) * 0.05, (rd() - 0.3) * 0.08) });
  }
  return { group: g, poop, pen, drops, module: mod };
}
