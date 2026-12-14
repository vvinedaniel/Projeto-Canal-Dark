// Estação espacial genérica (dono: agente orbita), inspirada na arquitetura da ISS, SEM logotipos nem bandeiras.
// Escala em METROS: treliça principal de 92 m no eixo X; módulos pressurizados (Ø ~4,4 m) ao longo do eixo Z, sob a treliça
// (eixo dos módulos em y = -5); painéis solares estendidos em ±Z nas pontas da treliça; radiadores brancos; braço robótico.
//
//   const st = makeStation(L, { porthole: false, seed })
//   st.root                     THREE.Group (≈ 25 draw calls; geometria mesclada por material)
//   st.ports.cargo              Object3D na face do porto de atracação de carga (nadir do nó dianteiro, olhando para -Y).
//                               Convenção com makeCargo: a escotilha da nave fica na origem local e o corpo vai para -Y,
//                               então basta `st.ports.cargo.add(cargo.root)` para a nave aparecer atracada.
//   st.ports.window             Object3D no centro da janela lateral do laboratório (normal +X). Só com porthole:true
//                               o casco ganha o furo da janela (vidro em st.parts.windowGlass).
//   st.ports.lab                Object3D no eixo do laboratório (centro do módulo; eixo do módulo = Z local).
//   st.parts.arm                braço robótico: arm.pose({ yaw, sh, el, wr }) (rad); arm.tip = Object3D da garra
//   st.parts.wings              grupos das asas solares (girar .rotation.z muda o ângulo beta)
//   st.bounds                   { x:[-46,46], y:[-12,4], z:[-32,32] }
import * as THREE from 'three';
import * as Mt from './materials.js';
import { Bake, TM, glowTex } from './espaco.js';

const MOD_Y = -5;

/** textura das células solares: células azul-escuras com grade prateada e faixas douradas de kapton */
function solarTex(L, seed = 3) {
  const W = 256, H = 1536, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), rd = L.rng(seed);
  g.fillStyle = '#c99a45'; g.fillRect(0, 0, W, H);
  const cols = 8, rows = 52, mx = 6, cw = (W - mx * 2) / cols, ch = H / rows;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const sh = 18 + rd() * 12, x = mx + i * cw + 1.2, y = j * ch + 1.2;
    g.fillStyle = `rgb(${sh * 0.55 | 0},${sh * 0.8 | 0},${sh * 2.6 + 30 | 0})`; g.fillRect(x, y, cw - 2.4, ch - 2.4);
    g.fillStyle = 'rgba(160,180,220,0.18)'; g.fillRect(x, y + (ch - 2.4) * 0.5, cw - 2.4, 0.8); // barramento
  }
  // faixas douradas de 4 em 4 linhas (dobras do cobertor)
  g.fillStyle = '#d6a24a'; for (let j = 0; j <= rows; j += 4) g.fillRect(0, j * ch - 1.5, W, 3);
  g.fillStyle = '#b8873a'; g.fillRect(0, 0, mx, H); g.fillRect(W - mx, 0, mx, H);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** textura do radiador: painéis brancos com tubos finos (linhas) */
function radTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#eceeea'; g.fillRect(0, 0, 128, 256);
  g.strokeStyle = 'rgba(120,125,130,0.35)'; g.lineWidth = 1.2;
  for (let x = 8; x < 128; x += 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
  g.fillStyle = 'rgba(90,95,100,0.5)'; g.fillRect(0, 0, 128, 3); g.fillRect(0, 253, 128, 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** casco de módulo por revolução (eixo Y local, de y=0 a y=len): cones nas pontas e sulcos entre anéis de blindagem */
function hullProfile(r, len, o = {}) {
  const p = [], hatch = o.hatch ?? 0.85, cone = o.cone ?? 0.75;
  p.push([0.001, -0.05], [hatch, -0.05], [hatch, 0.12], [r * 0.92, cone * 0.6], [r, cone]);
  const n = Math.max(1, Math.round((len - 2 * cone) / (o.ring ?? 1.6)));
  for (let i = 1; i < n; i++) { const y = cone + (len - 2 * cone) * (i / n); p.push([r, y - 0.07], [r - 0.035, y - 0.03], [r - 0.035, y + 0.03], [r, y + 0.07]); }
  p.push([r, len - cone], [r * 0.92, len - cone * 0.6], [hatch, len - 0.12], [hatch, len + 0.05], [0.001, len + 0.05]);
  return p.map(([x, y]) => new THREE.Vector2(x, y));
}

export function makeStation(L, o = {}) {
  const root = new THREE.Group(); root.name = 'estacao';
  const rd = L.rng(o.seed ?? 21);
  // ---- materiais (um de cada; o Bake junta por material) ----
  const M = {
    hull: Mt.panelWhite('#e2e3de', { scale: 1.8 }),
    hullB: Mt.panelWhite('#cfd2cd', { scale: 1.4 }),            // painéis de blindagem levemente mais escuros
    truss: Mt.steel('#b9bdc0', { m: { roughness: 0.5, metalness: 0.6 }, scale: 2 }),
    dark: Mt.steel('#3b4046', { m: { roughness: 0.55, metalness: 0.5 } }),
    box: Mt.panelWhite('#d6d4cc', { scale: 1 }),
    gold: Mt.foil('#cf9c45'),
    silver: Mt.foil('#b9bec4', { key: 'foilS' }),
    rail: L.mat('#d7a531', { roughness: 0.45, metalness: 0.3 }),  // corrimãos de EVA (amarelos)
    black: L.mat('#1d2126', { roughness: 0.6 }),
    solar: new THREE.MeshStandardMaterial({ map: solarTex(L), roughness: 0.32, metalness: 0.55, side: THREE.FrontSide }),
    solarBack: L.mat('#d9d2bf', { roughness: 0.8 }),
    rad: new THREE.MeshStandardMaterial({ map: radTex(), roughness: 0.6, metalness: 0.05 }),
    ruSolar: new THREE.MeshStandardMaterial({ color: '#2a3f7a', roughness: 0.3, metalness: 0.6 }),
    green: Mt.paint('#7f8f7a', { m: { roughness: 0.6 } })
  };
  M.solar.map.wrapS = M.solar.map.wrapT = THREE.RepeatWrapping;
  const B = new Bake();

  /* ---------- treliça principal (eixo X) ---------- */
  const TW = 2.1, X0 = -46, X1 = 46, bay = 4;
  for (const sy of [-1, 1]) for (const sz of [-1, 1]) B.strut([X0, sy * TW, sz * TW], [X1, sy * TW, sz * TW], 0.22, M.truss);
  for (let x = X0; x <= X1 + 1e-6; x += bay) {
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; B.strut([x, a[0] * TW, a[1] * TW], [x, b[0] * TW, b[1] * TW], 0.16, M.truss); }
    if (x + bay <= X1 + 1e-6) for (let i = 0; i < 4; i++) { // diagonais alternadas em cada face
      const a = q[i], b = q[(i + 1) % 4], f = ((x - X0) / bay + i) % 2 === 0;
      B.strut([x, (f ? a : b)[0] * TW, (f ? a : b)[1] * TW], [x + bay, (f ? b : a)[0] * TW, (f ? b : a)[1] * TW], 0.1, M.truss);
    }
  }
  // caixas de equipamentos (ORUs) sobre e na frente da treliça
  for (let i = 0; i < 26; i++) {
    const x = L.lerp(X0 + 3, X1 - 3, rd()); if (Math.abs(Math.abs(x) - 28) < 2.5) continue;
    const face = rd() < 0.6 ? 0 : 1, w = 0.9 + rd() * 1.6, h = 0.5 + rd() * 0.9, d = 0.8 + rd() * 1.4;
    const mt = rd() < 0.2 ? M.gold : rd() < 0.5 ? M.box : M.hullB;
    if (face === 0) B.add(new THREE.BoxGeometry(w, h, d), mt, TM(x, TW + h / 2 + 0.12, L.lerp(-1.2, 1.2, rd())));
    else B.add(new THREE.BoxGeometry(w, d, h), mt, TM(x, L.lerp(-1.2, 1.2, rd()), TW + h / 2 + 0.12));
  }
  // juntas rotativas (alfa) com anéis
  for (const sx of [-1, 1]) {
    B.add(new THREE.CylinderGeometry(2.75, 2.75, 1.6, 40, 1, true), M.hullB, TM(sx * 28, 0, 0, 0, 0, Math.PI / 2));
    B.add(new THREE.TorusGeometry(2.75, 0.12, 8, 48), M.dark, TM(sx * 27.2, 0, 0, 0, Math.PI / 2));
    B.add(new THREE.TorusGeometry(2.75, 0.12, 8, 48), M.dark, TM(sx * 28.8, 0, 0, 0, Math.PI / 2));
  }
  // trilho do braço robótico na face da frente
  B.strut([-14, -TW - 0.15, TW + 0.2], [14, -TW - 0.15, TW + 0.2], 0.25, M.dark, 0.25);

  /* ---------- asas solares ---------- */
  const wings = [];
  const BL = 29, BW = 4.5, z0 = 3.4;
  for (const x of [-42, -33.5, 33.5, 42]) for (const sz of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(x, 0, sz * 2.4); w.rotation.z = (x > 0 ? 1 : -1) * 0.38 + (sz > 0 ? 0.04 : -0.04); root.add(w); wings.push(w);
    const WB = new Bake();
    WB.add(new THREE.BoxGeometry(1.4, 1.4, 2.0), M.box, TM(0, 0, sz * 1.0));               // gimbal beta
    WB.add(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 20), M.dark, TM(0, 0, sz * 0.2, Math.PI / 2));
    WB.strut([0, 0, sz * 1.9], [0, 0, sz * (z0 + BL + 0.6)], 0.32, M.truss);              // mastro
    for (let k = 0; k < 15; k++) { const zz = sz * (z0 + 1 + k * 2); WB.strut([-0.2, 0, zz], [0.2, 0, zz], 0.12, M.truss, 0.4); }
    for (const sx of [-1, 1]) {
      const cx = sx * (BW / 2 + 0.35), zc = sz * (z0 + BL / 2);
      const blanket = new THREE.BoxGeometry(BW, 0.03, BL);
      const uv = blanket.attributes.uv; // repete a textura ao longo do comprimento
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i), uv.getY(i));
      WB.add(blanket, M.solar, TM(cx, 0, zc));
      WB.add(new THREE.BoxGeometry(BW, 0.02, BL), M.solarBack, TM(cx, -0.03, zc));
      WB.add(new THREE.BoxGeometry(BW + 0.3, 0.45, 0.7), M.box, TM(cx, 0, sz * (z0 - 0.35)));     // caixa de contenção (base)
      WB.add(new THREE.BoxGeometry(BW + 0.3, 0.25, 0.4), M.dark, TM(cx, 0, sz * (z0 + BL + 0.25))); // barra da ponta
      WB.strut([sx * 0.2, 0, sz * (z0 + BL + 0.25)], [cx, 0, sz * (z0 + BL + 0.25)], 0.12, M.truss);
    }
    WB.build(w);
  }

  /* ---------- radiadores (painéis brancos sanfonados, pendurados para trás em -Z) ---------- */
  for (const sx of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(sx * 15.5, 0, -TW); g.rotation.x = -0.12; root.add(g);
    const RB = new Bake();
    RB.add(new THREE.BoxGeometry(2.0, 1.2, 1.4), M.box, TM(0, 0, -0.5));
    for (let i = 0; i < 7; i++) {
      const z = -1.4 - i * 2.75 - 1.3, tilt = (i % 2 ? 1 : -1) * 0.035;
      RB.add(new THREE.BoxGeometry(3.6, 0.1, 2.6), M.rad, TM(0, Math.sin(tilt) * 1.3, z, tilt));
      RB.add(new THREE.BoxGeometry(3.7, 0.14, 0.12), M.truss, TM(0, 0, z - 1.36));
    }
    RB.strut([-1.9, 0, -1.2], [-1.9, 0, -20.7], 0.14, M.truss); RB.strut([1.9, 0, -1.2], [1.9, 0, -20.7], 0.14, M.truss);
    RB.build(g);
  }
  // radiadores menores dos módulos (fotovoltaicos) perto do centro, para cima
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) B.add(new THREE.BoxGeometry(0.08, 2.4, 3.2), M.rad, TM(sx * 6.5 + sx * i * 0.25, TW + 1.6 + i * 2.45, 0, 0, 0, sx * 0.05));
  }

  /* ---------- módulos pressurizados (eixo Z, em y = MOD_Y) ---------- */
  const modules = [];
  /** módulo ao longo de um eixo: a→b (pontos), raio r; anéis de blindagem, costuras longitudinais, corrimãos */
  function moduleAlong(a, b, r, o2 = {}) {
    const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const base = new THREE.Matrix4().compose(A, q, new THREE.Vector3(1, 1, 1));
    const mm = (m) => base.clone().multiply(m);
    if (!o2.custom) B.add(new THREE.LatheGeometry(hullProfile(r, len, o2), 48), o2.mat ?? M.hull, base);
    // costuras longitudinais (painéis de blindagem)
    const nS = o2.seams ?? 10;
    for (let i = 0; i < nS; i++) {
      const ang = (i / nS) * Math.PI * 2 + 0.17;
      B.add(new THREE.BoxGeometry(0.05, len - 1.8, 0.035), M.hullB, mm(TM(Math.cos(ang) * (r + 0.005), len / 2, Math.sin(ang) * (r + 0.005), 0, -ang)));
    }
    // corrimãos amarelos (pares de pés + barra)
    const nR = o2.rails ?? Math.round(len / 2.2);
    for (let i = 0; i < nR; i++) {
      const ang = rd() * Math.PI * 2, y = L.lerp(1.2, len - 1.2, (i + 0.5) / nR), R2 = r + 0.12;
      const p0 = [Math.cos(ang) * R2, y - 0.35, Math.sin(ang) * R2], p1 = [Math.cos(ang) * R2, y + 0.35, Math.sin(ang) * R2];
      const pv = new THREE.Vector3(...p0).applyMatrix4(base), pw = new THREE.Vector3(...p1).applyMatrix4(base);
      B.rod(pv.toArray(), pw.toArray(), 0.025, M.rail, 6);
      for (const p of [p0, p1]) { const s = new THREE.Vector3(p[0] * r / R2, p[1], p[2] * r / R2).applyMatrix4(base), e = new THREE.Vector3(...p).applyMatrix4(base); B.rod(s.toArray(), e.toArray(), 0.02, M.rail, 6); }
    }
    // caixas e antenas sobre o casco
    for (let i = 0; i < (o2.gear ?? 3); i++) {
      const ang = rd() * Math.PI * 2, y = L.lerp(1.4, len - 1.4, rd()), s = 0.35 + rd() * 0.5;
      B.add(new THREE.BoxGeometry(s * 1.4, s * 1.6, s), rd() < 0.35 ? M.gold : M.box, mm(TM(Math.cos(ang) * (r + s / 2), y, Math.sin(ang) * (r + s / 2), 0, -ang)));
    }
    modules.push({ a: A, b: Bv, r });
    return base;
  }
  const Y = MOD_Y;
  // ligação da treliça ao nó central
  B.add(new THREE.BoxGeometry(3.4, 2.6, 3.4), M.hullB, TM(0, -TW - 0.9, 0));
  B.add(new THREE.CylinderGeometry(1.4, 1.6, 1.2, 24), M.dark, TM(0, -TW - 2.5, 0));
  moduleAlong([0, Y, -3.6], [0, Y, 3.6], 2.3, { ring: 3, seams: 8 });                      // nó central
  const labBase = moduleAlong([0, Y, 3.6], [0, Y, 12.8], 2.15, { custom: !!o.porthole });  // laboratório (janela lateral)
  moduleAlong([0, Y, 12.8], [0, Y, 18.4], 2.3, { ring: 3, seams: 8 });                     // nó dianteiro
  moduleAlong([0, Y, 18.4], [0, Y, 20.4], 1.25, { hatch: 0.7, cone: 0.4, seams: 6, rails: 1, gear: 0 }); // adaptador de acoplagem
  moduleAlong([-2.3, Y, 15.6], [-10.2, Y, 15.6], 2.2, { gear: 4 });                          // módulo lateral esquerdo
  moduleAlong([2.3, Y, 15.6], [13.8, Y, 15.6], 2.2, { gear: 4 });                            // módulo lateral direito
  // plataforma externa no fim do módulo direito + logística em cima
  B.add(new THREE.BoxGeometry(4.6, 0.5, 4.2), M.box, TM(16.6, Y - 0.8, 15.6));
  for (let i = 0; i < 5; i++) B.add(new THREE.BoxGeometry(0.9, 0.7 + (i % 2) * 0.4, 1.1), i % 2 ? M.gold : M.hullB, TM(15.0 + i * 0.8, Y - 0.2, 14.3 + (i % 3) * 1.1));
  moduleAlong([7.5, Y + 2.0, 15.6], [7.5, Y + 6.4, 15.6], 2.0, { gear: 2, rails: 2 });     // logística vertical
  // nó com cúpula (à esquerda do nó central) — a cúpula olha para a Terra (-Y)
  moduleAlong([-2.3, Y, 0], [-9.4, Y, 0], 2.2, { gear: 2 });
  {
    const cx = -7.2, cy = Y - 2.2;
    B.add(new THREE.CylinderGeometry(1.25, 1.45, 0.7, 6), M.hullB, TM(cx, cy - 0.3, 0));
    B.add(new THREE.CylinderGeometry(0.75, 1.25, 0.5, 6), M.hullB, TM(cx, cy - 0.9, 0));
    B.add(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 24), M.black, TM(cx, cy - 1.17, 0));
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.PI / 6; B.add(new THREE.BoxGeometry(0.55, 0.36, 0.04), M.black, TM(cx + Math.cos(a) * 1.0, cy - 0.9, Math.sin(a) * 1.0, 0, -a + Math.PI / 2, 0).multiply(TM(0, 0, 0, 0.75))); }
  }
  // segmento "russo": módulo de carga e módulo de serviço (diâmetro escalonado) para trás
  moduleAlong([0, Y, -3.6], [0, Y, -16], 2.05, { mat: Mt.panelWhite('#d9dbd3', { scale: 1.6, key: 'pw2' }), gear: 4 });
  {
    const base = new THREE.Matrix4().compose(new THREE.Vector3(0, Y, -16), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1)), new THREE.Vector3(1, 1, 1));
    const prof = [[0.001, -0.05], [1.0, -0.05], [1.2, 0.3], [1.45, 0.6], [1.45, 4.2], [2.05, 4.9], [2.1, 5.3], [2.1, 11.6], [1.7, 12.4], [0.9, 12.6], [0.001, 12.6]].map(([x, y]) => new THREE.Vector2(x, y));
    B.add(new THREE.LatheGeometry(prof, 40), M.hullB, base);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; B.add(new THREE.BoxGeometry(0.06, 6, 0.04), M.dark, base.clone().multiply(TM(Math.cos(a) * 2.12, 8.4, Math.sin(a) * 2.12, 0, -a))); }
    for (const sx of [-1, 1]) { // painéis solares próprios do módulo de serviço
      B.strut([sx * 2.0, Y, -24.4], [sx * 3.2, Y, -24.4], 0.2, M.truss);
      for (let k = 0; k < 4; k++) B.add(new THREE.BoxGeometry(2.3, 0.04, 3.0), M.ruSolar, TM(sx * (4.5 + k * 2.4), Y, -24.4, 0.5 * sx));
    }
    B.add(new THREE.CylinderGeometry(0.9, 0.9, 0.8, 20), M.dark, TM(0, Y, -29.0, Math.PI / 2));
  }

  /* ---------- laboratório com janela (porthole) ---------- */
  const ports = { cargo: new THREE.Object3D(), window: new THREE.Object3D(), lab: new THREE.Object3D() };
  ports.lab.position.set(0, Y, 8.2); root.add(ports.lab);
  const parts = { wings };
  if (o.porthole) {
    // casco do laboratório montado como grade (ângulo × comprimento) sem as células da janela
    const r = 2.15, len = 9.2, z0L = 3.6, WY = 8.2, wr = 0.62, na = 96, nl = 64, pos = [], idx = [];
    const prof = hullProfile(r, len, {});
    const lat = new THREE.LatheGeometry(prof, na); // usamos os vértices do torno e descartamos os triângulos da janela
    const pa = lat.attributes.position, ix = lat.index.array, keep = [];
    const v = new THREE.Vector3();
    for (let i = 0; i < ix.length; i += 3) {
      v.set(0, 0, 0); for (let k = 0; k < 3; k++) { v.x += pa.getX(ix[i + k]) / 3; v.y += pa.getY(ix[i + k]) / 3; v.z += pa.getZ(ix[i + k]) / 3; }
      // no espaço do torno: eixo Y = eixo do módulo; a janela fica em +X do mundo. Depois da rotação (Y→Z) +X continua +X.
      const ang = Math.atan2(v.z, v.x), arc = ang * r, along = v.y - (WY - z0L);
      if (Math.hypot(arc, along) < wr * 0.86 && v.x > 0) continue;
      keep.push(ix[i], ix[i + 1], ix[i + 2]);
    }
    lat.setIndex(keep);
    B.add(lat, M.hull, labBase);
    // moldura da janela (anel grosso) + túnel até o interior
    const wpos = new THREE.Vector3(r, Y, WY);
    ports.window.position.copy(wpos); root.add(ports.window);
    const ring = new THREE.LatheGeometry([[wr * 0.78, -0.55], [wr * 0.8, 0.02], [wr * 1.25, 0.06], [wr * 1.3, -0.02], [wr * 1.32, -0.12]].map(([a, b]) => new THREE.Vector2(a, b)), 40);
    B.add(ring, M.dark, TM(r - 0.02, Y, WY, 0, 0, -Math.PI / 2));
    B.add(new THREE.TorusGeometry(wr * 1.05, 0.05, 8, 40), M.rail, TM(r + 0.05, Y, WY, 0, Math.PI / 2));
    const glassM = new THREE.MeshPhysicalMaterial({ color: '#9fc4dc', roughness: 0.04, metalness: 0.1, transmission: 0, transparent: true, opacity: 0.16, depthWrite: false, envMapIntensity: 2.2, side: THREE.DoubleSide });
    const glass = new THREE.Mesh(new THREE.CircleGeometry(wr * 0.79, 40), glassM); glass.position.set(r - 0.05, Y, WY); glass.rotation.y = Math.PI / 2; glass.renderOrder = 5; glass.castShadow = false;
    root.add(glass); parts.windowGlass = glass;
  }

  /* ---------- porto de carga (nadir do nó dianteiro) ---------- */
  {
    const px = 0, pz = 15.6, py = Y - 2.3;
    B.add(new THREE.CylinderGeometry(1.15, 1.3, 0.7, 28), M.hullB, TM(px, py - 0.15, pz));
    B.add(new THREE.TorusGeometry(1.0, 0.08, 8, 32), M.dark, TM(px, py - 0.5, pz, Math.PI / 2));
    ports.cargo.position.set(px, py - 0.55, pz); root.add(ports.cargo);
  }

  /* ---------- braço robótico (2 lanças, 7 juntas simplificadas em 4) ---------- */
  const arm = new THREE.Group(); arm.position.set(4, -TW - 0.4, TW + 0.5); root.add(arm);
  {
    const boom = Mt.panelWhite('#eeeeea', { scale: 0.8, key: 'boom' });
    const joint = (parent, len) => { // cria segmento ao longo de +Y do pivô
      const g = new THREE.Group(); parent.add(g);
      const JB = new Bake();
      JB.add(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 20), M.hullB, TM(0, 0, 0, 0, 0, Math.PI / 2));
      JB.add(new THREE.CylinderGeometry(0.2, 0.2, len - 0.4, 16), boom, TM(0, len / 2, 0));
      for (const yy of [0.25 * len, 0.5 * len, 0.75 * len]) JB.add(new THREE.CylinderGeometry(0.215, 0.215, 0.18, 16), M.black, TM(0, yy, 0));
      JB.build(g);
      return g;
    };
    const base = new THREE.Group(); arm.add(base);
    const BB = new Bake();
    BB.add(new THREE.BoxGeometry(1.2, 0.5, 1.2), M.box, TM(0, 0.0, 0));
    BB.add(new THREE.CylinderGeometry(0.35, 0.35, 0.9, 20), M.hullB, TM(0, -0.6, 0));
    BB.build(base);
    const yaw = new THREE.Group(); yaw.position.y = -1.0; base.add(yaw);
    const sh = joint(yaw, 8.0); sh.rotation.x = Math.PI; // pendurado para baixo
    const el = new THREE.Group(); el.position.y = 8.0; sh.add(el); const el2 = joint(el, 8.0);
    const wr = new THREE.Group(); wr.position.y = 8.0; el2.add(wr);
    const WB = new Bake();
    WB.add(new THREE.CylinderGeometry(0.3, 0.3, 0.6, 18), M.hullB, TM(0, 0, 0, 0, 0, Math.PI / 2));
    WB.add(new THREE.CylinderGeometry(0.34, 0.34, 1.0, 20), M.hullB, TM(0, 0.7, 0));
    WB.add(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 20), M.dark, TM(0, 1.22, 0));
    WB.build(wr);
    const tip = new THREE.Object3D(); tip.position.y = 1.3; wr.add(tip);
    parts.arm = { root: arm, tip, pose({ yaw: y = 0, sh: s = 0.6, el: e = -1.2, wr: w = 0.6 } = {}) { yaw.rotation.y = y; sh.rotation.x = Math.PI + s; el.rotation.x = e; wr.rotation.x = w; } };
    parts.arm.pose({});
  }

  B.build(root);
  root.traverse((m) => { if (m.isMesh && m !== parts.windowGlass) { m.castShadow = true; m.receiveShadow = true; } });
  return { root, ports, parts, modules, bounds: { x: [-46, 46], y: [-12, 4], z: [-32, 32] }, materials: M };
}
