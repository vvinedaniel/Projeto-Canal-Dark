// CANTEIRO: muro/cerca velha do lote vazio (até S.build.clear), tapume de chapa metálica ondulada com portão de correr
// em duas folhas (abre quando entra/sai veículo de obra), contêineres de escritório empilhados (Lo.SITE.offices) com escada,
// banheiros químicos, baias de areia/brita, pilhas de vergalhão, operários do canteiro; no acabamento (S.build.finish) o
// tapume é retirado painel a painel e entra a PRAÇA (piso novo, canteiros, bancos, balizadores, mudas de árvore).
export function buildSite(ctx, K, P) {
  const { L, THREE, Lo, Mt } = ctx, { TM, G, Merge, M } = K;
  const LOT = Lo.LOT, ZF = Lo.ZF, GT = LOT.gate, root = new THREE.Group(); root.name = 'canteiro';
  const ss = (a, b, x) => { const k = L.clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const win = (x, a, b, w = 0.06) => ss(a, a + w, x) * (1 - ss(b - w, b, x));
  const HIDE = new THREE.Matrix4().makeScale(0, 0, 0);

  /* ---------- perímetro (do portão para as pontas da face) ---------- */
  const segs = [];      // { x, z, ry, w }: painel centrado em (x,z), largura w, normal para fora
  const PW = 2.5;
  const runX = (xa, xb, z) => { const n = Math.round(Math.abs(xb - xa) / PW), s = Math.sign(xb - xa); for (let i = 0; i < n; i++) segs.push({ x: xa + s * (i + 0.5) * Math.abs(xb - xa) / n, z, ry: Math.PI, w: Math.abs(xb - xa) / n }); };
  const runZ = (za, zb, x, ry) => { const n = Math.round(Math.abs(zb - za) / PW), s = Math.sign(zb - za); for (let i = 0; i < n; i++) segs.push({ x, z: za + s * (i + 0.5) * Math.abs(zb - za) / n, ry, w: Math.abs(zb - za) / n }); };
  runX(GT.x - GT.w / 2, LOT.x0, LOT.z0); runZ(LOT.z0, ZF - 0.05, LOT.x0, -Math.PI / 2);
  runX(GT.x + GT.w / 2, LOT.x1, LOT.z0); runZ(LOT.z0, ZF - 0.05, LOT.x1, Math.PI / 2);
  segs.forEach((s) => { s.d = Math.hypot(s.x - GT.x, s.z - GT.z) + (s.x > 0 ? 0.5 : 0); });
  segs.sort((a, b) => a.d - b.d);

  /* ---------- tapume: chapa ondulada pintada + faixa + pontaletes (1 geometria unitária por painel) ---------- */
  const TH = 2.4;
  const panel = new Merge();
  {
    const n = 12, pts = [];                                  // perfil trapezoidal da chapa (largura 1 → escala w)
    for (let i = 0; i <= n; i++) { const x = -0.5 + i / n; pts.push([x, 0], [x + 0.25 / n, 0.035], [x + 0.75 / n, 0.035]); }
    const shape = [...pts.filter((p) => p[0] <= 0.5), [0.5, -0.01], [-0.5, -0.01]];
    const g = G.extrude(shape, TH - 0.35); g.rotateX(-Math.PI / 2); g.translate(0, 0.15, 0);
    // extrude cresce em +z → após rotateX(-90°) vira +y: chapa de y 0.15 a TH-0.2, espessura em z (para trás)
    panel.add(g, '#e9e7e1', TM(0, 0, 0, 0, 0, 0, 1, 1, 1));
    panel.add(G.box(1, 0.34, 0.05), '#2f7d4a', TM(0, TH - 0.3, 0.03));                 // faixa verde da construtora (sem texto)
    panel.add(G.box(1, 0.06, 0.06), '#e0b42a', TM(0, TH - 0.1, 0.03));
    panel.add(G.box(1, 0.15, 0.06), '#8a8f96', TM(0, 0.075, 0.02));                    // rodapé
  }
  const postG = new Merge().add(G.box(0.08, TH + 0.1, 0.08), '#5d646c', TM(0, (TH + 0.1) / 2, -0.06)).add(G.box(0.06, 0.06, 1.2), '#5d646c', TM(0, 1.1, -0.6, -0.65, 0, 0)).geometry();
  const panelIM = new THREE.InstancedMesh(panel.geometry(), M.paint, segs.length), postIM = new THREE.InstancedMesh(postG, M.metal, segs.length);
  [panelIM, postIM].forEach((m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); });
  // portão de correr (2 folhas de 5 m): quadro metálico + chapa, rodízios; desliza para dentro, por trás do tapume
  const leafG = new Merge();
  leafG.add(G.box(GT.w / 2, TH - 0.2, 0.04), '#d9d6cf', TM(0, TH / 2, 0));
  [[0, 0.12], [0, TH - 0.08], [0, TH / 2]].forEach(([x, y]) => leafG.add(G.box(GT.w / 2, 0.1, 0.1), '#2f7d4a', TM(x, y, 0.04)));
  [-1, 1].forEach((s) => leafG.add(G.box(0.1, TH, 0.1), '#2f7d4a', TM(s * GT.w / 4, TH / 2, 0.04)));
  leafG.add(G.box(GT.w / 2 * 1.1, 0.08, 0.08), '#2f7d4a', TM(0, TH / 2, 0.05, 0, 0, Math.atan2(TH - 0.3, GT.w / 2) * 0.98));
  [-1, 1].forEach((s) => leafG.add(G.cyl(0.08, 0.08, 0.06, 10), '#202224', TM(s * GT.w / 5, 0.08, 0, Math.PI / 2, 0, 0)));
  const leafGeo = leafG.geometry();
  const leaves = [-1, 1].map(() => { const m = new THREE.Mesh(leafGeo, M.paint); m.castShadow = m.receiveShadow = true; root.add(m); return m; });

  /* ---------- muro e cerca velhos (lote vazio) ---------- */
  const old = new Merge(), rdo = L.rng(1234), oldSegs = [];
  segs.forEach((s, i) => {
    const g = new Merge(), tilt = (rdo() - 0.5) * 0.12, broken = rdo() < 0.18;
    const wallH = 0.9 + rdo() * 0.15;
    if (!broken) g.add(G.box(s.w, wallH, 0.2), rdo() < 0.5 ? '#a8836a' : '#9c9488', TM(0, wallH / 2, 0));
    else g.add(G.box(s.w * 0.45, wallH * 0.6, 0.2), '#8f7a66', TM(-s.w * 0.27, wallH * 0.3, 0, 0, 0, 0.05));
    for (let k = 0; k < 4; k++) g.add(G.box(0.3 + rdo() * 0.4, 0.2 + rdo() * 0.2, 0.03), ['#6e5d4c', '#b7a48c', '#5d6a63'][k % 3], TM((rdo() - 0.5) * s.w * 0.8, rdo() * wallH * 0.8, 0.105));   // reboco caído, manchas
    g.add(G.box(0.12, 2.1, 0.12), '#6d6a64', TM(-s.w / 2, 1.05, 0, 0, 0, tilt));
    if (!broken) { for (let k = 0; k < 3; k++) g.add(G.box(s.w, 0.025, 0.025), '#6e6a63', TM(0, wallH + 0.35 + k * 0.38, 0, 0, 0, tilt * 0.5)); for (let k = 0; k < 7; k++) g.add(G.box(0.018, 1.15, 0.018), '#77736b', TM(-s.w / 2 + (k + 0.5) * s.w / 7, wallH + 0.6, 0, 0, 0, 0.6 * ((k % 2) ? 1 : -1))); }
    const geo = g.geometry(); geo.applyMatrix4(TM(s.x, 0.17, s.z, 0, s.ry, 0)); oldSegs.push({ geo, n: geo.attributes.position.count, i });
  });
  // agrupa na ordem dos painéis (drawRange recorta conforme S.build.clear)
  const oldGeo = L.BGU.mergeGeometries(oldSegs.map((o) => o.geo), false), oldCum = []; let acc = 0; oldSegs.forEach((o) => { acc += o.n; oldCum.push(acc); });
  const oldMesh = new THREE.Mesh(oldGeo, M.wall); oldMesh.castShadow = oldMesh.receiveShadow = true; root.add(oldMesh);
  const oldGate = new Merge();
  oldGate.add(G.box(GT.w / 2 - 0.1, 1.8, 0.05), '#7a4a30', TM(0, 1.05, 0));
  for (let k = 0; k < 9; k++) oldGate.add(G.box(0.05, 1.9, 0.07), '#5a3a26', TM(-GT.w / 4 + 0.3 + k * 0.55, 1.05, 0.03));
  const oldGateGeo = oldGate.geometry(); oldGateGeo.translate(GT.w / 4, 0, 0);     // dobradiça na ponta
  const oldLeaves = [-1, 1].map(() => { const m = new THREE.Mesh(oldGateGeo, Mt.rebar('#ffffff', { m: { vertexColors: true } })); m.castShadow = true; root.add(m); return m; });
  void old;

  /* ---------- contêineres de escritório (empilhados), banheiros, baias, vergalhões ---------- */
  const O = Lo.SITE.offices;
  function container(col, door = true) {
    const c = new Merge(), Lc = 6.06, W = 2.44, Hc = 2.59;
    c.add(G.box(Lc, Hc, W), col, TM(0, Hc / 2, 0));
    for (let i = 0; i < 20; i++) { const x = -Lc / 2 + 0.2 + i * (Lc - 0.4) / 19; c.add(G.box(0.08, Hc - 0.3, 0.04), col, TM(x, Hc / 2, W / 2 + 0.02)).add(G.box(0.08, Hc - 0.3, 0.04), col, TM(x, Hc / 2, -W / 2 - 0.02)); }
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => c.add(G.box(0.18, Hc + 0.02, 0.18), '#8a8f96', TM(a * (Lc / 2 - 0.08), Hc / 2, b * (W / 2 - 0.08))));
    c.add(G.box(Lc + 0.04, 0.14, W + 0.04), '#8a8f96', TM(0, Hc - 0.06, 0)).add(G.box(Lc + 0.04, 0.14, W + 0.04), '#8a8f96', TM(0, 0.07, 0));
    [-1.6, 1.4].forEach((x) => { c.add(G.box(1.2, 0.9, 0.05), '#3d5363', TM(x, 1.6, W / 2 + 0.05)); c.add(G.box(1.3, 0.06, 0.12), '#d9dbd8', TM(x, 1.12, W / 2 + 0.08)); });
    if (door) c.add(G.box(0.9, 2.05, 0.05), '#5d646c', TM(0, 1.05, W / 2 + 0.05));
    c.add(G.box(0.7, 0.45, 0.25), '#e0e1de', TM(-2.6, 2.1, W / 2 + 0.15));                 // ar-condicionado
    return c.geometry();
  }
  const cont = [
    { g: container('#e8e6e0'), p: [O.x, 0.17, O.z - 1.3] }, { g: container('#d8d4c8'), p: [O.x, 0.17, O.z + 1.4] },
    { g: container('#e8e6e0'), p: [O.x - 0.4, 0.17 + 2.6, O.z + 0.05] }
  ].map((c, i) => { const m = new THREE.Mesh(c.g, M.paint); m.castShadow = m.receiveShadow = true; m.userData.p = c.p; m.userData.i = i; root.add(m); return m; });
  // escada metálica externa até o contêiner de cima + guarda-corpo
  const misc = new Merge();
  for (let k = 0; k < 12; k++) misc.add(G.box(0.9, 0.04, 0.26), '#5d646c', TM(O.x - 3.6 - 0.5, 0.17 + 0.2 + k * 0.215, O.z + 2.7 - k * 0.22));
  misc.add(G.box(0.06, 0.06, 3.6), '#e0b42a', TM(O.x - 3.6 - 0.95, 0.17 + 2.0, O.z + 1.4, -0.75, 0, 0)).add(G.box(0.06, 0.06, 3.6), '#e0b42a', TM(O.x - 3.6 - 0.05, 0.17 + 2.0, O.z + 1.4, -0.75, 0, 0));
  misc.add(G.box(1.2, 0.06, 1.6), '#5d646c', TM(O.x - 4.1, 0.17 + 2.62, O.z - 0.2));
  // banheiros químicos (cabines azuis)
  for (let i = 0; i < 3; i++) { const x = O.x - 9 + i * 1.3, z = LOT.z0 + 1.3;
    misc.add(G.box(1.15, 2.2, 1.2), '#2f6fb0', TM(x, 0.17 + 1.1, z)).add(G.box(1.25, 0.12, 1.3), '#e9ece8', TM(x, 0.17 + 2.26, z)).add(G.box(0.85, 1.9, 0.04), '#2a5d96', TM(x, 0.17 + 1.05, z + 0.62)); }
  // baias de material (blocos de concreto) com areia, brita e pedrisco
  const BX = [-29.2, -19.4], BZ = [-29.6, -26.4], bw = (BX[1] - BX[0]) / 3;
  for (let i = 0; i <= 3; i++) misc.add(G.box(0.2, 1.2, BZ[1] - BZ[0]), '#a9a49b', TM(BX[0] + i * bw, 0.17 + 0.6, (BZ[0] + BZ[1]) / 2));
  misc.add(G.box(BX[1] - BX[0], 1.2, 0.2), '#a9a49b', TM((BX[0] + BX[1]) / 2, 0.17 + 0.6, BZ[0]));
  const piles = new Merge();
  [['#cfae78', 1.25], ['#8e8f8c', 1.1], ['#a9a39a', 0.95]].forEach(([c, h], i) => piles.add(G.cone ? G.cone : new THREE.ConeGeometry(1.5, h, 12, 2), c, TM(BX[0] + (i + 0.5) * bw, 0.17 + h / 2, (BZ[0] + BZ[1]) / 2 - 0.2, 0, i, 0, 1.0, 1, 1.05)));
  // vergalhões: três feixes de barras de 12 m sobre pontaletes de madeira + barras dobradas
  const reb = new Merge(), RX = 19.6, RZ0 = LOT.z0 + 1.2;
  for (let f = 0; f < 3; f++) for (let b = 0; b < 22; b++) { const x = RX + f * 1.1 + (b % 6) * 0.08 - 0.2, y = 0.17 + 0.2 + Math.floor(b / 6) * 0.06; reb.add(G.box(0.032, 0.032, 12), '#7a4a30', TM(x, y, RZ0 + 6 + (b % 3) * 0.05)); }
  [0, 4, 8, 12].forEach((dz) => misc.add(G.box(3.6, 0.15, 0.2), '#9a6b3f', TM(RX + 1.0, 0.17 + 0.08, RZ0 + dz)));
  for (let k = 0; k < 14; k++) { const x = RX - 2.4 + (k % 7) * 0.12, z = RZ0 + 13.5 + Math.floor(k / 7) * 0.6; reb.add(G.box(0.025, 0.025, 1.4), '#7a4a30', TM(x, 0.3, z)).add(G.box(0.025, 0.5, 0.025), '#7a4a30', TM(x, 0.55, z - 0.69)); }
  // placa de obra (sem texto: faixas de cor) e extintor/caixa de primeiros socorros
  misc.add(G.box(4, 2.2, 0.08), '#2f7d4a', TM(GT.x + 9, 3.8, LOT.z0 - 0.15)).add(G.box(3.6, 0.3, 0.1), '#f2f0ea', TM(GT.x + 9, 4.3, LOT.z0 - 0.18)).add(G.box(2.4, 0.2, 0.1), '#e0b42a', TM(GT.x + 9, 3.6, LOT.z0 - 0.18));
  [-1, 1].forEach((s) => misc.add(G.box(0.12, 4.8, 0.12), '#5d646c', TM(GT.x + 9 + s * 1.8, 2.4, LOT.z0 - 0.1)));
  const siteGroup = new THREE.Group(); root.add(siteGroup);
  const miscM = misc.mesh(M.paint); siteGroup.add(miscM);
  const pileM = piles.mesh(Mt.soil('#ffffff', { m: { vertexColors: true } })); siteGroup.add(pileM);
  const rebM = reb.mesh(Mt.rebar('#ffffff', { m: { vertexColors: true } })); siteGroup.add(rebM);
  // operários do canteiro (mesclados numa malha): vigia no portão, engenheiro com prancheta, ajudantes
  const crew = [
    { pose: 'stand', color: '#f4f4f0', vest: '#c8f03c', p: [GT.x + 6.2, LOT.z0 + 1.4, Math.PI * 0.85], seed: 3 },
    { pose: 'clipboard', color: '#f4f4f0', vest: '#ff7a1a', p: [O.x - 2.0, O.z + 3.0, 2.6], seed: 5 },
    { pose: 'point', color: '#f6c12c', vest: '#ff7a1a', p: [O.x - 3.0, O.z + 3.6, 0.9], seed: 8 },
    { pose: 'carry', color: '#f6c12c', vest: '#c8f03c', p: [RX - 1.0, RZ0 + 8, Math.PI], seed: 12 },
    { pose: 'shovel', color: '#2f6fb0', vest: '#ff7a1a', p: [BX[0] + 1.5 * bw, BZ[1] + 1.2, Math.PI], seed: 21 }
  ];
  const crewGeo = L.BGU.mergeGeometries(crew.map((c) => { const g = P.personGeo('worker', c); g.applyMatrix4(TM(c.p[0], 0.17, c.p[1], 0, c.p[2], 0)); return g; }), false);
  const crewM = new THREE.Mesh(crewGeo, P.mat); crewM.castShadow = true; siteGroup.add(crewM);

  /* ---------- praça do acabamento ---------- */
  const T = Lo.TOWER, fo = T.facadeOff + 0.6, tiles = [];
  for (let x = LOT.x0; x < LOT.x1 - 0.01; x += 3) for (let z = LOT.z0; z < ZF - 0.01; z += 3) {
    const xa = x, xb = Math.min(LOT.x1, x + 3), za = z, zb = Math.min(ZF, z + 3);
    if (xb > T.x0 - fo && xa < T.x1 + fo && zb > T.z0 - fo && za < T.z1 + fo) {   // recorta em volta da torre
      const parts = [[xa, Math.min(xb, T.x0 - fo)], [Math.max(xa, T.x1 + fo), xb]].filter(([a, b]) => b - a > 0.05).map(([a, b]) => [a, b, za, zb]);
      [[za, Math.min(zb, T.z0 - fo)], [Math.max(za, T.z1 + fo), zb]].filter(([a, b]) => b - a > 0.05).forEach(([a, b]) => parts.push([Math.max(xa, T.x0 - fo), Math.min(xb, T.x1 + fo), a, b]));
      parts.forEach((p) => tiles.push(p));
    } else tiles.push([xa, xb, za, zb]);
  }
  tiles.forEach((p) => { p.d = Math.hypot((p[0] + p[1]) / 2, (p[2] + p[3]) / 2 - 0); });
  tiles.sort((a, b) => b.d - a.d);
  const plazaMat = Mt.concrete('#cfc6b6', { scale: 1.2, color: 0.3, streak: 0, pores: 0.3 });
  const plazaIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), plazaMat, tiles.length); plazaIM.receiveShadow = true; plazaIM.frustumCulled = false; root.add(plazaIM);
  // canteiros, bancos e balizadores (aparecem no fim do acabamento)
  const pz = new Merge(), plazaTrees = [];
  [[-22, -22], [22, -22], [-22, 6], [22, 6], [-22, -8], [22, -8]].forEach(([x, z]) => {
    pz.add(G.box(3.2, 0.45, 3.2), '#bdb5a6', TM(x, 0.17 + 0.22, z)).add(G.box(2.9, 0.06, 2.9), '#4a3a2c', TM(x, 0.17 + 0.42, z));
    plazaTrees.push({ x, z, s: 0.9 });
    pz.add(G.box(2.2, 0.1, 0.55), '#9a6b3f', TM(x + (x < 0 ? 2.4 : -2.4), 0.17 + 0.45, z, 0, Math.PI / 2, 0)).add(G.box(0.5, 0.4, 0.4), '#8f897e', TM(x + (x < 0 ? 2.4 : -2.4), 0.17 + 0.2, z));
  });
  for (let x = -26; x <= 26; x += 3.25) if (Math.abs(x) > 4) pz.add(G.cyl(0.11, 0.11, 0.85, 8), '#4a4f55', TM(x, 0.17 + 0.42, ZF - 1.0));
  [-12, 12].forEach((x) => pz.add(G.box(8, 0.5, 1.4), '#5d7a3a', TM(x, 0.17 + 0.25, -18.5)));
  const plazaM = pz.mesh(M.wall); root.add(plazaM);

  /* ---------- estado ---------- */
  const tmp = new THREE.Matrix4();
  return {
    root, plazaTrees,
    update(t, S) {
      const B = S.build, clear = B.clear, fin = B.finish;
      const building = clear > 0 && fin < 1;
      // tapume: entra com a limpeza (do portão para a face), sai com o acabamento (na mesma ordem)
      const N = segs.length;
      segs.forEach((s, i) => {
        const kin = L.clamp01((clear * 1.25 - i / N) * 8), kout = L.clamp01((fin * 1.4 - 0.05 - i / N) * 8), k = kin * (1 - kout);
        if (k < 0.01) { panelIM.setMatrixAt(i, HIDE); postIM.setMatrixAt(i, HIDE); return; }
        const m = TM(s.x, 0.17 - (1 - k) * 2.6, s.z, 0, s.ry, 0, s.w, 1, 1); panelIM.setMatrixAt(i, m);
        postIM.setMatrixAt(i, tmp.copy(TM(s.x, 0.17 - (1 - k) * 2.6, s.z, 0, s.ry, 0)).multiply(TM(-s.w / 2, 0, 0)));
      });
      panelIM.instanceMatrix.needsUpdate = true; postIM.instanceMatrix.needsUpdate = true;
      // muro velho: some painel a painel durante a limpeza
      const goneOld = Math.floor(L.clamp01(clear * 1.25) * N);
      oldMesh.visible = goneOld < N; oldGeo.setDrawRange(goneOld ? oldCum[goneOld - 1] : 0, Infinity);
      // portão: abre quando há veículo de obra entrando/saindo (fases derivadas de S.build)
      const open = Math.max(win(B.sondRig, 0.0, 0.5, 0.05), win(B.sondGone, 0.0, 1, 0.15), win(B.dwall, 0.0, 1, 0.1), win(B.excav, 0.0, 1, 0.05), win(B.rigIn, 0.0, 0.7, 0.1),
        win(B.rigOut, 0.0, 1, 0.15), win(B.raftPour, 0.0, 1, 0.08), win(B.crane, 0.0, 1, 0.1), win(B.floors, 0.3, 39.5, 1.2), win(B.craneOff, 0.0, 1, 0.1));
      const tg = clear > 0.02 && fin < 0.98;
      leaves.forEach((m, i) => { const s = i ? 1 : -1; m.visible = tg && clear > 0.1; m.position.set(GT.x + s * (GT.w / 4 + open * GT.w / 2 * 0.96), 0.17, LOT.z0 + 0.12); });
      const og = clear < 0.1;
      oldLeaves.forEach((m, i) => { const s = i ? 1 : -1; m.visible = og; m.position.set(GT.x + s * GT.w / 2, 0.17, LOT.z0); m.rotation.y = s > 0 ? Math.PI + open * 1.6 : -open * 1.6; });
      // contêineres: descem (caminhão munck) logo após a limpeza; saem no acabamento
      cont.forEach((m) => { const i = m.userData.i, kin = ss(0.45 + i * 0.15, 0.75 + i * 0.15, clear), kout = ss(0.15 + (2 - i) * 0.12, 0.35 + (2 - i) * 0.12, fin), p = m.userData.p;
        m.visible = kin > 0.001 && kout < 0.999; m.position.set(p[0], p[1] + (1 - kin) * 5 + kout * 6, p[2]); });
      siteGroup.visible = clear > 0.85 && fin < 0.3;
      // praça
      plazaIM.visible = fin > 0.2; plazaM.visible = fin > 0.75;
      tiles.forEach((p, i) => { const k = L.clamp01((fin * 1.4 - 0.25 - 0.8 * i / tiles.length) * 6), h = 0.17;
        plazaIM.setMatrixAt(i, k > 0 ? TM((p[0] + p[1]) / 2, h / 2 + 0.002, (p[2] + p[3]) / 2, 0, 0, 0, (p[1] - p[0] - 0.03) * k, h, (p[3] - p[2] - 0.03) * k) : HIDE); });
      plazaIM.instanceMatrix.needsUpdate = true;
      void building;
    }
  };
}
