// PAREDE DIAFRAGMA + TIRANTES (dono: escavação)
// Contenção periférica em Lo.PIT: paredes laterais x = ±19 (cortadas pela face z = ZF) e parede de fundo z = −19; a frente
// fica aberta. Espessura Lo.DWALL.t, pé em Lo.DWALL.bottom, painéis de ~Lo.DWALL.panel. Cada painel (progresso q 0..1):
//   mureta-guia → escavação sob fluido (clamshell) → gaiola de armadura → concreto submerso (tremonha, de baixo para cima)
//   → viga de coroamento. Juntas entre painéis aparentes na face interna. O painel da frente da parede esquerda (L0) é o
//   "herói": no corte da face aparece a vala com fluido (translúcido), a caçamba descendo, a gaiola e o concreto subindo.
// Tirantes: 3 linhas (a cada ~4 m de profundidade) surgindo conforme a cava desce; na face direita, o tirante em corte
// (trecho livre + bulbo de ancoragem).
export function makeDwall(ctx, K) {
  const { L, THREE, Lo, shared } = ctx, { MAT } = K;
  const ZF = Lo.ZF, T = Lo.DWALL.t, YB = Lo.DWALL.bottom, PI = Math.PI;
  const XI = Lo.PIT.x1 - 0.01, XO = XI + T, XC = (XI + XO) / 2;        // face interna (1 cm para dentro da cava), externa, eixo
  const ZI = Lo.PIT.z0 + 0.01, ZO = ZI - T, ZC = (ZI + ZO) / 2;        // parede de fundo
  const YCUT = -0.8, YTOP = 0.04;                                       // topo do concreto do painel (arrasamento), topo do fluido na vala
  const root = new THREE.Group(); root.name = 'dwall';

  /* ---------- painéis e cronograma (d = S.build.dwall 0..1) ---------- */
  // janelas de ESCAVAÇÃO de cada painel [g0, g1]; mureta antes, gaiola e concreto depois. 3 guindastes: A (esquerda), B (direita), C (fundo)
  const NL = 6, NB = 7, lenS = (ZF - ZO) / NL, lenB = (XI - -XI) / NB;
  const digA = [[0.04, 0.40], [0.52, 0.60], [0.62, 0.70], [0.72, 0.79], [0.81, 0.88], [0.90, 0.955]];
  const digB = [[0.06, 0.30], [0.36, 0.46], [0.50, 0.60], [0.64, 0.72], [0.76, 0.84], [0.88, 0.945]];
  const digC = [[0.03, 0.13], [0.16, 0.26], [0.29, 0.39], [0.42, 0.52], [0.55, 0.65], [0.68, 0.78], [0.81, 0.91]];
  const panels = [];
  const addP = (wall, i, a0, a1, dig, crane) => {
    const hero = wall === 'L' && i === 0;
    const g0 = dig[0], g1 = dig[1];
    const cage = hero ? [g1, g1 + 0.1] : [g1, g1 + 0.015], pour = hero ? [g1 + 0.1, g1 + 0.24] : [g1 + 0.015, Math.min(1, g1 + 0.05)];
    panels.push({ wall, i, a0, a1, c: (a0 + a1) / 2, len: a1 - a0, guide: [g0 - 0.05, g0], dig: [g0, g1], cage, pour, cap: [pour[1], Math.min(1.0, pour[1] + 0.04)], crane, hero, front: i === 0 && wall !== 'B' });
  };
  for (let i = 0; i < NL; i++) addP('L', i, ZF - (i + 1) * lenS, ZF - i * lenS, digA[i], 'A');
  for (let i = 0; i < NL; i++) addP('R', i, ZF - (i + 1) * lenS, ZF - i * lenS, digB[i], 'B');
  for (let j = 0; j < NB; j++) addP('B', j, XI - (j + 1) * lenB, XI - j * lenB, digC[j], 'C');
  /** posição (mundo) do eixo do painel no ponto "along" e normal para dentro da cava */
  const axisPt = (p, along) => (p.wall === 'L' ? [-XC, along] : p.wall === 'R' ? [XC, along] : [along, ZC]);
  const pr = (k, a, b) => Math.min(1, Math.max(0, (k - a) / (b - a)));
  /** estado de um painel em d: { guide, digDepth (m, positivo), cage, pour, concTop, slurry, cap } */
  function pstate(p, d) {
    const qg = pr(d, ...p.guide), qd = pr(d, ...p.dig), qc = pr(d, ...p.cage), qp = pr(d, ...p.pour), qk = pr(d, ...p.cap);
    const depth = (YTOP - YB) * qd;                                       // vala aprofundando
    const concTop = qp > 0 ? YB + (YCUT - YB) * qp : YB;                  // concreto sobe de baixo para cima
    return { qg, qd, qc, qp, qk, depth, concTop, slurryOn: qd > 0 && qp < 1, done: qp >= 1 };
  }

  /* ---------- malhas instanciadas ---------- */
  const N = panels.length, box = new THREE.BoxGeometry(1, 1, 1), O = new THREE.Object3D(), C = new THREE.Color();
  const conc = new THREE.InstancedMesh(box, MAT.conc, N); conc.castShadow = conc.receiveShadow = true;
  const slur = new THREE.InstancedMesh(box, MAT.slurry, N); slur.castShadow = false; slur.receiveShadow = true;
  const guides = new THREE.InstancedMesh(box, MAT.concGuide, N * 2); guides.castShadow = guides.receiveShadow = true;
  const caps = new THREE.InstancedMesh(box, MAT.conc, N); caps.castShadow = caps.receiveShadow = true;
  const hopperGeo = (() => {
    const f = new THREE.LatheGeometry([[0.14, 0], [0.14, 0.9], [0.62, 1.55], [0.66, 1.6]].map((p) => new THREE.Vector2(p[0], p[1])), 14).toNonIndexed();
    const pipe = new THREE.CylinderGeometry(0.13, 0.13, 2.2, 10).toNonIndexed(); pipe.translate(0, -1.1, 0);
    [f, pipe].forEach((g) => { Object.keys(g.attributes).forEach((k) => { if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); }); });
    return L.BGU.mergeGeometries([f, pipe]);
  })();
  const hoppers = new THREE.InstancedMesh(hopperGeo, MAT.steel, N); hoppers.castShadow = true;
  [conc, slur, guides, caps, hoppers].forEach((m) => { m.frustumCulled = false; root.add(m); });
  panels.forEach((p, k) => { C.setRGB(1, 1, 1).multiplyScalar(0.9 + 0.12 * K.hash(k * 3.1)); conc.setColorAt(k, C); caps.setColorAt(k, C.setRGB(1, 1, 1).multiplyScalar(0.97)); });
  // juntas entre painéis (face interna): faixa escura com a chapa-junta
  const joints = [];
  for (const w of ['L', 'R', 'B']) { const ps = panels.filter((p) => p.wall === w); for (let i = 0; i < ps.length - 1; i++) joints.push([ps[i], ps[i + 1]]); }
  const jointM = new THREE.InstancedMesh(box, MAT.dark, joints.length); jointM.frustumCulled = false; jointM.castShadow = false; root.add(jointM);
  function placeBox(im, k, wall, along0, along1, y0, y1, off0, off1) {
    // off: deslocamento normal à parede a partir da face interna (0) para fora (+)
    const h = Math.max(1e-4, y1 - y0), la = Math.max(1e-4, along1 - along0), th = off1 - off0;
    if (wall === 'B') { O.position.set((along0 + along1) / 2, (y0 + y1) / 2, ZI - (off0 + off1) / 2); O.scale.set(la, h, th); }
    else { const s = wall === 'L' ? -1 : 1; O.position.set(s * (XI + (off0 + off1) / 2), (y0 + y1) / 2, (along0 + along1) / 2); O.scale.set(th, h, la); }
    O.rotation.set(0, 0, 0); O.updateMatrix(); if (im && im.isInstancedMesh) im.setMatrixAt(k, O.matrix);
  }
  const hide = (im, k) => { O.position.set(0, -500, 0); O.scale.set(1e-4, 1e-4, 1e-4); O.updateMatrix(); im.setMatrixAt(k, O.matrix); };

  /* ---------- painel herói (L0): seção na face com vala translúcida, gaiola e tremonhas ---------- */
  const H = panels[0];
  const heroSlM = Mt_slurryClear(L, THREE);
  const heroSl = new THREE.Mesh(box, heroSlM); heroSl.renderOrder = 6; heroSl.castShadow = false; root.add(heroSl);
  const heroConc = new THREE.Mesh(box, MAT.wet); heroConc.castShadow = heroConc.receiveShadow = true; root.add(heroConc);
  // gaiola de armadura do painel (barras verticais nas duas faces, horizontais a cada 0,5 m, travamentos)
  const CW = H.len - 0.5, CH = (YCUT - YB) + 0.9, CT = T - 0.15;     // largura, altura (com esperas acima do arrasamento), espessura
  const cage = (() => {
    const g = new THREE.Group(), rm = MAT.rebar;
    for (const sx of [-1, 1]) {
      for (let i = 0; i <= 14; i++) g.add(L.cyl(0.03, 0.03, CH, rm, sx * CT / 2, CH / 2, -CW / 2 + (i * CW) / 14, 5));
      for (let y = 0.25; y < CH - 0.9; y += 0.5) g.add(L.box(0.035, 0.035, CW, rm, sx * CT / 2 + sx * 0.03, y, 0));
    }
    for (let y = 0.5; y < CH - 0.9; y += 1.5) for (let i = 0; i <= 7; i++) g.add(L.box(CT, 0.03, 0.03, rm, 0, y, -CW / 2 + (i * CW) / 7));
    for (let y = 1; y < CH - 2; y += 3) g.add(K.rod([0, y, -CW / 2], [0, y + 3, CW / 2], 0.025, rm, 4));   // diagonais de içamento
    g.add(L.box(CT + 0.1, 0.1, CW, MAT.steel, 0, CH + 0.05, 0));                                          // viga de içamento
    return K.bake(g, { cast: true });
  })();
  root.add(cage);
  // tremonhas do herói (2 tubos longos + funis)
  const tremies = [-1.4, 1.4].map(() => { const g = new THREE.Group(); const f = new THREE.Mesh(hopperGeo, MAT.steel); f.castShadow = true; g.add(f); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1, 10), MAT.steel); p.castShadow = true; g.add(p); g.userData.pipe = p; root.add(g); return g; });
  // seção na face (armadura aparente): barras verticais (linhas) e horizontais (pontos) cortadas pelo plano z = ZF
  const secDots = [], secLines = [];
  for (const w of ['L', 'R']) {
    const s = w === 'L' ? -1 : 1;
    for (const off of [0.1, T - 0.1]) secLines.push({ w, x: s * (XI + off), y0: YB + 0.1 });
    for (let y = YB + 0.25; y < YCUT; y += 0.3) for (const off of [0.13, T - 0.13]) secDots.push({ w, x: s * (XI + off), y });
  }
  const secDotM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 6).rotateX(PI / 2), MAT.rebar, secDots.length);
  const secLineM = new THREE.InstancedMesh(box, MAT.rebar, secLines.length + 2 * Math.ceil((YCUT - YB) / 1.0));
  [secDotM, secLineM].forEach((m) => { m.frustumCulled = false; m.castShadow = false; root.add(m); });

  /* ---------- tirantes ---------- */
  const ROWS = [-3.0, -7.0, -11.0], TILT = 15 * PI / 180, SP = 3.0;
  const heads = [];
  for (const w of ['L', 'R', 'B']) {
    const a0 = w === 'B' ? -XI + 1.6 : ZI + 1.6, a1 = w === 'B' ? XI - 1.6 : ZF - 1.2;
    const n = Math.floor((a1 - a0) / SP) + 1;
    ROWS.forEach((y, r) => { for (let i = 0; i < n; i++) { const a = a0 + i * ((a1 - a0) / Math.max(1, n - 1)); heads.push({ w, a, y, r, st: K.hash(i * 7.3 + r * 13 + (w === 'B' ? 3 : w === 'L' ? 1 : 2)) }); } });
  }
  const headG = new THREE.Group();
  const ped = L.box(0.34, 0.7, 0.7, MAT.conc, 0.17, 0, 0); ped.rotation.z = -TILT; headG.add(ped);
  const hc = K.bake(headG);
  const steelG = new THREE.Group();
  const plate = L.box(0.05, 0.5, 0.5, MAT.steel, 0.37, -0.09, 0); plate.rotation.z = -TILT; steelG.add(plate);
  const ah = L.cyl(0.13, 0.13, 0.2, MAT.steel, 0.47, -0.12, 0, 12); ah.rotation.z = PI / 2 - TILT; steelG.add(ah);
  for (let i = 0; i < 4; i++) { const s = L.cyl(0.025, 0.025, 0.3, MAT.iron, 0.62, -0.16 + 0.05 * (i % 2), -0.05 + 0.1 * (i >> 1), 5); s.rotation.z = PI / 2 - TILT; steelG.add(s); }
  const hs = K.bake(steelG);
  const getGeo = (g) => g.children[0].geometry;
  const headC = new THREE.InstancedMesh(getGeo(hc), MAT.conc, heads.length), headS = new THREE.InstancedMesh(getGeo(hs), MAT.steel, heads.length);
  [headC, headS].forEach((m) => { m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; root.add(m); });
  // tirante em corte na face direita: trecho livre (cordoalha) + bulbo de ancoragem (calda de cimento)
  const FREE = 6.5, BULB = 6.0;
  const faceTies = ROWS.map((y) => ({ y }));
  const strandM = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6), MAT.cable, 3);
  const bulbM = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 14), Mt_grout(L, ctx.Mt), 3);
  [strandM, bulbM].forEach((m) => { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; root.add(m); });

  /* ---------- máscara da face: as paredes laterais (e mureta/vala/coroamento) são cortadas pela face ---------- */
  for (const w of ['L', 'R']) {
    const p = panels.find((q) => q.wall === w && q.i === 0), s = w === 'L' ? -1 : 1;
    // vala / painel (até o pé da parede)
    shared.faceHoles.push({ x: s * XC, y0: 0, y1: YB, r: T / 2, fn: (S) => {
      const ps = pstate(p, S.build.dwall); if (ps.qd <= 0) return null;
      return { y0: 0, y1: Math.min(-0.05, YTOP - ps.depth), r: T / 2 };
    } });
    // muretas-guia + coroamento (largura maior, rasa)
    shared.faceHoles.push({ x: s * XC, y0: 0, y1: -1.15, r: T / 2 + 0.26, fn: (S) => { if (S.build.dwall <= 0) return null; const ps = pstate(p, S.build.dwall); return ps.qg > 0 && ps.qk < 1 ? { y0: 0, y1: -1.15, r: T / 2 + 0.26 } : ps.qk >= 1 ? { y0: 0, y1: YCUT - 0.02, r: 0.52 } : null; } });
  }

  /** atualização: d = S.build.dwall, depth = profundidade atual da cava (m, positivo) */
  function update(t, S, extra) {
    const d = S.build.dwall, depth = -Lo.PIT.bottom * S.build.excav;
    root.visible = d > 0;
    if (!root.visible) return;
    panels.forEach((p, k) => {
      const ps = p.ps = pstate(p, d);
      const off0 = 0, off1 = T;
      // concreto
      if (ps.qp > 0 && !p.hero) placeBox(conc, k, p.wall, p.a0, p.a1, YB, ps.concTop, off0, off1); else hide(conc, k);
      // fluido (vala aberta)
      if (ps.slurryOn && !p.hero) placeBox(slur, k, p.wall, p.a0 + 0.02, p.a1 - 0.02, Math.max(YTOP - ps.depth, ps.concTop), YTOP, 0.02, T - 0.02); else hide(slur, k);
      // muretas-guia (some quando a viga de coroamento é feita)
      if (ps.qg > 0 && ps.qk < 0.5) {
        const gh = 1.25 * ps.qg;
        placeBox(guides, 2 * k, p.wall, p.a0, p.a1, 0.12 - gh, 0.12, -0.26, -0.005);
        placeBox(guides, 2 * k + 1, p.wall, p.a0, p.a1, 0.12 - gh, 0.12, T + 0.005, T + 0.26);
      } else { hide(guides, 2 * k); hide(guides, 2 * k + 1); }
      // viga de coroamento (avança ao longo do painel)
      if (ps.qk > 0) placeBox(caps, k, p.wall, p.a0, p.a0 + (p.a1 - p.a0) * ps.qk, YCUT, 0.06, -0.12, T + 0.12); else hide(caps, k);
      // funil + tremonha curta durante a concretagem (painéis em time-lapse)
      if (!p.hero && ps.qp > 0 && ps.qp < 1) {
        const [x, z] = axisPt(p, p.c); O.position.set(x, 0.9, z); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); O.updateMatrix(); hoppers.setMatrixAt(k, O.matrix);
      } else hide(hoppers, k);
    });
    [conc, slur, guides, caps, hoppers].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    // juntas visíveis quando os dois painéis estão concretados (só abaixo do coroamento)
    joints.forEach(([a, b], k) => {
      if (a.ps.done && b.ps.done) { const al = (a.a0 + b.a1) / 2 === 0 ? 0 : (a.wall === 'B' ? a.a0 : a.a0); placeBox(jointM, k, a.wall, al - 0.04, al + 0.04, YB + 0.3, YCUT - 0.05, -0.015, 0.0); }
      else hide(jointM, k);
    });
    jointM.instanceMatrix.needsUpdate = true;

    // ---- painel herói ----
    const hp = H.ps;
    heroConc.visible = hp.qp > 0;
    if (heroConc.visible) {
      placeBox(heroConc, -1, 'L', H.a0, H.a1, YB, hp.concTop, 0, T);
      heroConc.position.copy(O.position); heroConc.scale.copy(O.scale);
      const m = hp.qp < 1 || d < H.pour[1] + 0.12 ? MAT.wet : MAT.conc; if (heroConc.material !== m) heroConc.material = m;
    }
    heroSl.visible = hp.slurryOn;
    if (heroSl.visible) { placeBox(heroSl, -1, 'L', H.a0 + 0.02, H.a1 - 0.01, Math.max(YTOP - hp.depth, hp.concTop), YTOP, 0.03, T - 0.03); heroSl.position.copy(O.position); heroSl.scale.copy(O.scale); }
    // gaiola: desce durante qc, fica dentro (visível pelo fluido translúcido) até o concreto cobrir
    const cageY = YB + 0.15 + (1 - L.ease.io(hp.qc)) * (CH + 0.2);    // base da gaiola
    cage.visible = hp.qc > 0 && (hp.qp < 1 || hp.qc < 1) && !(hp.done);
    cage.position.set(-XC, cageY, H.c);
    // tremonhas: descem logo depois da gaiola, sobem com o concreto (sempre mergulhadas ~2 m)
    const trOn = hp.qc >= 1 && hp.qp < 1;
    tremies.forEach((g, i) => {
      g.visible = trOn; if (!trOn) return;
      const z = H.c + (i ? 1.4 : -1.4), bot = Math.max(YB + 0.3, hp.concTop - 2.2), top = 1.2;
      g.position.set(-XC, top, z); const p = g.userData.pipe; p.scale.set(1, top - bot, 1); p.position.y = -(top - bot) / 2;
    });
    // seção na face: linhas e pontos de armadura até o topo do concreto dos painéis da frente
    let kd = 0, kl = 0;
    const topOf = (w) => { const p = panels.find((q) => q.wall === w && q.i === 0); return p.ps.qp > 0 ? p.ps.concTop : YB; };
    for (const sd of secDots) { const top = topOf(sd.w); if (sd.y < top - 0.04) { O.position.set(sd.x, sd.y, ZF + 0.004); O.rotation.set(0, 0, 0); O.scale.set(1, 1, 1); O.updateMatrix(); secDotM.setMatrixAt(kd++, O.matrix); } }
    for (let i = kd; i < secDots.length; i++) hide(secDotM, i);
    for (const sl of secLines) { const top = topOf(sl.w); if (top > sl.y0 + 0.1) { O.position.set(sl.x, (sl.y0 + top) / 2, ZF + 0.003); O.rotation.set(0, 0, 0); O.scale.set(0.035, top - sl.y0, 0.01); O.updateMatrix(); secLineM.setMatrixAt(kl++, O.matrix); } }
    // estribos (ligações transversais) a cada 1 m
    for (const w of ['L', 'R']) { const top = topOf(w), s = w === 'L' ? -1 : 1; for (let y = YB + 0.6; y < top - 0.1 && kl < secLineM.count; y += 1.0) { O.position.set(s * XC, y, ZF + 0.003); O.scale.set(T - 0.2, 0.03, 0.01); O.updateMatrix(); secLineM.setMatrixAt(kl++, O.matrix); } }
    for (let i = kl; i < secLineM.count; i++) hide(secLineM, i);
    secDotM.instanceMatrix.needsUpdate = true; secLineM.instanceMatrix.needsUpdate = true;

    // ---- tirantes: surgem conforme a cava passa ~1 m abaixo de cada linha (em sequência ao longo da parede) ----
    heads.forEach((h, k) => {
      const kk = L.clamp01((depth + h.y - 0.6) / 1.4 - h.st * 0.5) * (d >= 1 ? 1 : 0);
      if (kk <= 0) { hide(headC, k); hide(headS, k); return; }
      const sc = L.ease.out ? L.ease.out(kk) : kk;
      if (h.w === 'B') { O.position.set(h.a, h.y, ZI); O.rotation.set(0, -PI / 2, 0); }
      else if (h.w === 'L') { O.position.set(-XI, h.y, h.a); O.rotation.set(0, 0, 0); }
      else { O.position.set(XI, h.y, h.a); O.rotation.set(0, PI, 0); }
      O.scale.set(sc, sc, sc); O.updateMatrix(); headC.setMatrixAt(k, O.matrix); headS.setMatrixAt(k, O.matrix);
    });
    headC.instanceMatrix.needsUpdate = true; headS.instanceMatrix.needsUpdate = true;
    // tirantes da face direita (corte): perfuração avança, bulbo injetado
    faceTies.forEach((f, i) => {
      const kk = L.clamp01((depth + f.y - 0.4) / 1.6) * (d >= 1 ? 1 : 0);
      const dir = new THREE.Vector3(Math.cos(TILT), -Math.sin(TILT), 0), a = new THREE.Vector3(XO, f.y, ZF);
      const lenTot = (FREE + BULB) * kk;
      if (kk <= 0) { hide(strandM, i); hide(bulbM, i); return; }
      const ls = Math.min(lenTot, FREE + BULB);
      O.position.copy(a).addScaledVector(dir, ls / 2); O.quaternion.setFromUnitVectors(K.up, dir); O.scale.set(0.06, ls, 0.06); O.updateMatrix(); strandM.setMatrixAt(i, O.matrix);
      const lb = Math.max(0, lenTot - FREE);
      if (lb > 0.01) { O.position.copy(a).addScaledVector(dir, FREE + lb / 2); O.scale.set(0.32, lb, 0.32); O.updateMatrix(); bulbM.setMatrixAt(i, O.matrix); } else hide(bulbM, i);
      O.quaternion.identity();
    });
    strandM.instanceMatrix.needsUpdate = true; bulbM.instanceMatrix.needsUpdate = true;
    void extra; void t;
  }
  return { root, update, panels, pstate, XC, XI, XO, ZC, ZI, ZO, YB, YCUT, YTOP, H, ROWS };
}

/** fluido estabilizante translúcido (só para a vala em corte do painel herói: vê-se a caçamba e a gaiola dentro) */
function Mt_slurryClear(L, THREE) {
  return new THREE.MeshStandardMaterial({ color: '#5e5446', roughness: 0.22, metalness: 0.05, transparent: true, opacity: 0.78, depthWrite: false });
}
function Mt_grout(L, Mt) { return Mt.concrete('#c9c3b6', { color: 0.3 }); }
