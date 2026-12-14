// Cápsula de comando Apollo em CORTE (meia cápsula: a metade da frente, z > 0, foi removida). Origem = centro da base
// do escudo térmico; eixo do cone = +y; frente do corte = +z (câmera). Unidades em metros (diâmetro externo 3,9 m).
//  - casco: escudo térmico ablativo (marrom), isolante (amarelo), vaso de pressão (alumínio), face de corte em camadas
//  - interior: painéis e armários nas paredes, painel principal (3 seções: chaves, disjuntores, mostradores, 2 "8-balls",
//    teclado do computador, luzes de alarme), painéis de disjuntores laterais, 5 janelas (2 laterais, 2 de encontro, escotilha),
//    3 assentos (o do meio rebatido), cintos, mangueiras corrugadas do sistema de ar, bolsas de tecido, redes, luzes de cabine.
// Geometria estática mesclada por material (Bake) e repetições instanciadas.
import * as Mt from '../comum/materials.js';

export const CAB = {
  // perfis (raio, y) — lado direito; o esquerdo é espelhado
  outer: [[0, 0], [1.0, 0.06], [1.6, 0.16], [1.88, 0.27], [1.95, 0.37], [1.88, 0.47], [0.62, 3.08], [0, 3.08]],
  ablat: [[0, 0.12], [1.0, 0.17], [1.55, 0.25], [1.8, 0.34], [1.85, 0.43], [1.8, 0.51], [0.58, 3.03], [0, 3.03]],
  vessel: [[0, 0.3], [1.0, 0.33], [1.58, 0.4], [1.72, 0.52], [0.53, 2.98], [0, 2.98]],
  cabin: [[0, 0.44], [1.0, 0.46], [1.55, 0.52], [1.66, 0.6], [0.48, 2.92], [0, 2.92]],
  /** raio interno da parede da cabine na altura y */
  r(y) { return y <= 0.6 ? 1.66 : 1.66 - (Math.min(y, 2.92) - 0.6) * (1.18 / 2.32); },
  floorY: 0.47
};

export function makeBake(L) {
  const { THREE } = L, map = new Map();
  const api = {
    add(geo, mat, m) {
      let g = geo.index ? geo.toNonIndexed() : geo.clone();
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
      if (!g.attributes.normal) g.computeVertexNormals();
      if (m) g.applyMatrix4(m);
      if (!map.has(mat)) map.set(mat, []);
      map.get(mat).push(g); return api;
    },
    build(parent, o = {}) {
      const out = [];
      for (const [mat, list] of map) {
        const m = new THREE.Mesh(L.BGU.mergeGeometries(list, false), mat);
        m.castShadow = o.cast !== false; m.receiveShadow = true; parent.add(m); out.push(m);
      }
      map.clear(); return out;
    }
  };
  return api;
}

