// torre — GRUA (guindaste de torre): base de concreto com chumbadores, mastro treliçado em seções de 6 m (instâncias),
// gaiola de telescopagem, ancoragens às lajes, giratória, cabine, torre do ápice com tirantes, lança treliçada de 58 m
// (10 seções), contralança com guincho e lastro, carrinho, cabos e moitão. Ciclo de içamento determinístico por t:
// pega no pátio, sobe, gira, desce no andar (ou no núcleo, com a caçamba de concreto), solta, volta.
// Montagem (S.build.crane) e desmontagem de cima para baixo (S.build.craneOff).
import { Merge, T, reveal } from './kit.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lin = (a, b, x) => clamp01((x - a) / (b - a));
const ss = (a, b, x) => { const k = lin(a, b, x); return k * k * (3 - 2 * k); };
const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

export function buildCrane(ctx, sceneRoot, M) {
  const { THREE, Lo, L, St } = ctx, CR = Lo.SITE.towerCrane, LY = Lo.levelY, D = new THREE.Object3D();
  const crane = new THREE.Group(); crane.position.set(CR.x, CR.base, CR.z); sceneRoot.add(crane);
  const SEC = 6, HW = 1.0;    // seção do mastro: 6 m, 2 m de lado

  /* ---------- base ---------- */
  const bc = new Merge(); bc.bounds(-3.6, 3.6, -1.4, 0.35, -3.6, 3.6); const baseC = L.mesh(bc.geometry(), M.concrete); crane.add(baseC);
  const bs = new Merge(); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { bs.box(0.7, 0.5, 0.7, x * HW, 0.6, z * HW); bs.cyl(0.05, 0.05, 0.3, x * (HW + 0.25), 0.5, z * (HW + 0.25), 6); }
  const baseS = L.mesh(bs.geometry(), M.yellowDark); crane.add(baseS);

  /* ---------- mastro (uma seção = 4 montantes, diagonais em zigue-zague nas 4 faces, travessas) ---------- */
  const ms = new Merge(), c = HW - 0.1;
  for (const [x, z] of [[-c, -c], [c, -c], [c, c], [-c, c]]) ms.box(0.2, SEC, 0.2, x, SEC / 2, z);
  for (let f = 0; f < 4; f++) {
    const rot = (p) => { const a = (f * Math.PI) / 2, x = p[0] * Math.cos(a) - p[2] * Math.sin(a), z = p[0] * Math.sin(a) + p[2] * Math.cos(a); return [x, p[1], z]; };
    ms.bar(rot([-c, 0.05, c]), rot([c, SEC / 2, c]), 0.09); ms.bar(rot([c, SEC / 2, c]), rot([-c, SEC - 0.05, c]), 0.09);
    ms.bar(rot([-c, 0.05, c]), rot([c, 0.05, c]), 0.1); ms.bar(rot([-c, SEC / 2, c]), rot([c, SEC / 2, c]), 0.07);
  }
  ms.box(0.3, 0.12, 0.3, c, SEC, c); ms.box(0.3, 0.12, 0.3, -c, SEC, -c);      // talas dos parafusos
  // escada interna (cada seção)
  ms.bar([-0.3, 0, -0.7], [-0.3, SEC, -0.7], 0.04, true); ms.bar([0.3, 0, -0.7], [0.3, SEC, -0.7], 0.04, true);
  for (let y = 0.3; y < SEC; y += 0.6) ms.bar([-0.3, y, -0.7], [0.3, y, -0.7], 0.03, true);
  const MAXS = 32, mast = new THREE.InstancedMesh(ms.geometry(), M.yellow, MAXS); mast.frustumCulled = false; crane.add(mast); mast.castShadow = true; mast.receiveShadow = true;
  // gaiola de telescopagem (um pouco maior que o mastro)
  const tc = new Merge(), q = 1.45;
  for (const [x, z] of [[-q, -q], [q, -q], [q, q], [-q, q]]) tc.box(0.24, 8, 0.24, x, 4, z);
  for (const y of [0.2, 4, 7.8]) for (const s of [-1, 1]) { tc.box(2 * q, 0.18, 0.18, 0, y, s * q); tc.box(0.18, 0.18, 2 * q, s * q, y, 0); }
  for (const s of [-1, 1]) { tc.bar([-q, 0.2, s * q], [q, 4, s * q], 0.12); tc.bar([s * q, 4, -q], [s * q, 7.8, q], 0.12); }
  tc.bounds(-q - 1.2, -q, 3.8, 4.0, -q, q); tc.cyl(0.12, 0.12, 3.2, 0, 2.3, -q - 0.3, 10);   // plataforma e cilindro hidráulico
  const tcage = L.mesh(tc.geometry(), M.red); crane.add(tcage);
  // ancoragens às lajes (colar + 2 escoras até a borda do edifício)
  const an = new Merge(), bx = 15.2 - CR.x;   // borda do edifício em coordenadas locais da grua
  for (const s of [-1, 1]) { an.box(0.25, 0.25, 2.6, s * 1.3, 0, 0); an.box(2.6, 0.25, 0.25, 0, 0, s * 1.3); }
  an.bar([-1.3, 0, -1.3], [bx, 0, -4.5], 0.28); an.bar([-1.3, 0, 1.3], [bx, 0, 3.5], 0.28); an.bar([-1.3, 0, 1.3], [bx, 0, -4.5], 0.2);
  an.box(0.6, 0.8, 0.8, bx, 0, -4.5); an.box(0.6, 0.8, 0.8, bx, 0, 3.5);
  const ties = new THREE.InstancedMesh(an.geometry(), M.yellowDark, 6); ties.frustumCulled = false; crane.add(ties); ties.castShadow = false;

  /* ---------- topo giratório ---------- */
  const top = new THREE.Group(); crane.add(top);
  const slew = new THREE.Group(); top.add(slew);
  const ty = new Merge(), tg = new Merge(), tsd = new Merge();
  ty.bounds(-1.3, 1.3, 0, 0.6, -1.3, 1.3); tsd.cyl(1.3, 1.3, 0.5, 0, 0.85, 0, 24);         // suporte + coroa de giro
  ty.bounds(-1.4, 1.4, 1.1, 2.0, -1.2, 1.2);                                                  // mesa giratória
  // torre do ápice (pirâmide treliçada)
  const ah = 9.5;
  for (const [x, z] of [[-1, -0.9], [1, -0.9], [1, 0.9], [-1, 0.9]]) ty.bar([x, 2, z], [0, 2 + ah, 0], 0.22);
  for (let y = 4; y < 2 + ah - 1; y += 2.2) { const k = 1 - (y - 2) / ah; ty.bounds(-k, k, y - 0.05, y + 0.05, -0.9 * k - 0.05, -0.9 * k + 0.05); ty.bounds(-k, k, y - 0.05, y + 0.05, 0.9 * k - 0.05, 0.9 * k + 0.05); }
  ty.cyl(0.25, 0.25, 0.6, 0, 2 + ah, 0, 10, Math.PI / 2, 0, 0);
  // cabine (ao lado da raiz da lança)
  ty.bounds(1.4, 3.6, 2.2, 2.4, 1.1, 3.1); ty.bounds(1.4, 3.6, 4.5, 4.7, 1.1, 3.1); ty.bounds(1.4, 1.6, 2.4, 4.5, 1.1, 3.1); ty.bounds(1.4, 3.6, 2.4, 4.5, 3.0, 3.1);
  ty.bounds(3.5, 3.6, 2.4, 3.0, 1.1, 3.1);
  tg.bounds(1.6, 3.58, 3.0, 4.5, 1.12, 1.18); tg.bounds(3.52, 3.62, 3.0, 4.5, 1.12, 3.0); tg.bounds(1.6, 3.5, 2.45, 4.48, 3.02, 3.08);
  const topY = L.mesh(ty.geometry(), M.yellow), topG = L.mesh(tg.geometry(), M.cabGlass), topS = L.mesh(tsd.geometry(), M.steelDark);
  slew.add(topY, topG, topS);
  // lança (10 seções de 5,8 m, seção triangular; marcas por seção, da raiz para a ponta)
  const jb = new Merge(), JS = 5.8, J0 = 1.4, Z = 0.85, HT = 1.55, Y0 = 2.0;
  for (let s = 0; s < 10; s++) {
    const x0 = J0 + s * JS, x1 = x0 + JS, k = 1 - s * 0.035;   // seção diminui um pouco para a ponta
    jb.bar([x0, Y0, -Z], [x1, Y0, -Z], 0.16); jb.bar([x0, Y0, Z], [x1, Y0, Z], 0.16); jb.bar([x0, Y0 + HT * k, 0], [x1, Y0 + HT * (k - 0.035), 0], 0.14, true);
    for (let i = 0; i < 4; i++) {
      const a = x0 + (i * JS) / 4, b = a + JS / 4, hk = HT * (k - 0.035 * i / 4);
      for (const zs of [-Z, Z]) jb.bar([a, Y0, zs], [b - JS / 8, Y0 + hk, 0], 0.07);
      jb.bar([a, Y0, -Z], [a, Y0, Z], 0.07); jb.bar([a, Y0, Z], [b, Y0, -Z], 0.05);
      for (const zs of [-Z, Z]) jb.bar([b - JS / 8, Y0 + hk, 0], [b, Y0, zs], 0.07);
    }
    jb.mark();
  }
  jb.box(0.6, 0.6, 1.9, J0 + 10 * JS, Y0 + 0.3, 0); jb.mark();      // ponteira
  const jib = L.mesh(jb.geometry(), M.yellow); slew.add(jib);
  // contralança: plataforma, guarda-corpo, guincho de elevação, lastro de concreto
  const cj = new Merge(), cjL = 17.5;
  cj.bar([-1.2, Y0, -Z], [-cjL, Y0, -Z], 0.22); cj.bar([-1.2, Y0, Z], [-cjL, Y0, Z], 0.22);
  for (let x = -1.5; x > -cjL; x -= 2.2) { cj.bar([x, Y0, -Z], [x, Y0, Z], 0.12); cj.bar([x, Y0, -Z], [x - 2.2, Y0, Z], 0.08); }
  for (const s of [-1, 1]) { cj.bar([-1.2, Y0 + 1.1, s * (Z + 0.35)], [-cjL, Y0 + 1.1, s * (Z + 0.35)], 0.05); for (let x = -1.5; x > -cjL; x -= 2.5) cj.bar([x, Y0, s * (Z + 0.35)], [x, Y0 + 1.1, s * (Z + 0.35)], 0.05); }
  cj.bounds(-9.8, -6.8, Y0 + 0.1, Y0 + 1.6, -0.8, 0.8); cj.cyl(0.55, 0.55, 1.5, -8.3, Y0 + 1.0, 0, 18, Math.PI / 2, 0, 0);
  cj.mark();
  const cjg = new Merge(); cjg.bounds(-cjL, -1.2, Y0 + 0.08, Y0 + 0.12, -Z - 0.3, Z + 0.3); const cjGrid = L.mesh(cjg.geometry(), M.grating);
  const cw = new Merge(); for (let i = 0; i < 4; i++) cw.bounds(-cjL + 0.1 + i * 0.95, -cjL + 0.95 + i * 0.95, Y0 - 2.4, Y0 + 0.9, -1.25, 1.25);
  const cjM = L.mesh(cj.geometry(), M.yellow), cwM = L.mesh(cw.geometry(), M.concrete);
  slew.add(cjM, cjGrid, cwM);
  // tirantes (pendentes) do ápice à lança e à contralança
  const pe = new Merge(), ap = [0, 2 + ah, 0];
  pe.bar(ap, [J0 + 3.5 * JS, Y0 + HT * 0.88, 0], 0.07, true); pe.bar(ap, [J0 + 6.5 * JS, Y0 + HT * 0.78, 0], 0.07, true);
  for (const s of [-1, 1]) pe.bar(ap, [-cjL + 0.5, Y0 + 0.5, s * Z], 0.08, true);
  const pend = L.mesh(pe.geometry(), M.steel); slew.add(pend);
  // carrinho, cabos e moitão
  const trolley = new THREE.Group(); slew.add(trolley);
  const tr = new Merge(); tr.bounds(-0.8, 0.8, Y0 - 0.55, Y0 - 0.1, -1.0, 1.0); for (const s of [-1, 1]) tr.cyl(0.18, 0.18, 0.12, s * 0.5, Y0 - 0.1, 0, 12, Math.PI / 2, 0, 0);
  trolley.add(L.mesh(tr.geometry(), M.yellowDark));
  const cable = L.mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), M.cable); cable.geometry.translate(0, -0.5, 0); slew.add(cable);
  const cable2 = new THREE.Mesh(cable.geometry, M.cable); slew.add(cable2);
  const runCable = L.mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 4), M.cable); runCable.geometry.rotateZ(Math.PI / 2); runCable.geometry.translate(0.5, 0, 0); slew.add(runCable);
  const hook = new THREE.Group(); crane.add(hook);
  const hk = new Merge(); hk.bounds(-0.45, 0.45, -0.1, 0.9, -0.22, 0.22); for (const s of [-1, 1]) hk.cyl(0.32, 0.32, 0.12, 0, 0.62, s * 0.26, 14, Math.PI / 2, 0, 0);
  const hkS = new Merge(); hkS.cyl(0.07, 0.07, 0.5, 0, -0.32, 0, 8); hkS.add(new THREE.TorusGeometry(0.28, 0.07, 6, 14, Math.PI * 1.4), T(0, -0.8, 0, 0, 0, Math.PI * 0.8));
  hook.add(L.mesh(hk.geometry(), M.yellow), L.mesh(hkS.geometry(), M.red));
  for (const o of [baseC, tcage, topY, jib, cjM, cwM]) o.userData.cast = true;
  cable.castShadow = cable2.castShadow = runCable.castShadow = false;

  /* ---------- cargas (com lingas até o gancho, que fica em y = 0 do grupo) ---------- */
  const loads = new THREE.Group(); hook.add(loads);
  const sling = (m, pts, h) => pts.forEach((p) => m.bar([0, -1.0, 0], [p[0], -1.0 - h, p[1]], 0.035, true));
  const mkLoad = (parts) => { const g = new THREE.Group(); parts.forEach(([geo, mat]) => { const o = L.mesh(geo, mat); o.castShadow = false; g.add(o); }); g.visible = false; loads.add(g); return g; };
  // 0: feixe de vergalhões (12 m, 2 amarras)
  const lr = new Merge(), ls0 = new Merge();
  for (let i = 0; i < 18; i++) { const zz = ((i % 6) - 2.5) * 0.06, yy = Math.floor(i / 6) * 0.06; lr.cyl(0.022, 0.022, 9, 0, -3.2 - yy, zz, 5, 0, 0, Math.PI / 2); }
  sling(ls0, [[-3, 0], [3, 0]], 2.1);
  // 1: pilha de painéis de fôrma (compensado + perfis)
  const lf = new Merge(), lfs = new Merge();
  for (let i = 0; i < 8; i++) lf.bounds(-1.25, 1.25, -3.3 + i * 0.05, -3.27 + i * 0.05, -0.62, 0.62);
  lfs.bounds(-1.3, 1.3, -3.42, -3.3, -0.66, 0.66); sling(lfs, [[-1.2, -0.6], [1.2, -0.6], [1.2, 0.6], [-1.2, 0.6]], 2.3);
  // 2: caçamba de concreto (cone com bica)
  const lb = new Merge(), lbw = new Merge();
  lb.add(new THREE.CylinderGeometry(0.85, 0.35, 1.6, 18, 1, true), T(0, -3.2, 0)); lb.cyl(0.36, 0.36, 0.25, 0, -4.1, 0, 14); lb.bounds(-0.08, 0.08, -2.4, -1.0, -0.9, 0.9);
  lb.add(new THREE.TorusGeometry(0.87, 0.05, 6, 20), T(0, -2.4, 0, Math.PI / 2)); lbw.cyl(0.82, 0.82, 0.05, 0, -2.5, 0, 18);
  // 3: feixe de escoras metálicas
  const le = new Merge(), les = new Merge();
  for (let i = 0; i < 14; i++) le.cyl(0.045, 0.045, 3.2, 0, -3.1 - Math.floor(i / 7) * 0.1, (i % 7 - 3) * 0.1, 6, 0, 0, Math.PI / 2);
  sling(les, [[-1.2, 0], [1.2, 0]], 2.0);
  const LOADS = [
    mkLoad([[lr.geometry(), M.rebar], [ls0.geometry(), M.sling]]),
    mkLoad([[lf.geometry(), M.ply], [lfs.geometry(), M.sling]]),
    mkLoad([[lb.geometry(), M.bucket], [lbw.geometry(), M.wet]]),
    mkLoad([[le.geometry(), M.shore], [les.geometry(), M.sling]])
  ];
  LOADS[2].children[0].material.side = THREE.DoubleSide;
  const loadH = [3.25, 3.45, 4.25, 3.25];   // distância do gancho ao fundo da carga

  /* ---------- pátio de material ao pé da grua (estático) ---------- */
  const yard = new THREE.Group(); sceneRoot.add(yard);
  const yd = new Merge(), ydw = new Merge(), ydr = new Merge();
  for (let i = 0; i < 3; i++) { ydw.bounds(22 + i * 0.4, 22.2 + i * 0.4, 0, 0.15, 8.4, 13.6); }
  for (let i = 0; i < 30; i++) ydr.cyl(0.022, 0.022, 9, 26, 0.2 + Math.floor(i / 10) * 0.05, 9 + (i % 10) * 0.06, 5, 0, 0, Math.PI / 2);
  for (let i = 0; i < 12; i++) ydw.bounds(24.5, 27, 0.15 + i * 0.05, 0.18 + i * 0.05, 12.3, 13.6);
  yd.bounds(28, 29.6, 0, 1.0, 9, 13.5);
  for (const m of [[ydw.geometry(), M.ply], [ydr.geometry(), M.rebar], [yd.geometry(), M.steelDark]]) { const o = L.mesh(m[0], m[1]); o.castShadow = false; yard.add(o); }

  const PICK = [26 - CR.x, 11 - CR.z];                       // ponto de pega (pátio), local da grua
  const TGT = [[8, -10], [6, 9], [-10, 9], [10, 2], [-9, -9]];
  const polar = (x, z) => [Math.atan2(z, x), Math.hypot(x, z)];
  const angLerp = (a, b, k) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * k; };
  const setI = (im, i, x, y, z) => { D.position.set(x, y, z); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); D.updateMatrix(); im.setMatrixAt(i, D.matrix); };

  return {
    group: crane,
    update(t, S, info) {
      const B = S.build, a = B.crane, d = B.craneOff;
      crane.visible = yard.visible = a > 0 && d < 1;
      yard.visible = a > 0 && B.finish < 0.5 && d < 0.9;
      if (!crane.visible) return;
      const F = B.floors, kS = Math.floor(F + 1e-6);
      // altura do mastro: telescopa (seções de 6 m) acompanhando o prédio
      const x = (LY(F) + 27) / SEC, nT = Math.max(6, Math.floor(x) + ss(0.6, 1, x - Math.floor(x)));
      // montagem: seções descem e encaixam; desmontagem de cima para baixo
      let nVis, sliding = 0;
      if (a < 1) { const m = 6 * lin(0.06, 0.5, a); nVis = Math.floor(m); sliding = m - nVis; }
      else { const m = nT * (1 - lin(0.48, 1, d)); nVis = Math.floor(m); sliding = d > 0.48 ? -(m - nVis) : nT - Math.floor(nT); }
      const Hm = a < 1 ? 6 * 6 : (d > 0.48 ? nVis * SEC : nT * SEC);
      let n = 0;
      for (let i = 0; i < nVis && n < MAXS; i++) setI(mast, n++, St.swayDx(S, i * SEC), i * SEC, 0);
      if (a < 1 && sliding > 0 && n < MAXS) setI(mast, n++, 0, nVis * SEC + (1 - io(sliding)) * 5, 0);
      if (d > 0.48 && n < MAXS && -sliding > 0.02) setI(mast, n++, 0, nVis * SEC + (1 - (-sliding)) * 4, 0);
      if (a >= 1 && d <= 0.48 && nT - nVis > 0.001 && n < MAXS) setI(mast, n++, St.swayDx(S, Hm), Hm - SEC, 0);   // seção em telescopagem
      mast.count = n;
      baseC.visible = baseS.visible = d < 0.995;
      // gaiola de telescopagem: visível enquanto a grua sobe (fração da seção em telescopagem)
      const tf = a >= 1 && d === 0 ? x - Math.floor(x) : 0;
      tcage.visible = tf > 0.5 && LY(F) > 20 && F < 40;
      tcage.position.set(St.swayDx(S, Hm), Hm - 8 - 0.5, 0);
      // ancoragens
      let m = 0; for (const h of [24, 54, 84, 114, 138]) if (LY(Math.min(40, kS)) > h + 3 && Hm > h + 4 && m < 6 && !(d > 0.48 && h > Hm - 2)) setI(ties, m++, St.swayDx(S, h), h, 0);
      ties.count = m; ties.visible = m > 0;
      // topo: aparece descendo na montagem; some na desmontagem
      const topIn = a < 1 ? lin(0.5, 0.6, a) : 1, topOut = lin(0.4, 0.48, d);
      top.visible = topIn > 0 && topOut < 1;
      top.position.set(St.swayDx(S, Hm), Hm + (1 - io(topIn)) * 6 + io(topOut) * 0, 0);
      topY.visible = topG.visible = topS.visible = pend.visible = topIn > 0;
      const cjIn = a < 1 ? lin(0.6, 0.75, a) : 1 - lin(0.3, 0.4, d);
      cjM.visible = cjGrid.visible = cwM.visible = cjIn > 0.02; cjM.position.y = cjGrid.position.y = cwM.position.y = a < 1 ? (1 - io(cjIn)) * 5 : 0;
      cwM.visible = cjIn > 0.5;
      const jIn = a < 1 ? lin(0.75, 0.95, a) : 1 - lin(0.08, 0.3, d);
      reveal(jib, jIn * 11); pend.visible = jIn > 0.6 && topIn > 0;
      // ciclo de içamento
      const hookOn = a > 0.96 && d < 0.08;
      trolley.visible = cable.visible = cable2.visible = runCable.visible = hook.visible = hookOn;
      LOADS.forEach((g) => (g.visible = false));
      const jibY = Hm + 2.0 - 0.6;               // y do carrinho (mundo da grua)
      let phi = polar(PICK[0], PICK[1])[0] + 0.3, r = 14, yh = jibY - 6, load = -1;
      if (hookOn && t > 71.0 && B.finish < 0.01) {
        const P = 10, cyc = Math.floor((t - 71.0) / P), u = (t - 71.0) / P - cyc;
        const kind = cyc % 4, tgtXZ = TGT[cyc % TGT.length];
        const coreJob = kind === 2 && info.formOn;
        const tg = coreJob ? [2.8 - CR.x, -2.8 - CR.z] : [tgtXZ[0] - CR.x, tgtXZ[1] - CR.z];
        const yT = (coreJob ? info.formTop + 0.3 : LY(Math.min(40, kS + (F - kS > 0.3 ? 1 : 0))) + 0.05) + loadH[kind];
        const yP = 0.15 + loadH[kind];
        const yC = Math.min(jibY - 2.5, Math.max(yT, yP) + 7);
        const [fp, rp] = polar(PICK[0], PICK[1]), [ft, rt] = polar(tg[0], tg[1]);
        if (u < 0.12) { phi = fp; r = rp; yh = yC + (yP - yC) * io(u / 0.12); }
        else if (u < 0.2) { phi = fp; r = rp; yh = yP; load = u > 0.17 ? kind : -1; }
        else if (u < 0.38) { phi = fp; r = rp; yh = yP + (yC - yP) * io((u - 0.2) / 0.18); load = kind; }
        else if (u < 0.62) { const k = io((u - 0.38) / 0.24); phi = angLerp(fp, ft, k); r = rp + (rt - rp) * k; yh = yC; load = kind; }
        else if (u < 0.78) { phi = ft; r = rt; yh = yC + (yT - yC) * io((u - 0.62) / 0.16); load = kind; }
        else if (u < 0.84) { phi = ft; r = rt; yh = yT; load = u < 0.82 ? kind : -1; }
        else { const k = io((u - 0.84) / 0.16); phi = angLerp(ft, fp, k); r = rt + (rp - rt) * k; yh = yT + (yC - yT) * Math.min(1, k * 1.6); }
        // balanço suave da carga
      } else if (a < 1) phi = polar(PICK[0], PICK[1])[0] - 0.9;
      else if (d > 0) { phi = Math.PI * 0.95; r = 8; }
      slew.rotation.y = -phi;
      trolley.position.x = r; cable.position.set(r - 0.12, Y0 - 0.5, 0); cable2.position.set(r + 0.12, Y0 - 0.5, 0);
      const len = Math.max(0.5, jibY - yh - 0.9); cable.scale.y = cable2.scale.y = len;
      runCable.position.set(0.5, Y0 + 0.02, 0); runCable.scale.x = Math.max(0.5, r);
      const sw = St.swayDx(S, Hm);
      hook.position.set(Math.cos(phi) * r + sw, yh, Math.sin(phi) * r); hook.rotation.y = -phi + 0.04 * Math.sin(t * 1.3);
      if (load >= 0) { LOADS[load].visible = true; LOADS[load].rotation.z = 0.02 * Math.sin(t * 1.1); }
    }
  };
}
