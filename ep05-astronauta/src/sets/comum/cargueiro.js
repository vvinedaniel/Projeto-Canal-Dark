// Nave de carga genérica e descartável (dono: agente orbita). Sem logotipos. Escala em METROS.
// Eixo da nave = Y local: a ESCOTILHA de atracação (anel CBM) fica na ORIGEM e o corpo vai para −Y (≈ 6,9 m):
//   y 0 … −0,7   anel de atracação + cone adaptador
//   y −0,7 … −5,1 módulo pressurizado (Ø 3,06 m, manta branca com cintas, ponto de agarre do braço robótico)
//   y −5,1 … −6,5 módulo de serviço (manta dourada, tanques, 4 conjuntos de propulsores RCS, motor principal)
//   dois painéis solares circulares (leque) em hastes, nos lados ±X do módulo de serviço
//
//   const c = makeCargo(L, {})
//   c.root            THREE.Group (≈ 14 draw calls)
//   c.hold            Object3D no centro do porão (y ≈ −2,9); c.holdRadius = 1,35, c.holdHalf = 2,0 (meio comprimento)
//   c.cutaway(x)      0 = casco opaco … 1 = casco em raio-x (transparente) mostrando o porão e as prateleiras
//   c.burn(k)         chama do motor principal (0..1)          c.rcs(k, t)  jatinhos dos propulsores (0..1)
//   c.heat(k)         brilho de aquecimento da reentrada (0..1: vermelho → laranja → amarelo)
//   c.breakup(k, t)   0 = inteira … 1 = desfeita: painéis soltam (k 0,15–0,45), corpo parte em pedaços (k > 0,45)
//                     que se afastam girando. c.pieces = [{ obj, center }] (para rastros de fogo no cenário)
//   c.grapple         Object3D do pino de agarre (para o braço robótico)
import * as THREE from 'three';
import * as Mt from './materials.js';
import { Bake, TM, glowTex } from './espaco.js';