export function makeCapsule(L, o = {}) {
  const { THREE } = L, TAU = Math.PI * 2;
  const root = new THREE.Group(); root.name = 'capsula';
  const rd = L.rng(o.seed ?? 69);
  const _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3();
  const TM = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
  const B = makeBake(L);

  /* ---------- materiais ---------- */
  const M = {
    ablator: Mt.grain(new THREE.MeshStandardMaterial({ color: '#6e4a2c', roughness: 0.9 }), { scale: 0.6, color: 0.5, bump: 0.6, pores: 0.5, tint2: '#3a2414', key: 'abl' }),
    ablCut: Mt.grain(new THREE.MeshStandardMaterial({ color: '#8a5d35', roughness: 0.95, side: THREE.DoubleSide }), { scale: 0.25, color: 0.15, bump: 0.25, pores: 0.3, tint2: '#6a4426', key: 'ablc' }),
    insul: Mt.grain(new THREE.MeshStandardMaterial({ color: '#e0b24a', roughness: 1, side: THREE.DoubleSide }), { scale: 0.2, color: 0.15, bump: 0.3, pores: 0.3, tint2: '#c89a38', key: 'ins' }),
    vesselCut: Mt.steel('#a7acb1', { m: { side: THREE.DoubleSide, roughness: 0.5 } }),
    skin: Mt.foil('#d3d6d8', { m: { side: THREE.DoubleSide, roughness: 0.28 }, bump: 0.25, scale: 1.4 }),
    wall: Mt.panelWhite('#9d9b92', { m: { side: THREE.DoubleSide }, scale: 1.0 }),
    panel: Mt.panelWhite('#b3b0a5', { scale: 0.8 }),
    panelDk: Mt.paint('#7b8085', { m: { roughness: 0.55, metalness: 0.3 } }),
    console: Mt.paint('#5d6267', { m: { roughness: 0.5, metalness: 0.35 } }),
    alu: Mt.steel('#b9bfc5', { m: { roughness: 0.32 } }),
    dark: Mt.rubber('#26292c'),
    black: L.mat('#16181a', { roughness: 0.35 }),
    white: L.mat('#eeeeea', { roughness: 0.45 }),
    cushion: Mt.fabric('#a7a497', { scale: 0.7, color: 0.08, bump: 0.15, pores: 0.1 }),
    webbing: Mt.fabric('#c6b48a', { scale: 0.5, color: 0.08, bump: 0.1 }),
    beta: Mt.fabric('#ece9e0', { scale: 0.6, color: 0.06, bump: 0.15, pores: 0.1 }),
    velcro: Mt.fabric('#3a3a36', { scale: 0.08 }),
    hose: Mt.rubber('#8d9196'),
    glassIn: new THREE.MeshStandardMaterial({ color: '#0d1a2c', emissive: '#1d3d6a', emissiveIntensity: 0.8, roughness: 0.05, metalness: 0.4 }),
    lampW: L.glow('#fff4dc', 2.2),
    lampA: L.glow('#ffb43a', 1.8), lampR: L.glow('#ff4a3a', 1.6), lampG: L.glow('#7dff8a', 1.6),
    lampOff: L.mat('#5a4a2a', { roughness: 0.4 })
  };

  /* ---------- casco (meia cápsula de trás: phi de 90° a 270°) ---------- */
  const V2 = (a) => a.map((p) => new THREE.Vector2(Math.max(0.0005, p[0]), p[1]));
  const half = (prof, mat, seg = 64) => B.add(new THREE.LatheGeometry(V2(prof), seg, Math.PI / 2, Math.PI), mat);
  half(CAB.outer.slice(0, 6), M.ablator);                                // escudo térmico (base)
  half(CAB.outer.slice(5), M.skin);                                      // costado do cone (fita aluminizada)
  half(CAB.cabin, M.wall);                                               // parede interna da cabine
  // listras da fita aluminizada no costado (relevo)
  for (let i = 0; i < 14; i++) {
    const y = 0.6 + i * 0.18, r = 1.88 - (y - 0.47) * (1.26 / 2.61) + 0.004;
    B.add(new THREE.LatheGeometry(V2([[r, y], [r + 0.004, y + 0.01], [r, y + 0.02]]), 48, Math.PI / 2, Math.PI), M.alu);
  }
  // face de corte em camadas (plano z = 0): ablativo, isolante, vaso de pressão
  const poly = (prof) => { const pts = prof.map(([r, y]) => [r, y]); return [...pts, ...pts.slice(1, -1).reverse().map(([r, y]) => [-r, y])]; };
  const ring = (outerP, innerP, mat, z) => {
    const s = new THREE.Shape(poly(outerP).map((p) => new THREE.Vector2(p[0], p[1])));
    s.holes.push(new THREE.Path(poly(innerP).map((p) => new THREE.Vector2(p[0], p[1]))));
    B.add(new THREE.ShapeGeometry(s, 24), mat, TM(0, 0, z));
  };
  ring(CAB.outer, CAB.ablat, M.ablCut, 0.0);
  ring(CAB.ablat, CAB.vessel, M.insul, 0.0015);
  ring(CAB.vessel, CAB.cabin, M.vesselCut, 0.003);
  // nervuras da estrutura (favo de alumínio) visíveis no corte: traços escuros no vaso de pressão
  for (let i = 0; i < 18; i++) {
    const y = 0.62 + i * 0.13; if (y > 2.9) break;
    for (const sx of [1, -1]) { const r0 = CAB.r(y), r1 = r0 + 0.07; B.add(new THREE.BoxGeometry(r1 - r0 - 0.01, 0.012, 0.004), M.dark, TM(sx * (r0 + r1) / 2, y, 0.005)); }
  }
  // borda do corte (aresta clara que desenha a silhueta)
  // túnel de acoplamento no topo (meio cilindro cortado) com escotilha
  B.add(new THREE.CylinderGeometry(0.46, 0.46, 0.4, 40, 1, true, Math.PI / 2, Math.PI), M.skin, TM(0, 3.27, 0));
  B.add(new THREE.CylinderGeometry(0.39, 0.39, 0.44, 40, 1, true, Math.PI / 2, Math.PI), M.wall, TM(0, 3.25, 0));
  { const s = new THREE.Shape(); s.absarc(0, 0, 0.46, 0, Math.PI, false); s.lineTo(-0.39, 0); s.absarc(0, 0, 0.39, Math.PI, 0, true);
    B.add(new THREE.ShapeGeometry(s, 24), M.vesselCut, TM(0, 3.08, 0.004, -Math.PI / 2, 0, 0, 1, -1, 1)); }
  B.add(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 40, 1, false, Math.PI / 2, Math.PI), M.alu, TM(0, 3.47, 0));
  // escotilha do túnel (disco com volante)
  B.add(new THREE.CylinderGeometry(0.37, 0.37, 0.05, 36, 1, false, Math.PI / 2, Math.PI), M.panelDk, TM(0, 2.96, 0));
  B.add(new THREE.TorusGeometry(0.12, 0.014, 8, 24, Math.PI), M.alu, TM(0, 2.92, 0.0, Math.PI / 2, 0, Math.PI));
  // propulsores de controle de atitude no costado (pares de bocais)
  for (const [ph, y] of [[2.2, 2.2], [-2.2, 2.2], [Math.PI, 2.6], [1.75, 1.2], [-1.75, 1.2]]) {
    const r = 1.88 - (y - 0.47) * (1.26 / 2.61);
    const x = r * Math.sin(ph), z = r * Math.cos(ph);
    for (const k of [-1, 1]) B.add(new THREE.CylinderGeometry(0.035, 0.055, 0.08, 14, 1, true), M.dark, TM(x + Math.cos(ph) * 0.06 * k, y, z - Math.sin(ph) * 0.06 * k, 0, 0, 0).multiply(TM(0, 0, 0, 0, ph, 0)).multiply(TM(0, 0, 0.02, Math.PI / 2, 0, 0)));
    B.add(new THREE.BoxGeometry(0.22, 0.16, 0.02), M.panelDk, TM(x, y, z, 0, ph, 0));
  }

  /* ---------- utilitários de parede ---------- */
  const slope = Math.atan2(1.18, 2.32);                   // inclinação do cone
  /** ponto na parede interna (phi: 180° = fundo, −90° = parede esquerda) e matriz que orienta +z para dentro */
  function wall(phi, y, off = 0.01) {
    const r = CAB.r(y) - off, x = r * Math.sin(phi), z = r * Math.cos(phi);
    const m = new THREE.Matrix4().makeRotationY(phi + Math.PI);      // +z aponta para o eixo
    m.multiply(new THREE.Matrix4().makeRotationX(slope));            // inclina com o cone (olha um pouco para baixo)
    m.setPosition(x, y, z); return m;
  }
  const D2R = Math.PI / 180;
  const busy = []; // regiões ocupadas (phi em graus, y) por janelas, painel, etc.
  const isBusy = (pd, y) => busy.some(([a, b, y0, y1]) => pd >= a && pd <= b && y >= y0 && y <= y1);

  /* ---------- janelas ---------- */
  const windows = [];
  function windowAt(phiDeg, y, w, h, tri = false) {
    const m = wall(phiDeg * D2R, y, 0.0);
    // moldura
    const frame = new THREE.Shape(tri ? [[-w / 2, -h / 2], [w / 2, -h / 2], [w * 0.12, h / 2], [-w * 0.12, h / 2]].map((p) => new THREE.Vector2(...p)) : [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map((p) => new THREE.Vector2(...p)));
    const inner = (tri ? [[-w / 2 + 0.05, -h / 2 + 0.05], [w / 2 - 0.05, -h / 2 + 0.05], [w * 0.12 - 0.03, h / 2 - 0.05], [-w * 0.12 + 0.03, h / 2 - 0.05]] : [[-w / 2 + 0.05, -h / 2 + 0.05], [w / 2 - 0.05, -h / 2 + 0.05], [w / 2 - 0.05, h / 2 - 0.05], [-w / 2 + 0.05, h / 2 - 0.05]]);
    frame.holes.push(new THREE.Path(inner.map((p) => new THREE.Vector2(...p))));
    const fg = new THREE.ExtrudeGeometry(frame, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
    B.add(fg, M.panelDk, m.clone().multiply(TM(0, 0, -0.01)));
    const pane = new THREE.ShapeGeometry(new THREE.Shape(inner.map((p) => new THREE.Vector2(...p))));
    B.add(pane, M.glassIn, m.clone().multiply(TM(0, 0, 0.005)));
    // parafusos da moldura
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; B.add(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 6), M.alu, m.clone().multiply(TM(Math.cos(a) * w * 0.44, Math.sin(a) * h * 0.44, 0.045, Math.PI / 2, 0, 0))); }
    const pos = new THREE.Vector3().setFromMatrixPosition(m), nrm = new THREE.Vector3(0, 0, 1).transformDirection(m);
    windows.push({ pos, nrm, w, h });
    busy.push([phiDeg - (w / CAB.r(y)) / D2R * 0.6, phiDeg + (w / CAB.r(y)) / D2R * 0.6, y - h * 0.6, y + h * 0.6]);
  }
  windowAt(-118, 1.62, 0.36, 0.36);   // lateral esquerda
  windowAt(118, 1.62, 0.36, 0.36);    // lateral direita
  windowAt(-150, 2.38, 0.3, 0.34, true); // encontro (esquerda)
  windowAt(150, 2.38, 0.3, 0.34, true);  // encontro (direita)
  windowAt(180, 2.62, 0.22, 0.22);    // escotilha (centro)

  /* ---------- painel principal (3 seções) ---------- */
  busy.push([128, 232, 1.45, 2.2]);
  const consoleG = new THREE.Group(); root.add(consoleG);
  const panels = [
    { x: 0, z: -0.63, ry: 0, w: 0.68 },
    { x: -0.563, z: -0.47, ry: 0.6, w: 0.56 }, { x: 0.563, z: -0.47, ry: -0.6, w: 0.56 }
  ];
  const PY = 1.86, PH = 0.64, tiltX = -0.32;   // inclinado, olhando um pouco para baixo
  const conTex = consoleTexture(THREE);
  const switches = [], knobs = [], breakers = [], lamps = [];
  panels.forEach((P, i) => {
    const m = TM(P.x, PY, P.z, 0, P.ry, 0).multiply(TM(0, 0, 0, tiltX, 0, 0));
    // caixa do painel
    B.add(new L.RoundedBoxGeometry(P.w + 0.04, PH + 0.05, 0.22, 2, 0.02), M.console, m.clone().multiply(TM(0, 0, -0.12)));
    // face com desenho (textura)
    const face = new THREE.Mesh(new THREE.PlaneGeometry(P.w, PH), new THREE.MeshStandardMaterial({ map: conTex[i], roughness: 0.55, metalness: 0.2 }));
    face.applyMatrix4(m.clone().multiply(TM(0, 0, -0.008))); face.receiveShadow = true; consoleG.add(face);
    // elementos 3D por seção
    const at = (u, v, d = 0) => m.clone().multiply(TM((u - 0.5) * P.w, (0.5 - v) * PH, d));
    const R = L.rng(100 + i);
    if (i === 0) {
      // centro: teclado do computador (DSKY), 8-ball, mostradores
      B.add(new THREE.BoxGeometry(0.2, 0.2, 0.025), M.black, at(0.72, 0.62, 0.0));
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) B.add(new L.RoundedBoxGeometry(0.028, 0.028, 0.016, 1, 0.004), M.white, at(0.64 + c * 0.036 / P.w * P.w / P.w, 0.68 + r * 0.05, 0.014).multiply(TM((c - 2) * 0.007, 0, 0)));
      lamps.push([at(0.72, 0.47, 0.01), 0.16, 0.08, 'G']);
      ball(at(0.3, 0.33, 0.0), 0.085);
      for (let k = 0; k < 4; k++) meter(at(0.12 + k * 0.1, 0.72, 0.0));
    } else {
      ball(at(i === 1 ? 0.32 : 0.68, 0.3, 0.0), 0.075);
      for (let k = 0; k < 3; k++) meter(at((i === 1 ? 0.62 : 0.08) + k * 0.11, 0.24, 0.0));
      lamps.push([at(i === 1 ? 0.75 : 0.25, 0.5, 0.01), 0.2, 0.1, 'A']);
    }
    // chaves (alavancas) em fileiras
    for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) {
      if (i === 0 && c > 4) continue;
      const u = 0.07 + c * 0.105 * (i === 0 ? 1.0 : 1.0), v = 0.88 - r * 0.075 + (i === 0 ? -0.02 : -0.02);
      if (u > 0.95) continue;
      switches.push({ m: at(u, v - (i === 0 ? 0.0 : 0.0) - (i === 0 && r > 0 ? 0 : 0), 0.0), up: R() < 0.6 });
    }
    for (let k = 0; k < 6; k++) knobs.push(at(0.1 + R() * 0.8, 0.45 + R() * 0.12, 0.0));
  });
  function ball(m, r) { // indicador de atitude ("8-ball"): esfera meio preta/meio branca numa moldura
    B.add(new THREE.TorusGeometry(r + 0.012, 0.012, 8, 28), M.alu, m.clone().multiply(TM(0, 0, 0.012)));
    B.add(new THREE.CylinderGeometry(r + 0.025, r + 0.025, 0.02, 28), M.black, m.clone().multiply(TM(0, 0, 0.0, Math.PI / 2, 0, 0)));
    const g1 = new THREE.SphereGeometry(r, 24, 12, 0, TAU, 0, Math.PI / 2), g2 = new THREE.SphereGeometry(r, 24, 12, 0, TAU, Math.PI / 2, Math.PI / 2);
    B.add(g1, M.white, m.clone().multiply(TM(0, 0, -0.01, 0.35, 0, 0.3)));
    B.add(g2, M.black, m.clone().multiply(TM(0, 0, -0.01, 0.35, 0, 0.3)));
    B.add(new THREE.BoxGeometry(r * 1.6, 0.006, 0.006), M.lampA, m.clone().multiply(TM(0, 0, r * 0.95)));
  }
  function meter(m) { // mostrador vertical com ponteiro
    B.add(new L.RoundedBoxGeometry(0.06, 0.1, 0.03, 1, 0.006), M.black, m.clone().multiply(TM(0, 0, 0.012)));
    B.add(new THREE.PlaneGeometry(0.044, 0.08), M.white, m.clone().multiply(TM(0, 0, 0.0285)));
    B.add(new THREE.BoxGeometry(0.03, 0.004, 0.004), M.lampR, m.clone().multiply(TM(0, (rd() - 0.5) * 0.05, 0.031)));
  }
  // chaves instanciadas (base + alavanca + capa de proteção em algumas)
  {
    const n = switches.length, baseG = new THREE.CylinderGeometry(0.009, 0.009, 0.012, 10); baseG.rotateX(Math.PI / 2);
    const levG = new THREE.CylinderGeometry(0.0035, 0.0045, 0.03, 8); levG.translate(0, 0.015, 0);
    const base = new THREE.InstancedMesh(baseG, M.alu, n), lev = new THREE.InstancedMesh(levG, M.alu, n);
    const tmp = new THREE.Matrix4();
    switches.forEach((s, i) => { base.setMatrixAt(i, s.m.clone().multiply(TM(0, 0, 0.006))); tmp.copy(s.m).multiply(TM(0, 0, 0.012, s.up ? 0.9 : -0.9 + Math.PI, 0, 0)); lev.setMatrixAt(i, tmp); });
    [base, lev].forEach((im) => { im.castShadow = true; im.receiveShadow = true; consoleG.add(im); });
    const kG = new THREE.CylinderGeometry(0.016, 0.019, 0.022, 14); kG.rotateX(Math.PI / 2);
    const kn = new THREE.InstancedMesh(kG, M.black, knobs.length); knobs.forEach((m, i) => kn.setMatrixAt(i, m.clone().multiply(TM(0, 0, 0.011)))); kn.castShadow = true; consoleG.add(kn);
  }
  // luzes de alarme/estado (grade de retângulos, algumas acesas)
  lamps.forEach(([m, w, h, kind]) => {
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
      const on = rd() < (kind === 'G' ? 0.7 : 0.35), mat = on ? (kind === 'G' ? M.lampG : (rd() < 0.25 ? M.lampR : M.lampA)) : M.lampOff;
      B.add(new THREE.BoxGeometry(w / 5 * 0.8, h / 3 * 0.75, 0.01), mat, m.clone().multiply(TM((c - 2) * w / 5, (1 - r) * h / 3, 0.005)));
    }
  });

  /* ---------- painéis e armários nas paredes ---------- */
  for (let y = 0.66; y < 2.86; y += 0.25) {
    const r = CAB.r(y), dphi = 0.3 / r;  // painéis de ~30 cm
    for (let phi = Math.PI / 2 + dphi * 0.6; phi < Math.PI * 1.5 - dphi * 0.3; phi += dphi) {
      const pd = ((phi / D2R) + 180) % 360 - 180; // −180..180
      if (isBusy(pd < 0 ? pd : pd, y) || isBusy(pd - 360, y) || isBusy(pd + 360, y)) continue;
      const deg = phi / D2R, kind = rd();
      const m = wall(phi, y + 0.125);
      B.add(new L.RoundedBoxGeometry(0.29, 0.235, 0.025, 1, 0.006), kind < 0.18 ? M.panelDk : M.panel, m);
      if (kind > 0.55 && kind < 0.75) { // puxador de armário
        B.add(new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI), M.alu, m.clone().multiply(TM(0, -0.07, 0.016)));
      } else if (kind >= 0.75 && kind < 0.85) { // velcro e etiqueta
        B.add(new THREE.BoxGeometry(0.06, 0.04, 0.004), M.velcro, m.clone().multiply(TM(-0.06, 0.02, 0.015)));
        B.add(new THREE.BoxGeometry(0.1, 0.022, 0.003), M.white, m.clone().multiply(TM(0.05, 0.07, 0.015)));
      } else if (kind >= 0.85) { // parafusos de painel
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) B.add(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 6), M.alu, m.clone().multiply(TM(a * 0.125, b * 0.1, 0.015, Math.PI / 2, 0, 0)));
      }
      void deg;
    }
  }
  // painéis de disjuntores nas paredes laterais (muitos botões pretos)
  const cbM = [];
  for (const side of [-1, 1]) {
    for (const [ph0, y0] of [[96, 1.25], [104, 2.0]]) {
      const phi = side * ph0 * D2R, m = wall(phi, y0, 0.03);
      B.add(new L.RoundedBoxGeometry(0.5, 0.32, 0.05, 1, 0.01), M.console, m);
      B.add(new THREE.PlaneGeometry(0.46, 0.27), M.panelDk, m.clone().multiply(TM(0, 0, 0.026)));
      for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) cbM.push(m.clone().multiply(TM(-0.2 + c * 0.044, 0.1 - r * 0.05, 0.035)));
      for (let c = 0; c < 10; c++) B.add(new THREE.BoxGeometry(0.03, 0.006, 0.002), M.white, m.clone().multiply(TM(-0.2 + c * 0.044, 0.125, 0.028)));
    }
  }
  { const g = new THREE.CylinderGeometry(0.009, 0.009, 0.018, 8); g.rotateX(Math.PI / 2); const im = new THREE.InstancedMesh(g, M.black, cbM.length); cbM.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = true; root.add(im); }

  /* ---------- luzes de cabine (lâmpadas fluorescentes) ---------- */
  for (const [phd, y] of [[-140, 2.62], [140, 2.62], [-100, 2.35], [100, 2.35]]) {
    const m = wall(phd * D2R, y, 0.02);
    B.add(new L.RoundedBoxGeometry(0.34, 0.07, 0.05, 1, 0.015), M.panelDk, m);
    B.add(new THREE.BoxGeometry(0.3, 0.035, 0.01), M.lampW, m.clone().multiply(TM(0, 0, 0.027)));
  }

  /* ---------- assentos ---------- */
  const couches = [];
  function couch(x, folded) {
    const g = new THREE.Group(); g.position.set(x, 0.92, -0.45); root.add(g);
    const C = makeBake(L);
    const hw = 0.27;
    if (!folded) {
      // perfil: perna (frente) → assento → encosto reclinado → apoio de cabeça
      const prof = [[0.36, -0.4], [0.22, -0.02], [-0.18, 0.0], [-0.33, 0.6], [-0.36, 0.78]].map(([z, y]) => new THREE.Vector3(0, y, z));
      for (const sx of [-1, 1]) C.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(prof.map((p) => p.clone().setX(sx * hw)), false, 'catmullrom', 0.1), 40, 0.018, 8), M.alu);
      // almofadas
      const pad = (z0, y0, z1, y1, w, t) => { const len = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0); C.add(new L.RoundedBoxGeometry(w, t, len, 2, 0.03), M.cushion, TM(0, (y0 + y1) / 2, (z0 + z1) / 2, -a, 0, 0)); };
      pad(0.2, 0.03, -0.18, 0.04, 0.5, 0.07);          // assento
      pad(-0.21, 0.07, -0.34, 0.64, 0.48, 0.07);        // encosto
      pad(0.35, -0.36, 0.23, -0.01, 0.42, 0.05);           // perna
      C.add(new L.RoundedBoxGeometry(0.26, 0.17, 0.09, 2, 0.04), M.cushion, TM(0, 0.77, -0.37, 0.15, 0, 0)); // apoio de cabeça
      // travessas e apoio de pés
      for (const [z, y] of [[0.22, -0.02], [-0.18, 0.0], [-0.33, 0.6], [0.36, -0.4]]) C.add(new THREE.CylinderGeometry(0.014, 0.014, hw * 2, 8), M.alu, TM(0, y - 0.02, z, 0, 0, Math.PI / 2));
      C.add(new L.RoundedBoxGeometry(0.4, 0.03, 0.12, 1, 0.01), M.panelDk, TM(0, -0.42, 0.4, 0.5, 0, 0));
      // cintos soltos (flutuando)
      for (const sx of [-1, 1]) {
        C.add(new THREE.BoxGeometry(0.045, 0.004, 0.36), M.webbing, TM(sx * 0.18, 0.06, 0.02, 0.15, sx * 0.4, 0));
        C.add(new THREE.BoxGeometry(0.045, 0.004, 0.4), M.webbing, TM(sx * 0.13, 0.42, -0.18, -1.2, 0, sx * 0.15));
        C.add(new L.RoundedBoxGeometry(0.06, 0.012, 0.05, 1, 0.005), M.alu, TM(sx * 0.1, 0.1, 0.17, 0.3, 0, 0));
      }
    } else {
      // assento do meio rebatido (dobrado, baixo)
      for (const sx of [-1, 1]) C.add(new THREE.CylinderGeometry(0.018, 0.018, 0.9, 8), M.alu, TM(sx * hw, -0.3, -0.05, Math.PI / 2, 0, 0));
      C.add(new L.RoundedBoxGeometry(0.5, 0.06, 0.8, 2, 0.03), M.cushion, TM(0, -0.27, -0.05));
    }
    // amortecedores (escoras) até o piso
    for (const sx of [-1, 1]) {
      const a = new THREE.Vector3(sx * hw, folded ? -0.3 : -0.02, 0.0), b = new THREE.Vector3(sx * (hw + 0.08), CAB.floorY - 0.92 + 0.02, -0.25);
      C.add(new THREE.TubeGeometry(new THREE.LineCurve3(a, b), 2, 0.022, 8), M.alu);
      C.add(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 12), M.panelDk, TM(b.x, b.y, b.z));
    }
    C.build(g); couches.push(g); return g;
  }
  couch(-0.66, false); couch(0.66, false); couch(0, true);

  /* ---------- mangueiras corrugadas do ar (da parede até cada assento) ---------- */
  function hose(pts, r = 0.028) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
    const g = new THREE.TubeGeometry(c, 80, r, 10); const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, len = c.getLength();
    for (let i = 0; i < P.count; i++) { const k = 0.18 * r * Math.sin(U.getX(i) * len / 0.022 * TAU); P.setXYZ(i, P.getX(i) + N.getX(i) * k, P.getY(i) + N.getY(i) * k, P.getZ(i) + N.getZ(i) * k); }
    g.computeVertexNormals(); B.add(g, M.hose);
    B.add(new THREE.CylinderGeometry(r * 1.35, r * 1.35, 0.05, 12), M.alu, TM(...pts[pts.length - 1]));
  }
  hose([[-1.45, 1.05, -0.55], [-1.2, 1.3, -0.35], [-0.95, 1.55, -0.2], [-0.82, 1.48, -0.12]]);
  hose([[1.45, 1.05, -0.55], [1.2, 1.35, -0.38], [1.0, 1.58, -0.22], [0.85, 1.5, -0.1]]);
  hose([[-0.35, 0.6, -1.4], [-0.25, 0.75, -1.0], [-0.1, 0.62, -0.75]], 0.024);

  /* ---------- bolsas de tecido (Beta) presas nas paredes, rede de carga ---------- */
  for (const [phd, y, w, h] of [[-160, 1.0, 0.36, 0.3], [160, 0.98, 0.3, 0.26], [-128, 0.85, 0.3, 0.34], [126, 0.8, 0.34, 0.3], [-170, 1.35, 0.22, 0.2]]) {
    const m = wall(phd * D2R, y, 0.05);
    B.add(new L.RoundedBoxGeometry(w, h, 0.12, 3, 0.05), M.beta, m.clone().multiply(TM(0, 0, 0.03)));
    B.add(new THREE.BoxGeometry(w * 0.9, 0.018, 0.13), M.velcro, m.clone().multiply(TM(0, h * 0.3, 0.035)));
    B.add(new THREE.BoxGeometry(0.03, h * 0.9, 0.125), M.webbing, m.clone().multiply(TM(w * 0.32, 0, 0.035)));
  }
  // rede de carga no piso (fios cruzados)
  for (let i = -6; i <= 6; i++) {
    B.add(new THREE.CylinderGeometry(0.004, 0.004, 2.2, 4), M.webbing, TM(i * 0.18, CAB.floorY + 0.12, -0.75, Math.PI / 2, 0, 0.0));
    B.add(new THREE.CylinderGeometry(0.004, 0.004, 2.6, 4), M.webbing, TM(0, CAB.floorY + 0.12, -0.2 - (i + 6) * 0.11, 0, 0, Math.PI / 2));
  }
  // armários do compartimento de equipamentos (parte baixa, ao fundo)
  for (let k = -2; k <= 2; k++) {
    const phi = Math.PI + k * 0.2, m = wall(phi, 0.78, 0.09);
    B.add(new L.RoundedBoxGeometry(0.28, 0.3, 0.18, 2, 0.015), M.panel, m);
    B.add(new THREE.TorusGeometry(0.03, 0.006, 6, 12, Math.PI), M.alu, m.clone().multiply(TM(0, -0.1, 0.095)));
    B.add(new THREE.BoxGeometry(0.12, 0.024, 0.003), M.white, m.clone().multiply(TM(0, 0.1, 0.092)));
  }

  B.build(root);
  root.traverse((ob) => { if (ob.isMesh) { ob.receiveShadow = true; } });
  return { root, windows, couches, M, wall, consoleY: PY };
}

