// radier/trucks — CAMINHÃO BOMBA-LANÇA (4 eixos, 4 patolas que abrem, torre giratória, lança articulada de 4 seções
// com cilindros hidráulicos e tubulação, mangote na ponta, tremonha traseira) e CAMINHÕES BETONEIRA (tambor com
// hélice girando, bica de descarga, funil, tanque d'água, escada). Referencial local: +z = frente, chão em y = 0.
export function makeTrucks(ctx, K, parent) {
  const { L, THREE, Mt, shared } = ctx, PI = Math.PI;
  const M = {
    white: Mt.paint('#eceae4'), red: Mt.paint('#c8352b'), dark: Mt.steel('#2c3036', { m: { metalness: 0.5, roughness: 0.6 } }),
    steel: Mt.steel('#8a9098'), chrome: Mt.steel('#d6dade', { m: { metalness: 1, roughness: 0.12 } }), rubber: Mt.rubber('#1d1f22'),
    glass: Mt.facadeGlass(shared, '#2d3d48'), orange: Mt.paint('#f08a1c'), blue: Mt.paint('#2d5d8f'), yellow: Mt.paint('#f2b62a'),
    wood: Mt.wood('#8f6a40'), lamp: L.mat('#ffd9a0', { emissive: '#ffb860', emissiveIntensity: 0.6 }), conc: Mt.wetConcrete('#7f7c76')
  };
  const B = (w, h, d, m, x, y, z) => L.box(w, h, d, m, x, y, z), RB = (w, h, d, r, m, x, y, z) => L.rbox(w, h, d, r, m, x, y, z);
  const Cy = (r, h, m, x, y, z, seg = 14) => L.cyl(r, r, h, m, x, y, z, seg);
  /* ---------- cabine comum (caminhão pesado) ---------- */
  function cab(g, color, z0) {
    g.add(RB(2.45, 1.9, 1.9, 0.16, color, 0, 2.15, z0 + 0.95));                 // cabine
    g.add(RB(2.4, 0.8, 0.5, 0.1, color, 0, 1.25, z0 + 1.75));                   // frente baixa
    g.add(B(2.2, 0.9, 0.04, M.glass, 0, 2.45, z0 + 1.91));                      // para-brisa
    for (const s of [-1, 1]) { g.add(B(0.04, 0.75, 1.0, M.glass, s * 1.23, 2.45, z0 + 1.1)); g.add(B(0.06, 0.06, 0.5, M.dark, s * 1.32, 2.6, z0 + 1.75)); g.add(B(0.05, 0.4, 0.2, M.dark, s * 1.5, 2.5, z0 + 1.95)); }
    g.add(B(2.5, 0.35, 0.25, M.dark, 0, 0.85, z0 + 2.0));                       // para-choque
    g.add(B(1.6, 0.5, 0.05, M.dark, 0, 1.4, z0 + 2.01));                        // grade
    for (const s of [-0.95, 0.95]) g.add(B(0.3, 0.16, 0.04, M.lamp, s, 1.0, z0 + 2.13));
    g.add(B(2.0, 0.12, 0.25, M.orange, 0, 3.15, z0 + 0.7));                     // giroflex / placa de teto
    g.add(Cy(0.08, 1.4, M.chrome, 1.3, 2.6, z0 - 0.05));                        // escapamento
    g.add(B(0.6, 0.5, 1.0, M.steel, 1.1, 0.75, z0 - 0.6));                      // tanque de combustível
  }
  function chassis(g, z0, z1) { for (const s of [-0.48, 0.48]) g.add(B(0.18, 0.32, z1 - z0, M.dark, s, 0.95, (z0 + z1) / 2)); }
  function fenders(g, axles) { for (const z of axles) for (const s of [-1, 1]) g.add(RB(0.6, 0.12, 1.35, 0.05, M.dark, s * 1.02, 1.18, z)); }
  /* ---------- rodas (todas as rodas de todos os veículos num par de InstancedMesh) ---------- */
  const tireG = new THREE.CylinderGeometry(0.53, 0.53, 0.34, 20); tireG.rotateZ(PI / 2);
  const rimG = L.BGU.mergeGeometries([new THREE.CylinderGeometry(0.3, 0.3, 0.36, 10).rotateZ(PI / 2).toNonIndexed(), new THREE.BoxGeometry(0.37, 0.08, 0.5).toNonIndexed(), new THREE.BoxGeometry(0.37, 0.5, 0.08).toNonIndexed()]);
  const wheelSets = [];
  const pumpAx = [[4.0, 0], [2.6, 0], [-3.2, 1], [-4.6, 1]], mixAx = [[4.1, 0], [-1.7, 1], [-3.1, 1], [-4.5, 1]];
  const wheelsOf = (ax) => { const w = []; for (const [z, dual] of ax) for (const s of [-1, 1]) { w.push([s * 1.03, z]); if (dual) w.push([s * 0.68, z]); } return w; };
  const WP = wheelsOf(pumpAx), WM = wheelsOf(mixAx), NW = WP.length + 3 * WM.length;
  const tires = new THREE.InstancedMesh(tireG, M.rubber, NW), rims = new THREE.InstancedMesh(rimG, M.steel, NW);
  for (const im of [tires, rims]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; parent.add(im); }
  const _M = new THREE.Matrix4(), _R = new THREE.Matrix4(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  function setWheels(off, list, root, dist, on) {
    root.updateMatrixWorld(true);
    list.forEach(([x, z], i) => {
      if (!on) { tires.setMatrixAt(off + i, ZERO); rims.setMatrixAt(off + i, ZERO); return; }
      _M.copy(root.matrixWorld).multiply(_R.makeTranslation(x, 0.53, z)).multiply(new THREE.Matrix4().makeRotationX(dist / 0.53));
      tires.setMatrixAt(off + i, _M); rims.setMatrixAt(off + i, _M);
    });
  }

  /* =================== BOMBA-LANÇA =================== */
  const pump = new THREE.Group(); parent.add(pump);
  {
    const g = new THREE.Group();
    cab(g, M.red, 4.1);
    chassis(g, -6.2, 4.2);
    g.add(RB(2.5, 0.5, 9.8, 0.08, M.white, 0, 1.35, -1.0));                    // plataforma / subchassi
    g.add(B(2.52, 0.12, 9.8, M.red, 0, 1.2, -1.0));                             // faixa vermelha
    fenders(g, pumpAx.map((a) => a[0]));
    // pedestal da torre (cavalete em A) atrás da cabine
    g.add(RB(2.3, 1.7, 2.0, 0.12, M.white, 0, 2.45, 2.55));
    g.add(Cy(0.85, 0.35, M.dark, 0, 3.45, 2.5, 24));                             // coroa de giro
    // caixas de patolas (dianteira e traseira)
    g.add(B(2.5, 0.42, 0.6, M.white, 0, 1.15, 1.8)); g.add(B(2.5, 0.42, 0.6, M.white, 0, 1.15, -3.9));
    // grupo de bombeamento: 2 cilindros de concreto + caixa d'água
    for (const s of [-0.38, 0.38]) { const c = Cy(0.22, 3.4, M.steel, s, 1.85, -2.4); c.rotation.x = PI / 2; g.add(c); }
    g.add(RB(1.4, 0.55, 1.0, 0.05, M.dark, 0, 1.85, -0.3));                     // caixa d'água
    g.add(RB(2.3, 0.8, 1.6, 0.1, M.dark, 0, 2.15, 0.9));                        // tanque hidráulico/motor
    for (let i = 0; i < 6; i++) g.add(B(0.05, 0.6, 1.4, M.steel, -0.9 + i * 0.36, 2.2, 0.9));
    // tremonha traseira (funil com grelha e agitador)
    const hop = L.lathe([[0.25, 0], [0.55, 0.35], [0.95, 0.85], [0.98, 0.9]], M.white, 4, PI / 4); hop.scale.set(1.25, 1, 0.9); hop.position.set(0, 1.05, -6.0); g.add(hop);
    for (let i = -3; i <= 3; i++) g.add(B(0.04, 0.04, 1.5, M.dark, i * 0.25, 1.98, -6.0));
    const cc = L.cyl(0.85, 0.5, 0.25, M.conc, 0, 1.72, -6.0, 16); cc.scale.z = 0.8; g.add(cc);
    g.add(B(2.4, 0.1, 0.3, M.yellow, 0, 0.75, -6.55));                          // para-choque traseiro
    for (let i = 0; i < 5; i++) g.add(B(0.4, 0.1, 0.3, M.dark, -0.96 + i * 0.48, 0.75, -6.56));
    // tubulação de concreto saindo dos cilindros, subindo pela torre
    g.add(L.tube([[0, 1.6, -4.5], [0.85, 1.7, -2.0], [0.95, 2.4, 1.4], [0.6, 3.4, 2.1]], 0.11, M.steel, 24, 8));
    g.add(B(0.05, 1.3, 0.5, M.steel, 1.28, 1.8, -5.0));                         // escadinha
    pump.add(K.bake(g));
  }
  // patolas: braço telescópico + macaco vertical + sapata sobre pranchões (instanciadas)
  const outG = { beam: new THREE.BoxGeometry(1, 0.34, 0.34), jack: new THREE.CylinderGeometry(0.12, 0.12, 1, 10), pad: new THREE.CylinderGeometry(0.32, 0.36, 0.12, 14) };
  const outM = { beam: new THREE.InstancedMesh(outG.beam, M.white, 4), jack: new THREE.InstancedMesh(outG.jack, M.chrome, 4), pad: new THREE.InstancedMesh(outG.pad, M.dark, 4), mat: new THREE.InstancedMesh(new THREE.BoxGeometry(1.0, 0.1, 1.0), M.wood, 4) };
  for (const k in outM) { outM[k].castShadow = true; outM[k].receiveShadow = true; outM[k].frustumCulled = false; parent.add(outM[k]); }
  // torre giratória e lança
  const slew = new THREE.Group(); slew.position.set(0, 3.65, 2.5); pump.add(slew);
  {
    const g = new THREE.Group();
    g.add(RB(1.6, 1.0, 1.6, 0.12, M.white, 0, 0.5, 0)); g.add(B(1.62, 0.1, 1.62, M.red, 0, 0.75, 0));
    for (const s of [-0.55, 0.55]) g.add(B(0.18, 1.0, 1.0, M.white, 0.3, 1.2, s));   // orelhas do pino da 1ª seção
    slew.add(K.bake(g));
  }
  const LEN = [12.5, 11.5, 10.5, 9.5], PIV = [0.35, 1.6, 0];                   // pivô da 1ª seção no referencial da torre
  const secs = [];
  let par = slew;
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Group(); if (i === 0) s.position.set(PIV[0], PIV[1], 0); else s.position.set(LEN[i - 1], 0, 0); par.add(s);
    const g = new THREE.Group(), h0 = 0.78 - i * 0.12, h1 = h0 - 0.18, w = 0.52 - i * 0.06, l = LEN[i];
    const body = L.extrude([[0, -h0 / 2], [l, -h1 / 2], [l, h1 / 2], [0, h0 / 2]], w, M.white, { bevel: 0.03 }); body.position.z = -w / 2; g.add(body);
    g.add(B(l * 0.9, 0.08, w + 0.02, M.red, l * 0.5, -h0 * 0.18, 0));          // faixa
    for (const x of [0, l]) g.add(Cy(0.16, w + 0.18, M.steel, x, 0, 0, 12).rotateX(PI / 2));   // pinos
    g.add(Cy(0.1, l - 0.6, M.steel, l / 2, h0 / 2 + 0.16, 0, 8).rotateZ(PI / 2));           // tubo de concreto
    for (let k = 0.5; k < l; k += 2.4) g.add(B(0.14, 0.22, 0.26, M.dark, k, h0 / 2 + 0.1, 0));   // abraçadeiras
    g.add(B(0.6, 0.5, w + 0.12, M.white, l - 0.3, -h0 / 2 - 0.05, 0));         // olhal do cilindro seguinte
    s.add(K.bake(g)); secs.push(s); par = s;
  }
  // mangote de borracha na ponta (fica pendurado na vertical)
  const hose = new THREE.Group(); secs[3].add(hose); hose.position.set(LEN[3], 0, 0);
  {
    const g = new THREE.Group();
    g.add(Cy(0.16, 3.3, M.rubber, 0, -1.75, 0, 12)); g.add(Cy(0.2, 0.25, M.steel, 0, -0.1, 0, 12)); g.add(Cy(0.17, 0.12, M.dark, 0, -3.4, 0, 12));
    hose.add(K.bake(g));
  }
  // cilindros hidráulicos (barril pintado + haste cromada), recalculados por quadro
  const rodG = new THREE.CylinderGeometry(1, 1, 1, 10);
  const hyd = [slew, ...secs.slice(0, 3)].map((p) => { const b = new THREE.Mesh(rodG, M.white), r = new THREE.Mesh(rodG, M.chrome); b.castShadow = r.castShadow = true; p.add(b, r); return { b, r }; });
  function setHyd(c, a, bpt, rb, rr) { const m = [a[0] + (bpt[0] - a[0]) * 0.58, a[1] + (bpt[1] - a[1]) * 0.58, 0]; K.placeRod(c.b, a, m, rb); K.placeRod(c.r, [a[0] + (bpt[0] - a[0]) * 0.45, a[1] + (bpt[1] - a[1]) * 0.45, 0], bpt, rr); }
  const FOLD = [0.035, PI - 0.05, 0.065, PI - 0.04];
  /** IK no plano da lança: ângulos absolutos θi = a − i·b que levam a ponta a (d, h) */
  function solve(d, h) {
    // 1ª seção o mais em pé possível (como o operador faz); as outras 3 seguem θ = c − k·b até a ponta (Newton 2×2)
    const rest = LEN[1] + LEN[2] + LEN[3];
    let a0 = 1.45;
    for (; a0 > 0.2; a0 -= 0.025) if (Math.hypot(d - LEN[0] * Math.cos(a0), h - LEN[0] * Math.sin(a0)) < 0.93 * rest) break;
    const rx = d - LEN[0] * Math.cos(a0), ry = h - LEN[0] * Math.sin(a0);
    let c = Math.atan2(ry, rx) + 0.6, b = 0.5;
    for (let it = 0; it < 30; it++) {
      let fx = -rx, fy = -ry, jc0 = 0, jc1 = 0, jb0 = 0, jb1 = 0;
      for (let k = 0; k < 3; k++) { const L1 = LEN[k + 1], th = c - k * b, co = Math.cos(th), si = Math.sin(th); fx += L1 * co; fy += L1 * si; jc0 += -L1 * si; jc1 += L1 * co; jb0 += k * L1 * si; jb1 += -k * L1 * co; }
      const det = jc0 * jb1 - jb0 * jc1; if (Math.abs(det) < 1e-6) break;
      let dc = -(fx * jb1 - jb0 * fy) / det, db = -(jc0 * fy - fx * jc1) / det;
      const m = Math.max(Math.abs(dc), Math.abs(db)); if (m > 0.25) { dc *= 0.25 / m; db *= 0.25 / m; }
      c = Math.min(1.5, Math.max(-1.6, c + dc)); b = Math.min(1.3, Math.max(-0.2, b + db));
    }
    return [a0, c, c - b, c - 2 * b];
  }
  const _v = new THREE.Vector3();
  /** pose da bomba: rumo/posição já aplicados em pump; out: abertura das patolas; unfold 0..1; alvo do mangote (mundo) */
  function posePump(out, unfold, target, t) {
    pump.updateMatrixWorld(true);
    // patolas: dianteiras giram para fora e para a frente; traseiras telescopam para os lados
    const oe = out * out * (3 - 2 * out), jackDown = Math.min(1, Math.max(0, (out - 0.6) / 0.4));
    const legs = [[-1, 1.8, 1], [1, 1.8, 1], [-1, -3.9, 0], [1, -3.9, 0]];
    legs.forEach(([s, z, fr], i) => {
      const ext = fr ? 1.2 + 2.0 * oe : 1.2 + (s < 0 ? 1.7 : 2.6) * oe, ang = fr ? -s * 0.65 * oe : 0;   // esquerda (cava) mais curta
      const dir = [Math.cos(ang) * s, Math.sin(ang) * s * -1];
      const ex = dir[0] * ext, ez = z + (fr ? Math.sin(0.65 * oe) * ext : 0);
      _M.copy(pump.matrixWorld).multiply(_R.makeTranslation(ex / 2, 1.15, (z + ez) / 2)).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(-(ez - z), ex))).multiply(new THREE.Matrix4().makeScale(Math.hypot(ex, ez - z), 1, 1));
      outM.beam.setMatrixAt(i, _M);
      const foot = 0.6 * (1 - jackDown) + 0.12;
      _M.copy(pump.matrixWorld).multiply(_R.makeTranslation(ex, (1.0 + foot) / 2, ez)).multiply(new THREE.Matrix4().makeScale(1, 1.0 - foot + 0.2, 1)); outM.jack.setMatrixAt(i, _M);
      _M.copy(pump.matrixWorld).multiply(_R.makeTranslation(ex, foot - 0.02, ez)); outM.pad.setMatrixAt(i, _M);
      _M.copy(pump.matrixWorld).multiply(_R.makeTranslation(ex, 0.05, ez)).multiply(new THREE.Matrix4().makeScale(jackDown > 0 ? 1.4 : 0.001, 1, jackDown > 0 ? 1.4 : 0.001)); outM.mat.setMatrixAt(i, _M);
    });
    for (const k in outM) outM[k].instanceMatrix.needsUpdate = true;
    // lança
    const base = pump.localToWorld(_v.set(0, 3.65, 2.5)).clone(), yaw = pump.rotation.y;
    let th = FOLD.slice(), phi = PI / 2;           // dobrada: aponta para trás do caminhão
    if (unfold > 0 && target) {
      let dx = target[0] - base.x, dz = target[2] - base.z, d = Math.hypot(dx, dz);
      const maxD = 41.5; if (d > maxD) { dx *= maxD / d; dz *= maxD / d; d = maxD; }
      const sol = solve(Math.max(4, d - PIV[0]), target[1] + 3.45 - base.y - PIV[1]);
      const phiT = Math.atan2(-dz, dx) - yaw;
      const us = Math.min(1, Math.max(0, (unfold - 0.05) / 0.55)), es = us * us * (3 - 2 * us);
      let dp = ((phiT - phi + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; phi = phi + dp * es;
      th = th.map((f, i) => { const ui = Math.min(1, Math.max(0, (unfold - i * 0.12) / 0.6)), e = ui * ui * (3 - 2 * ui); return f + (sol[i] - f) * e; });
    } else phi = PI / 2 - yaw * 0 + 0;
    slew.rotation.y = unfold > 0 && target ? phi : PI / 2;
    secs[0].rotation.z = th[0]; for (let i = 1; i < 4; i++) secs[i].rotation.z = th[i] - th[i - 1];
    hose.rotation.z = -th[3] + Math.sin(t * 1.7) * 0.04;
    // cilindros: torre → 1ª seção; e em cada articulação
    const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
    const p1 = rot(3.2, -0.5, th[0]); setHyd(hyd[0], [0.9, 0.35, 0], [PIV[0] + p1[0], PIV[1] + p1[1], 0], 0.2, 0.11);
    for (let i = 0; i < 3; i++) { const rel = th[i + 1] - th[i], q = rot(0.65, -0.55, rel); setHyd(hyd[i + 1], [LEN[i] - 2.4, -0.5, 0], [LEN[i] + q[0], q[1], 0], 0.15 - i * 0.02, 0.08); }
    pump.updateMatrixWorld(true);
    return hose.localToWorld(_v.set(0, -3.45, 0)).clone();
  }

  /* =================== BETONEIRAS (3, instanciadas) =================== */
  const NMX = 3;
  const mixBody = new THREE.Group();
  {
    const g = mixBody;
    cab(g, M.blue, 3.25);
    chassis(g, -5.3, 3.4);
    fenders(g, mixAx.map((a) => a[0]));
    g.add(RB(1.9, 0.9, 1.0, 0.2, M.white, 0, 1.9, 2.55));                       // tanque d'água atrás da cabine
    // apoios do tambor
    for (const s of [-1, 1]) { g.add(L.extrude([[0, 0], [0.5, 0], [0.32, 1.0], [0.08, 1.0]], 0.16, M.blue).translateX(s * 0.55 - 0.25).translateY(1.1).translateZ(1.6)); g.add(L.extrude([[0, 0], [0.55, 0], [0.38, 1.55], [0.1, 1.55]], 0.18, M.blue).translateX(s * 0.62 - 0.27).translateY(1.1).translateZ(-4.2)); }
    g.add(B(1.5, 0.16, 0.2, M.blue, 0, 2.1, 1.7)); g.add(B(1.7, 0.18, 0.22, M.blue, 0, 2.62, -4.1));
    for (const s of [-0.7, 0.7]) g.add(Cy(0.22, 0.25, M.steel, s, 2.75, -4.1).rotateX(PI / 2));
    // funil de carga e bica de descarga (fixos, apontando para trás)
    const fun = L.lathe([[0.25, 0], [0.75, 0.6], [0.8, 0.65]], M.blue, 14); fun.position.set(0, 3.3, -4.35); g.add(fun);
    const ch = L.lathe([[0.35, 0], [0.38, 0], [0.38, 1.9]], M.steel, 12, PI / 2, PI); ch.rotation.x = -PI / 2 - 0.55; ch.position.set(0, 3.0, -5.0); g.add(ch);
    g.add(B(0.06, 2.6, 0.5, M.steel, 0.95, 2.2, -4.7)); for (let k = 0; k < 7; k++) g.add(B(0.4, 0.05, 0.05, M.steel, 0.95, 1.1 + k * 0.35, -4.95));   // escada
    g.add(B(2.4, 0.12, 0.25, M.yellow, 0, 0.75, -5.45));
  }
  const mixIM = K.instanced(mixBody, NMX, parent);
  // tambor: perfil de revolução no eixo y local; a hélice pintada mostra o giro
  const drumG = new THREE.Group();
  {
    const prof = [[0.0, -2.6], [0.55, -2.55], [1.05, -1.9], [1.22, -0.8], [1.22, 0.6], [1.05, 1.7], [0.62, 2.55], [0.6, 2.7]];
    drumG.add(L.lathe(prof, M.white, 28));
    const hp = []; for (let i = 0; i <= 120; i++) { const u = i / 120, y = -1.9 + u * 3.6, a = u * PI * 6, r = (y < -0.8 ? 1.05 + (y + 1.9) / 1.1 * 0.17 : y > 0.6 ? 1.22 - (y - 0.6) / 1.1 * 0.17 : 1.22) + 0.02; hp.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
    drumG.add(L.tube(hp, 0.07, M.orange, 240, 6));
    drumG.add(L.torus(0.64, 0.06, M.steel, 0, 2.55, 0).rotateX(PI / 2));
    drumG.add(L.torus(1.0, 0.07, M.steel, 0, -1.6, 0).rotateX(PI / 2));
  }
  const drumIM = K.instanced(drumG, NMX, parent);
  // jato de concreto da bica e do mangote (cilindros instanciados)
  const streamG = new THREE.CylinderGeometry(1, 0.8, 1, 10, 1, true); streamG.translate(0, -0.5, 0);
  const streams = new THREE.InstancedMesh(streamG, M.conc, NMX + 1); streams.frustumCulled = false; streams.castShadow = false; parent.add(streams);
  const blob = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), M.conc, NMX + 1); blob.frustumCulled = false; parent.add(blob);
  const _o = new THREE.Object3D(), _q = new THREE.Quaternion();
  /** m: { x, z, yaw, dist, on, drum (ângulo), pour (0..1 bica despejando) } */
  function poseMixer(i, m, t) {
    if (!m.on) { mixIM.set(i, ZERO); drumIM.set(i, ZERO); streams.setMatrixAt(i, ZERO); blob.setMatrixAt(i, ZERO); setWheels(WP.length + i * WM.length, WM, _o, 0, false); return; }
    _o.position.set(m.x, 0, m.z); _o.rotation.set(0, m.yaw, 0); _o.updateMatrixWorld(true);
    mixIM.set(i, _o.matrixWorld);
    // tambor inclinado (boca para trás e para cima), girando no próprio eixo
    _M.copy(_o.matrixWorld).multiply(_R.makeTranslation(0, 2.75, -1.25)).multiply(new THREE.Matrix4().makeRotationX(-PI / 2 + 0.24)).multiply(new THREE.Matrix4().makeRotationY(m.drum));
    drumIM.set(i, _M);
    setWheels(WP.length + i * WM.length, WM, _o, m.dist, true);
    if (m.pour > 0.01) {
      const a = _o.localToWorld(new THREE.Vector3(0, 1.95, -6.55)), len = Math.max(0.2, a.y - 1.8), w = 0.16 * m.pour;
      _M.compose(a, _q.identity(), new THREE.Vector3(w + 0.02 * Math.sin(t * 13 + i), len, w)); streams.setMatrixAt(i, _M);
      _M.compose(new THREE.Vector3(a.x, 1.78, a.z), _q, new THREE.Vector3(0.35 * m.pour, 0.12, 0.35 * m.pour)); blob.setMatrixAt(i, _M);
    } else { streams.setMatrixAt(i, ZERO); blob.setMatrixAt(i, ZERO); }
  }
  function done() { mixIM.done(); drumIM.done(); tires.instanceMatrix.needsUpdate = rims.instanceMatrix.needsUpdate = true; streams.instanceMatrix.needsUpdate = blob.instanceMatrix.needsUpdate = true; }
  /** jato do mangote: de a (ponta) até a altura ySurf */
  function hoseStream(a, ySurf, k, t) {
    if (!a || k <= 0.01) { streams.setMatrixAt(NMX, ZERO); blob.setMatrixAt(NMX, ZERO); return; }
    const len = Math.max(0.1, a.y - ySurf), w = 0.17 * k;
    _M.compose(a, _q.identity(), new THREE.Vector3(w + 0.025 * Math.sin(t * 11), len, w)); streams.setMatrixAt(NMX, _M);
    _M.compose(new THREE.Vector3(a.x, ySurf, a.z), _q, new THREE.Vector3(0.7 * k, 0.16, 0.7 * k)); blob.setMatrixAt(NMX, _M);
  }
  function pumpWheels(dist, on) { setWheels(0, WP, pump, dist, on); }
  function pumpVisible(v) { pump.visible = v; for (const k in outM) outM[k].visible = v; }
  return { pump, posePump, poseMixer, pumpWheels, pumpVisible, hoseStream, done, NMX };
}
