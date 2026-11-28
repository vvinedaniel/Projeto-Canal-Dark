// Tráfego determinístico: carros (sedã, SUV), ônibus (para no ponto) e caminhão-baú percorrendo rotas fixas nas ruas
// (posição = função de t; rodas giram com a distância), carros estacionados junto ao meio-fio e pedestres nas calçadas
// (vai e vem, passo alternado). Tudo instanciado; recortado nas bordas da maquete (clipping planes).
export function buildTraffic(ctx, K, P, streets) {
  const { L, THREE, Lo, Mt, shared } = ctx, { TM, G, Merge } = K;
  const root = new THREE.Group(); root.name = 'trafego';
  const HA = streets.HA, ZF = Lo.ZF;
  const ST = Object.fromEntries(Lo.STREETS.map((s) => [s.id, s]));
  const tc = (ST.tras.z0 + ST.tras.z1) / 2, ec = (ST.esq.x0 + ST.esq.x1) / 2, dc = (ST.dir.x0 + ST.dir.x1) / 2;
  const clip = K.clip;

  /* ---------- modelos (eixo do veículo = +x; rodas em z ±) ---------- */
  const side = (pts, depth) => { const g = G.extrude(pts, depth); g.translate(0, 0, -depth / 2); return g; };
  function sedan(suv) {
    const b = new Merge(), gl = new Merge(), hd = new Merge(), tl = new Merge();
    const h0 = suv ? 0.42 : 0.34, hb = suv ? 0.78 : 0.62, W = suv ? 1.86 : 1.78, Lh = suv ? 2.25 : 2.2;
    b.add(G.rbox(Lh * 2, hb, W, 0.16), '#ffffff', TM(0, h0 + hb / 2, 0));
    const ry = h0 + hb - 0.04, rt = ry + (suv ? 0.72 : 0.56);
    const prof = suv ? [[-2.15, ry], [1.0, ry], [0.62, rt], [-2.0, rt], [-2.15, ry + 0.3]] : [[-1.85, ry], [1.05, ry], [0.35, rt], [-1.05, rt], [-1.75, ry + 0.12]];
    gl.add(side(prof, W - 0.16), '#ffffff');
    const roofW = suv ? 3.0 : 1.4, roofX = suv ? -0.68 : -0.35;
    b.add(G.box(roofW, 0.06, W - 0.1), '#ffffff', TM(roofX, rt + 0.02, 0));
    b.add(G.box(0.12, rt - ry, W - 0.12), '#ffffff', TM(suv ? -0.45 : -0.32, (ry + rt) / 2, 0));                    // coluna B
    if (suv) b.add(G.box(1.6, 0.05, 0.06), '#2a2d30', TM(-0.8, rt + 0.08, 0.7)).add(G.box(1.6, 0.05, 0.06), '#2a2d30', TM(-0.8, rt + 0.08, -0.7));
    b.add(G.box(0.2, 0.2, W + 0.02), '#2a2d30', TM(Lh - 0.02, h0 + 0.12, 0)).add(G.box(0.2, 0.2, W + 0.02), '#2a2d30', TM(-Lh + 0.02, h0 + 0.12, 0));   // para-choques
    b.add(G.box(0.05, 0.16, W * 0.5), '#1e2124', TM(Lh + 0.06, h0 + hb * 0.5, 0));                                     // grade
    [-1, 1].forEach((s) => { hd.add(G.box(0.06, 0.12, 0.34), '#ffffff', TM(Lh + 0.03, h0 + hb * 0.62, s * (W / 2 - 0.25))); tl.add(G.box(0.06, 0.12, 0.38), '#ffffff', TM(-Lh - 0.03, h0 + hb * 0.66, s * (W / 2 - 0.24)));
      b.add(G.box(0.12, 0.08, 0.1), '#2a2d30', TM(0.75, ry + 0.06, s * (W / 2 + 0.04))); });                          // retrovisores
    return { b, gl, hd, tl, wheels: [[1.35, -1], [1.35, 1], [-1.35, -1], [-1.35, 1]].map(([x, s]) => [x, suv ? 0.37 : 0.32, s * (W / 2 - 0.12)]), len: Lh * 2 };
  }
  function bus() {
    const b = new Merge(), gl = new Merge(), hd = new Merge(), tl = new Merge(), Lb = 12, W = 2.5, H = 3.1;
    b.add(G.rbox(Lb, H - 0.4, W, 0.18), '#ffffff', TM(0, 0.4 + (H - 0.4) / 2, 0));
    gl.add(G.box(Lb - 2.6, 1.05, W + 0.02), '#ffffff', TM(-0.6, 2.25, 0));                                            // janelas laterais
    gl.add(G.box(0.05, 1.6, W - 0.2), '#ffffff', TM(Lb / 2 + 0.01, 1.95, 0));                                          // para-brisa
    for (let i = 0; i < 6; i++) b.add(G.box(0.12, 1.06, W + 0.04), '#ffffff', TM(-5.3 + i * 1.75, 2.25, 0));
    b.add(G.box(Lb + 0.02, 0.32, W + 0.03), '#e0b42a', TM(0, 1.25, 0));                                              // faixa da empresa
    b.add(G.box(Lb * 0.6, 0.25, W - 0.6), '#d0d3d6', TM(-1, H + 0.1, 0));                                            // ar-condicionado
    gl.add(G.box(1.0, 2.0, 0.05), '#ffffff', TM(4.6, 1.4, W / 2 + 0.01)).add(G.box(1.0, 2.0, 0.05), '#ffffff', TM(-0.6, 1.4, W / 2 + 0.01));   // portas (lado direito = +z)
    b.add(G.box(0.25, 0.3, W + 0.02), '#2a2d30', TM(Lb / 2, 0.55, 0)).add(G.box(0.25, 0.3, W + 0.02), '#2a2d30', TM(-Lb / 2, 0.55, 0));
    [-1, 1].forEach((s) => { hd.add(G.box(0.05, 0.16, 0.4), '#ffffff', TM(Lb / 2 + 0.03, 0.85, s * 0.9)); tl.add(G.box(0.05, 0.3, 0.2), '#ffffff', TM(-Lb / 2 - 0.03, 1.0, s * 1.0)); });
    return { b, gl, hd, tl, wheels: [[3.9, -1], [3.9, 1], [-3.2, -1], [-3.2, 1]].map(([x, s]) => [x, 0.5, s * (W / 2 - 0.2)]), len: Lb };
  }
  function truck() {
    const b = new Merge(), gl = new Merge(), hd = new Merge(), tl = new Merge(), W = 2.4;
    b.add(G.rbox(2.2, 2.3, W, 0.12), '#ffffff', TM(2.6, 0.55 + 1.15, 0));                                            // cabine
    gl.add(G.box(0.05, 0.95, W - 0.2), '#ffffff', TM(3.71, 2.2, 0)).add(G.box(1.2, 0.7, W + 0.02), '#ffffff', TM(2.75, 2.25, 0));
    b.add(G.box(6.0, 2.7, W + 0.05), '#eceae4', TM(-1.6, 0.85 + 1.35, 0));                                          // baú
    for (let i = 0; i < 7; i++) b.add(G.box(0.06, 2.7, W + 0.09), '#c9c6be', TM(-4.5 + i, 2.2, 0));
    b.add(G.box(8.0, 0.3, 1.0), '#2a2d30', TM(-0.6, 0.7, 0));                                                        // chassi
    b.add(G.box(0.25, 0.3, W), '#2a2d30', TM(3.72, 0.7, 0));
    [-1, 1].forEach((s) => { hd.add(G.box(0.05, 0.16, 0.36), '#ffffff', TM(3.73, 0.95, s * 0.85)); tl.add(G.box(0.05, 0.22, 0.25), '#ffffff', TM(-4.62, 1.0, s * 1.0)); });
    return { b, gl, hd, tl, wheels: [[2.7, -1], [2.7, 1], [-2.9, -1], [-2.9, 1], [-3.95, -1], [-3.95, 1]].map(([x, s]) => [x, 0.5, s * (W / 2 - 0.2)]), len: 8.4 };
  }
  const bodyMat = Mt.paint('#ffffff', { m: { vertexColors: true, roughness: 0.32, metalness: 0.45, clippingPlanes: clip } });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#1c262e', metalness: 0.6, roughness: 0.08, clearcoat: 1, envMapIntensity: 1.2, clippingPlanes: clip }); shared.envMats.push(glassMat);
  const headMat = new THREE.MeshStandardMaterial({ color: '#fff6e0', emissive: '#ffe6b8', emissiveIntensity: 0.3, clippingPlanes: clip });
  const tailMat = new THREE.MeshStandardMaterial({ color: '#b01e1e', emissive: '#ff2a1a', emissiveIntensity: 0.3, clippingPlanes: clip });
  const wheelGeo = new Merge().add(G.cyl(1, 1, 0.55, 14), '#1d1f21', TM(0, 0, 0, Math.PI / 2, 0, 0)).add(G.cyl(0.62, 0.62, 0.58, 10), '#a7adb3', TM(0, 0, 0, Math.PI / 2, 0, 0)).add(G.box(0.25, 1.15, 0.6), '#1d1f21', TM()).geometry();
  const wheelMat = Mt.rubber('#ffffff', { m: { vertexColors: true, clippingPlanes: clip } });

  /* ---------- rotas ---------- */
  const lane = { tE: tc + 2.45, tW: tc - 0.85, tB: tc - 3.3, eN: ec + 1.25, eS: ec - 1.25, dN: dc + 1.25, dS: dc - 1.25 };
  function path(pts, R = 3) {
    const P3 = pts.map(([x, z]) => new THREE.Vector3(x, HA, z)), cp = new THREE.CurvePath();
    let prev = P3[0];
    for (let i = 1; i < P3.length - 1; i++) {
      const a = P3[i].clone().sub(P3[i - 1]).normalize(), b = P3[i + 1].clone().sub(P3[i]).normalize();
      const p0 = P3[i].clone().addScaledVector(a, -R), p1 = P3[i].clone().addScaledVector(b, R);
      cp.add(new THREE.LineCurve3(prev, p0)); cp.add(new THREE.QuadraticBezierCurve3(p0, P3[i].clone(), p1)); prev = p1;
    }
    cp.add(new THREE.LineCurve3(prev, P3[P3.length - 1]));
    return { c: cp, len: cp.getLength() };
  }
  const X0 = -76, X1 = 76, Zb = -86, Zf = ZF + 6;
  const R = {
    E: path([[X0, lane.tE], [X1, lane.tE]]), W: path([[X1, lane.tW], [X0, lane.tW]]), B: path([[X1, lane.tB], [X0, lane.tB]]),
    SE: path([[lane.eS, Zb], [lane.eS, lane.tE], [X1, lane.tE]], 3.5), WN: path([[X1, lane.tW], [lane.dN, lane.tW], [lane.dN, Zb]], 3.5),
    SW: path([[lane.dS, Zb], [lane.dS, lane.tW], [X0, lane.tW]], 3.5), EN: path([[X0, lane.tE], [lane.eN, lane.tE], [lane.eN, Zb]], 3.5),
    FN: path([[lane.eN, Zf], [lane.eN, lane.tE], [X1, lane.tE]], 2.5), WF: path([[X1, lane.tW], [lane.dS, lane.tW], [lane.dS, Zf]], 2.5)
  };
  const COLS = ['#c8333a', '#2f6aa6', '#e8e6e0', '#3a4149', '#f2f0ea', '#5a6470', '#8a8f96', '#1f2328', '#b5651d', '#d9d4c8', '#2f9e6a', '#7a1f24'];
  // { r: rota, type, v (m/s), off (s), stop: [s_parada, duração] }
  // ciclo comum a todos (30 s) e mesma velocidade: veículos que dividem uma faixa nunca se sobrepõem (fases separadas)
  const CYC = 30, VV = 7.5;
  const MOVING = [{ r: 'B', type: 'bus', v: 6.5, off: 2, stop: [76 + 7 - 6, 6] }];
  const TY = ['sedan', 'suv', 'sedan', 'truck', 'sedan', 'suv', 'sedan'];
  // tempo (mod CYC) em que cada rota passa por pontos de controle das faixas compartilhadas
  const sAtX = (r, x, z) => { let best = 1e9, bs = 0; for (let i = 0; i <= 400; i++) { const p = r.c.getPointAt(i / 400); const d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; bs = i / 400 * r.len; } } return best < 1.5 ? bs : null; };
  const CHK = [[-55, lane.tE], [0, lane.tE], [55, lane.tW], [0, lane.tW], [ec, -60], [dc, -60]];
  const plan = [['E', 4], ['W', 4], ['SE', 2], ['WN', 2], ['SW', 2], ['EN', 2], ['FN', 2], ['WF', 2]];
  const placed = [];   // { k: índice do ponto, ph }
  plan.forEach(([r, n], ri) => {
    const pass = CHK.map(([x, z]) => sAtX(R[r], x, z));
    for (let i = 0; i < n; i++) {
      let off = (i / n) * CYC + ri * 1.9;
      for (let tries = 0; tries < 60; tries++) {
        const phs = pass.map((s, k) => (s == null ? null : { k, ph: ((((s + 15) / VV - off) % CYC) + CYC) % CYC }));
        const bad = phs.some((q) => q && placed.some((o) => o.k === q.k && Math.min(Math.abs(o.ph - q.ph), CYC - Math.abs(o.ph - q.ph)) < 1.6));
        if (!bad) { phs.forEach((q) => q && placed.push(q)); break; }
        off += 0.55;
      }
      MOVING.push({ r, type: TY[(ri * 3 + i) % TY.length], v: VV, off, cyc: CYC });
    }
  });
  // estacionados junto ao meio-fio das ruas laterais (inclusive diante da simulação e do lote)
  const PARKED = [];
  [[ST.esq.x0 + 1.1, 'S'], [ST.esq.x1 - 1.1, 'N'], [ST.dir.x0 + 1.1, 'S'], [ST.dir.x1 - 1.1, 'N']].forEach(([x, d], k) => {
    for (let z = ST.tras.z1 + 5.5; z < ZF - 2.5; z += 5.6) if ((z * 13 + k * 7) % 5 > 1.2) PARKED.push({ x, z, ry: d === 'N' ? Math.PI / 2 : -Math.PI / 2, type: (Math.round(z) + k) % 3 ? 'sedan' : 'suv' });
    for (let z = Lo.BLOCK.z0 + 6; z < ST.tras.z0 - 5; z += 5.6) if ((z * 7 + k) % 4 > 1.6) PARKED.push({ x, z, ry: d === 'N' ? Math.PI / 2 : -Math.PI / 2, type: 'sedan' });
  });
  const TYPES = { sedan: sedan(false), suv: sedan(true), bus: bus(), truck: truck() };
  const inst = {};
  for (const [k, m] of Object.entries(TYPES)) {
    const n = MOVING.filter((v) => v.type === k).length + PARKED.filter((v) => v.type === k).length;
    if (!n) continue;
    const mk = (mg, mat) => { const im = new THREE.InstancedMesh(mg.geometry(), mat, n); im.frustumCulled = false; im.castShadow = true; im.receiveShadow = true; root.add(im); return im; };
    inst[k] = { body: mk(m.b, bodyMat), glass: mk(m.gl, glassMat), head: mk(m.hd, headMat), tail: mk(m.tl, tailMat), n: 0, m };
    inst[k].head.castShadow = inst[k].tail.castShadow = false;
  }
  const nWheels = [...MOVING, ...PARKED].reduce((a, v) => a + TYPES[v.type].wheels.length, 0);
  const wheels = new THREE.InstancedMesh(wheelGeo, wheelMat, nWheels); wheels.frustumCulled = false; wheels.castShadow = true; root.add(wheels);
  const all = [...MOVING.map((v) => ({ ...v, moving: true })), ...PARKED];
  let wi = 0;
  all.forEach((v, i) => { const I = inst[v.type]; v.slot = I.n++; v.w0 = wi; wi += TYPES[v.type].wheels.length; I.body.setColorAt(v.slot, new THREE.Color(COLS[(i * 5) % COLS.length])); });
  if (inst.bus) inst.bus.body.setColorAt(all.find((v) => v.type === 'bus').slot, new THREE.Color('#e9ece8'));
  const _m = new THREE.Matrix4(), _w = new THREE.Matrix4(), _p = new THREE.Vector3(), _t = new THREE.Vector3(), HIDE = new THREE.Matrix4().makeScale(0, 0, 0);
  function place(v, M, dist) {
    const I = inst[v.type];
    for (const k of ['body', 'glass', 'head', 'tail']) I[k].setMatrixAt(v.slot, M);
    TYPES[v.type].wheels.forEach(([x, r, z], j) => {
      if (M === HIDE) return wheels.setMatrixAt(v.w0 + j, HIDE);
      _w.copy(M).multiply(TM(x, r, z, 0, 0, -dist / r, r, r, r * 0.45)); wheels.setMatrixAt(v.w0 + j, _w);
    });
  }
  PARKED.forEach((v) => place(v, TM(v.x, HA, v.z, 0, v.ry, 0), 0));
  /** distância percorrida (com parada no ponto, se houver): função pura de t */
  function dist(v, len, t) {
    const travel = (len + 30) / v.v, stopT = v.stop ? v.stop[1] : 0, cyc = v.cyc ?? travel + stopT + 4;
    const tau = (((t + v.off) % cyc) + cyc) % cyc;
    if (!v.stop) return Math.min(tau * v.v, len + 30) - 15;
    const s0 = v.stop[0] + 15, ta = s0 / v.v;
    let d = tau < ta ? tau * v.v : tau < ta + stopT ? s0 : Math.min(s0 + (tau - ta - stopT) * v.v, len + 30);
    // desacelera chegando e acelera saindo (suave)
    return d - 15;
  }

  /* ---------- pedestres ---------- */
  const pedMat = P.mat.clone(); pedMat.clippingPlanes = clip; pedMat.onBeforeCompile = P.mat.onBeforeCompile; pedMat.customProgramCacheKey = P.mat.customProgramCacheKey;
  const NV = 3, peds = [], rdp = L.rng(31);
  streets.sidewalks.forEach((s, si) => {
    const alongX = s.x1 - s.x0 > s.z1 - s.z0, len = alongX ? s.x1 - s.x0 : s.z1 - s.z0;
    const n = Math.max(1, Math.round(len / 14));
    for (let k = 0; k < n; k++) peds.push({ s, alongX, len, lat: (rdp() < 0.5 ? -1 : 1) * (0.35 + rdp() * 0.45), off: rdp() * 200, v: 1.15 + rdp() * 0.4, var: (si + k) % NV });
  });
  const pedIM = [];
  for (let v = 0; v < NV; v++) for (const f of ['walkA', 'walkB']) {
    const n = peds.filter((p) => p.var === v).length;
    const im = new THREE.InstancedMesh(P.personGeo('person', { pose: f, seed: 11 + v * 5 }), pedMat, n); im.frustumCulled = false; im.castShadow = true; root.add(im); pedIM.push(im);
  }
  const vcount = [0, 0, 0]; peds.forEach((p) => { p.slot = vcount[p.var]++; });
  // pessoas paradas no ponto de ônibus e numa esquina (estáticas, mescladas)
  const still = new Merge();
  [[-8.2, ST.tras.z0 - 1.4, 0.2, 'stand', 2], [-6.5, ST.tras.z0 - 1.1, -0.3, 'stand', 8], [-4.8, ST.tras.z0 - 2.4, 0.4, 'hold', 4], [ST.esq.x0 - 1.4, ST.tras.z1 + 1.6, -1.2, 'stand', 6], [ST.dir.x1 + 1.2, ST.tras.z0 - 1.3, 2.4, 'point', 9]]
    .forEach(([x, z, ry, pose, seed]) => { const g = P.personGeo('person', { pose, seed }); g.applyMatrix4(TM(x, 0.18, z, 0, ry, 0)); still.g.push(g); });
  const stillMesh = new THREE.Mesh(L.BGU.mergeGeometries(still.g, false), pedMat); stillMesh.castShadow = true; root.add(stillMesh);

  return {
    root,
    update(t, S) {
      const li = S.build.lights; headMat.emissiveIntensity = 0.25 + 2.4 * li; tailMat.emissiveIntensity = 0.3 + 1.6 * li;
      MOVING.forEach((v0, i) => {
        const v = all[i], r = R[v.r], d = dist(v, r.len, t);
        if (d < -6 || d > r.len + 6) return place(v, HIDE, 0);
        const u = L.clamp01(d / r.len); r.c.getPointAt(u, _p); r.c.getTangentAt(u, _t);
        if (d < 0) _p.addScaledVector(_t, d); else if (d > r.len) _p.addScaledVector(_t, d - r.len);
        place(v, TM(_p.x, HA, _p.z, 0, Math.atan2(-_t.z, _t.x), 0), d);
      });
      for (const I of Object.values(inst)) for (const k of ['body', 'glass', 'head', 'tail']) I[k].instanceMatrix.needsUpdate = true;
      if (inst.sedan) inst.sedan.body.instanceColor.needsUpdate = true;
      wheels.instanceMatrix.needsUpdate = true;
      // pedestres: vai e vem, passo alternado a cada ~0,4 s
      peds.forEach((p) => {
        const L0 = p.len - 1.6, d = ((t * p.v + p.off) % (2 * L0) + 2 * L0) % (2 * L0), fwd = d < L0, a = 0.8 + (fwd ? d : 2 * L0 - d);
        const x = p.alongX ? p.s.x0 + a : (p.s.x0 + p.s.x1) / 2 + p.lat, z = p.alongX ? (p.s.z0 + p.s.z1) / 2 + p.lat : p.s.z0 + a;
        const ry = p.alongX ? (fwd ? Math.PI / 2 : -Math.PI / 2) : (fwd ? 0 : Math.PI);
        const step = Math.floor((t * p.v + p.off) / 0.72) % 2, bob = Math.abs(Math.sin((t * p.v + p.off) / 0.72 * Math.PI)) * 0.03;
        const M = TM(x, 0.18 + bob, z, 0, ry, 0), base = p.var * 2;
        pedIM[base + step].setMatrixAt(p.slot, M); pedIM[base + 1 - step].setMatrixAt(p.slot, HIDE);
      });
      pedIM.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
    }
  };
}
