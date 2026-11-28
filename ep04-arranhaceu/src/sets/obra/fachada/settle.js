// RECALQUE (S.settle, "Deslocamento exagerado para visualização"): pinos de recalque nos pilares do térreo (surgem
// com S.settle.pins), mira graduada apoiada no pino principal segurada por um operário, NÍVEL ÓPTICO num tripé com
// operário (fora da área de influência, sobre um marco de referência), linha de visada luminosa (S.settle.read) e o
// indicador didático 3D na face (barra com faixa verde "limite de projeto", SEM números) cujo marcador desce junto
// com S.settle.dy e para dentro da faixa (destaque em S.settle.limit).
//   Pinos, mira e operário da mira vão no grupo settle (descem com a torre); nível, marco e indicador ficam na cena.
import * as THREE from 'three';
const posd = (m, x, y, z) => { m.position.set(x, y, z); return m; };
import { RoundedBoxGeometry } from '../../../lib.js';
import { mergeStatic } from './panels.js';

/** operário simples (só se a cidade não fornecer shared.makeWorker) */
export function fallbackWorker(Mt, o = {}) {
  const g = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: '#b07a55', roughness: 0.7 }), pants = Mt.paint('#2f3b52', { streak: 0 }), vest = Mt.paint(o.vest ?? '#ff7a1a'), hat = Mt.paint(o.hat ?? '#f4f4f0'), boot = Mt.rubber('#2a2420');
  const add = (geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = true; g.add(k); return k; };
  add(new RoundedBoxGeometry(0.16, 0.85, 0.2, 2, 0.05), pants, -0.1, 0.47, 0); add(new RoundedBoxGeometry(0.16, 0.85, 0.2, 2, 0.05), pants, 0.1, 0.47, 0);
  add(new RoundedBoxGeometry(0.18, 0.1, 0.3, 2, 0.04), boot, -0.1, 0.05, 0.04); add(new RoundedBoxGeometry(0.18, 0.1, 0.3, 2, 0.04), boot, 0.1, 0.05, 0.04);
  add(new RoundedBoxGeometry(0.44, 0.62, 0.26, 2, 0.08), vest, 0, 1.2, 0);
  const band = add(new THREE.BoxGeometry(0.45, 0.05, 0.27), Mt.paint('#e8e8d8'), 0, 1.12, 0); band.material.emissive = new THREE.Color('#555');
  const la = add(new RoundedBoxGeometry(0.12, 0.6, 0.12, 2, 0.04), vest, -0.29, 1.16, 0); const ra = add(new RoundedBoxGeometry(0.12, 0.6, 0.12, 2, 0.04), vest, 0.29, 1.16, 0);
  add(new THREE.SphereGeometry(0.12, 14, 10), skin, 0, 1.65, 0);
  add(new THREE.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), hat, 0, 1.69, 0);
  add(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 14), hat, 0, 1.69, 0.02);
  g.userData.arms = [la, ra];
  return g;
}
function worker(ctx, o) {
  const { shared, Mt } = ctx;
  if (shared.makeWorker) { try { const w = shared.makeWorker(o); if (w) return w; } catch (e) { /* usa o local */ } }
  const w = fallbackWorker(Mt, o); mergeStatic(w); return w;
}

