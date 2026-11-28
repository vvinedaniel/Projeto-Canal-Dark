// Máquinas do módulo escavação (escala real, metros). Copiadas e melhoradas do Ep. 02 (reservoir/machines.js) com os
// materiais novos (Mt.paint com desgaste, hastes cromadas que refletem a cidade, vidro de cabine):
//   excavator()  escavadeira hidráulica ~22 t: esteiras com sapatas, giro, cabine com vidro, lança/braço/caçamba com 4 cilindros
//   dumpTruck()  caminhão basculante 6×4: cabine, 3 eixos, caçamba com carga de solo na cor da camada
//   grabCrane()  guindaste de esteira com lança treliçada + clamshell hidráulico (caçamba de mandíbulas) para a parede diafragma
//   hookTruck()  caminhão poliguindaste (roll-on/roll-off) que leva os módulos da central de fluido
export function makeMachines(L, K, Mt) {
  const { THREE } = L, { MAT, bake, placeRod, unitCyl, rod } = K;
  const PI = Math.PI;
  const rot2 = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

  /* =================== ESCAVADEIRA =================== */
  const L1 = 5.7, L2 = 2.9, A = [0.95, 0.62];
  function excavator(o = {}) {
    const root = new THREE.Group();
    const yel = o.paint ?? MAT.yellow, dark = MAT.dark;
    const lower = new THREE.Group(); root.add(lower);
    const ls = new THREE.Group();
    [-1.2, 1.2].forEach((z) => {
      ls.add(L.rbox(3.7, 0.44, 0.52, 0.08, MAT.dark, 0, 0.46, z));
      [-1.9, 1.9].forEach((x) => { ls.add(L.cyl(0.38, 0.38, 0.5, MAT.iron, x, 0.43, z, 18).rotateX(PI / 2)); ls.add(L.cyl(0.16, 0.16, 0.54, MAT.steel, x, 0.43, z, 10).rotateX(PI / 2)); });
      for (let i = 0; i < 6; i++) ls.add(L.cyl(0.12, 0.12, 0.46, MAT.iron, -1.3 + i * 0.52, 0.15, z, 10).rotateX(PI / 2));
      [-0.65, 0.65].forEach((x) => ls.add(L.cyl(0.08, 0.08, 0.32, MAT.iron, x, 0.8, z, 8).rotateX(PI / 2)));
      ls.add(L.box(3.0, 0.06, 0.06, MAT.hazard, 0, 0.69, z + Math.sign(z) * 0.27));
    });
    ls.add(L.rbox(1.7, 0.44, 2.0, 0.1, MAT.dark, 0, 0.64, 0));
    ls.add(L.cyl(1.0, 1.0, 0.2, MAT.iron, 0, 0.95, 0, 26));
    lower.add(bake(ls));
    const tr = K.tracks({ XC: 1.9, R: 0.43, zs: [-1.2, 1.2], w: 0.64 }); lower.add(tr.mesh);
    /* ---- superestrutura ---- */
    const upper = new THREE.Group(); upper.position.y = 1.07; root.add(upper);
    const us = new THREE.Group();
    us.add(L.rbox(3.1, 0.38, 2.6, 0.06, yel, -0.3, 0.19, 0));
    us.add(L.rbox(0.85, 1.08, 2.6, 0.2, yel, -1.6, 0.8, 0));                  // contrapeso
    us.add(L.box(0.05, 0.12, 2.3, MAT.black, -2.03, 0.95, 0), L.box(0.05, 0.12, 2.3, MAT.black, -2.03, 0.6, 0));
    [-1.0, 1.0].forEach((z) => us.add(L.box(0.04, 0.1, 0.16, MAT.tail, -2.04, 1.15, z)));
    us.add(L.rbox(1.6, 0.8, 1.32, 0.1, yel, -0.65, 0.74, 0.62));             // capô do motor
    for (let i = 0; i < 8; i++) us.add(L.box(0.06, 0.02, 0.95, MAT.black, -1.2 + i * 0.15, 1.15, 0.62));
    us.add(L.cyl(0.07, 0.07, 0.6, MAT.black, -0.35, 1.4, 1.0, 10));            // escapamento
    us.add(L.rbox(0.72, 0.52, 0.56, 0.05, yel, 0.62, 0.62, 0.98));            // caixa de ferramentas
    // guarda-corpo no capô
    [[-1.3, 1.24], [-0.1, 1.24]].forEach(([x, z]) => us.add(L.box(0.04, 0.45, 0.04, MAT.hazard, x, 1.36, z)));
    us.add(L.box(1.24, 0.04, 0.04, MAT.hazard, -0.7, 1.58, 1.24));
    // cabine
    us.add(L.rbox(1.25, 0.5, 1.0, 0.05, yel, 0.55, 0.62, -0.8));
    us.add(L.rbox(1.28, 0.1, 1.04, 0.05, yel, 0.55, 2.08, -0.8));
    [[-0.04, -1.29], [1.16, -1.29], [-0.04, -0.31], [1.16, -0.31]].forEach(([x, z]) => us.add(L.box(0.07, 1.24, 0.07, MAT.black, x, 1.46, z)));
    us.add(L.box(0.03, 1.16, 0.92, MAT.glass, 1.17, 1.46, -0.8), L.box(1.12, 1.16, 0.03, MAT.glass, 0.56, 1.46, -1.3), L.box(1.12, 1.16, 0.03, MAT.glass, 0.56, 1.46, -0.3));
    us.add(L.box(0.03, 1.16, 0.92, MAT.glass, -0.05, 1.46, -0.8));
    us.add(L.rbox(0.48, 0.5, 0.5, 0.08, MAT.black, 0.42, 1.08, -0.8));        // banco
    us.add(L.box(0.06, 0.12, 0.2, MAT.lamp, 1.2, 2.0, -1.1), L.box(0.06, 0.12, 0.2, MAT.lamp, 1.2, 2.0, -0.5));
    us.add(L.box(0.7, 0.56, 0.52, yel, 0.85, 0.46, 0.2));                     // pé da lança
    upper.add(bake(us));
    /* ---- lança, braço, caçamba ---- */
    const boom = new THREE.Group(); boom.position.set(A[0], A[1], 0.2); upper.add(boom);
    const bg = new THREE.Group();
    const bp = L.extrude([[-0.35, 0.3], [2.5, 1.28], [5.9, 0.28], [5.9, -0.24], [2.7, 0.56], [-0.35, -0.32]], 0.58, yel, { bevel: 0.03 }); bp.position.z = -0.29; bg.add(bp);
    bg.add(L.box(0.32, 0.32, 0.72, yel, 2.4, 1.36, 0));
    bg.add(L.cyl(0.1, 0.1, 0.74, MAT.steel, 0, 0, 0, 10).rotateX(PI / 2), L.cyl(0.1, 0.1, 0.74, MAT.steel, L1, 0, 0, 10).rotateX(PI / 2));
    bg.add(L.tube([[0.2, 0.48, 0.13], [2.5, 1.42, 0.13], [5.4, 0.42, 0.13]], 0.04, MAT.hose, 24, 6), L.tube([[0.2, 0.48, -0.13], [2.5, 1.42, -0.13], [5.4, 0.42, -0.13]], 0.04, MAT.hose, 24, 6));
    boom.add(bake(bg));
    const arm = new THREE.Group(); arm.position.set(L1, 0, 0); boom.add(arm);
    const ag = new THREE.Group();
    const ap = L.extrude([[-0.66, 0.38], [0.2, 0.34], [2.95, 0.14], [2.95, -0.14], [0.2, -0.32], [-0.66, -0.2]], 0.44, yel, { bevel: 0.03 }); ap.position.z = -0.22; ag.add(ap);
    ag.add(L.box(0.26, 0.2, 0.52, yel, 0.5, 0.4, 0));
    ag.add(L.cyl(0.085, 0.085, 0.62, MAT.steel, L2, 0, 0, 10).rotateX(PI / 2));
    arm.add(bake(ag));
    const bucket = new THREE.Group(); bucket.position.set(L2, 0, 0); arm.add(bucket);
    const bk = new THREE.Group(), BW = 1.15;
    const back = [], inner = [];
    for (let i = 0; i <= 14; i++) { const s = i / 14; back.push([1.35 * s, 0.66 * Math.sin(PI * s) * (1 - 0.25 * s) - 0.05 * s]); }
    for (let i = 14; i >= 0; i--) { const s = i / 14; inner.push([1.35 * s - 0.02, 0.66 * Math.sin(PI * s) * (1 - 0.25 * s) - 0.05 * s - 0.07]); }
    const bm = Mt.paint('#d99a12', { m: { side: THREE.DoubleSide } });
    const shell = L.extrude([...back, ...inner], BW, bm); shell.position.z = -BW / 2; bk.add(shell);
    [-BW / 2 - 0.02, BW / 2 - 0.02].forEach((z) => { const sp = L.extrude([...back, [0, -0.1]], 0.04, yel); sp.position.z = z; bk.add(sp); });
    bk.add(L.box(0.3, 0.05, BW + 0.04, MAT.iron, 1.25, -0.02, 0));
    for (let i = 0; i < 5; i++) { const z = -BW / 2 + 0.12 + i * ((BW - 0.24) / 4), th = L.cyl(0.0, 0.075, 0.28, MAT.iron, 1.48, 0.04, z, 4); th.rotation.z = -PI / 2; bk.add(th); }
    bk.add(L.box(0.28, 0.26, 0.52, MAT.iron, 0.02, 0.13, 0));
    bucket.add(bake(bk));
    const dirtM = Mt.soil('#7b6a58', { m: { flatShading: true } });
    const dirt = L.sph(1, dirtM, 0.66, 0.18, 0); dirt.geometry = new THREE.IcosahedronGeometry(1, 1); dirt.scale.set(0.5, 0.24, 0.48); bucket.add(dirt);
    // cilindros: barril amarelo + haste cromada
    const cyls = [];
    const mk = (rb, rr) => { const b = new THREE.Mesh(unitCyl, yel), r = new THREE.Mesh(unitCyl, MAT.chrome); b.userData.r = rb; r.userData.r = rr; b.castShadow = r.castShadow = true; upper.add(b, r); return { b, r }; };
    cyls.push(mk(0.12, 0.065), mk(0.12, 0.065), mk(0.105, 0.06), mk(0.09, 0.052));
    const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Vector3(), _n = new THREE.Vector3();
    function setCyl(c, ax, ay, bx, by, z, frac = 0.56) {
      _a.set(ax, ay, z); _b.set(bx, by, z); _m.copy(_a).lerp(_b, frac); _n.copy(_m).lerp(_a, 0.12);
      placeRod(c.b, _a, _m, c.b.userData.r); placeRod(c.r, _n, _b, c.r.userData.r);
    }
    /** pose: slew (rad, relativo ao chassi), p = alvo do pino da caçamba [r, h] no plano da superestrutura, bucket = ângulo absoluto, load 0..1 */
    function pose(o) {
      upper.rotation.y = o.slew ?? 0;
      let dx = o.p[0] - A[0], dy = o.p[1] - A[1], d = Math.hypot(dx, dy);
      const dmax = L1 + L2 - 0.15, dmin = 3.1;
      if (d > dmax) { dx *= dmax / d; dy *= dmax / d; d = dmax; } if (d < dmin) { dx *= dmin / d; dy *= dmin / d; d = dmin; }
      const al = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
      const t1 = Math.atan2(dy, dx) + al, Bx = A[0] + L1 * Math.cos(t1), By = A[1] + L1 * Math.sin(t1);
      const t2 = Math.atan2(A[1] + dy - By, A[0] + dx - Bx), t3 = o.bucket ?? t2 - 1.2;
      boom.rotation.z = t1; arm.rotation.z = t2 - t1; bucket.rotation.z = t3 - t2;
      const ld = o.load ?? 0; dirt.visible = ld > 0.02; dirt.scale.set(0.5, 0.24 * ld + 0.01, 0.48);
      const D = rot2(2.15, 0.32, t1), E = rot2(2.45, 1.52, t1), G = rot2(-0.62, 0.38, t2), Gp = rot2(0.5, 0.48, t2), Hb = rot2(-0.1, 0.34, t3);
      const Cx = Bx + L2 * Math.cos(t2), Cy = By + L2 * Math.sin(t2);
      setCyl(cyls[0], 0.62, 0.3, A[0] + D[0], A[1] + D[1], 0.2 + 0.42);
      setCyl(cyls[1], 0.62, 0.3, A[0] + D[0], A[1] + D[1], 0.2 - 0.42);
      setCyl(cyls[2], A[0] + E[0], A[1] + E[1], Bx + G[0], By + G[1], 0.2);
      setCyl(cyls[3], Bx + Gp[0], By + Gp[1], Cx + Hb[0], Cy + Hb[1], 0.2);
      return { tip: [Cx, Cy] };
    }
    pose({ p: [5, 0] });
    L.shadows(root);
    return { root, lower, upper, pose, setTracks: tr.set, bucket, dirtM, A, reach: L1 + L2 };
  }

  /* =================== CAMINHÃO BASCULANTE =================== */
  function dumpTruck(o = {}) {
    const root = new THREE.Group(), cabM = o.cab ?? MAT.white, bodyM = o.body ?? MAT.orange;
    const s = new THREE.Group();
    s.add(L.box(7.6, 0.3, 0.98, MAT.black, -0.2, 0.92, 0));
    s.add(L.rbox(1.8, 1.8, 2.5, 0.14, cabM, 3.5, 2.08, 0));
    s.add(L.rbox(1.1, 0.75, 2.5, 0.1, cabM, 4.1, 1.36, 0));
    s.add(L.box(0.04, 0.82, 2.18, MAT.glass, 4.41, 2.38, 0));
    [-1.26, 1.26].forEach((z) => { s.add(L.box(0.98, 0.72, 0.03, MAT.glass, 3.55, 2.42, z)); s.add(L.box(0.05, 0.35, 0.18, MAT.black, 4.3, 2.55, z + Math.sign(z) * 0.22)); });
    s.add(L.box(0.06, 0.46, 1.95, MAT.black, 4.66, 1.32, 0));
    for (let i = 0; i < 5; i++) s.add(L.box(0.07, 0.03, 1.8, MAT.steel, 4.68, 1.14 + i * 0.09, 0));
    s.add(L.box(0.26, 0.32, 2.55, MAT.iron, 4.72, 0.78, 0));
    [-0.98, 0.98].forEach((z) => s.add(L.box(0.05, 0.17, 0.36, MAT.lamp, 4.69, 1.06, z)));
    s.add(L.rbox(1.25, 0.18, 2.36, 0.06, cabM, 3.38, 3.06, 0));
    s.add(L.box(0.5, 0.12, 2.0, MAT.hazard, 3.4, 3.19, 0));
    s.add(L.cyl(0.08, 0.08, 1.7, MAT.galv, 2.5, 2.35, 1.02, 10));
    s.add(L.rbox(0.95, 0.52, 0.52, 0.1, MAT.galv, 2.15, 0.96, -1.12));
    [-1.27, 1.27].forEach((z) => s.add(L.box(1.0, 0.05, 0.3, MAT.black, 3.4, 1.15, z * 0.95)));
    const tyre = new THREE.CylinderGeometry(0.54, 0.54, 0.4, 20); tyre.rotateX(PI / 2);
    const hub = new THREE.CylinderGeometry(0.27, 0.27, 0.42, 10); hub.rotateX(PI / 2);
    const wheels = [];
    [[3.42, 1.02], [3.42, -1.02], [-1.4, 1.04], [-1.4, -1.04], [-2.82, 1.04], [-2.82, -1.04]].forEach(([x, z]) => {
      const w = new THREE.Group(); w.position.set(x, 0.54, z);
      w.add(L.mesh(tyre, MAT.rubber, 0, 0, 0), L.mesh(hub, MAT.galv, 0, 0, Math.sign(z) * 0.01));
      if (x < 0) w.add(L.mesh(tyre, MAT.rubber, 0, 0, -Math.sign(z) * 0.41));
      root.add(w); wheels.push(w);
    });
    [3.42, -2.1].forEach((x) => s.add(L.box(x > 0 ? 1.35 : 2.7, 0.08, 2.55, MAT.black, x, 1.2, 0)));
    s.add(L.box(0.2, 0.5, 0.06, MAT.tail, -4.0, 0.9, 1.0), L.box(0.2, 0.5, 0.06, MAT.tail, -4.0, 0.9, -1.0));
    root.add(bake(s));
    const bed = new THREE.Group(); bed.position.set(-3.95, 1.24, 0); root.add(bed);
    const b = new THREE.Group(), BL = 6.0, BH = 1.35, BWd = 2.5;
    b.add(L.box(BL, 0.12, BWd, bodyM, BL / 2, 0.06, 0));
    [-BWd / 2, BWd / 2].forEach((z) => { b.add(L.box(BL, BH, 0.08, bodyM, BL / 2, BH / 2 + 0.06, z)); for (let i = 0; i < 6; i++) b.add(L.box(0.08, BH, 0.06, bodyM, 0.4 + i * 1.04, BH / 2 + 0.06, z + Math.sign(z) * 0.06)); b.add(L.box(BL, 0.1, 0.14, bodyM, BL / 2, BH + 0.06, z)); });
    b.add(L.box(0.1, BH + 0.4, BWd, bodyM, BL, (BH + 0.4) / 2 + 0.06, 0));
    b.add(L.box(0.85, 0.08, BWd, bodyM, BL + 0.42, BH + 0.48, 0));
    b.add(L.box(0.08, BH, BWd, bodyM, 0.02, BH / 2 + 0.06, 0));
    bed.add(bake(b));
    const loadM = Mt.soil('#7b6a58', { m: { flatShading: true } });
    const lg = new THREE.IcosahedronGeometry(1, 2);
    { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y < 0 ? y * 0.2 : y * (0.85 + 0.25 * K.hash(i))); } lg.computeVertexNormals(); }
    const load = new THREE.Mesh(lg, loadM); load.position.set(BL / 2, 0.3, 0); load.scale.set(2.75, 0.9, 1.12); load.castShadow = true; bed.add(load);
    const RW = 0.54;
    L.shadows(root);
    return {
      root, loadM,
      /** dist = distância percorrida (gira as rodas), load 0..1, tilt (rad) */
      set(dist, ld, tilt = 0) { wheels.forEach((w) => { w.rotation.z = -dist / RW; }); load.visible = ld > 0.02; load.scale.set(2.75, 0.15 + 0.95 * ld, 1.12); load.position.y = 0.12 + 0.55 * ld; bed.rotation.z = tilt; }
    };
  }

  /* =================== GUINDASTE DE ESTEIRA + CLAMSHELL =================== */
  const LB = 24, FOOT = [1.9, 1.55];                  // lança treliçada: comprimento, pé (no plano da superestrutura)
  function latticeBoom() {
    const g = new THREE.Group(), chord = [], lace = [];
    const hw = (x) => 0.36 + 0.34 * Math.min(1, x / 3.5, (LB - x) / 2.5);     // meia largura (afina nas pontas)
    const N = 18, P = (i, sy, sz) => { const x = (i / N) * LB, h = hw(x); return new THREE.Vector3(x, sy * h, sz * h); };
    const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
    corners.forEach(([sy, sz]) => { const pts = []; for (let i = 0; i <= N; i++) pts.push(P(i, sy, sz)); chord.push(L.tube(pts, 0.07, MAT.red, 40, 6)); });
    for (let i = 0; i < N; i++) for (let f = 0; f < 4; f++) {
      const [ay, az] = corners[f], [by, bz] = corners[(f + 1) % 4];
      const a = P(i + (i + f) % 2, ay, az), b = P(i + 1 - (i + f) % 2, by, bz);
      lace.push(rod(a, b, 0.032, MAT.white, 5));
      if (f % 2 === 0) lace.push(rod(P(i, ay, az), P(i, by, bz), 0.028, MAT.white, 5));
    }
    chord.forEach((c) => g.add(c)); lace.forEach((c) => g.add(c));
    // cabeça da lança com roldanas
    g.add(L.rbox(1.1, 1.0, 1.0, 0.08, MAT.red, LB + 0.1, 0.05, 0));
    [-0.22, 0.22].forEach((z) => g.add(L.cyl(0.55, 0.55, 0.12, MAT.steel, LB + 0.45, 0.0, z, 18).rotateX(PI / 2)));
    g.add(L.cyl(0.08, 0.08, 0.9, MAT.iron, LB + 0.45, 0.0, 0, 8).rotateX(PI / 2));
    // pé da lança
    g.add(L.box(0.9, 0.6, 1.5, MAT.red, 0.3, 0, 0));
    g.add(L.cyl(0.12, 0.12, 1.7, MAT.steel, 0, 0, 0, 10).rotateX(PI / 2));
    return bake(g);
  }
  function grab() {
    // clamshell hidráulico de parede diafragma: corpo alto e estreito (espessura do painel), mandíbulas abrem no plano da parede.
    // eixos locais: y para cima, z = ao longo do painel (abertura das mandíbulas), x = espessura do painel
    const root = new THREE.Group();
    const body = new THREE.Group(), T = 0.7;
    body.add(L.rbox(T * 0.8, 4.3, 1.1, 0.06, MAT.yellow, 0, 2.85, 0));                       // núcleo
    [-1.22, 1.22].forEach((z) => { body.add(L.box(T, 4.1, 0.14, MAT.yellow2, 0, 2.95, z)); body.add(L.box(T + 0.04, 0.16, 0.5, MAT.iron, 0, 4.85, z * 0.85)); });  // guias laterais
    for (let i = 0; i < 5; i++) body.add(L.box(T * 0.86, 0.12, 2.42, MAT.yellow2, 0, 1.2 + i * 0.85, 0));                       // nervuras
    body.add(L.box(T, 0.4, 2.0, MAT.iron, 0, 0.75, 0));                                         // travessa dos pinos
    body.add(L.rbox(0.6, 0.7, 0.9, 0.06, MAT.iron, 0, 5.3, 0));                                  // cabeçote
    body.add(L.cyl(0.32, 0.32, 0.18, MAT.steel, 0, 5.55, 0, 16).rotateZ(PI / 2));
    body.add(L.cyl(0.13, 0.13, 0.5, MAT.hoseOr, 0.2, 5.05, 0.35, 8));                             // engates hidráulicos
    root.add(bake(body));
    // mandíbulas (casca curva com dentes)
    const prof = [[0, 0], [0.55, 0.05], [1.3, -0.2], [1.38, -0.75], [1.05, -1.25], [-0.26, -1.45], [-0.24, -1.3], [0.95, -1.12], [1.2, -0.72], [1.14, -0.3], [0.5, -0.12], [0, -0.14]];
    const jawGeoSrc = L.extrude(prof, T * 0.95, MAT.yellow, { bevel: 0.02 });
    const jg = new THREE.Group(); const sh = jawGeoSrc; sh.geometry.rotateY(-PI / 2); sh.geometry.translate(T * 0.475, 0, 0); jg.add(sh);
    for (let i = 0; i < 4; i++) { const th = L.box(0.1, 0.22, 0.12, MAT.iron, -0.24 + i * 0.16, -1.52, -0.2); jg.add(th); }
    jg.add(L.box(T * 0.9, 0.16, 0.16, MAT.iron, 0, -0.06, 0.95));                                // olhal do cilindro
    const jawBaked = bake(jg);
    const jaws = [1, -1].map((s) => { const p = new THREE.Group(); p.position.set(0, 0.62, s * 0.3); const j = jawBaked.clone(); j.scale.z = s; p.add(j); root.add(p); return p; });
    const dirtM = Mt.soil('#7b6a58', { m: { flatShading: true } });
    const dirt = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), dirtM); dirt.position.set(0, -0.15, 0); dirt.scale.set(0.34, 0.55, 1.05); root.add(dirt);
    const cyl = [0, 1].map(() => { const b = new THREE.Mesh(unitCyl, MAT.yellow2), r = new THREE.Mesh(unitCyl, MAT.chrome); root.add(b, r); return { b, r }; });
    const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _m = new THREE.Vector3();
    /** a = abertura (0 fechada .. 1 aberta), load 0..1 */
    function set(a, load = 0) {
      const ang = a * 0.75;
      jaws[0].rotation.x = -ang; jaws[1].rotation.x = ang;
      [1, -1].forEach((s, i) => {
        const zz = s * (0.3 + 0.95 * Math.cos(ang) + 0.06 * Math.sin(ang)), yj = 0.62 - 0.06 * Math.cos(ang) + 0.95 * Math.sin(ang);
        _a.set(0, 2.7, s * 0.5); _b.set(0, yj, zz); _m.copy(_a).lerp(_b, 0.55);
        placeRod(cyl[i].b, _a, _m, 0.11); placeRod(cyl[i].r, _m.clone().lerp(_a, 0.1), _b, 0.06);
      });
      dirt.visible = load > 0.05 && a < 0.4; dirt.scale.set(0.34, 0.5 * load + 0.05, 1.05);
    }
    set(0);
    L.shadows(root);
    return { root, set, dirtM, H: 5.7 };
  }
  function grabCrane() {
    const root = new THREE.Group();
    const lower = new THREE.Group(); root.add(lower);
    const lg = new THREE.Group();
    [-1.75, 1.75].forEach((z) => {
      lg.add(L.rbox(5.4, 0.8, 0.62, 0.1, MAT.dark, 0, 0.62, z));
      [-2.45, 2.45].forEach((x) => { lg.add(L.cyl(0.5, 0.5, 0.7, MAT.iron, x, 0.55, z, 18).rotateX(PI / 2)); lg.add(L.cyl(0.22, 0.22, 0.74, MAT.steel, x, 0.55, z, 10).rotateX(PI / 2)); });
      for (let i = 0; i < 7; i++) lg.add(L.cyl(0.15, 0.15, 0.66, MAT.iron, -1.95 + i * 0.65, 0.2, z, 10).rotateX(PI / 2));
      lg.add(L.box(4.6, 0.07, 0.07, MAT.hazard, 0, 0.95, z + Math.sign(z) * 0.32));
    });
    lg.add(L.rbox(2.4, 0.8, 3.0, 0.1, MAT.dark, 0, 0.95, 0));
    lg.add(L.cyl(1.35, 1.35, 0.22, MAT.iron, 0, 1.45, 0, 28));
    lower.add(bake(lg));
    const tr = K.tracks({ XC: 2.45, R: 0.55, zs: [-1.75, 1.75], w: 0.92 }); lower.add(tr.mesh);
    const upper = new THREE.Group(); upper.position.y = 1.56; root.add(upper);
    const ug = new THREE.Group();
    ug.add(L.rbox(6.4, 0.5, 3.2, 0.08, MAT.red, -0.6, 0.25, 0));
    ug.add(L.rbox(3.6, 2.1, 2.5, 0.12, MAT.white, -1.5, 1.55, -0.3));                              // casa de máquinas
    for (let i = 0; i < 6; i++) ug.add(L.box(0.08, 1.2, 0.03, MAT.dark, -2.9 + i * 0.32, 1.6, 0.97));   // venezianas
    ug.add(L.rbox(1.1, 2.3, 3.3, 0.12, MAT.red, -4.15, 1.4, 0));                                    // contrapeso
    for (let i = 0; i < 4; i++) ug.add(L.box(1.14, 0.04, 3.34, MAT.dark, -4.15, 0.5 + i * 0.55, 0));
    ug.add(L.box(0.05, 0.1, 2.6, MAT.hazard, -4.72, 1.8, 0));
    // cabine (lado direito da lança)
    ug.add(L.rbox(1.7, 2.0, 1.05, 0.08, MAT.white, 1.5, 1.45, 1.05));
    ug.add(L.box(0.03, 1.1, 0.9, MAT.glass, 2.36, 1.75, 1.05), L.box(1.4, 1.1, 0.03, MAT.glass, 1.45, 1.75, 1.585));
    ug.add(L.box(0.1, 0.12, 0.25, MAT.lamp, 2.38, 2.35, 1.3));
    // tambor de mangueira do clamshell hidráulico e guinchos
    ug.add(L.cyl(0.95, 0.95, 0.5, MAT.dark, 0.1, 1.55, -1.35, 24).rotateX(PI / 2));
    ug.add(L.cyl(0.62, 0.62, 0.54, MAT.hoseOr, 0.1, 1.55, -1.35, 20).rotateX(PI / 2));
    ug.add(L.cyl(0.45, 0.45, 1.6, MAT.steel, 0.6, 0.85, -0.2, 16).rotateX(PI / 2));
    // pórtico (A-frame)
    const G1 = [-2.0, 4.6];
    [-0.85, 0.85].forEach((z) => { ug.add(rod([-0.2, 0.5, z], [G1[0], G1[1], z * 0.9], 0.1, MAT.red, 8)); ug.add(rod([-3.6, 0.5, z], [G1[0], G1[1], z * 0.9], 0.1, MAT.red, 8)); });
    ug.add(L.cyl(0.32, 0.32, 1.8, MAT.steel, G1[0], G1[1], 0, 14).rotateX(PI / 2));
    // guarda-corpo
    ug.add(L.box(3.2, 0.04, 0.04, MAT.hazard, -1.5, 2.95, 0.95), L.box(0.04, 0.4, 0.04, MAT.hazard, -3.0, 2.78, 0.95), L.box(0.04, 0.4, 0.04, MAT.hazard, 0.0, 2.78, 0.95));
    upper.add(bake(ug));
    const boom = new THREE.Group(); boom.position.set(FOOT[0], FOOT[1], 0); upper.add(boom);
    boom.add(latticeBoom());
    // pendentes (do pórtico à cabeça da lança): hastes dinâmicas
    const pend = [0, 1].map(() => { const m = new THREE.Mesh(unitCyl, MAT.cable); m.castShadow = true; upper.add(m); return m; });
    const _t = new THREE.Vector3(), _g = new THREE.Vector3();
    /** luff (ângulo da lança, rad). Devolve o alcance horizontal e a altura da roldana de ponta (plano da superestrutura) */
    function setBoom(phi) {
      boom.rotation.z = phi;
      const tx = FOOT[0] + (LB + 0.45) * Math.cos(phi), ty = FOOT[1] + (LB + 0.45) * Math.sin(phi);
      [-0.35, 0.35].forEach((z, i) => { _t.set(FOOT[0] + (LB - 0.2) * Math.cos(phi) - 0.5 * Math.sin(phi), FOOT[1] + (LB - 0.2) * Math.sin(phi) + 0.5 * Math.cos(phi), z); _g.set(G1[0], G1[1] + 0.25, z); placeRod(pend[i], _g, _t, 0.035); });
      return { r: tx, h: ty };
    }
    /** ângulo da lança para que a roldana fique a um alcance r (plano da superestrutura) */
    const phiFor = (r) => Math.acos(Math.min(0.95, Math.max(0.05, (r - FOOT[0]) / (LB + 0.45))));
    setBoom(1.3);
    const tipLocal = (phi, out) => out.set(FOOT[0] + (LB + 0.45) * Math.cos(phi), FOOT[1] + (LB + 0.45) * Math.sin(phi) - 0.55, 0);
    L.shadows(root);
    return { root, lower, upper, setTracks: tr.set, setBoom, phiFor, tipLocal, foot: FOOT, LB };
  }

  /* =================== CAMINHÃO POLIGUINDASTE (roll-on/roll-off) =================== */
  function hookTruck() {
    const root = new THREE.Group();
    const s = new THREE.Group();
    s.add(L.box(8.2, 0.3, 0.98, MAT.black, -0.4, 0.92, 0));
    s.add(L.rbox(1.8, 1.85, 2.5, 0.14, MAT.blue, 3.5, 2.1, 0));
    s.add(L.rbox(1.1, 0.75, 2.5, 0.1, MAT.blue, 4.1, 1.36, 0));
    s.add(L.box(0.04, 0.82, 2.18, MAT.glass, 4.41, 2.4, 0));
    [-1.26, 1.26].forEach((z) => s.add(L.box(0.98, 0.72, 0.03, MAT.glass, 3.55, 2.44, z)));
    s.add(L.box(0.06, 0.46, 1.95, MAT.black, 4.66, 1.32, 0));
    s.add(L.box(0.26, 0.32, 2.55, MAT.iron, 4.72, 0.78, 0));
    [-0.98, 0.98].forEach((z) => s.add(L.box(0.05, 0.17, 0.36, MAT.lamp, 4.69, 1.06, z)));
    s.add(L.rbox(1.25, 0.18, 2.36, 0.06, MAT.blue, 3.38, 3.08, 0));
    s.add(L.box(0.3, 0.14, 1.4, MAT.lamp, 3.4, 3.22, 0));
    s.add(L.cyl(0.08, 0.08, 1.7, MAT.galv, 2.5, 2.35, 1.02, 10));
    const tyre = new THREE.CylinderGeometry(0.54, 0.54, 0.4, 20); tyre.rotateX(PI / 2);
    const wheels = [];
    [[3.42, 1.02], [3.42, -1.02], [-1.6, 1.04], [-1.6, -1.04], [-3.0, 1.04], [-3.0, -1.04]].forEach(([x, z]) => {
      const w = new THREE.Group(); w.position.set(x, 0.54, z); w.add(L.mesh(tyre, MAT.rubber)); if (x < 0) w.add(L.mesh(tyre, MAT.rubber, 0, 0, -Math.sign(z) * 0.41));
      w.add(L.cyl(0.27, 0.27, 0.42, MAT.galv, 0, 0, 0, 10).rotateX(PI / 2)); root.add(w); wheels.push(w);
    });
    s.add(L.box(0.2, 0.5, 0.06, MAT.tail, -4.4, 0.9, 1.0), L.box(0.2, 0.5, 0.06, MAT.tail, -4.4, 0.9, -1.0));
    root.add(bake(s));
    // quadro basculante (trilhos) com o braço em L e o gancho; articulado no rolete traseiro
    const frame = new THREE.Group(); frame.position.set(-4.4, 1.25, 0); root.add(frame);
    const f = new THREE.Group();
    [-0.55, 0.55].forEach((z) => f.add(L.box(6.6, 0.22, 0.18, MAT.yellow, 3.3, 0, z)));
    for (let i = 0; i < 5; i++) f.add(L.box(0.14, 0.18, 1.2, MAT.yellow, 0.4 + i * 1.5, 0, 0));
    f.add(L.cyl(0.18, 0.18, 1.6, MAT.steel, 0.0, 0, 0, 12).rotateX(PI / 2));
    f.add(L.box(0.35, 1.9, 0.8, MAT.yellow, 6.55, 0.95, 0));                         // braço em L
    f.add(L.torus(0.16, 0.05, MAT.iron, 6.35, 1.9, 0));
    [-0.4, 0.4].forEach((z) => f.add(rod([4.4, -0.15, z], [6.2, 0.5, z], 0.09, MAT.chrome, 8)));
    frame.add(bake(f));
    L.shadows(root);
    const RW = 0.54;
    return {
      root, frame, bedLocal: new THREE.Vector3(-4.4 + 3.2, 1.38, 0),
      set(dist, tilt = 0) { wheels.forEach((w) => { w.rotation.z = -dist / RW; }); frame.rotation.z = -tilt; }
    };
  }
  return { excavator, dumpTruck, grabCrane, grab, hookTruck };
}
