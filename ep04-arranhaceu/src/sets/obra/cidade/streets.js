// Ruas (Lo.STREETS): asfalto com remendos, faixas (eixo amarelo duplo, faixas de pedestre, linhas de retenção),
// calçadas com meio-fio, bocas de lobo e tampões, postes com luminárias (acendem com S.build.lights) e poças de luz,
// semáforos com ciclo (determinístico por t), ponto de ônibus, árvores de rua (instanciadas).
export function buildStreets(ctx, K) {
  const { L, THREE, Lo, Mt } = ctx, { TM, G, Merge, M, shade } = K;
  const ZF = Lo.ZF, SW = Lo.SIDEWALK, root = new THREE.Group(); root.name = 'ruas';
  const asph = new Merge(), mark = new Merge(), walk = new Merge(), metal = new Merge(), dark = new Merge(), lens = new Merge(), grass = new Merge();
  const ST = Object.fromEntries(Lo.STREETS.map((s) => [s.id, s]));
  const T = ST.tras, E = ST.esq, D = ST.dir;
  const HA = 0.06, HW = 0.18;                                    // topo do asfalto e da calçada
  const slab = (mg, x0, x1, z0, z1, y0, y1, col) => mg.add(G.box(x1 - x0, y1 - y0, z1 - z0), col, TM((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2));

  /* ---------- asfalto ---------- */
  slab(asph, T.x0, T.x1, T.z0, T.z1, 0, HA);
  [E, D].forEach((s) => { slab(asph, s.x0, s.x1, s.z0, T.z0, 0, HA); slab(asph, s.x0, s.x1, T.z1, s.z1, 0, HA); });
  const rd = L.rng(41);
  // remendos e manchas (mais escuros/claros), levemente acima do asfalto
  for (let i = 0; i < 26; i++) {
    const s = Lo.STREETS[i % 3], w = 1 + rd() * 3, d = 0.8 + rd() * 2.2;
    const x = s.id === 'tras' ? L.lerp(s.x0 + 3, s.x1 - 3, rd()) : (s.x0 + s.x1) / 2 + (rd() - 0.5) * 6;
    const z = s.id === 'tras' ? (s.z0 + s.z1) / 2 + (rd() - 0.5) * 6 : L.lerp(s.z0 + 3, s.z1 - 3, rd());
    mark.add(G.box(w, 0.004, d), rd() < 0.6 ? '#25282b' : '#4a4c4f', TM(x, HA + 0.002, z, 0, rd() * 0.3, 0));
  }
  /* ---------- faixas ---------- */
  const Y = HA + 0.004, yel = '#e8b923', wht = '#eeeae0';
  const lineX = (x0, x1, z, w, col) => mark.add(G.box(x1 - x0, 0.006, w), col, TM((x0 + x1) / 2, Y, z));
  const lineZ = (z0, z1, x, w, col) => mark.add(G.box(w, 0.006, z1 - z0), col, TM(x, Y, (z0 + z1) / 2));
  const tc = (T.z0 + T.z1) / 2, ec = (E.x0 + E.x1) / 2, dc = (D.x0 + D.x1) / 2;
  [[T.x0, E.x0 - 3.2], [E.x1 + 3.2, D.x0 - 3.2], [D.x1 + 3.2, T.x1]].forEach(([a, b]) => { lineX(a, b, tc + 0.28, 0.12, yel); lineX(a, b, tc + 0.52, 0.12, yel); for (let x = a; x < b - 1; x += 4) lineX(x, Math.min(x + 2, b), tc - 2.05, 0.15, wht); });
  [E, D].forEach((s) => { const c = (s.x0 + s.x1) / 2; [[s.z0, T.z0 - 3.2], [T.z1 + 3.2, s.z1]].forEach(([a, b]) => { lineZ(a, b, c - 0.12, 0.12, yel); lineZ(a, b, c + 0.12, 0.12, yel); }); });
  // bordas brancas tracejadas (estacionamento) nas ruas laterais
  [E, D].forEach((s) => [s.x0 + 2.2, s.x1 - 2.2].forEach((x) => { for (let z = T.z1 + 4; z < s.z1 - 1; z += 6) lineZ(z, Math.min(z + 3, s.z1), x, 0.1, wht); }));
  // faixas de pedestre (zebra) e linhas de retenção nas duas esquinas
  [E, D].forEach((s) => {
    const cx = (s.x0 + s.x1) / 2;
    [[s.x0 - 3.1, s.x0 - 0.1], [s.x1 + 0.1, s.x1 + 3.1]].forEach(([a, b]) => { for (let z = T.z0 + 0.4; z < T.z1 - 0.3; z += 1.0) mark.add(G.box(b - a, 0.006, 0.5), wht, TM((a + b) / 2, Y, z + 0.25)); });
    [[T.z0 - 3.1, T.z0 - 0.1], [T.z1 + 0.1, T.z1 + 3.1]].forEach(([a, b]) => { for (let x = s.x0 + 0.4; x < s.x1 - 0.3; x += 1.0) mark.add(G.box(0.5, 0.006, b - a), wht, TM(x + 0.25, Y, (a + b) / 2)); });
    lineZ(T.z0 - 3.7, T.z0 - 3.4, cx - 2.2, 4.3, wht); lineZ(T.z1 + 3.4, T.z1 + 3.7, cx + 2.2, 4.3, wht);
    mark.add(G.box(0.3, 0.006, 4.3), wht, TM(s.x0 - 3.55, Y, tc + 2.2)); mark.add(G.box(0.3, 0.006, 4.3), wht, TM(s.x1 + 3.55, Y, tc - 2.2));
  });
  // ponto de ônibus: faixa amarela e "ÔNIBUS" não (sem texto): retângulo tracejado
  for (let x = -14; x < 0; x += 2) lineX(x, x + 1, T.z0 + 0.3, 0.15, yel);

  /* ---------- calçadas, meio-fio, quadras ---------- */
  const CURB = '#a7a299', WALK = '#bdb6aa', WALK2 = '#b2ab9f';
  const V = [[E.x0 - SW, E.x0], [E.x1, E.x1 + SW], [D.x0 - SW, D.x0], [D.x1, D.x1 + SW]];
  const sidewalks = [];                                         // { x0,x1,z0,z1, lot:boolean }
  V.forEach(([a, b]) => { sidewalks.push({ x0: a, x1: b, z0: Lo.BLOCK.z0, z1: T.z0 - SW }); sidewalks.push({ x0: a, x1: b, z0: T.z1 + SW, z1: ZF, lot: Math.abs(a) < 34 && Math.abs(b) < 34 }); });
  [[T.z0 - SW, T.z0], [T.z1, T.z1 + SW]].forEach(([a, b]) => { sidewalks.push({ x0: Lo.BLOCK.x0, x1: E.x0, z0: a, z1: b }); sidewalks.push({ x0: E.x1, x1: D.x0, z0: a, z1: b, lot: b > T.z1 }); sidewalks.push({ x0: D.x1, x1: Lo.BLOCK.x1, z0: a, z1: b }); });
  sidewalks.forEach((s, i) => { if (!s.lot) slab(walk, s.x0, s.x1, s.z0, s.z1, 0, HW, i % 2 ? WALK : WALK2); });
  // meio-fio: ao longo de cada borda de calçada que encosta no asfalto
  const curbX = (x0, x1, z) => walk.add(G.box(x1 - x0, 0.22, 0.16), CURB, TM((x0 + x1) / 2, 0.11, z));
  const curbZ = (z0, z1, x) => walk.add(G.box(0.16, 0.22, z1 - z0), CURB, TM(x, 0.11, (z0 + z1) / 2));
  [[Lo.BLOCK.x0, E.x0], [E.x1, D.x0], [D.x1, Lo.BLOCK.x1]].forEach(([a, b]) => { curbX(a, b, T.z0 - 0.08); curbX(a, b, T.z1 + 0.08); });
  [E, D].forEach((s) => [[Lo.BLOCK.z0, T.z0 - SW], [T.z1 + SW, ZF]].forEach(([a, b]) => { curbZ(a, b, s.x0 - 0.08); curbZ(a, b, s.x1 + 0.08); }));
  // juntas das placas de calçada (linhas escuras finas)
  sidewalks.forEach((s) => { if (s.lot) return; const alongX = s.x1 - s.x0 > s.z1 - s.z0; const len = alongX ? s.x1 - s.x0 : s.z1 - s.z0;
    for (let u = 1.5; u < len; u += 1.5) { if (alongX) mark.add(G.box(0.025, 0.003, s.z1 - s.z0 - 0.3), '#8f897e', TM(s.x0 + u, HW + 0.002, (s.z0 + s.z1) / 2)); else mark.add(G.box(s.x1 - s.x0 - 0.3, 0.003, 0.025), '#8f897e', TM((s.x0 + s.x1) / 2, HW + 0.002, s.z0 + u)); } });
  // quadras: piso (pátios, recuos) + gramados (o lote é do terreno)
  Lo.CITY.blocks.forEach((b, i) => {
    slab(walk, b.x0, b.x1, b.z0, b.z1, 0, HW - 0.01, i % 2 ? '#a19a8e' : '#9d978b');
  });

  /* ---------- bocas de lobo e tampões ---------- */
  const grate = (x, z, ry) => { dark.add(G.box(0.95, 0.03, 0.42), '#2a2d30', TM(x, HA + 0.012, z, 0, ry, 0)); for (let k = -3; k <= 3; k++) dark.add(G.box(0.04, 0.035, 0.38), '#4b4f54', TM(x + Math.cos(ry) * k * 0.12, HA + 0.016, z - Math.sin(ry) * k * 0.12, 0, ry, 0)); };
  const mouth = (x, z, ry) => dark.add(G.box(1.1, 0.09, 0.05), '#141617', TM(x, 0.1, z, 0, ry, 0));
  [-60, -20, 20, 60].forEach((x) => { grate(x, T.z0 + 0.3, 0); mouth(x, T.z0 - 0.17, 0); grate(x + 4, T.z1 - 0.3, 0); mouth(x + 4, T.z1 + 0.17, 0); });
  [E, D].forEach((s) => [-70, -55, -22, -4, 10].forEach((z, k) => { const x = k % 2 ? s.x0 + 0.3 : s.x1 - 0.3; grate(x, z, Math.PI / 2); mouth(k % 2 ? s.x0 - 0.17 : s.x1 + 0.17, z, Math.PI / 2); }));
  const manhole = (x, z) => { dark.add(G.cyl(0.36, 0.36, 0.02, 18), '#3b3f44', TM(x, HA + 0.01, z)); dark.add(G.cyl(0.42, 0.42, 0.012, 18), '#55585c', TM(x, HA + 0.004, z)); };
  [[-56, tc + 1.5], [-12, tc - 1.6], [24, tc + 1.4], [60, tc - 1.4], [ec + 1.4, -62], [ec - 1.3, -8], [dc - 1.4, -66], [dc + 1.2, 2]].forEach(([x, z]) => manhole(x, z));

  /* ---------- postes com luminária ---------- */
  const lampPos = [];   // { x, z, ry } — ry: direção do braço (0 = +x)
  const addLamp = (x, z, dx, dz) => lampPos.push({ x, z, ry: Math.atan2(-dz, dx) });
  [-64, -52, -22, -4, 14, 52, 64].forEach((x) => addLamp(x, T.z0 - 0.45, 0, 1));
  [-58, -20, 20, 58].forEach((x) => addLamp(x, T.z1 + 0.45, 0, -1));
  [[E.x0 - 0.45, 1], [E.x1 + 0.45, -1], [D.x0 - 0.45, 1], [D.x1 + 0.45, -1]].forEach(([x, dx]) => [-70, -54, -18, 0, 13].forEach((z) => addLamp(x, z + (dx > 0 ? 0 : 4), dx, 0)));
  const POLE = '#5d646c';
  lampPos.forEach(({ x, z, ry }) => {
    const A = TM(x, 0, z, 0, ry, 0), at = (dx, dy, dz, rx = 0, ryy = 0, rz = 0) => A.clone().multiply(TM(dx, dy, dz, rx, ryy, rz));
    metal.add(G.cyl(0.16, 0.2, 0.5, 8), POLE, at(0, HW + 0.25, 0));
    metal.add(G.cyl(0.065, 0.1, 8.2, 8), POLE, at(0, HW + 4.3, 0));
    metal.add(G.cyl(0.045, 0.045, 2.1, 6), POLE, at(0.95, 8.55, 0, 0, 0, Math.PI / 2 - 0.18));
    metal.add(G.rbox(0.85, 0.16, 0.36, 0.06), '#3d4248', at(2.05, 8.68, 0, 0, 0, -0.05));
    lens.add(G.box(0.62, 0.02, 0.26), '#ffffff', at(2.05, 8.59, 0, 0, 0, -0.05));
  });
  // poças de luz no chão (aditivas; só com S.build.lights)
  const poolTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,200,130,1)'); r.addColorStop(0.5, 'rgba(255,170,90,.35)'); r.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0, toneMapped: false }), lampPos.length);
  lampPos.forEach(({ x, z, ry }, i) => pools.setMatrixAt(i, TM(x + Math.cos(ry) * 2.2, HA + 0.03, z - Math.sin(ry) * 2.2, 0, 0, 0, 11, 1, 11)));
  pools.renderOrder = 5; pools.frustumCulled = false; pools.castShadow = pools.receiveShadow = false;

  /* ---------- semáforos ---------- */
  const heads = [];   // { m: Matrix4 da cabeça (lentes em +z local), axis: 'x'|'z' }
  [E, D].forEach((s) => {
    const cx = (s.x0 + s.x1) / 2, cz = tc, o = 5.1;
    [[cx - o, cz + o, -Math.PI / 2, 'x'], [cx + o, cz - o, Math.PI / 2, 'x'], [cx - o, cz - o, Math.PI, 'z'], [cx + o, cz + o, 0, 'z']].forEach(([x, z, ry, axis]) => {
      const A = TM(x, 0, z, 0, ry, 0), at = (dx, dy, dz, rx = 0, r2 = 0, rz = 0) => A.clone().multiply(TM(dx, dy, dz, rx, r2, rz));
      metal.add(G.cyl(0.08, 0.1, 5.6, 8), '#2e3338', at(0, HW + 2.8, 0));
      const H = at(0, 4.6, 0.26);
      dark.add(G.rbox(0.36, 1.05, 0.26, 0.05), '#1c1f22', H.clone());
      dark.add(G.box(0.6, 1.3, 0.03), '#1c1f22', H.clone().multiply(TM(0, 0, -0.14)));
      for (let k = 0; k < 3; k++) dark.add(G.box(0.3, 0.04, 0.2), '#15171a', H.clone().multiply(TM(0, 0.47 - k * 0.32 - 0.13, 0.16, -0.5, 0, 0)));
      heads.push({ H, axis });
      // botoeira de pedestre e placa de rua (sem texto)
      metal.add(G.box(0.12, 0.2, 0.08), '#e0b42a', at(0, 1.2, 0.1));
      metal.add(G.box(0.9, 0.22, 0.03), '#2a6a3e', at(0.45, 3.4, 0));
    });
  });
  const lenses = new THREE.InstancedMesh(G.cyl(0.11, 0.11, 0.03, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), heads.length * 3);
  const LC = [new THREE.Color('#ff3b2f'), new THREE.Color('#ffb21e'), new THREE.Color('#3dff7a')];
  heads.forEach((h, i) => { for (let k = 0; k < 3; k++) lenses.setMatrixAt(i * 3 + k, h.H.clone().multiply(TM(0, 0.32 - k * 0.32, 0.135))); });
  for (let i = 0; i < heads.length * 3; i++) lenses.setColorAt(i, LC[0]);
  lenses.castShadow = false; lenses.frustumCulled = false;
  const _col = new THREE.Color();
  /** fase do semáforo (0 vermelho, 1 amarelo, 2 verde) por eixo — ciclo de 22 s */
  const sig = (t, axis) => { const c = ((t % 22) + 22) % 22; if (axis === 'x') return c < 9 ? 2 : c < 11 ? 1 : 0; return c < 11 ? 0 : c < 20 ? 2 : 1; };

  /* ---------- ponto de ônibus ---------- */
  {
    const bx = -7, bz = T.z0 - 1.9;
    metal.add(G.box(5.2, 0.08, 1.9), '#4a5560', TM(bx, 2.6, bz - 0.1));
    [-2.4, 2.4].forEach((dx) => metal.add(G.box(0.08, 2.5, 0.08), '#4a5560', TM(bx + dx, HW + 1.25, bz - 0.9)));
    dark.add(G.box(4.8, 1.9, 0.03), '#6f8796', TM(bx, HW + 1.2, bz - 0.95));
    metal.add(G.box(3.2, 0.06, 0.45), '#8a8f96', TM(bx, HW + 0.48, bz - 0.65));
    metal.add(G.box(1.2, 1.8, 0.1), '#d8d4c8', TM(bx + 2.9, HW + 1.1, bz - 0.5));     // painel (sem texto)
  }
  // bancos e lixeiras nas calçadas das quadras
  [[-60, T.z0 - 2.2, 0], [52, T.z0 - 2.2, 0], [E.x0 - 2.3, -60, Math.PI / 2], [D.x1 + 2.3, -12, Math.PI / 2]].forEach(([x, z, ry]) => {
    walk.add(G.box(1.8, 0.08, 0.5), '#9a6b3f', TM(x, HW + 0.45, z, 0, ry, 0));
    metal.add(G.box(0.08, 0.45, 0.4), '#3a3f45', TM(x + Math.cos(ry) * 0.7, HW + 0.22, z - Math.sin(ry) * 0.7, 0, ry, 0)).add(G.box(0.08, 0.45, 0.4), '#3a3f45', TM(x - Math.cos(ry) * 0.7, HW + 0.22, z + Math.sin(ry) * 0.7, 0, ry, 0));
    metal.add(G.cyl(0.22, 0.2, 0.75, 10), '#3f6a4a', TM(x + Math.cos(ry) * 1.6, HW + 0.38, z - Math.sin(ry) * 1.6));
  });

  /* ---------- árvores de rua ---------- */
  const treePos = [];
  const okTree = (x, z) => lampPos.every((l) => Math.hypot(l.x - x, l.z - z) > 2.5) && heads.every((h) => { const p = new THREE.Vector3().setFromMatrixPosition(h.H); return Math.hypot(p.x - x, p.z - z) > 3; });
  sidewalks.forEach((s, i) => {
    const alongX = s.x1 - s.x0 > s.z1 - s.z0, len = alongX ? s.x1 - s.x0 : s.z1 - s.z0;
    // lado do meio-fio: a borda que encosta no asfalto
    const nearStreet = alongX ? (Math.abs(s.z0 - T.z1) < 0.01 ? s.z0 + 0.9 : s.z1 - 0.9) : ([E.x1, D.x1].some((x) => Math.abs(s.x0 - x) < 0.01) ? s.x0 + 0.9 : s.x1 - 0.9);
    for (let u = 4 + (i % 3) * 2; u < len - 3; u += 9) {
      const x = alongX ? s.x0 + u : nearStreet, z = alongX ? nearStreet : s.z0 + u;
      if (s.lot && Math.abs(x) < 8 && z < -29) continue;      // portão do canteiro
      if (alongX && x > -11 && x < -2 && z < T.z0) continue;   // ponto de ônibus
      if (z > ZF - 1.5) continue;
      if (okTree(x, z)) treePos.push({ x, z, s: 0.85 + ((i * 7 + u) % 5) * 0.08, lot: !!s.lot });
    }
  });
  treePos.forEach((p) => { if (!p.lot) walk.add(G.box(1.1, 0.02, 1.1), '#5a4a38', TM(p.x, HW + 0.005, p.z)); });

  /* ---------- malhas ---------- */
  const add = (m) => { if (m) root.add(m); return m; };
  add(asph.mesh(M.asphalt, { cast: false }));
  add(mark.mesh(M.mark, { cast: false }));
  add(walk.mesh(M.walk));
  add(metal.mesh(M.metal));
  add(dark.mesh(M.dark));
  const lensMat = new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: '#ffd9a0', emissiveIntensity: 0, roughness: 0.3 });
  add(lens.mesh(lensMat, { cast: false }));
  root.add(pools, lenses);
  // calçadas do lote: velha (até o acabamento) e nova (aparece com S.build.finish, por trechos)
  const lotWalks = sidewalks.filter((s) => s.lot);
  const old = new Merge();
  lotWalks.forEach((s) => { slab(old, s.x0, s.x1, s.z0, s.z1, 0, HW, '#9e978a'); for (let k = 0; k < 10; k++) old.add(G.box(0.6 + rd(), 0.004, 0.3 + rd() * 0.6), '#6e675c', TM(L.lerp(s.x0 + 0.5, s.x1 - 0.5, rd()), HW + 0.002, L.lerp(s.z0 + 0.5, s.z1 - 0.5, rd()), 0, rd() * 3, 0)); });
  const oldMesh = add(old.mesh(M.walk, { cast: false }));
  const tiles = [];
  lotWalks.forEach((s) => { const alongX = s.x1 - s.x0 > s.z1 - s.z0, len = alongX ? s.x1 - s.x0 : s.z1 - s.z0, n = Math.ceil(len / 3);
    for (let k = 0; k < n; k++) { const a = k * len / n, b = (k + 1) * len / n; tiles.push(alongX ? { x0: s.x0 + a, x1: s.x0 + b, z0: s.z0, z1: s.z1 } : { x0: s.x0, x1: s.x1, z0: s.z0 + a, z1: s.z0 + b }); } });
  tiles.sort((a, b) => (a.z0 + a.x0 * 0.01) - (b.z0 + b.x0 * 0.01)).reverse();
  const newWalk = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), Mt.concrete('#d3cdc1', { scale: 1.5, color: 0.25, streak: 0, pores: 0.25 }), tiles.length);
  newWalk.receiveShadow = true; newWalk.frustumCulled = false; root.add(newWalk);

  return {
    root, treePos, lampPos, sidewalks, HA, HW,
    update(t, S) {
      const li = S.build.lights;
      lensMat.emissiveIntensity = 0.2 + 6 * li;
      pools.visible = li > 0.01; pools.material.opacity = 0.9 * li;
      heads.forEach((h, i) => { const ph = sig(t, h.axis); for (let k = 0; k < 3; k++) { const c = 2 - k; lenses.setColorAt(i * 3 + k, _col.copy(LC[c]).multiplyScalar(ph === c ? 1.6 : 0.12)); } });
      lenses.instanceColor.needsUpdate = true;
      const f = S.build.finish;
      if (oldMesh) oldMesh.visible = f < 0.999;
      newWalk.visible = f > 0.001;
      tiles.forEach((s, i) => { const k = L.clamp01((f * 1.3 - (i / tiles.length)) * 6); const h = HW + 0.01; newWalk.setMatrixAt(i, TM((s.x0 + s.x1) / 2, k > 0 ? h / 2 : -5, (s.z0 + s.z1) / 2, 0, 0, 0, (s.x1 - s.x0) * Math.max(k, 0.001), h, (s.z1 - s.z0))); });
      newWalk.instanceMatrix.needsUpdate = true;
    }
  };
}