/** textura da mira: faixas em "E" alternadas (preto/vermelho sobre branco), sem algarismos */
function staffTex() {
  const c = document.createElement('canvas'); c.width = 32; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#f2efe6'; g.fillRect(0, 0, 32, 512);
  for (let i = 0; i < 30; i++) {
    const y = i * 512 / 30, col = Math.floor(i / 10) % 2 ? '#c4302b' : '#151515';
    g.fillStyle = col; g.fillRect(2, y, 14, 512 / 60); g.fillRect(2, y + 512 / 120, 6, 512 / 60); if (i % 5 === 0) g.fillRect(16, y, 12, 512 / 60);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildSettle(ctx, sceneRoot, settleRoot) {
  const { Lo, Mt } = ctx;
  const T = Lo.TOWER, cs = T.colSize(0) / 2, PY = 0.6;
  const steel = Mt.steel('#b9bec4'), brass = Mt.steel('#c7a25a'), yel = Mt.paint('#f2c02e'), dark = Mt.steel('#34383d');
  const sg = new THREE.Group(); settleRoot.add(sg);       // desce com a torre
  const fg = new THREE.Group(); sceneRoot.add(fg);        // fixo (fora da área de influência)

  /* ---------- pinos de recalque (pilares do térreo: fileira da frente e lateral direita) ---------- */
  const pinG = new THREE.CylinderGeometry(0.07, 0.07, 0.22, 10).rotateX(Math.PI / 2).translate(0, 0, 0.11);
  const headG = new THREE.SphereGeometry(0.1, 12, 8);
  const pins = [];
  const addPin = (x, z, nx, nz, hero) => pins.push({ x, z, nx, nz, hero });
  // pilares de periferia por dentro da laje (face externa em ±15): centro pelo colAt da torre, se houver
  const colAt = ctx.shared.tower?.colAt || ((x, z, sz) => [Math.abs(x) > T.x1 - 1e-3 ? Math.sign(x) * (T.x1 - sz / 2) : x, Math.abs(z) > T.z1 - 1e-3 ? Math.sign(z) * (T.z1 - sz / 2) : z]);
  for (const x of T.colsX) addPin(colAt(x, T.z1, 2 * cs)[0], T.z1, 0, 1, false);          // face frontal dos pilares da frente
  for (const z of T.colsZ.slice(0, -1)) addPin(T.x1, colAt(T.x1, z, 2 * cs)[1], 1, 0, false); // face lateral dos pilares da direita
  const HERO = { x: T.x1, z: colAt(T.x1, T.z1, 2 * cs)[1] }; addPin(HERO.x, HERO.z, 1, 0, true);  // pino principal: pilar do canto, face +x  // pino principal: canto frente-direita
  const pinM = new THREE.InstancedMesh(pinG, steel, pins.length), pinH = new THREE.InstancedMesh(headG, brass, pins.length);
  const haloM = new THREE.MeshBasicMaterial({ color: Lo.COL.load, transparent: true, depthWrite: false, toneMapped: false });
  const halo = new THREE.InstancedMesh(new THREE.TorusGeometry(0.28, 0.035, 6, 24), haloM, pins.length);
  for (const m of [pinM, pinH]) { m.castShadow = true; sg.add(m); m.frustumCulled = false; }
  halo.frustumCulled = false; halo.renderOrder = 22; sg.add(halo);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);

  /* ---------- mira graduada sobre o pino principal + operário segurando ---------- */
  const staff = new THREE.Group(); sg.add(staff); staff.position.set(HERO.x + 0.26, PY + 0.08, HERO.z);
  const sm = new THREE.MeshStandardMaterial({ map: staffTex(), roughness: 0.6 });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 3.0, 0.2), [dark, dark, dark, dark, sm, sm]); bar.position.y = 1.5; bar.castShadow = true; staff.add(bar);
  bar.rotation.y = -Math.PI / 2;     // a face graduada olha para +x (para o nível)
  const bubble = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), yel); bubble.position.set(0, 1.4, -0.08); staff.add(bubble);
  const wStaff = worker(ctx, { pose: 'standing', vest: '#ff7a1a' }); wStaff.position.set(HERO.x + 0.9, 0, HERO.z - 0.55); wStaff.rotation.y = -Math.PI / 2 - 0.5; sg.add(wStaff);

  /* ---------- nível óptico no tripé + operário + marco de referência ---------- */
  const LV = { x: 27.4, z: 13.2 };
  const lvl = new THREE.Group(); fg.add(lvl); lvl.position.set(LV.x, 0, LV.z);
  const legs = [];
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 1.5, 6).translate(0, -0.75, 0), Mt.paint('#d9b23a')); l.position.y = 1.42; l.castShadow = true; lvl.add(l); legs.push(l); }
  const headP = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.08, 14), dark); headP.position.y = 1.44; lvl.add(headP);
  const scope = new THREE.Group(); scope.position.y = 1.6; lvl.add(scope);
  const body = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.15, 0.16, 2, 0.03), Mt.paint('#ece8dc')); scope.add(body);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.42, 14).rotateZ(Math.PI / 2), Mt.paint('#2c2f33')); tube.position.y = 0.02; scope.add(tube);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.045, 14).rotateY(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#203040', metalness: 0.9, roughness: 0.05 })); lens.position.set(-0.215, 0.02, 0); scope.add(lens);
  scope.add(posd(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.05), Mt.paint('#c23a2a')), 0.05, 0.1, 0));
  scope.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scope.rotation.y = Math.atan2(HERO.z - LV.z, -(HERO.x + 0.29 - LV.x));   // objetiva (−x local) apontada para a mira
  const wLvl = worker(ctx, { pose: 'standing', vest: '#ffd21a' }); wLvl.position.set(LV.x + 0.62, 0, LV.z - 0.12); wLvl.rotation.y = -Math.PI / 2 + 0.2; fg.add(wLvl);
  const bench = new THREE.Group(); fg.add(bench); bench.position.set(LV.x + 1.4, 0, LV.z + 1.1);
  bench.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.6), Mt.concrete('#9d978d')), posd(new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 6), brass), 0, 0.07, 0));
  bench.children[0].position.y = 0.04;

  /* ---------- linha de visada (luminosa) ---------- */
  const sight = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 6).rotateZ(Math.PI / 2).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: '#9ff3ff', transparent: true, toneMapped: false, depthWrite: false }));
  sight.renderOrder = 23; fg.add(sight);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#c8fbff', transparent: true, toneMapped: false })); dot.renderOrder = 23; fg.add(dot);
  const A = new THREE.Vector3(LV.x - 0.2, 1.62, LV.z), B = new THREE.Vector3(HERO.x + 0.3, 1.62, HERO.z), dir = B.clone().sub(A), len = dir.length();
  sight.position.copy(A); sight.rotation.y = Math.atan2(-dir.z, dir.x);

  /* ---------- linha de referência (cota original do pino) até o indicador ---------- */
  const IND = { x: 22.2, z: Lo.ZF - 0.6 };
  const refL = new THREE.Mesh(new THREE.BoxGeometry(1, 0.04, 0.04), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8, toneMapped: false }));
  fg.add(refL); refL.position.set((HERO.x + 0.3 + IND.x - 0.6) / 2, PY, HERO.z); refL.scale.x = IND.x - 0.6 - (HERO.x + 0.3);

  /* ---------- indicador didático (sem números) ---------- */
  const ind = new THREE.Group(); fg.add(ind); ind.position.set(IND.x, 0, IND.z);
  const Y0 = 8.6, YL = 4.5, YB = 2.5;          // a barra fica num poste: a linha de visada passa por baixo          // zero (topo), limite de projeto, fundo da escala
  const frameM = Mt.steel('#2d3238');
  ind.add(posd(new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.3, 0.9, 2, 0.06), Mt.concrete('#a9a397')), 0, 0.15, 0));
  ind.add(posd(new THREE.Mesh(new RoundedBoxGeometry(0.95, Y0 - YB + 0.7, 0.42, 2, 0.08), frameM), 0, (Y0 + YB) / 2, 0));
  ind.add(posd(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, YB - 0.3, 10), frameM), 0, (YB - 0.3) / 2 + 0.3, 0));
  const goodM = new THREE.MeshStandardMaterial({ color: Lo.COL.good, emissive: Lo.COL.good, emissiveIntensity: 0.25, roughness: 0.4 });
  const warnM = new THREE.MeshStandardMaterial({ color: Lo.COL.warn, emissive: Lo.COL.warn, emissiveIntensity: 0.15, roughness: 0.4 });
  const green = new THREE.Mesh(new THREE.BoxGeometry(0.62, Y0 - YL, 0.1), goodM); green.position.set(0, (Y0 + YL) / 2, 0.2); ind.add(green);
  const red = new THREE.Mesh(new THREE.BoxGeometry(0.62, YL - YB, 0.1), warnM); red.position.set(0, (YL + YB) / 2, 0.2); ind.add(red);
  const zero = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.07, 0.14), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); zero.position.set(0, Y0, 0.22); ind.add(zero);
  const limM = new THREE.MeshBasicMaterial({ color: '#eafff0', toneMapped: false });
  const lim = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.1, 0.16), limM); lim.position.set(0, YL, 0.22); ind.add(lim);
  const mk = new THREE.Group(); ind.add(mk);
  const mkM = new THREE.MeshStandardMaterial({ color: Lo.COL.load, emissive: Lo.COL.load, emissiveIntensity: 0.8 });
  mk.add(posd(new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.62, 3).rotateZ(-Math.PI / 2), mkM), -0.85, 0, 0.22));
  mk.add(posd(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.2), mkM), 0, 0, 0.26));
  ind.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  mergeStatic(ind, [mk, green, lim]); mergeStatic(scope); mergeStatic(bench);

  const sstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  return {
    pins, HERO, IND, LV,
    update(t, S) {
      const st = S.settle, on = st.a > 0.005;
      // pinos: ficam instalados depois de surgirem (são permanentes)
      const pk = S.t > 96 ? Math.max(st.pins, S.t > 106 ? 1 : 0) : st.pins;
      pinM.visible = pinH.visible = pk > 0.001;
      pins.forEach((p, i) => {
        const k = sstep(i / pins.length * 0.6, i / pins.length * 0.6 + 0.4, pk), out = 0.22 * k;
        Q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), P.set(p.nx, 0, p.nz));
        M.compose(P.set(p.x - p.nx * 0.2 + p.nx * out, PY, p.z - p.nz * 0.2 + p.nz * out), Q, Sc.set(1, 1, 1)); pinM.setMatrixAt(i, M);
        M.compose(P.set(p.x + p.nx * (out + 0.02), PY, p.z + p.nz * (out + 0.02)), Q, Sc.setScalar(k > 0.02 ? 1 : 0.001)); pinH.setMatrixAt(i, M);
        const hl = on ? (p.hero ? Math.max(0.6, 1 - st.read) : 1) * sstep(0, 0.3, k) * (1 - sstep(0.6, 1, st.read * 0 + st.limit)) : 0;
        Q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), P.set(p.nx, 0, p.nz));
        M.compose(P.set(p.x + p.nx * (out + 0.03), PY, p.z + p.nz * (out + 0.03)), Q, Sc.setScalar(hl * (1 + 0.15 * Math.sin(t * 6 + i)) + 0.001)); halo.setMatrixAt(i, M);
      });
      pinM.instanceMatrix.needsUpdate = pinH.instanceMatrix.needsUpdate = halo.instanceMatrix.needsUpdate = true;
      halo.visible = on; haloM.opacity = 0.9;
      // equipe, nível, mira
      for (const o of [staff, wStaff, lvl, wLvl, bench]) o.visible = on;
      const open = sstep(0, 1, st.pins);
      legs.forEach((l, i) => { const ang = i * 2.094 + 0.4; l.rotation.set(0, 0, 0); l.rotation.order = 'YXZ'; l.rotation.y = ang; l.rotation.x = 0.06 + 0.32 * open; });
      // linha de visada (cresce do nível até a mira e fica) + ponto de leitura
      const r = st.read * (on ? 1 : 0);
      sight.visible = r > 0.01; sight.scale.x = Math.max(0.01, len * r); sight.material.opacity = 0.85 + 0.15 * Math.sin(t * 8);
      dot.visible = r > 0.98; dot.position.copy(B); dot.scale.setScalar(1 + 0.3 * Math.sin(t * 7));
      // referência e indicador
      const ik = on ? sstep(0, 1, st.read) : 0;
      refL.visible = ik > 0.01; refL.material.opacity = 0.8 * ik;
      ind.visible = ik > 0.01; ind.scale.set(1, Math.max(0.01, ik), 1);
      const frac = Math.min(1, -st.dy / 0.9);             // 0 (sem recalque) … 1 (recalque máximo exagerado)
      mk.position.y = Y0 - frac * (Y0 - YL) * 0.62;        // para dentro da faixa verde, acima do limite
      const lk = st.limit;
      goodM.emissiveIntensity = 0.25 + 0.9 * lk * (0.85 + 0.15 * Math.sin(t * 5));
      lim.scale.x = 1 + 0.25 * lk;
    }
  };
}
