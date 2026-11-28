// radier/rebar — armaduras do radier: pastilhas, MALHA INFERIOR e MALHA SUPERIOR (barras nas duas direções, montadas
// barra a barra), caranguejos (cavaletes) entre as malhas, armadura de punção em volta das cabeças das estacas,
// esperas das estacas da frente ancoradas (no corte), ARRANQUES dos pilares e das paredes do núcleo.
// Diâmetro e espaçamento EXAGERADOS para ler no celular (barras Ø 12 cm a cada 45 cm na maquete).
export function makeRebar(ctx, parent) {
  const { L, THREE, Lo, Mt } = ctx, R = Lo.RAFT, ZF = Lo.ZF, TW = Lo.TOWER;
  const rebarM = Mt.rebar('#64463a'), spacerM = Mt.concrete('#a9a49a');
  const BR = 0.06, SP = 0.6, X0 = R.x0 + 0.1, X1 = R.x1 - 0.1, Z0 = R.z0 + 0.1, ZFb = ZF - 0.03;
  const Y = { bx: R.mats.bot, bz: R.mats.bot + 2 * BR, tx: R.mats.top - 2 * BR, tz: R.mats.top };
  const zs = [], xs = [];
  for (let z = ZFb; z > Z0; z -= SP) zs.unshift(z);          // inclui uma barra rente à face (aparece no corte)
  for (let x = X0; x <= X1 + 1e-6; x += SP) xs.push(x);
  // ---- barras: um InstancedMesh para as duas malhas ----
  const barGeo = new THREE.CylinderGeometry(BR, BR, 1, 7, 1, false); barGeo.rotateZ(Math.PI / 2);   // eixo x, comprimento 1
  const groups = [
    { id: 'bx', dir: 'x', list: zs, y: Y.bx }, { id: 'bz', dir: 'z', list: xs, y: Y.bz },
    { id: 'tx', dir: 'x', list: zs, y: Y.tx }, { id: 'tz', dir: 'z', list: xs, y: Y.tz }
  ];
  let nBars = 0; for (const g of groups) { g.off = nBars; nBars += g.list.length; }
  const bars = new THREE.InstancedMesh(barGeo, rebarM, nBars); bars.castShadow = true; bars.receiveShadow = true; bars.frustumCulled = false; parent.add(bars);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Qz = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2), P = new THREE.Vector3(), Sc = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const lenX = X1 - X0 + 0.2, lenZ = (ZF + 0.03) - Z0;
  /** coloca a família g com progresso p (0..1): barra k desce 1,2 m até o lugar; devolve a coordenada da frente */
  function lay(g, p) {
    const n = p * (g.list.length + 2);
    for (let k = 0; k < g.list.length; k++) {
      const f = Math.min(1, Math.max(0, (n - k) / 2.5));
      if (f <= 0) { bars.setMatrixAt(g.off + k, ZERO); continue; }
      const dy = (1 - f * f * (3 - 2 * f)) * 1.3, c = g.list[k];
      if (g.dir === 'x') { P.set((X0 + X1) / 2, g.y + dy, c); Q.identity(); Sc.set(lenX, 1, 1); }
      else { P.set(c, g.y + dy, (Z0 + ZF + 0.03) / 2); Q.copy(Qz); Sc.set(lenZ, 1, 1); }
      M.compose(P, Q, Sc); bars.setMatrixAt(g.off + k, M);
    }
    const kf = Math.min(g.list.length - 1, Math.max(0, Math.floor(n)));
    return g.list[kf];
  }
  // ---- pastilhas (espaçadores de concreto sob a malha inferior) ----
  const sp = []; for (let x = X0 + 0.6; x < X1; x += 1.35) for (let z = Z0 + 0.6; z < ZF - 0.3; z += 1.35) sp.push([x, z]);
  const spacers = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.11, R.mats.bot - BR - R.bot + 0.02, 6), spacerM, sp.length);
  spacers.frustumCulled = false; spacers.receiveShadow = true; parent.add(spacers);
  sp.forEach(([x, z], i) => { M.makeTranslation(x, (R.bot + R.mats.bot - BR) / 2, z); spacers.setMatrixAt(i, M); });
  // ---- caranguejos (cavaletes de barra dobrada que seguram a malha superior) ----
  const chH = (Y.tx - BR) - (Y.bz + BR), chBot = Y.bz + BR;
  const chParts = [];
  const rod = (a, b, r = 0.035) => { const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = v.length(), g = new THREE.CylinderGeometry(r, r, len, 5, 1, true);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())));
    g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); return g; };
  chParts.push(rod([-0.45, 0, -0.12], [-0.22, chH, 0]), rod([0.45, 0, -0.12], [0.22, chH, 0]), rod([-0.45, 0, 0.12], [-0.22, chH, 0]), rod([0.45, 0, 0.12], [0.22, chH, 0]),
    rod([-0.32, chH, 0], [0.32, chH, 0]), rod([-0.5, 0, -0.12], [-0.5, 0, 0.12]), rod([0.5, 0, -0.12], [0.5, 0, 0.12]));
  const chGeo = L.BGU.mergeGeometries(chParts.map((g) => g.toNonIndexed()));
  const chPos = [];
  const cx = [-16.9, -13.5, -9, -4.5, 0, 4.5, 9, 13.5, 16.9], cz = [-16.9, -13.5, -9, -4.5, 0, 4.5, 9, 13.5, ZF - 0.45];
  for (const z of cz) for (const x of cx) chPos.push([x, z]);
  chPos.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const chairs = new THREE.InstancedMesh(chGeo, rebarM, chPos.length); chairs.castShadow = true; chairs.frustumCulled = false; parent.add(chairs);
  // ---- punção: estribos verticais + 2 anéis em volta de cada cabeça de estaca (meia peça nas da frente, para o corte) ----
  function punchGeo(half) {
    const parts = [], n = 12, Rr = 1.05;
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * Rr, z = Math.sin(a) * Rr; if (half && z > 0.02) continue; parts.push(rod([x, 0, z], [x, chH, z], 0.04)); }
    for (const y of [0.12, chH - 0.12]) { const tg = new THREE.TorusGeometry(Rr, 0.04, 5, 28, half ? Math.PI : Math.PI * 2); tg.rotateX(-Math.PI / 2); tg.translate(0, y, 0); parts.push(tg.toNonIndexed()); }
    return L.BGU.mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
  }
  // anel em xz após rotateX(+π/2): ângulo 0..π cobre z ≤ 0 (para trás da face)
  const piles = Lo.PILE.list, back = piles.filter((p) => !p.front), front = piles.filter((p) => p.front);
  const punchB = new THREE.InstancedMesh(punchGeo(false), rebarM, back.length), punchF = new THREE.InstancedMesh(punchGeo(true), rebarM, front.length);
  for (const im of [punchB, punchF]) { im.castShadow = true; im.frustumCulled = false; parent.add(im); }
  // ---- esperas das estacas da frente, ancoradas no radier (barras no plano da face, com dobra) ----
  const espParts = [];
  for (const p of front) for (const dx of [-0.56, -0.3, 0.3, 0.56]) {
    const face = Math.abs(dx) > 0.5, zz = ZF - (face ? 0.03 : 0.5), top = Y.tx - 0.25, s = Math.sign(dx);
    espParts.push(rod([p.x + dx, R.bot - 0.6, zz], [p.x + dx, top, zz], 0.055));
    if (face) espParts.push(rod([p.x + dx, top, zz], [p.x + dx + s * 0.75, top, zz], 0.055));
  }
  const esperas = new THREE.Mesh(L.BGU.mergeGeometries(espParts.map((g) => g.toNonIndexed())), rebarM); esperas.castShadow = true; parent.add(esperas);
  // ---- arranques dos pilares (gaiola 12 barras + estribos) ----
  const cTop = R.top + 2.6, cBot = Y.bz + BR;
  function colGeo() {
    const parts = [], h = 0.5;
    for (const a of [-h, -h / 3, h / 3, h]) for (const b of [-h, h]) { parts.push(rod([a, 0, b], [a, cTop - cBot, b], 0.045)); if (Math.abs(a) < h) parts.push(rod([b, 0, a], [b, cTop - cBot, a], 0.045)); }
    for (let y = 0.3; y < cTop - cBot; y += 0.32) { parts.push(rod([-h, y, -h], [h, y, -h], 0.03), rod([-h, y, h], [h, y, h], 0.03), rod([-h, y, -h], [-h, y, h], 0.03), rod([h, y, -h], [h, y, h], 0.03)); }
    for (const b of [-h, h]) parts.push(rod([b, 0.05, -h], [b + Math.sign(b) * 0.7, 0.05, -h], 0.045), rod([b, 0.05, h], [b + Math.sign(b) * 0.7, 0.05, h], 0.045));
    return L.BGU.mergeGeometries(parts.map((g) => g.toNonIndexed()));
  }
  const cols = [];
  for (const x of TW.colsX) for (const z of TW.colsZ) { if (Math.abs(x) <= TW.core.x1 && Math.abs(z) <= TW.core.z1) continue; cols.push([x, z]); }
  cols.sort((a, b) => b[1] - a[1] || a[0] - b[0]);        // da frente para trás
  const colIM = new THREE.InstancedMesh(colGeo(), rebarM, cols.length); colIM.castShadow = true; colIM.frustumCulled = false; parent.add(colIM);
  // ---- arranques das paredes do núcleo: duas cortinas de barras verticais + estribos horizontais ----
  const C = TW.core, cw = C.wall, cl = [];
  const ring = (o) => { const a = C.x0 + cw / 2 + o, b = C.x1 - cw / 2 - o, pts = []; const per = 4 * (b - a), n = Math.round(per / 0.42);
    for (let i = 0; i < n; i++) { let s = (i / n) * per, x, z; const sd = b - a;
      if (s < sd) { x = a + s; z = a; } else if ((s -= sd) < sd) { x = b; z = a + s; } else if ((s -= sd) < sd) { x = b - s; z = b; } else { s -= sd; x = a; z = b - s; }
      pts.push([x, z]); } return pts; };
  for (const p of ring(-0.2)) cl.push(p); for (const p of ring(0.2)) cl.push(p);
  cl.sort((p, q) => Math.atan2(p[1], p[0]) - Math.atan2(q[1], q[0]));
  const coreBar = new THREE.CylinderGeometry(0.045, 0.045, 1, 5); coreBar.translate(0, 0.5, 0);
  const coreIM = new THREE.InstancedMesh(coreBar, rebarM, cl.length); coreIM.castShadow = true; coreIM.frustumCulled = false; parent.add(coreIM);
  const tieParts = [];
  for (const y of [R.top + 0.5, R.top + 1.1, R.top + 1.7, R.top + 2.3]) for (const o of [-0.2, 0.2]) {
    const a = C.x0 + cw / 2 + o, b = C.x1 - cw / 2 - o;
    tieParts.push(rod([a, y, a], [b, y, a], 0.03), rod([b, y, a], [b, y, b], 0.03), rod([b, y, b], [a, y, b], 0.03), rod([a, y, b], [a, y, a], 0.03));
  }
  const ties = new THREE.Mesh(L.BGU.mergeGeometries(tieParts.map((g) => g.toNonIndexed())), rebarM); ties.castShadow = true; parent.add(ties);

  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const lin = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  /** atualiza pelo estado; devolve as frentes de serviço (para posicionar os operários) */
  function update(S) {
    const B = S.build, out = {};
    const vis = B.raftBot > 0;
    bars.visible = vis; spacers.visible = vis;
    if (vis) {
      out.bx = lay(groups[0], lin(0, 0.45, B.raftBot)); out.bz = lay(groups[1], lin(0.45, 0.86, B.raftBot));
      out.tx = lay(groups[2], lin(0.22, 0.6, B.raftTop)); out.tz = lay(groups[3], lin(0.6, 1, B.raftTop));
      if (B.raftTop <= 0) for (const g of [groups[2], groups[3]]) for (let k = 0; k < g.list.length; k++) bars.setMatrixAt(g.off + k, ZERO);
      bars.instanceMatrix.needsUpdate = true;
      // pastilhas acompanham a frente da 1ª família
      const zf = out.bx; spacers.count = sp.length;
      sp.forEach(([x, z], i) => { M.makeTranslation(x, (R.bot + R.mats.bot - BR) / 2, z); if (z > zf + 0.5 && B.raftBot < 0.45) M.copy(ZERO); spacers.setMatrixAt(i, M); });
      spacers.instanceMatrix.needsUpdate = true;
    }
    // caranguejos: raftTop 0..0.25
    const pc = lin(0, 0.24, B.raftTop) * (chPos.length + 3);
    chairs.visible = B.raftTop > 0;
    chPos.forEach(([x, z], i) => { const f = ss((pc - i) / 3); if (f <= 0) { chairs.setMatrixAt(i, ZERO); return; } M.makeTranslation(x, chBot + (1 - f) * 1.5, z); chairs.setMatrixAt(i, M); });
    chairs.instanceMatrix.needsUpdate = true;
    out.ch = chPos[Math.min(chPos.length - 1, Math.max(0, Math.floor(pc)))];
    // punção: raftBot 0.84..1, estaca a estaca (escala vertical a partir de baixo)
    const pp = lin(0.84, 1, B.raftBot);
    punchB.visible = punchF.visible = pp > 0;
    const setP = (im, list, base) => list.forEach((p, i) => { const f = ss((pp * (piles.length + 4) - (base + i)) / 4); if (f <= 0) { im.setMatrixAt(i, ZERO); return; } M.makeTranslation(p.x, chBot, p.z).multiply(new THREE.Matrix4().makeScale(1, f, 1)); im.setMatrixAt(i, M); });
    setP(punchF, front, 0); setP(punchB, back, front.length);
    punchB.instanceMatrix.needsUpdate = punchF.instanceMatrix.needsUpdate = true;
    // esperas da frente (no corte): desde o lastro
    esperas.visible = B.raftLean > 0.6;
    // arranques: raftStart (pilares 0..0.75, núcleo 0.1..0.85, estribos do núcleo 0.6..1)
    const pk = lin(0, 0.75, B.raftStart) * (cols.length + 3);
    colIM.visible = B.raftStart > 0;
    cols.forEach(([x, z], i) => { const f = ss((pk - i) / 3); if (f <= 0) { colIM.setMatrixAt(i, ZERO); return; } M.makeTranslation(x, cBot, z).multiply(new THREE.Matrix4().makeScale(1, f, 1)); colIM.setMatrixAt(i, M); });
    colIM.instanceMatrix.needsUpdate = true;
    out.col = cols[Math.min(cols.length - 1, Math.floor(Math.max(0, pk - 1)))];
    const qk = lin(0.1, 0.85, B.raftStart) * (cl.length + 20);
    coreIM.visible = B.raftStart > 0.1;
    cl.forEach(([x, z], i) => { const f = ss((qk - i) / 20); if (f <= 0) { coreIM.setMatrixAt(i, ZERO); return; } M.makeTranslation(x, cBot, z).multiply(new THREE.Matrix4().makeScale(1, f * (cTop - cBot), 1)); coreIM.setMatrixAt(i, M); });
    coreIM.instanceMatrix.needsUpdate = true;
    out.core = cl[Math.min(cl.length - 1, Math.floor(Math.max(0, qk - 10)))];
    ties.visible = B.raftStart > 0.6;
    return out;
  }
  return { update, Y, chBot, cTop };
}