/* textura das faces do painel: molduras, faixas de identificação, linhas de rótulos (ilegíveis), mostradores */
function consoleTexture(THREE) {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const W = 512, H = 480, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    let s = 77 + i * 13; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    g.fillStyle = '#4f5459'; g.fillRect(0, 0, W, H);
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, 'rgba(255,255,255,0.06)'); grd.addColorStop(1, 'rgba(0,0,0,0.15)'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
    // sub-painéis com bordas
    for (let k = 0; k < 7; k++) {
      const x = r() * W * 0.7, y = r() * H * 0.7, w = 80 + r() * 160, h = 50 + r() * 120;
      g.strokeStyle = 'rgba(235,235,225,0.55)'; g.lineWidth = 2; g.strokeRect(x, y, w, h);
      g.fillStyle = 'rgba(30,32,35,0.25)'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    }
    // linhas de rótulos (texto ilegível: só traços)
    g.fillStyle = 'rgba(240,240,230,0.85)';
    for (let k = 0; k < 120; k++) { const x = r() * W, y = r() * H, w = 6 + r() * 22; g.fillRect(x, y, w, 2.2); }
    // faixas pretas de títulos
    for (let k = 0; k < 4; k++) { g.fillStyle = '#1b1c1e'; const y = 20 + k * 120; g.fillRect(10, y, W - 20, 10); g.fillStyle = 'rgba(240,240,230,0.9)'; for (let q = 0; q < 6; q++) g.fillRect(30 + q * 80, y + 3, 30 + r() * 20, 3); }
    // parafusos
    g.fillStyle = '#8c9196'; for (const [x, y] of [[8, 8], [W - 8, 8], [8, H - 8], [W - 8, H - 8]]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; out.push(t);
  }
  return out;
}