function fanTex(L) { // painel em leque: células escuras em faixas radiais
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.fillStyle = '#b08a3e'; g.fillRect(0, 0, S, S);
  const rd = L.rng(5);
  for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x += 16) { const s = 20 + rd() * 14; g.fillStyle = `rgb(${s * 0.5 | 0},${s * 0.75 | 0},${s * 2.4 + 25 | 0})`; g.fillRect(x + 1, y + 1, 14, 6); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

export function makeCargo(L, o = {}) {
  const root = new THREE.Group(); root.name = 'cargueiro';
  const R = 1.53, Rs = 1.42;
  const M = {
    hull: Mt.fabric('#ebe8df', { key: 'cgHull', scale: 0.9, bump: 0.25, pores: 0.1, color: 0.12 }),
    band: Mt.panelWhite('#c9cbc6', { key: 'cgBand', scale: 1 }),
    ring: Mt.steel('#aeb4ba', { key: 'cgRing', m: { roughness: 0.35 } }),
    gold: Mt.foil('#c99640', { key: 'cgGold' }),
    dark: Mt.steel('#3a3f45', { key: 'cgDark', m: { roughness: 0.5, metalness: 0.6 } }),
    nozzle: Mt.steel('#5a5650', { key: 'cgNoz', m: { roughness: 0.3, metalness: 0.9 } }),
    fan: new THREE.MeshStandardMaterial({ map: fanTex(L), roughness: 0.35, metalness: 0.5, side: THREE.DoubleSide }),
    shelf: Mt.panelWhite('#d4d6d2', { key: 'cgShelf', scale: 0.6 }),
    rail: L.mat('#d7a531', { roughness: 0.45, metalness: 0.3 })
  };
  // materiais que ficam transparentes no raio-x (só o casco pressurizado)
  const xmats = [M.hull, M.band];
  const heatMats = [M.hull, M.band, M.ring, M.gold, M.dark, M.nozzle];
  heatMats.forEach((m) => { m.emissive = new THREE.Color('#000000'); });

  const parts = {};
  const mk = (name) => { const g = new THREE.Group(); g.name = name; root.add(g); parts[name] = g; return g; };
  // ---- anel de atracação + cone ----
  {
    const g = mk('nose'), B = new Bake();
    B.add(new THREE.CylinderGeometry(0.95, 0.95, 0.18, 40), M.ring, TM(0, -0.09, 0));
    B.add(new THREE.TorusGeometry(0.95, 0.06, 8, 40), M.dark, TM(0, -0.02, 0, Math.PI / 2));
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; B.add(new THREE.BoxGeometry(0.1, 0.1, 0.16), M.dark, TM(Math.cos(a) * 0.98, -0.12, Math.sin(a) * 0.98, 0, -a)); }
    B.add(new THREE.CylinderGeometry(0.98, R, 0.55, 40, 1, true), M.ring, TM(0, -0.45, 0));
    B.build(g);
  }
  // ---- corpo pressurizado (em 3 anéis, para se partir) ----
  const bodySegs = [[-0.7, -2.15], [-2.15, -3.65], [-3.65, -5.1]];
  bodySegs.forEach(([y0, y1], i) => {
    const g = mk('body' + i), B = new Bake(), h = y0 - y1, yc = (y0 + y1) / 2;
    B.add(new THREE.CylinderGeometry(R, R, h, 48, 1, true), M.hull, TM(0, yc, 0));
    B.add(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.12, 48, 1, true), M.band, TM(0, y0 - 0.06, 0));
    B.add(new THREE.CylinderGeometry(R + 0.02, R + 0.02, 0.12, 48, 1, true), M.band, TM(0, y1 + 0.06, 0));
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2; B.add(new THREE.BoxGeometry(0.06, h - 0.2, 0.025), M.band, TM(Math.cos(a) * (R + 0.01), yc, Math.sin(a) * (R + 0.01), 0, -a)); }
    // corrimãos
    for (let k = 0; k < 2; k++) { const a = (k + i * 0.37) * 2.2; B.rod([Math.cos(a) * (R + 0.12), yc - 0.4, Math.sin(a) * (R + 0.12)], [Math.cos(a) * (R + 0.12), yc + 0.4, Math.sin(a) * (R + 0.12)], 0.025, M.rail, 6); }
    // prateleiras internas (aparecem no raio-x)
    for (const a of [0.4, 2.5, 4.6]) B.add(new THREE.BoxGeometry(0.06, h - 0.1, 1.2), M.shelf, TM(Math.cos(a) * 1.0, yc, Math.sin(a) * 1.0, 0, -a));
    B.build(g);
  });
  // tampa traseira do pressurizado (domo)
  {
    const g = parts.body2, B = new Bake();
    B.add(new THREE.SphereGeometry(R, 40, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.hull, TM(0, -5.1, 0, 0, 0, 0, 1, 0.22, 1));
    B.build(g);
  }
  // ponto de agarre (pino) no lado +Z
  const grapple = new THREE.Object3D(); grapple.position.set(0, -2.6, R + 0.45); parts.body1.add(grapple);
  {
    const B = new Bake();
    B.add(new THREE.BoxGeometry(0.6, 0.6, 0.12), M.band, TM(0, -2.6, R + 0.06));
    B.add(new THREE.CylinderGeometry(0.06, 0.06, 0.4, 10), M.dark, TM(0, -2.6, R + 0.3, Math.PI / 2));
    B.add(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 16), M.dark, TM(0, -2.6, R + 0.5, Math.PI / 2));
    B.build(parts.body1);
  }
  // ---- módulo de serviço ----
  {
    const g = mk('service'), B = new Bake();
    B.add(new THREE.CylinderGeometry(Rs, R * 0.92, 0.35, 40), M.dark, TM(0, -5.25, 0));
    B.add(new THREE.CylinderGeometry(Rs, Rs, 1.0, 40, 1, true), M.gold, TM(0, -5.9, 0));
    B.add(new THREE.CylinderGeometry(Rs + 0.02, Rs + 0.02, 0.08, 40, 1, true), M.dark, TM(0, -5.42, 0));
    B.add(new THREE.CylinderGeometry(Rs * 0.95, Rs * 0.95, 0.06, 40), M.dark, TM(0, -6.42, 0));
    // tanques (esferas) aparecendo por baixo
    for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + Math.PI / 4; B.add(new THREE.SphereGeometry(0.34, 16, 10), M.ring, TM(Math.cos(a) * 0.72, -6.45, Math.sin(a) * 0.72)); }
    // motor principal: sino
    const bell = [[0.12, 0], [0.16, -0.1], [0.22, -0.3], [0.36, -0.7], [0.42, -0.86]].map(([x, y]) => new THREE.Vector2(x, y));
    B.add(new THREE.LatheGeometry(bell, 28), M.nozzle, TM(0, -6.45, 0));
    B.add(new THREE.CylinderGeometry(0.2, 0.25, 0.25, 20), M.dark, TM(0, -6.45, 0));
    // propulsores RCS: 4 conjuntos de 4 bocais
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * Math.PI * 2;
      B.add(new THREE.BoxGeometry(0.3, 0.3, 0.22), M.dark, TM(Math.cos(a) * (Rs + 0.1), -5.9, Math.sin(a) * (Rs + 0.1), 0, -a));
      for (const [dy, dz] of [[0.18, 0], [-0.18, 0], [0, 0.18], [0, -0.18]]) {
        const p = new THREE.Vector3(Math.cos(a) * (Rs + 0.2), -5.9 + dy, Math.sin(a) * (Rs + 0.2)).addScaledVector(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), dz);
        const dir = new THREE.Vector3(0, Math.sign(dy), 0).addScaledVector(new THREE.Vector3(-Math.sin(a), 0, Math.cos(a)), Math.sign(dz)).normalize();
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
        B.add(new THREE.CylinderGeometry(0.03, 0.06, 0.1, 8), M.nozzle, new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1)));
      }
    }
    B.build(g);
  }
  // ---- painéis em leque (dois), em hastes ±X ----
  const fans = [];
  for (const sx of [-1, 1]) {
    const g = mk(sx > 0 ? 'fanR' : 'fanL'), B = new Bake();
    B.strut([sx * Rs, -5.9, 0], [sx * (Rs + 1.6), -5.9, 0], 0.09, M.ring);
    B.add(new THREE.BoxGeometry(0.25, 0.25, 0.25), M.dark, TM(sx * (Rs + 1.65), -5.9, 0));
    const rr = 1.85, cx = sx * (Rs + 1.7 + rr);
    // leque decagonal: 10 gomos triangulares (plano XZ), levemente em "guarda-chuva"
    const pos = [], uv = [];
    for (let k = 0; k < 10; k++) {
      const a0 = k / 10 * Math.PI * 2, a1 = (k + 1) / 10 * Math.PI * 2, dip = 0.08;
      pos.push(cx, -5.9, 0, cx + Math.cos(a0) * rr, -5.9 - dip, Math.sin(a0) * rr, cx + Math.cos(a1) * rr, -5.9 - dip, Math.sin(a1) * rr);
      uv.push(0.5, 0, 0, 1, 1, 1);
    }
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); fg.computeVertexNormals();
    B.add(fg, M.fan);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; B.strut([cx, -5.88, 0], [cx + Math.cos(a) * rr, -5.97, Math.sin(a) * rr], 0.05, M.ring); }
    B.build(g); fans.push(g);
  }
  root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });

  // ---- porão ----
  const hold = new THREE.Object3D(); hold.position.set(0, -2.9, 0); root.add(hold);

  // ---- chama do motor e jatos RCS ----
  const flameMat = new THREE.MeshBasicMaterial({ map: glowTex(128, [[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,220,170,0.8)'], [1, 'rgba(255,140,60,0)']]), color: '#ffd9a8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
  const flame = new THREE.Group(); flame.position.set(0, -7.3, 0); root.add(flame);
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.32, 2.6, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#bfe0ff', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  core.rotation.x = Math.PI; core.position.y = -1.2; flame.add(core);
  for (let i = 0; i < 3; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameMat.map, color: i ? '#ffb070' : '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); s.position.y = -0.3 - i * 0.9; s.scale.setScalar(1.6 - i * 0.3); flame.add(s); }
  flame.visible = false;
  const puffMat = new THREE.SpriteMaterial({ map: glowTex(64, [[0, 'rgba(255,255,255,0.9)'], [0.4, 'rgba(230,240,255,0.35)'], [1, 'rgba(230,240,255,0)']]), color: '#eaf3ff', transparent: true, depthWrite: false });
  const puffs = [];
  for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) {
    const a = k / 4 * Math.PI * 2, s = new THREE.Sprite(puffMat.clone()); s.visible = false; root.add(s);
    puffs.push({ s, a, j });
  }

  // ---- pedaços para a quebra ----
  const rdB = L.rng(o.seed ?? 31);
  const pieceDefs = ['nose', 'body0', 'body1', 'body2', 'service', 'fanL', 'fanR'].map((n, i) => {
    const g = parts[n], box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3());
    return { name: n, obj: g, center: c, vel: new THREE.Vector3((rdB() - 0.5) * 2, (rdB() - 0.5) * 1.6, (rdB() - 0.5) * 2).add(c.clone().setY(0).multiplyScalar(0.6)), spin: new THREE.Vector3((rdB() - 0.5) * 3, (rdB() - 0.5) * 3, (rdB() - 0.5) * 3), start: n.startsWith('fan') ? 0.15 + rdB() * 0.12 : n === 'nose' || n === 'service' ? 0.45 + rdB() * 0.05 : 0.5 + rdB() * 0.1 };
  });
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const heatCol = new THREE.Color();

  return {
    root, hold, holdRadius: 1.35, holdHalf: 2.0, grapple, parts, fans,
    pieces: pieceDefs.map((p) => ({ obj: p.obj, center: p.center, name: p.name })),
    materials: M,
    cutaway(x) {
      const on = x > 0.01;
      xmats.forEach((m) => {
        if (m.transparent !== on) { m.transparent = on; m.depthWrite = !on; m.needsUpdate = true; }
        m.opacity = on ? 1 - 0.82 * x : 1;
      });
      ['body0', 'body1', 'body2'].forEach((n) => parts[n].children.forEach((ms) => { ms.castShadow = x < 0.5; }));
    },
    burn(k) { flame.visible = k > 0.01; flame.scale.set(0.6 + 0.4 * k, k, 0.6 + 0.4 * k); flame.position.y = -7.25 + (1 - k) * 0.4; },
    rcs(k, t = 0) {
      puffs.forEach(({ s, a, j }) => {
        const f = L.fract(t * 2.3 + j / 3), on = k > 0.01;
        s.visible = on; if (!on) return;
        const out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
        s.position.set(Math.cos(a) * (Rs + 0.3), -5.9 + 0.25, Math.sin(a) * (Rs + 0.3)).addScaledVector(out, f * 1.2).y += f * 0.8;
        s.scale.setScalar((0.25 + f * 1.1) * k); s.material.opacity = (1 - f) * 0.8 * k;
      });
    },
    heat(k) {
      heatCol.setRGB(1.0, 0.25 + 0.45 * k, 0.05 + 0.25 * k * k).multiplyScalar(L.sstep(0, 0.4, k) * (0.6 + 2.4 * k));
      heatMats.forEach((m) => { m.emissive.copy(heatCol); m.emissiveIntensity = 1; });
    },
    breakup(k, t = 0) {
      for (const p of pieceDefs) {
        const a = Math.max(0, k - p.start) / (1 - p.start), s = a * a * 1.5 + a * 0.8;
        _q.setFromEuler(_e.set(p.spin.x * a, p.spin.y * a, p.spin.z * a));
        // gira em torno do próprio centro e se afasta
        _m.compose(_v.copy(p.center).addScaledVector(p.vel, s * 3.0), _q, one).multiply(new THREE.Matrix4().makeTranslation(-p.center.x, -p.center.y, -p.center.z));
        p.obj.matrixAutoUpdate = false; p.obj.matrix.copy(_m); p.obj.matrixWorldNeedsUpdate = true;
        p.obj.visible = a < 0.999 || k < 1;
      }
    }
  };
}
