// ACABAMENTO DO TÉRREO (S.build.finish): pé-direito duplo com vitrine de vidro recuada atrás dos pilares, forro sob o
// balanço da fachada com luminárias, portaria com porta giratória na face direita (+x), marquise metálica com
// tirantes, praça com piso em placas assentadas a partir da torre, floreiras com árvores, bancos e postes.
// Térreo (vitrine, forro, porta, marquise) vai no grupo settle; a praça fica na cena.
import * as THREE from 'three';
const posd = (m, x, y, z) => { m.position.set(x, y, z); return m; };
import { BGU, rng, RoundedBoxGeometry } from '../../../lib.js';
import { boxFaces, litPatch } from './panels.js';

export function buildFinish(ctx, settleRoot, sceneRoot, panels) {
  const { Lo, Mt, shared } = ctx;
  const T = Lo.TOWER, IN = 13.85, H0 = 0.1, H1 = 5.6, E = panels.E;
  const lobby = new THREE.Group(); settleRoot.add(lobby);
  const plaza = new THREE.Group(); sceneRoot.add(plaza);
  const rd = rng(909), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3(), Eu = new THREE.Euler();

  /* ---------- vitrine do térreo (vidro acende com as luzes; sempre "acesa" quando S.build.lights > 0) ---------- */
  const U = { uLights: { value: 0 }, uLitI: { value: 0.32 } };
  const gm = litPatch(Mt.facadeGlass(shared, '#7d98a6', { metalness: 0.85, roughness: 0.05, side: THREE.DoubleSide }), U, 'lobby');
  const NP = 10, PW = (2 * IN) / NP, gGeo = new THREE.PlaneGeometry(PW - 0.12, H1 - H0 - 0.12);
  const panes = []; const faceRot = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const at = (f, a) => (f === 0 ? [a, IN] : f === 1 ? [IN, -a] : f === 2 ? [-a, -IN] : [-IN, a]);
  for (let f = 0; f < 4; f++) for (let j = 0; j < NP; j++) { const a = -IN + PW * (j + 0.5); if (f === 1 && Math.abs(-a - -3) < PW * 0.6) continue; panes.push([f, a]); }
  const lit = new Float32Array(panes.length * 2); for (let i = 0; i < panes.length; i++) { lit[i * 2] = 0.02 + rd() * 0.25; lit[i * 2 + 1] = 0; }
  gGeo.setAttribute('aLit', new THREE.InstancedBufferAttribute(lit, 2));
  const glass = new THREE.InstancedMesh(gGeo, gm, panes.length); glass.castShadow = true; glass.receiveShadow = true; glass.frustumCulled = false; lobby.add(glass);
  const fr = [];
  panes.forEach(([f, a], i) => {
    const [x, z] = at(f, a); Q.setFromEuler(Eu.set(0, faceRot[f], 0)); M.compose(P.set(x, (H0 + H1) / 2, z), Q, Sc.set(1, 1, 1)); glass.setMatrixAt(i, M);
  });
  for (let f = 0; f < 4; f++) {
    for (let j = 0; j <= NP; j++) { const g = boxFaces(0.1, H1 - H0, 0.22, -IN + PW * j, (H0 + H1) / 2, 0.06, [0, 1, 4]); g.rotateY(faceRot[f]); const [x, z] = at(f, 0); g.translate(x, 0, z); fr.push(g); }
    for (const y of [H0 + 0.05, 3.0, H1 - 0.05]) { const g = boxFaces(2 * IN, 0.1, 0.2, 0, y, 0.06, [2, 3, 4]); g.rotateY(faceRot[f]); const [x, z] = at(f, 0); g.translate(x, 0, z); fr.push(g); }
    // forro sob o balanço da fachada (do vidro do térreo até o plano da fachada)
    const s = new THREE.BoxGeometry(2 * E + 0.2, 0.12, E - IN + 0.1); s.translate(0, Lo.levelY(1) - panels.DROP - 0.06, (E + IN) / 2); s.rotateY(faceRot[f]); fr.push(s);
  }
  const frameM = panels.frameM;
  const clean = (g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n; };
  const lobbyFrame = new THREE.Mesh(BGU.mergeGeometries(fr.map(clean)), frameM); lobbyFrame.castShadow = true; lobbyFrame.receiveShadow = true; lobby.add(lobbyFrame);
  // luminárias embutidas no forro
  const dlM = new THREE.MeshStandardMaterial({ color: '#fff2d8', emissive: '#ffd9a0', emissiveIntensity: 0 });
  const dl = []; for (let f = 0; f < 4; f++) for (let j = 0; j < 12; j++) { const a = -E + (2 * E) * (j + 0.5) / 12, d = (E + IN) / 2; const [x, z] = f === 0 ? [a, d] : f === 1 ? [d, -a] : f === 2 ? [-a, -d] : [-d, a]; dl.push([x, z]); }
  const down = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 10), dlM, dl.length); down.frustumCulled = false;
  dl.forEach(([x, z], i) => { M.makeTranslation(x, Lo.levelY(1) - panels.DROP - 0.13, z); down.setMatrixAt(i, M); }); lobby.add(down);

  /* ---------- portaria: porta giratória na face +x + marquise ---------- */
  const door = new THREE.Group(); lobby.add(door); door.position.set(IN + 0.2, 0, -3);
  const dGlass = new THREE.MeshPhysicalMaterial({ color: '#9fc3d6', metalness: 0.2, roughness: 0.05, transmission: 0, transparent: true, opacity: 0.35, depthWrite: false });
  door.add(posd(new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.7, 28, 1, true), dGlass), 0, 1.45, 0));
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.45, 28), frameM); drum.position.y = 3.0; door.add(drum);
  door.add(posd(new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.06, 28), Mt.steel('#5b6067')), 0, 0.12, 0));
  const wings = new THREE.Group(); wings.position.y = 1.45; door.add(wings);
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.6, 0.04), dGlass); w.position.x = 0.68; const p = new THREE.Group(); p.rotation.y = i * Math.PI / 2; p.add(w); wings.add(p); }
  const MQ = { x0: E, x1: E + 4.8, z0: -8.5, z1: 2.5, y: 4.7 };
  const marq = new THREE.Group(); lobby.add(marq); marq.position.set(MQ.x0, MQ.y, (MQ.z0 + MQ.z1) / 2);
  const mw = MQ.x1 - MQ.x0, md = MQ.z1 - MQ.z0;
  const slab = new THREE.Mesh(new RoundedBoxGeometry(mw, 0.38, md, 2, 0.05), Mt.paint('#d8d6d0', { streak: 0.1 })); slab.position.x = mw / 2; marq.add(slab);
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, md + 0.1), frameM); fascia.position.set(mw, 0, 0); marq.add(fascia);
  for (const z of [-md / 2 + 0.6, md / 2 - 0.6]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1, 8), frameM); const dx = mw - 0.3, dy = 4.2; rod.scale.y = Math.hypot(dx, dy); rod.position.set(dx / 2, dy / 2, z); rod.rotation.z = Math.atan2(dx, dy); marq.add(rod); }
  const mLights = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 10), dlM, 12); mLights.frustumCulled = false;
  for (let i = 0; i < 12; i++) { M.makeTranslation(0.8 + (i % 3) * 1.4, -0.21, -md / 2 + 1 + Math.floor(i / 3) * (md - 2) / 3); mLights.setMatrixAt(i, M); } marq.add(mLights);
  marq.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  /* ---------- praça: piso em placas assentadas da torre para fora ---------- */
  const tiles = [], LIM = 23, cell = 2;
  for (let x = -LIM; x < LIM; x += cell) for (let z = -LIM; z < Lo.ZF - 0.7; z += cell) {
    const cx = x + cell / 2, cz = Math.min(z + cell / 2, Lo.ZF - 1.05);
    if (Math.abs(cx) < E + 0.4 && Math.abs(cz) < E + 0.4) continue;
    if (Math.hypot(cx - Lo.SITE.towerCrane.x, cz - Lo.SITE.towerCrane.z) < 2.5) continue;
    tiles.push([cx, cz, Math.max(Math.abs(cx), Math.abs(cz)) + rd() * 1.5]);
  }
  tiles.sort((a, b) => a[2] - b[2]);
  const tileM = Mt.concrete('#cfc8bc', { scale: 2.2, color: 0.3, streak: 0 });
  const tile = new THREE.InstancedMesh(new RoundedBoxGeometry(cell - 0.06, 0.12, cell - 0.06, 1, 0.02), tileM, tiles.length);
  tile.receiveShadow = true; tile.castShadow = false; tile.frustumCulled = false;   // piso do lote é do terreno: não duplicar (não adicionado)
  tiles.forEach(([x, z], i) => { M.makeTranslation(x, 0.05, z); tile.setMatrixAt(i, M); tile.setColorAt(i, new THREE.Color().setScalar(0.9 + rd() * 0.15)); });

  // floreiras com árvores, bancos, postes
  const planters = [[19.6, -12, 1], [19.6, 9.5, 1], [-19.6, -9, 1], [-19.6, 8, 1], [-9, -19.6, 0], [8, -19.6, 0]];
  const pm = Mt.concrete('#b2aca2'), soilM = Mt.soil('#4a3a2a'), leafM = Mt.grass('#4f7134', { color: 0.5 }), barkM = Mt.wood('#5a4330');
  const pG = new RoundedBoxGeometry(2.2, 0.8, 6.5, 2, 0.08), pTop = new THREE.BoxGeometry(1.9, 0.05, 6.2);
  const pl = new THREE.InstancedMesh(pG, pm, planters.length), pt = new THREE.InstancedMesh(pTop, soilM, planters.length);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.14, 2.6, 7).translate(0, 1.3, 0), barkM, planters.length * 2);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.25, 1), leafM, planters.length * 6);
  const shrubs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.42, 0), leafM, planters.length * 6);
  for (const m of [pl, pt, trunks, crowns, shrubs]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; plaza.add(m); }
  const treeData = [];
  planters.forEach(([x, z, rot], i) => {
    Q.setFromEuler(Eu.set(0, rot ? 0 : Math.PI / 2, 0));
    M.compose(P.set(x, 0.45, z), Q, Sc.set(1, 1, 1)); pl.setMatrixAt(i, M); M.compose(P.set(x, 0.84, z), Q, Sc.set(1, 1, 1)); pt.setMatrixAt(i, M);
    for (let k = 0; k < 2; k++) { const off = (k ? 1.6 : -1.6); treeData.push([rot ? x : x + off, rot ? z + off : z, 0.85 + rd() * 0.3, rd() * 6]); }
    for (let k = 0; k < 6; k++) { const o = -2.6 + k * 1.05; M.compose(P.set(rot ? x + (rd() - 0.5) * 0.8 : x + o, 1.0, rot ? z + o : z + (rd() - 0.5) * 0.8), Q, Sc.setScalar(0.7 + rd() * 0.5)); shrubs.setMatrixAt(i * 6 + k, M); }
  });
  const benches = new THREE.InstancedMesh(new RoundedBoxGeometry(2.0, 0.45, 0.6, 2, 0.06), Mt.wood('#8a6a48'), 4);
  [[18.2, -2, 1], [18.2, 5, 1], [-18.2, -1, 1], [0, -18.2, 0]].forEach(([x, z, r], i) => { Q.setFromEuler(Eu.set(0, r ? Math.PI / 2 : 0, 0)); M.compose(P.set(x, 0.33, z), Q, Sc.set(1, 1, 1)); benches.setMatrixAt(i, M); });
  benches.castShadow = true; benches.frustumCulled = false; plaza.add(benches);
  const posts = [[21.5, -16], [21.5, 0], [21.5, 14], [-21.5, -16], [-21.5, 0], [-21.5, 14], [-8, -21.5], [8, -21.5]];
  const poleM = Mt.steel('#3a3f45'), lampM = new THREE.MeshStandardMaterial({ color: '#fff4dc', emissive: '#ffc985', emissiveIntensity: 0 });
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.09, 4.2, 8).translate(0, 2.1, 0), poleM, posts.length);
  const lamps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.28, 0.2, 0.3, 12), lampM, posts.length);
  posts.forEach(([x, z], i) => { M.makeTranslation(x, 0.1, z); poles.setMatrixAt(i, M); M.makeTranslation(x, 4.4, z); lamps.setMatrixAt(i, M); });
  poles.castShadow = true; for (const m of [poles, lamps]) { m.frustumCulled = false; plaza.add(m); }

  const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  return {
    lobby, plaza,
    update(t, S) {
      const f = S.build.finish, L = S.build.lights;
      lobby.visible = f > 0.001; plaza.visible = f > 0.001 && S.window < 0.6;   // janela de raio-x do terreno (r = 29,5·S.window): praça some
      if (!lobby.visible) return;
      // vitrine: painel a painel (0–0,45), forro/caixilhos junto
      glass.count = Math.floor(panes.length * ss(0, 0.45, f) + 1e-6);
      lobbyFrame.visible = f > 0.02;
      door.visible = f > 0.3; wings.rotation.y = t * 0.6;
      // marquise: avança da fachada para fora (0,25–0,6)
      const mk = ss(0.25, 0.6, f); marq.visible = mk > 0.001 && S.window < 0.5; marq.scale.set(Math.max(0.001, mk), 1, 1);
      // piso: placas assentadas da torre para fora (0,1–0,75)
      tile.count = Math.floor(tiles.length * ss(0.1, 0.75, f) + 1e-6);
      // floreiras sobem, árvores crescem (0,5–1)
      const pk = ss(0.45, 0.75, f), tk = ss(0.6, 1, f);
      for (const m of [pl, pt, shrubs]) m.visible = pk > 0.001;
      pl.position.y = pt.position.y = shrubs.position.y = -0.9 * (1 - pk);
      trunks.visible = crowns.visible = tk > 0.001;
      if (trunks.visible) {
        treeData.forEach(([x, z, s, r], i) => {
          const k = s * Math.max(0.001, tk); Q.setFromEuler(Eu.set(0, r, 0));
          M.compose(P.set(x, 0.85, z), Q, Sc.setScalar(k)); trunks.setMatrixAt(i, M);
          for (let c = 0; c < 3; c++) { const a = r + c * 2.1; M.compose(P.set(x + Math.cos(a) * 0.55 * k, 0.85 + (2.8 + c * 0.35) * k, z + Math.sin(a) * 0.55 * k), Q, Sc.setScalar(k * (0.9 - c * 0.12))); crowns.setMatrixAt(i * 3 + c, M); }
        });
        trunks.instanceMatrix.needsUpdate = crowns.instanceMatrix.needsUpdate = true;
      }
      crowns.count = treeData.length * 3;
      poles.visible = lamps.visible = f > 0.7;
      U.uLights.value = L; dlM.emissiveIntensity = 2.2 * L; lampM.emissiveIntensity = 2.5 * L;
    }
  };
}
