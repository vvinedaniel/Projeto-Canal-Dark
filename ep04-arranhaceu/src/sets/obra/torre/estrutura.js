// torre — estrutura de concreto: subsolo (pilares, lajes B1/térreo, rampas, núcleo enterrado), pavimentos (lajes com
// vigas de borda e internas), pilares afinando, núcleo com portas, coroamento. Tudo mesclado POR TIPO e em ORDEM DE OBRA,
// revelado por drawRange (1 draw call por tipo), e deformado na oscilação (bender).
import { Merge, rectCells, reveal, bender } from './kit.js';

export function buildStructure(ctx, root, M) {
  const { THREE, Lo, St, L } = ctx, TW = Lo.TOWER, SL = TW.slabT;
  const LY = Lo.levelY, coreY = (k) => (k <= 40 ? LY(k) : TW.core.top);
  const colPts = []; for (const x of TW.colsX) for (const z of TW.colsZ) if (!(x === 0 && z === 0)) colPts.push([x, z]);
  const inset = (v, s) => (Math.abs(v) >= 15 ? Math.sign(v) * (15 - s / 2) : v);
  const colAt = (x, z, s) => [inset(x, s), inset(z, s)];

  /* ---------- núcleo: segmento entre y0 e y1 ---------- */
  function coreSeg(m, y0, y1, doors) {
    const h = y1 - y0, c = (a, b) => (a + b) / 2;
    if (doors && h > 2.6) {
      for (const [a, b] of [[-6, -3.6], [-2.4, 2.4], [3.6, 6]]) m.bounds(a, b, y0, y1, 5.4, 6);
      for (const [a, b] of [[-3.6, -2.4], [2.4, 3.6]]) m.bounds(a, b, y0 + 2.5, y1, 5.4, 6);
      // porta lateral (escada)
      m.bounds(-6, -5.4, y0, y1, -5.4, -2.6); m.bounds(-6, -5.4, y0, y1, -1.4, 5.4); m.bounds(-6, -5.4, y0 + 2.5, y1, -2.6, -1.4);
    } else { m.bounds(-6, 6, y0, y1, 5.4, 6); m.bounds(-6, -5.4, y0, y1, -5.4, 5.4); }
    m.bounds(-6, 6, y0, y1, -6, -5.4); m.bounds(5.4, 6, y0, y1, -5.4, 5.4);
    m.bounds(-0.15, 0.15, y0, y1, -5.4, 5.4); m.bounds(0.15, 5.4, y0, y1, -0.15, 0.15);
    void c;
  }
  /* ---------- laje do pavimento (topo em y) com vigas ---------- */
  function slab(m, y, x0 = -15, x1 = 15, z0 = -15, z1 = 15, holes = [[-6, 6, -6, 6]], beams = true) {
    for (const r of rectCells(x0, x1, z0, z1, holes)) m.bounds(r[0], r[1], y - SL, y, r[2], r[3]);
    if (!beams) return;
    const b = y - SL, eb = 0.62, ib = 0.48;
    m.bounds(-15, 15, b - eb, b, 14.6, 15); m.bounds(-15, 15, b - eb, b, -15, -14.6);
    m.bounds(14.6, 15, b - eb, b, -14.6, 14.6); m.bounds(-15, -14.6, b - eb, b, -14.6, 14.6);
    for (const v of [-7.5, 7.5]) { m.bounds(v - 0.18, v + 0.18, b - ib, b, -14.6, 14.6); m.bounds(-14.6, 14.6, b - ib, b, v - 0.18, v + 0.18); }
    for (const [a, c] of [[-14.6, -6], [6, 14.6]]) { m.bounds(-0.18, 0.18, b - ib, b, a, c); m.bounds(a, c, b - ib, b, -0.18, 0.18); }
  }

  /* ---------- subsolo (ordem de obra: núcleo B2, pilares B2, laje B1, rampa B1→B2, pilares B1, núcleo B1, laje térrea, rampa) ---------- */
  const B = Lo.BASEMENT, RX = [-18, 18], RZ = [-18, Lo.ZF];
  const mb = new Merge(), mbs = new Merge();   // mbs: lajes do subsolo (ficam em raio-x na janela circular do terreno)
  const pieceMarks = () => { mb.mark(); mbs.mark(); };
  const ramp = (x0, x1, za, ya, zb, yb) => {
    const len = Math.hypot(zb - za, yb - ya), ang = Math.atan2(yb - ya, zb - za);
    mb.box(x1 - x0, 0.3, len, (x0 + x1) / 2, (ya + yb) / 2 - 0.15, (za + zb) / 2, -ang, 0, 0); pieceMarks();
    // guarda-rodas lateral
    mb.box(0.2, 0.9, len, x1 - 0.1, (ya + yb) / 2 + 0.3, (za + zb) / 2, -ang, 0, 0); pieceMarks();
  };
  const bLevel = (y0, y1) => {
    coreSeg(mb, y0, y1, false); pieceMarks();
    for (const [x, z] of colPts) { const [cx, cz] = colAt(x, z, 1.3); mb.bounds(cx - 0.65, cx + 0.65, y0, y1 - 0.3, cz - 0.65, cz + 0.65); pieceMarks(); }
  };
  const bSlab = (y, holes) => { for (const r of rectCells(RX[0], RX[1], RZ[0], RZ[1], holes)) { mbs.bounds(r[0], r[1], y - 0.3, y, r[2], r[3]); pieceMarks(); } };
  bLevel(B.levels[0], B.levels[1]);
  bSlab(B.levels[1], [[-6, 6, -6, 6], [15.7, 18, -17, 3]]);
  ramp(15.7, 18, -17, B.levels[1], 3, B.levels[0]);
  bLevel(B.levels[1], B.ground);
  bSlab(B.ground, [[-6, 6, -6, 6], [-18, -15.7, -17, 3]]);
  ramp(-18, -15.7, -17, B.ground, 3, B.levels[1]);
  const basement = L.mesh(mb.geometry(), M.concrete); root.add(basement);
  const bslabs = L.mesh(mbs.geometry(), M.bslab); root.add(bslabs);

  /* ---------- pavimentos: lajes (1..40), pilares (1..40), núcleo (1..41) ---------- */
  const ms = new Merge(), mc = new Merge(), mk = new Merge();
  for (let k = 1; k <= 40; k++) {
    slab(ms, LY(k)); ms.mark();
    const s = TW.colSize(k), y0 = LY(k - 1), y1 = LY(k) - SL;
    for (const [x, z] of colPts) { const [cx, cz] = colAt(x, z, s); mc.bounds(cx - s / 2, cx + s / 2, y0, y1, cz - s / 2, cz + s / 2); }
    mc.mark();
  }
  for (let k = 1; k <= 41; k++) { coreSeg(mk, coreY(k - 1), coreY(k), true); mk.mark(); }
  const slabs = L.mesh(ms.geometry(), M.concrete), cols = L.mesh(mc.geometry(), M.concrete), core = L.mesh(mk.geometry(), M.coreConc);
  root.add(slabs, cols, core);

  /* ---------- coroamento: platibanda, casa de máquinas sobre o núcleo, equipamentos, para-raios ---------- */
  const mr = new Merge(), R = TW.roof;
  for (const [a, b, c, d] of [[-15, 15, 14.75, 15], [-15, 15, -15, -14.75], [14.75, 15, -14.75, 14.75], [-15, -14.75, -14.75, 14.75]]) mr.bounds(a, b, R, R + 1.4, c, d);
  mr.mark();
  mr.bounds(-6.2, 6.2, 148, 148.3, -6.2, 6.2); mr.bounds(-5, 5, 148.3, 150, -5, 2); mr.mark();
  for (const [x, z, w, d, h] of [[-11, -10, 5, 3, 2.2], [-11, 10, 4, 3, 1.8], [10.5, -11, 3, 4, 2.6], [10.5, 10.5, 4, 4, 2.2], [-11, 0, 2, 6, 1.4]]) mr.bounds(x - w / 2, x + w / 2, R, R + h, z - d / 2, z + d / 2);
  mr.mark();
  const crownC = L.mesh(mr.geometry(), M.concrete); root.add(crownC);
  const mrs = new Merge();
  mrs.cyl(0.08, 0.14, 8, 3, 154, 4.5, 6); mrs.cyl(0.25, 0.25, 0.4, 3, 150.2, 4.5, 8); mrs.cyl(0.05, 0.05, 4, -4, 152, -4, 6);
  for (const [x, z] of [[-11, -10], [10.5, 10.5]]) for (let i = -1; i <= 1; i += 2) mrs.cyl(0.55, 0.55, 0.3, x + i * 1.1, R + 2.35, z, 12);
  const crownS = L.mesh(mrs.geometry(), M.steel); root.add(crownS);
  for (const o of [basement, bslabs, slabs, cols, core, crownC, crownS]) { L.shadows(o); o.frustumCulled = false; }

  const bends = [slabs, cols, core, crownC, crownS].map((o) => bender(o, St));

  return {
    colPts, colAt, coreY, slabFn: slab,
    update(t, S) {
      const b = S.build;
      const nb = b.basement * (basement.geometry.userData.marks.length - 1); reveal(basement, nb); reveal(bslabs, nb);
      ctx.Mt.xray(M.bslab, S.window, 0.06); bslabs.castShadow = S.window < 0.01;
      reveal(slabs, Math.floor(b.floors + 1e-6));
      reveal(cols, Math.floor(b.cols + 0.25 + 1e-6));       // concreto do pilar aparece no fim da etapa (fc > 0.75)
      reveal(core, Math.floor(b.core + 1e-6));
      reveal(crownC, Math.floor(b.crown * 3.0 + 1e-6));
      crownS.visible = b.crown > 0.85;
      for (const f of bends) f(S);
    }
  };
}
