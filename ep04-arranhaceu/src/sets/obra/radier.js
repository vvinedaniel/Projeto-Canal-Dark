// módulo RADIER (Ep. 04) — concreto magro, duas malhas de armadura montadas por operários, caranguejos, punção,
// arranques do núcleo e dos pilares, caminhão bomba-lança + betoneiras, concretagem em 3 camadas com frente de
// concreto fresco, vibradores e régua, cura úmida e mantas; radier pronto em MEIA SEÇÃO na face (malhas no corte);
// setas "o radier distribui" (S.dist). Contrato em docs/MODULOS.md. Tudo é função pura de (t, S).
import { makeKit } from './radier/kit.js';
import { makeRebar } from './radier/rebar.js';
import { makeTrucks } from './radier/trucks.js';
import { makeCrew } from './radier/crew.js';
import { makeArrows } from './radier/arrows.js';

export function create(ctx) {
  const { L, THREE, scene, settle, Lo, Mt } = ctx;
  const R = Lo.RAFT, ZF = Lo.ZF, K = makeKit(L);
  const root = new THREE.Group(); root.name = 'radier'; settle.add(root);
  const site = new THREE.Group(); site.name = 'radier-site'; scene.add(site);
  const lin = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0), _M = new THREE.Matrix4(), qFlip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI);

  /* ---------- concreto magro (lastro) com furos nas cabeças das estacas ---------- */
  const LX = 18.6, LZ0 = -18.6, leanH = R.bot - R.lean - 0.02;
  const sh = new THREE.Shape(); sh.moveTo(-LX, LZ0); sh.lineTo(LX, LZ0); sh.lineTo(LX, ZF);
  const fr = Lo.PILE.list.filter((p) => p.front).sort((a, b) => b.x - a.x), rr = Lo.PILE.D / 2 + 0.03;
  for (const p of fr) { sh.lineTo(p.x + rr, ZF); for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI; sh.lineTo(p.x + rr * Math.cos(a), ZF - rr * Math.sin(a)); } }
  sh.lineTo(-LX, ZF); sh.closePath();
  for (const p of Lo.PILE.list) if (!p.front) { const h = new THREE.Path(); h.absarc(p.x, p.z, rr, 0, Math.PI * 2, true); sh.holes.push(h); }
  const leanGeo = new THREE.ExtrudeGeometry(sh, { depth: leanH, bevelEnabled: false, curveSegments: 14 }); leanGeo.rotateX(Math.PI / 2); leanGeo.translate(0, leanH, 0);
  const lean = new THREE.Mesh(leanGeo, Mt.concrete('#9a958c', { scale: 3 })); lean.position.y = R.lean; lean.receiveShadow = true; lean.castShadow = true; root.add(lean);
  const leanWet = new THREE.Mesh(leanGeo, Mt.wetConcrete('#77746e')); leanWet.position.y = R.lean; leanWet.receiveShadow = true; root.add(leanWet);

  /* ---------- armaduras ---------- */
  const reb = makeRebar(ctx, root);

  /* ---------- fôrmas laterais de madeira (compensado, sarrafos, gravatas metálicas) ---------- */
  {
    const g = new THREE.Group(), W = Mt.wood('#a27a4a'), St = Mt.steel('#5b6066'), hgt = R.top - R.bot + 0.25, yc = (R.top + R.bot) / 2 + 0.12;
    for (const s of [-1, 1]) {
      g.add(L.box(0.05, hgt, ZF - R.z0, W, s * (R.x1 + 0.03), yc, (ZF + R.z0) / 2));
      for (let z = R.z0 + 0.6; z < ZF; z += 1.2) g.add(L.box(0.08, hgt, 0.08, W, s * (R.x1 + 0.1), yc, z));
      for (const y of [R.bot + 0.6, R.top - 0.5]) g.add(L.box(0.1, 0.1, ZF - R.z0, St, s * (R.x1 + 0.19), y, (ZF + R.z0) / 2));
    }
    g.add(L.box(R.x1 - R.x0 + 0.1, hgt, 0.05, W, 0, yc, R.z0 - 0.03));
    for (let x = R.x0 + 0.6; x < R.x1; x += 1.2) g.add(L.box(0.08, hgt, 0.08, W, x, yc, R.z0 - 0.1));
    for (const y of [R.bot + 0.6, R.top - 0.5]) g.add(L.box(R.x1 - R.x0, 0.1, 0.1, St, 0, y, R.z0 - 0.19));
    var forms = K.bake(g); root.add(forms);
  }

  /* ---------- concreto: 3 camadas com frente inclinada (concreto fresco) + radier curado ---------- */
  const NL = 3, LH = (R.top - R.bot) / NL, LW = [[0, 0.36], [0.33, 0.69], [0.66, 1]];
  const boxG = new THREE.BoxGeometry(1, 1, 1); boxG.translate(0.5, 0.5, 0.5);
  const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(1, 0); tri.lineTo(0, 1); tri.closePath();
  const wedgeG = new THREE.ExtrudeGeometry(tri, { depth: 1, bevelEnabled: false });
  const wetM = Mt.wetConcrete('#6a6762');
  const body = new THREE.InstancedMesh(boxG, wetM, NL), wedge = new THREE.InstancedMesh(wedgeG, wetM, NL);
  for (const im of [body, wedge]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; root.add(im); }
  const cured = L.box(R.x1 - R.x0, R.top - R.bot, ZF - R.z0, Mt.concrete('#b5b0a6'), 0, (R.top + R.bot) / 2, (ZF + R.z0) / 2); root.add(cured);
  const curedC = new THREE.Color('#b5b0a6'), darkC = new THREE.Color('#5f5c57');
  // lâmina d'água de cura (brilho de molhado)
  const film = new THREE.Mesh(new THREE.PlaneGeometry(R.x1 - R.x0, ZF - R.z0), new THREE.MeshPhysicalMaterial({ color: '#596066', roughness: 0.03, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.4, depthWrite: false }));
  film.rotation.x = -Math.PI / 2; film.position.set(0, R.top + 0.015, (ZF + R.z0) / 2); film.renderOrder = 5; root.add(film);
  // mantas de cura (faixas que desenrolam de trás para a frente) + rolos
  const NB = 18, bw = (R.x1 - R.x0) / NB;
  const blanket = new THREE.InstancedMesh(new THREE.BoxGeometry(bw - 0.08, 0.05, 1), Mt.rubber('#c4592e', { scale: 1.5 }), NB);
  const rollG = new THREE.CylinderGeometry(0.22, 0.22, bw - 0.1, 12); rollG.rotateZ(Math.PI / 2);
  const rolls = new THREE.InstancedMesh(rollG, Mt.rubber('#b44f28'), NB);
  for (const im of [blanket, rolls]) { im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; root.add(im); }

  /* ---------- vibradores de imersão (agulha + mangote + motor/conversor) e régua de sarrafear ---------- */
  const vibG = new THREE.Group();
  {
    const dk = Mt.steel('#3a3f45'), y = Mt.paint('#f2b62a'), rb = Mt.rubber('#1d1f22');
    vibG.add(L.cyl(0.05, 0.05, 1.1, Mt.steel('#a8adb3'), 0.62, -1.75, 0.0, 8));
    vibG.add(L.tube([[0.5, 0.95, 0], [0.66, 0.3, 0], [0.62, -1.2, 0]], 0.035, rb, 16, 5));
    vibG.add(L.tube([[0.5, 0.95, 0], [0.1, 0.6, -0.3], [-0.6, 0.1, -0.5], [-1.2, 0.15, -0.6]], 0.03, rb, 16, 5));
    vibG.add(L.rbox(0.5, 0.34, 0.32, 0.05, y, -1.4, 0.17, -0.6)); vibG.add(L.box(0.52, 0.06, 0.08, dk, -1.4, 0.37, -0.6));
  }
  const vib = K.instanced(vibG, 3, root);
  const screed = L.box(0.12, 0.08, 9, Mt.steel('#c9cdd2', { m: { metalness: 0.9, roughness: 0.3 } }), 0, 0, 0); screed.castShadow = true; root.add(screed);

  /* ---------- máquinas e pessoas ---------- */
  const TR = makeTrucks(ctx, K, site);
  const crew = makeCrew(L, Mt, root, 10);
  const arrows = makeArrows(ctx, root);
  // trajetos (portão do fundo → borda direita da cava)
  const PP = K.path([[0, -44], [0, -31], [8, -25.6], [19, -23.2], [23.8, -16], [24, -4], [24, 9]]);
  const PA = K.path([[0, -44], [0, -31], [8, -25.6], [18, -23.2], [23.6, -16], [24, -9], [24, -3.62]]);
  const PB = K.path([[0, -44], [0, -31], [8, -25.6], [18, -23.6], [26, -18], [27.3, -10], [27.3, -3.62]]);
  const S1 = K.path([[27.3, -3.62], [27.3, -6.5], [27.3, -9.5]]), S2 = K.path([[27.3, -9.5], [25.6, -7], [24.2, -5], [24, -3.62]]);
  const segP = [{ p: PP, u0: 0, u1: 1, a: 0.35, b: 1.0 }, { p: PP, u0: 1, u1: 0, a: 3.6, b: 4.0 }];
  const segA = [{ p: PA, u0: 0, u1: 1, a: 0.55, b: 1.25, rev: true }, { p: PA, u0: 1, u1: 0, a: 2.5, b: 2.68, rev: true }];
  const segB = [{ p: PB, u0: 0, u1: 1, a: 0.75, b: 1.5, rev: true }, { p: S1, u0: 0, u1: 1, a: 2.5, b: 2.56 }, { p: S2, u0: 0, u1: 1, a: 2.6, b: 2.7, rev: true }, { p: PA, u0: 1, u1: 0, a: 3.05, b: 3.5, rev: true }];
  const segC = [{ p: PB, u0: 0, u1: 1, a: 2.62, b: 3.0, rev: true }, { p: PB, u0: 1, u1: 0, a: 3.55, b: 3.95, rev: true }];

  function layers(pr) {
    // camadas em vaivém: 0 e 2 da esquerda para a direita, 1 da direita para a esquerda (a bomba não "salta")
    return LW.map(([a, b], i) => { const p = lin(a, b, pr), dir = i % 2 ? -1 : 1; return { p, dir, xf: dir > 0 ? R.x0 + (R.x1 - R.x0) * p : R.x1 - (R.x1 - R.x0) * p, y0: R.bot + i * LH, y1: R.bot + (i + 1) * LH }; });
  }

  function update(t, S) {
    const B = S.build;
    /* lastro */
    lean.visible = B.raftLean > 0; leanWet.visible = B.raftLean > 0 && B.raftLean < 1 && B.raftBot < 0.15;
    const ls = Math.max(0.02, ss(B.raftLean)); lean.scale.y = ls; leanWet.scale.y = ls * 1.002;
    lean.visible = lean.visible && !leanWet.visible;
    /* armaduras */
    const fr = reb.update(S);
    /* fôrmas */
    forms.visible = B.raftBot > 0.86 && B.raftCure < 0.85;
    /* concreto */
    const pr = B.raftPour, Ls = layers(pr), done = B.raftCure >= 0.5 || (B.raftPour >= 1 && B.raftCure > 0.5);
    const showLayers = pr > 0 && !done;
    body.visible = wedge.visible = showLayers;
    if (showLayers) {
      Ls.forEach((ly, i) => {
        if (ly.p <= 0) { body.setMatrixAt(i, ZERO); wedge.setMatrixAt(i, ZERO); return; }
        const hh = LH - 0.005 * (2 - i), fwd = ly.dir > 0, wl = Math.min(2.2, fwd ? R.x1 - ly.xf : ly.xf - R.x0);
        const x0 = fwd ? R.x0 : ly.xf, len = Math.max(0.01, fwd ? ly.xf - R.x0 : R.x1 - ly.xf);
        _M.compose(new THREE.Vector3(x0, ly.y0, R.z0), new THREE.Quaternion(), new THREE.Vector3(len, hh, ZF - R.z0)); body.setMatrixAt(i, _M);
        if (wl > 0.02) {
          if (fwd) _M.compose(new THREE.Vector3(ly.xf, ly.y0, R.z0), new THREE.Quaternion(), new THREE.Vector3(wl, hh, ZF - R.z0));
          else _M.compose(new THREE.Vector3(ly.xf, ly.y0, ZF), qFlip, new THREE.Vector3(wl, hh, ZF - R.z0));
          wedge.setMatrixAt(i, _M);
        } else wedge.setMatrixAt(i, ZERO);
      });
      body.instanceMatrix.needsUpdate = wedge.instanceMatrix.needsUpdate = true;
    }
    cured.visible = done;
    // durante "o radier distribui" o concreto escurece um pouco para as setas lerem melhor
    cured.material.color.copy(curedC).lerp(darkC, 0.55 * S.dist.a);
    film.visible = B.raftCure > 0 && B.basement < 0.05;
    film.material.opacity = 0.42 * ss(B.raftCure / 0.15) * (1 - 0.6 * ss((B.raftCure - 0.5) / 0.5));
    // mantas: desenrolam na cura (0.3..0.95); recolhidas quando começa o subsolo
    const bOn = B.raftCure > 0.3 && B.basement < 0.12;
    blanket.visible = rolls.visible = bOn;
    if (bOn) {
      for (let i = 0; i < NB; i++) {
        const f = ss(lin(0.3 + i * 0.02, 0.62 + i * 0.018, B.raftCure)) * (1 - ss(lin(0.0 + (NB - i) * 0.004, 0.06 + (NB - i) * 0.0035, B.basement)));
        const len = Math.max(0.01, (ZF - R.z0 - 0.1) * f), x = R.x0 + bw * (i + 0.5);
        _M.compose(new THREE.Vector3(x, R.top + 0.045, R.z0 + 0.05 + len / 2), new THREE.Quaternion(), new THREE.Vector3(1, 1, len)); blanket.setMatrixAt(i, _M);
        const rs = 1 - 0.55 * f;
        _M.compose(new THREE.Vector3(x, R.top + 0.22 * rs + 0.02, R.z0 + 0.05 + len), new THREE.Quaternion(), new THREE.Vector3(1, rs, rs)); rolls.setMatrixAt(i, _M);
      }
      blanket.instanceMatrix.needsUpdate = rolls.instanceMatrix.needsUpdate = true;
    }

    /* veículos: relógio do radier r (0..4) */
    const r = B.raftTop + B.raftStart + B.raftPour + B.raftCure;
    const onP = r > 0.35 && r < 4.0;
    TR.pumpVisible(onP);
    let hoseEnd = null, act = null;
    for (let i = Ls.length - 1; i >= 0; i--) if (Ls[i].p > 0 && (Ls[i].p < 1 || i === Ls.length - 1)) { act = { ...Ls[i], i }; break; }
    if (!act) act = { ...Ls[0], i: 0, xf: R.x0 };
    const zt = Math.max(R.z0 + 1.5, Math.min(ZF - 1.2, 0.5 + 13.5 * Math.sin(t * 0.7)));
    const tx = Math.max(R.x0 + 0.8, Math.min(R.x1 - 0.8, act.xf - 0.8 * act.dir)), target = [tx, act.y1 + 0.25, zt];
    if (onP) {
      const d = K.drive(segP, r); TR.pump.position.set(d.x, 0, d.z); TR.pump.rotation.y = d.yaw;
      const out = r < 3 ? lin(1.0, 1.4, r) : 1 - lin(3.45, 3.6, r), unf = r < 3 ? lin(1.3, 2.08, r) : 1 - lin(3.0, 3.45, r);
      hoseEnd = TR.posePump(out, unf, target, t);
      TR.pumpWheels(d.dist, true);
    } else TR.pumpWheels(0, false);
    const pourK = onP && r > 2.04 && r < 2.98 ? ss((r - 2.04) / 0.03) * ss((2.98 - r) / 0.03) : 0;
    TR.hoseStream(hoseEnd, act.y1 - 0.3, pourK, t);
    const mix = (segs, a0, b0, pa, pb) => { const on = r > a0 && r < b0, d = on ? K.drive(segs, r) : {}; const pour = r > pa && r < pb ? 1 : 0; return { ...d, on, pour, drum: pour ? -t * 3.2 : t * 1.4 }; };
    TR.poseMixer(0, mix(segA, 0.55, 2.68, 2.05, 2.5), t);
    TR.poseMixer(1, mix(segB, 0.75, 3.5, 2.72, 3.0), t);
    TR.poseMixer(2, mix(segC, 2.62, 3.95, 9, 9), t);
    TR.done();

    /* operários (frentes de serviço) */
    const W = [], yLean = R.bot - 0.02 + 0.0, yBot = reb.Y.bz + 0.06, yTop = reb.Y.tz + 0.06;
    let vibOn = false, scr = false;
    if (B.raftLean > 0 && B.raftLean < 1) {
      for (const [x, z] of [[-11, 6], [-3, 9], [5, 7]]) W.push({ x: x + Math.sin(t * 1.3 + x) * 0.6, y: R.lean + leanH * ss(B.raftLean), z, h: Math.PI, pose: 'bend' });
    } else if (B.raftBot > 0 && B.raftBot < 1) {
      if (B.raftBot < 0.45) for (const x of [-13, -5, 3, 11]) W.push({ x, y: yLean, z: fr.bx + 0.7, h: Math.PI, pose: 'bend' });
      else if (B.raftBot < 0.86) for (const z of [-12, -3, 5, 12]) W.push({ x: fr.bz + 0.7, y: yBot, z, h: -Math.PI / 2, pose: 'bend' });
      else Lo.PILE.list.filter((p, i) => i % 9 === Math.floor(t * 2) % 9).slice(0, 4).forEach((p) => W.push({ x: p.x + 1.5, y: yBot, z: p.z + 0.8, h: -2.2, pose: 'crouch' }));
    } else if (B.raftTop > 0 && B.raftTop < 1) {
      if (B.raftTop < 0.24) { const c = fr.ch; W.push({ x: c[0] + 0.9, y: yBot, z: c[1] + 0.6, h: -2.4, pose: 'crouch' }, { x: c[0] - 2.2, y: yBot, z: c[1] - 0.5, h: 2.2, pose: 'bend' }); }
      else if (B.raftTop < 0.6) for (const x of [-12, -4, 4, 12]) W.push({ x, y: yBot, z: fr.tx + 0.8, h: Math.PI, pose: 'stand' });
      else for (const z of [-12, -3, 5, 12]) W.push({ x: fr.tz + 0.7, y: yTop, z, h: -Math.PI / 2, pose: 'bend' });
    } else if (B.raftStart > 0 && B.raftStart < 1) {
      const c = fr.col, q = fr.core;
      if (c) W.push({ x: c[0] + 1.1, y: yTop, z: c[1] + 0.9, h: -2.4, pose: 'crouch' }, { x: c[0] - 1.2, y: yTop, z: c[1] + 0.8, h: 2.4, pose: 'stand' });
      if (q && B.raftStart > 0.1) W.push({ x: q[0] * 1.18, y: yTop, z: q[1] * 1.18, h: Math.atan2(-q[0], -q[1]), pose: 'bend' });
      W.push({ x: 15.5, y: yTop, z: 12.5, h: -0.8, pose: 'stand' });
    } else if (pr > 0 && pr < 1) {
      vibOn = true;
      const xv = Math.max(R.x0 + 1, Math.min(R.x1 - 1, act.xf - 2.4 * act.dir));
      [zt - 6.5, zt + 6.5, zt - 13].forEach((z, k) => { const zc = Math.max(R.z0 + 1, Math.min(ZF - 1.0, z)); W.push({ x: xv - k * 1.2 * act.dir, y: yTop, z: zc, h: act.dir * Math.PI / 2, pose: 'vibr', ph: k * 2 }); });
      if (hoseEnd) W.push({ x: target[0] - 1.1 * act.dir, y: yTop, z: target[2] + 0.4, h: act.dir * Math.PI / 2, pose: 'guide' });
      if (Ls[2].p > 0.12) { scr = true; const xs = Ls[2].xf - 4 + Math.sin(t * 2.4) * 0.4; W.push({ x: xs - 0.6, y: R.top, z: -4.3, h: Math.PI / 2, pose: 'bend' }, { x: xs - 0.6, y: R.top, z: 4.3, h: Math.PI / 2, pose: 'bend' }); screed.position.set(xs + 0.25, R.top + 0.1, 0); }
    } else if (B.raftCure > 0 && B.raftCure < 1) {
      W.push({ x: 9, y: R.top, z: 9, h: -0.6, pose: 'stand' });
      const k = Math.floor(lin(0.3, 0.95, B.raftCure) * NB * 0.999), f = lin(0.3, 0.62, B.raftCure);
      W.push({ x: R.x0 + bw * (Math.min(NB - 1, k) + 0.5), y: R.top + 0.05, z: R.z0 + 1 + (ZF - R.z0 - 2) * f, h: Math.PI, pose: 'pull' });
      W.push({ x: -10, y: R.top, z: 12, h: 0.4, pose: 'stand' });
    }
    crew.update(W, t);
    screed.visible = scr;
    // vibradores: com os 3 primeiros operários da concretagem
    for (let k = 0; k < 3; k++) {
      if (!vibOn || !W[k]) { vib.set(k, ZERO); continue; }
      const w = W[k]; _M.compose(new THREE.Vector3(w.x, w.y, w.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), w.h - Math.PI / 2), new THREE.Vector3(1, 1, 1));
      _M.multiply(new THREE.Matrix4().makeTranslation(Math.sin(t * 40 + k) * 0.015, 0, 0)); vib.set(k, _M);
    }
    vib.done();
    /* setas de distribuição */
    arrows.update(t, S);
  }
  return { update(t, S, cam) { update(t, S); } };
}
