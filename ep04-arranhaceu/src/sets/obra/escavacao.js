// MÓDULO ESCAVAÇÃO — parede diafragma, tirantes, escavação da cava com escavadeiras e caminhões, rampa provisória,
// poeira e central de fluido estabilizante (que também abastece as estacas). Contrato em docs/MODULOS.md.
//
// Tempo → tela (tempo da história st; derivado de S.build.*):
//   27,9–29,25  chegam (time-lapse) a central de fluido (3 módulos num caminhão poliguindaste), os 3 guindastes de
//               esteira com clamshell (A esquerda, B direita, C fundo) e as 2 escavadeiras
//   dwall 0..1  (28,9–30,4) parede diafragma painel a painel: mureta-guia → clamshell escavando sob fluido → gaiola →
//               concreto submerso pela tremonha → viga de coroamento. Painel herói = L0 (parede esquerda, na face):
//               vala em corte com fluido translúcido, caçamba descendo, gaiola descida pelo guindaste A, 2 tremonhas,
//               concreto subindo e expulsando o fluido. Os outros 18 painéis em time-lapse (3 guindastes andando).
//   excav 0..1  (29,6–31,9) 2 escavadeiras: E1 escava e joga no monte, E2 carrega os basculantes; 4 viagens de caminhão
//               (portão do fundo → manobra → ré pela rampa → carregado → sobe a rampa → rua de trás); poeira; rampa
//               junto à parede direita, escavada junto com a cava; tirantes surgindo linha a linha (−3, −7, −11 m).
//   31,7–32,35  escavadeiras e último caminhão sobem a rampa e saem (rampa livre para a perfuratriz a partir de 32,35)
//   47,6–51,0   rampa removida: E1 desce, escava a rampa de baixo para cima carregando um basculante, termina por cima
//   47,6        mangotes recolhidos; 48–59,8 guindastes saem andando (C, B, A) e a central sai em 3 viagens do poliguindaste
//   presente    só a parede diafragma (com coroamento, tirantes e a seção armada na face) permanece.
import { makeKit } from './escavacao/kit.js';
import { makeMachines } from './escavacao/machines.js';
import { makeDwall } from './escavacao/dwall.js';
import { makePlant } from './escavacao/plant.js';

export function create(ctx) {
  const { L, THREE, scene, Lo, St, Mt, shared } = ctx;
  const PI = Math.PI, ZF = Lo.ZF;
  const K = makeKit(L, Mt, shared), MC = makeMachines(L, K, Mt);
  const root = new THREE.Group(); root.name = 'escavacao'; scene.add(root);
  const lin = (a, b, x) => Math.min(1, Math.max(0, (x - a) / (b - a)));
  const io = L.ease.io, ss = L.sstep, fract = L.fract;
  const DW = makeDwall(ctx, K); root.add(DW.root);
  const PL = makePlant(ctx, K); root.add(PL.root);
  shared.slurryHose = { ...PL.hoseP };          // ponto do mangote de alimentação na borda da cava (estacas emenda aqui)
  shared.slurryReturn = { ...PL.retP };         // mangote de retorno (fluido expulso pelo concreto volta à central)
  const XI = DW.XI, ZI = DW.ZI, DEPTH = -Lo.PIT.bottom;
  const layerCol = (y) => Lo.layerAt(Math.min(-0.01, y)).color;

  /* ======================= RAMPA (junto à parede direita) ======================= */
  const RX0 = XI - 8.0, RFOOT = 10.0, RK = DEPTH / (RFOOT - ZI);      // borda esquerda do topo, pé (z) na cota final, inclinação
  const ramp = (() => {
    const NZ = 44, NR = 7;                                            // seções ao longo de z; pontos por seção
    const nV = (NZ - 1) * (NR - 1) * 6;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nV * 3), 3));
    const m = new THREE.Mesh(g, Mt.soil('#ffffff', { m: { vertexColors: true, side: THREE.DoubleSide }, key: 'rampVC' }));
    m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    return { m, NZ, NR };
  })();
  root.add(ramp.m);
  /** superfície da rampa em z (antes de clampar ao fundo), com frente de remoção zEnd (talude 1:1) */
  const rampTop = (z, zEnd) => { const y = -RK * (z - ZI); return z <= zEnd ? y : -RK * (zEnd - ZI) - (z - zEnd) * 1.0; };
  const C1 = new THREE.Color(), C2 = new THREE.Color(), CT = new THREE.Color('#6f5f4c');
  function updRamp(fl, zEnd, xr) {
    const { m, NZ, NR } = ramp;
    const zMax = Math.min(ZF - 0.2, (() => { let z = ZI; for (; z < ZF; z += 0.1) if (rampTop(z, zEnd) <= fl) break; return z; })());
    m.visible = fl < -0.15 && zMax > ZI + 0.3;
    if (!m.visible) return;
    const P = m.geometry.attributes.position.array, Cc = m.geometry.attributes.color.array;
    const sec = (i) => {
      const z = ZI + (zMax - ZI) * (i / (NZ - 1)), ys = Math.max(fl, rampTop(z, zEnd)), h = ys - fl, pts = [];
      pts.push([XI - 0.02, fl - 0.05, z], [XI - 0.02, ys, z]);                                  // contra a parede, topo direito
      for (let k = 0; k < NR - 2; k++) { const u = k / (NR - 3); pts.push([RX0 - u * h * 0.55, ys - u * h - (k === NR - 3 ? 0.05 : 0), z]); }  // topo esquerdo → talude
      return pts;
    };
    let v = 0;
    const push = (p, top) => { P[v * 3] = p[0]; P[v * 3 + 1] = p[1]; P[v * 3 + 2] = p[2]; if (top) C1.copy(CT); else C1.set(layerCol(p[1])); Cc[v * 3] = C1.r; Cc[v * 3 + 1] = C1.g; Cc[v * 3 + 2] = C1.b; v++; };
    let prev = sec(0);
    for (let i = 1; i < NZ; i++) {
      const cur = sec(i);
      for (let k = 0; k < NR - 1; k++) {
        const top = k === 1, a = prev[k], b = prev[k + 1], c = cur[k + 1], d = cur[k];
        push(a, top); push(d, top); push(c, top); push(a, top); push(c, top); push(b, top);
      }
      prev = cur;
    }
    m.geometry.attributes.position.needsUpdate = true; m.geometry.attributes.color.needsUpdate = true;
    m.geometry.computeVertexNormals();
    if (xr !== undefined) Mt.xray(m.material, xr);
  }
  void C2;
  /** cota do chão onde um veículo está (cava, rampa, topo) */
  function groundY(x, z, fl, zEnd, rampOn) {
    if (x > -XI && x < XI && z > ZI && z < ZF) {
      let y = fl;
      if (rampOn && x > RX0 - 1.0) y = Math.max(y, rampTop(z, zEnd));
      return y;
    }
    return 0;
  }

  /* ======================= GUINDASTES COM CLAMSHELL ======================= */
  const CR = 4.6;                                   // alcance da roldana até o eixo da parede
  const cranes = ['A', 'B', 'C'].map((id) => {
    const c = MC.grabCrane(), g = MC.grab();
    root.add(c.root, g.root);
    const cab = [0, 1, 2].map((i) => { const m = new THREE.Mesh(K.unitCyl, i === 2 ? K.MAT.hoseOr : K.MAT.cable); m.castShadow = i < 2; root.add(m); return m; });
    const heap = L.lathe([[1.7, 0], [1.3, 0.38], [0.6, 0.85], [0.001, 1.0]], Mt.soil('#5d6a63', { m: { flatShading: true } }), 12); root.add(heap);
    const hook = L.box(0.5, 0.7, 0.4, K.MAT.yellow, 0, 0, 0); root.add(hook);
    const ps = DW.panels.filter((p) => p.crane === id);
    const stops = ps.map((p) => ({ p, d0: p.dig[0], d1: p.hero ? p.pour[1] : p.dig[1], pos: p.c }));
    return { id, c, g, cab, heap, hook, ps, stops, phase: id === 'A' ? 0 : id === 'B' ? 0.53 : 1.07 };
  });
  const [CA, CB, CC] = cranes;
  // eixo fixo e orientação de trabalho de cada guindaste
  CA.fixed = -DW.XC - CR; CB.fixed = DW.XC + CR; CC.fixed = DW.ZC - CR;
  CA.workHead = -PI / 2; CB.workHead = -PI / 2; CC.workHead = 0;
  CA.base = 0; CB.base = PI; CC.base = -PI / 2;                   // slew com a lança apontando para a parede
  CA.dump = 1.0; CB.dump = -1.0; CC.dump = 1.0;                    // giro relativo para despejar (para fora da cava)
  const at = (cr, along) => (cr.id === 'C' ? [along, cr.fixed] : [cr.fixed, along]);
  // rotas de chegada (pela rua de trás e portão) e de saída
  const R = K.route;
  CA.arr = [28.3, 28.93]; CB.arr = [28.0, 28.75]; CC.arr = [28.15, 28.92];
  CA.ex = [55.2, 57.0]; CB.ex = [51.0, 53.0]; CC.ex = [48.0, 50.0];
  const pA0 = at(CA, Math.min(ZF - 3.15, CA.stops[0].pos)), pB0 = at(CB, Math.min(ZF - 3.15, CB.stops[0].pos)), pC0 = at(CC, CC.stops[0].pos);
  const pA1 = at(CA, CA.stops[CA.stops.length - 1].pos), pB1 = at(CB, CB.stops[CB.stops.length - 1].pos), pC1 = at(CC, CC.stops[CC.stops.length - 1].pos);
  CA.rIn = R([{ pts: [[-70, -36], [-4, -36], [0, -32], [-1.5, -28], [-6, -26.6], [-21, -26.6], [-22.5, -25.6], [CA.fixed, -23], [CA.fixed, -10], pA0] }]);
  CB.rIn = R([{ pts: [[70, -36], [4, -36], [0, -32], [1.5, -28], [6, -26.6], [21, -26.4], [CB.fixed, -23], [CB.fixed, -10], pB0] }]);
  CC.rIn = R([{ pts: [[70, -37.5], [4, -37.5], [0, -34], [0, -31], [1.5, -28.2], [6, -CC.fixed * 0 - 25.4], pC0] }]);
  CC.rOut = R([{ pts: [pC1, [-6, -25.4], [-1.5, -27], [0, -31], [0, -34], [-4, -37.5], [-70, -37.5]] }]);
  CA.rOut = R([{ pts: [pA1, [CA.fixed, -24], [-22, -26.6], [-6, -26.6], [-1.5, -28], [0, -31], [0, -34], [-4, -37.5], [-70, -37.5]] }]);
  CB.rOut = R([{ pts: [pB1, [CB.fixed, -23], [21, -26.2], [6, -26.6], [1.5, -28], [0, -31], [0, -34], [4, -37.5], [70, -37.5]] }]);
  const TG = 1.5;                                                 // ciclo da caçamba (time-lapse)
  const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _t = new THREE.Vector3();
  const cl = (cr, pos) => (cr.id === 'C' ? pos : Math.min(ZF - 3.15, pos));
  /** posição ao longo da parede em d (parado durante a escavação do painel, andando entre painéis) */
  function alongAt(cr, d) {
    const S = cr.stops;
    if (d <= S[0].d1) return { pos: cl(cr, S[0].pos), stop: S[0] };
    for (let i = 0; i < S.length - 1; i++) {
      if (d <= S[i + 1].d0) { const k = io(lin(S[i].d1, S[i + 1].d0, d)); return { pos: cl(cr, S[i].pos + (S[i + 1].pos - S[i].pos) * k), stop: null }; }
      if (d <= S[i + 1].d1) return { pos: cl(cr, S[i + 1].pos), stop: S[i + 1] };
    }
    return { pos: cl(cr, S[S.length - 1].pos), stop: null };
  }
  const dustEm = [];
  function updCrane(cr, t, S, st) {
    const d = S.build.dwall, c = cr.c, g = cr.g;
    const on = st >= cr.arr[0] && st < cr.ex[1];
    c.root.visible = g.root.visible = on; cr.cab.forEach((m) => { m.visible = on; }); cr.heap.visible = false; cr.hook.visible = false;
    if (!on) return;
    let x, z, head, travel, slewW, working = null;
    const kin = lin(cr.arr[0], cr.arr[1], st), kout = lin(cr.ex[0], cr.ex[1], st);
    if (kin < 1) { const s = io(kin) * cr.rIn.len, p = cr.rIn.at(s); x = p.x; z = p.z; head = p.head; travel = s; slewW = head; }
    else if (kout > 0) {
      const s = io(kout) * cr.rOut.len, p = cr.rOut.at(s); x = p.x; z = p.z; head = p.head; travel = s + 200;
      slewW = cr.base + (head - cr.base) * ss(0, 0.25, kout);
    } else {
      const a = alongAt(cr, d); [x, z] = at(cr, a.pos); head = cr.workHead; travel = a.pos * (cr.id === 'C' ? 1 : -1) + 100;
      slewW = cr.base; working = a.stop;
    }
    c.root.position.set(x, 0, z); c.root.rotation.y = head; c.setTracks(travel);
    // ---- caçamba / gaiola ----
    let gx, gz, gy = 2.4, open = 0, load = 0, slew = slewW, R0 = CR, hang = 'grab';
    const p = working && working.p, ps = p && p.ps;
    if (p && ps && ps.qd > 0 && ps.qd < 1) {
      // escavando: ciclo da caçamba (desce aberta → fecha no fundo → sobe cheia → gira → despeja → volta)
      const cyc = (t + cr.phase) / TG, f = fract(cyc), bite = [-1.6, 0, 1.6][Math.floor(cyc) % 3] * (p.len > 5 ? 1 : 0.8);
      const [ax, az] = p.wall === 'B' ? [p.c + bite, DW.ZC] : [p.wall === 'L' ? -DW.XC : DW.XC, p.c + bite];
      const bottom = DW.YTOP - ps.depth;
      const yDown = bottom + 0.85, yUp = 2.3;
      let swing = 0;
      if (f < 0.28) { gy = yUp + (yDown - yUp) * L.ease.in(f / 0.28); open = 1; }
      else if (f < 0.36) { gy = yDown; open = 1 - (f - 0.28) / 0.08; load = 1 - open; }
      else if (f < 0.62) { gy = yDown + (yUp - yDown) * L.ease.out((f - 0.36) / 0.26); load = 1; }
      else if (f < 0.74) { swing = io((f - 0.62) / 0.12); load = 1; }
      else if (f < 0.82) { swing = 1; open = (f - 0.74) / 0.08; load = 1 - open; }
      else { swing = 1 - io((f - 0.82) / 0.18); open = 1; }
      const baseAng = Math.atan2(-(az - z), ax - x), rr = Math.hypot(ax - x, az - z);
      slew = baseAng + cr.dump * swing; R0 = rr;
      gx = x + Math.cos(slew) * rr; gz = z - Math.sin(slew) * rr;
      // monte de solo da vala ao lado do guindaste
      const hx = x + Math.cos(baseAng + cr.dump) * rr, hz = z - Math.sin(baseAng + cr.dump) * rr;
      cr.heap.visible = true; cr.heap.position.set(hx, 0, hz); cr.heap.material.color.set(layerCol(bottom + 0.5)); const hk = 0.45 + 0.55 * ps.qd; cr.heap.scale.set(hk, hk, hk);
      if (f > 0.72 && f < 0.95) dustEm.push({ x: hx, y: 0.6, z: hz, r: 1.4 });
      g.dirtM.color.set(layerCol(bottom + 0.5));
    } else {
      // em trânsito ou parado: caçamba pendurada sob a roldana, fechada
      const sw = slew; gx = x + Math.cos(sw) * R0; gz = z - Math.sin(sw) * R0;
    }
    // herói: gaiola e concretagem com o guindaste A
    if (cr.id === 'A' && working && working.p.hero) {
      const hp = working.p.ps;
      if (hp.qd >= 1) {
        hang = hp.qc < 1 ? 'cage' : 'hook';
        gx = -DW.XC; gz = working.p.c; slew = Math.atan2(-(gz - z), gx - x); R0 = Math.hypot(gx - x, gz - z);
      }
    }
    c.upper.rotation.y = slew - head;
    const phi = c.phiFor(R0); c.setBoom(phi);
    c.root.updateMatrixWorld(true);
    c.tipLocal(phi, _t); c.upper.localToWorld(_t);
    // caçamba: pendurada (ou estacionada no chão quando o guindaste trabalha com a gaiola)
    if (hang === 'grab') { g.root.position.set(gx, gy, gz); g.root.rotation.y = p && p.wall === 'B' ? PI / 2 : 0; g.set(open, load); }
    else { g.root.position.set(-22.2, 0.85, working.p.c - 3.2); g.root.rotation.y = 0; g.set(0, 0); }
    // cabos: 2 de aço + mangueira hidráulica do clamshell
    const topY = hang === 'grab' ? gy + 4.9 : hang === 'cage' ? DW.YB + 0.15 + (1 - io(working.p.ps.qc)) * ((DW.YCUT - DW.YB) + 1.1) + (DW.YCUT - DW.YB) + 1.0 : 3.2;
    const hx = hang === 'grab' ? gx : -DW.XC, hz = hang === 'grab' ? gz : working.p.c;
    if (hang !== 'grab') { cr.hook.visible = true; cr.hook.position.set(hx, topY + 0.45, hz); }
    [-0.12, 0.12, 0.3].forEach((o, i) => {
      const m = cr.cab[i]; m.visible = !(i === 2 && hang !== 'grab');
      _v.set(_t.x + o * 0.4, _t.y, _t.z); _w.set(hx + o * (i === 2 ? 1 : 0.6), topY + (i === 2 ? -0.2 : 0.1), hz);
      if (i === 2) { _v.set(_t.x, _t.y - 0.3, _t.z + 0.3); }
      K.placeRod(m, _v, _w, i === 2 ? 0.05 : 0.03);
    });
  }

  /* ======================= ESCAVADEIRAS ======================= */
  const E1 = MC.excavator(), E2 = MC.excavator({ paint: K.MAT.yellow2 });
  root.add(E1.root, E2.root);
  [E1, E2].forEach((e) => { e.root.rotation.order = 'YZX'; });
  const E1p = { x: -9, z: 4 }, E2p = { x: 2.5, z: 7.5 }, PILE = { x: -3.4, z: 10.6 }, SPOT = { x: 8.5, z: 13.0 };
  const exitPath = (from) => R([{ pts: [from, [from[0] + 6, 8.4], [12.5, 8.6], [15, 5], [15, -10], [15, -18.5], [14, -23.5], [9, -27], [2, -28.4], [0, -31], [0, -34], [3, -37.2], [70, -37.5]] }]);
  E1.rIn = R([{ pts: [[-70, -35.5], [-6, -35.5], [-1, -33], [0, -29], [-1, -24], [-6, -12], [E1p.x, -3], [E1p.x, E1p.z]] }]);
  E2.rIn = R([{ pts: [[-70, -35.5], [-6, -35.5], [-1, -33], [0, -29], [1.5, -22], [E2p.x, -6], [E2p.x, E2p.z]] }]);
  E1.rOut = exitPath([E1p.x, E1p.z]); E2.rOut = exitPath([E2p.x, E2p.z]);
  E1.arr = [28.3, 28.75]; E2.arr = [28.45, 28.9]; E1.ex = [31.85, 32.35]; E2.ex = [31.7, 32.2];
  // remoção da rampa (47,6–51): E1 desce a rampa e a escava de baixo para cima
  E1.rIn2 = R([{ pts: [[-70, -35.5], [-6, -35.5], [-1, -33], [0, -29.5], [4, -27.5], [11, -25.5], [15, -21.5], [15, -18.5], [15, 0], [15, 6.6]] }]);
  E1.rUp2 = R([{ pts: [[15, -14.9], [15, -18.0], [15, -22.4]] }]);
  E1.rOut2 = R([{ pts: [[15, -22.4], [13, -25.5], [6, -27], [1, -28.6], [0, -32], [2.5, -36.5], [70, -37.5]] }]);
  const RM = { arr: [47.6, 48.2], p: [48.3, 50.1], out: [50.3, 51.0] };
  /** pose de trabalho (dig → monte / caminhão) com ciclo em t */
  function excCycle(e, t, ph, pos, y, digT, dumpT, period, depthHere) {
    const f = fract((t + ph) / period);
    const aDig = Math.atan2(-(digT.z - pos.z), digT.x - pos.x), aDump = Math.atan2(-(dumpT.z - pos.z), dumpT.x - pos.x);
    let da = aDump - aDig; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI;
    const rDig = Math.hypot(digT.x - pos.x, digT.z - pos.z), rDump = Math.hypot(dumpT.x - pos.x, dumpT.z - pos.z);
    let slew, r, h, bk, load = 0, dust = 0;
    if (f < 0.28) { const k = f / 0.28; slew = aDig; r = rDig + 1.2 - 2.6 * k; h = -0.35 - depthHere - 0.25 * Math.sin(PI * k); bk = -2.0 - 1.5 * k; load = k; }
    else if (f < 0.5) { const k = io((f - 0.28) / 0.22); slew = aDig + da * k; r = rDig - 1.4 + (rDump - rDig + 1.4) * k; h = -0.35 - depthHere + (dumpT.h + 0.35 + depthHere) * Math.sin(PI / 2 * k); bk = -3.5 + 0.2 * k; load = 1; }
    else if (f < 0.62) { const k = (f - 0.5) / 0.12; slew = aDig + da; r = rDump; h = dumpT.h; bk = -3.3 + 2.6 * k; load = 1 - k; dust = 1; }
    else { const k = io((f - 0.62) / 0.38); slew = aDig + da * (1 - k); r = rDump + (rDig + 1.2 - rDump) * k; h = dumpT.h + (-0.35 - depthHere - dumpT.h) * k; bk = -0.7 - 1.3 * k; }
    e.pose({ slew: slew - e.root.rotation.y, p: [r, h - 1.07], bucket: bk, load });
    if (dust) dustEm.push({ x: dumpT.x, y: y + dumpT.h - 0.5, z: dumpT.z, r: 1.6 });
  }
  function placeVeh(o, x, z, head, fl, zEnd, rampOn, half = 2.4) {
    const cx = Math.cos(head), cz = -Math.sin(head);
    const yf = groundY(x + cx * half, z + cz * half, fl, zEnd, rampOn), yb = groundY(x - cx * half, z - cz * half, fl, zEnd, rampOn);
    o.position.set(x, (yf + yb) / 2, z); o.rotation.set(0, head, Math.atan2(yf - yb, 2 * half));
    return (yf + yb) / 2;
  }
  function updExc(t, S, st, fl, zEnd, rampOn) {
    const ex = S.build.excav;
    [E1, E2].forEach((e, i) => {
      const pos = i ? E2p : E1p;
      const inA = lin(e.arr[0], e.arr[1], st), out = lin(e.ex[0], e.ex[1], st);
      let on = st >= e.arr[0] && st < e.ex[1];
      // segunda vida de E1: remoção da rampa
      const rm = i === 0 && st >= RM.arr[0] && st < RM.out[1];
      e.root.visible = on || rm;
      if (!e.root.visible) return;
      if (rm) { updRampExc(e, t, st, fl, zEnd); return; }
      if (inA < 1) { const s = io(inA) * e.rIn.len, p = e.rIn.at(s); placeVeh(e.root, p.x, p.z, p.head, fl, zEnd, rampOn); e.setTracks(s); e.pose({ p: [4.2, 0.4 - 1.07], bucket: -1.6 }); return; }
      if (out > 0) { const s = io(out) * e.rOut.len, p = e.rOut.at(s); placeVeh(e.root, p.x, p.z, p.head, fl, zEnd, rampOn); e.setTracks(s + 300); e.pose({ slew: 0, p: [4.0, 0.6 - 1.07], bucket: -1.6 }); return; }
      // trabalhando no fundo da cava
      const head = i ? 0.3 : -0.4;
      placeVeh(e.root, pos.x, pos.z, head, fl, zEnd, rampOn); e.setTracks(0);
      if (ex <= 0) { e.pose({ slew: 0, p: [4.2, 0.2 - 1.07], bucket: -1.6 }); return; }
      if (i === 0) excCycle(e, t, 0.0, pos, fl, { x: -15, z: 1 }, { x: PILE.x, z: PILE.z, h: 2.8 }, 2.2, 0.0);
      else excCycle(e, t, 0.9, pos, fl, { x: PILE.x + 0.6, z: PILE.z - 0.3 }, { x: SPOT.x - 1.2, z: SPOT.z, h: 4.4 }, 2.2, -0.6);
    });
  }
  const trucks = [MC.dumpTruck(), MC.dumpTruck({ cab: K.MAT.red, body: K.MAT.yellow2 }), MC.dumpTruck({ cab: K.MAT.blue }), MC.dumpTruck({ cab: K.MAT.white, body: K.MAT.grey })];
  trucks.forEach((tk) => { tk.root.rotation.order = 'YZX'; root.add(tk.root); });
  // viagens: portão → manobra → ré pela rampa até o ponto de carga → carregado → sobe → rua de trás
  const tIn = R([{ pts: [[-70, -35.5], [-6, -35.5], [-1.2, -33.5], [0, -30], [1.2, -27.4], [5, -24.7], [10, -24.6], [14, -26.6]] },
    { rev: true, pts: [[14, -26.6], [13.5, -24.6], [15, -21.4], [15, -18.5], [15, 4], [14.6, 9.0], [12.6, 12.2], [SPOT.x, SPOT.z]] }]);
  const tOut = R([{ pts: [[SPOT.x, SPOT.z], [12.5, 12.6], [15, 9.0], [15, -18.5], [14.5, -23], [10, -27.6], [3, -28.6], [0.3, -31], [0.8, -35], [4, -39.2], [70, -39.2]] }]);
  const TRIPS = [29.35, 29.85, 30.35, 30.85].map((s0, i) => ({ s0, tk: trucks[i], din: 0.55, dw: 0.35, dout: 0.55 }));
  const fwdLen = tIn.parts[0].len;
  function updTrucks(t, S, st, fl, zEnd, rampOn) {
    trucks.forEach((tk) => { tk.root.visible = false; });
    for (const tr of TRIPS) {
      const k = st - tr.s0, tot = tr.din + tr.dw + tr.dout;
      if (k < 0 || k > tot) continue;
      const tk = tr.tk; tk.root.visible = true;
      // cor da carga = camada no fundo da cava quando o caminhão foi carregado
      const yLoad = -DEPTH * St.builds(tr.s0 + tr.din + tr.dw * 0.5).excav;
      tk.loadM.color.set(layerCol(yLoad - 0.6));
      let p, s, ld = 0;
      if (k < tr.din) {
        const u = k / tr.din, uf = fwdLen / tIn.len;          // pára no fim do trecho de frente e engata a ré
        s = u < uf * 1.15 ? io(Math.min(1, u / (uf * 1.15))) * fwdLen : fwdLen + io((u - uf * 1.15) / (1 - uf * 1.15)) * (tIn.len - fwdLen);
        p = tIn.at(s);
      } else if (k < tr.din + tr.dw) { s = tIn.len; p = tIn.at(s); ld = (k - tr.din) / tr.dw; }
      else { const u = io((k - tr.din - tr.dw) / tr.dout); s = tIn.len + u * tOut.len; p = tOut.at(u * tOut.len); ld = 1; }
      placeVeh(tk.root, p.x, p.z, p.head, fl, zEnd, rampOn, 2.8);
      tk.set(s * (p.rev ? -1 : 1), ld);
      if (k > tr.din + tr.dw * 0.5 && fl < -0.5 && Math.abs(p.x - 15) < 1 && p.z > ZI && p.z < 9) dustEm.push({ x: p.x - Math.cos(p.head) * 3.5, y: groundY(p.x, p.z, fl, zEnd, rampOn) + 0.6, z: p.z + Math.sin(p.head) * 3.5, r: 1.2 });
    }
  }
  // monte de repasse (E1 → E2) e caminhão da remoção da rampa
  const pileM = Mt.soil('#7b6a58', { m: { flatShading: true } });
  const pile = L.lathe([[3.0, 0], [2.2, 0.75], [1.0, 1.6], [0.001, 1.9]], pileM, 14); root.add(pile);
  const TR = trucks[0];
  const trIn2 = R([{ pts: [[-70, -35.5], [-6, -35.5], [-1.2, -33.5], [0, -30], [1.2, -27.4], [5, -24.7], [10, -24.6], [14, -26.6]] }, { rev: true, pts: [[14, -26.6], [13.5, -24.6], [15, -21.4], [15, -18.5], [15, -1.5]] }]);
  const trTop2 = R([{ pts: [[15, -23.5], [14.3, -25.6], [11.5, -27.0], [7.5, -27.0]] }]);
  const trOut2 = R([{ pts: [[7.5, -27.0], [3, -27.6], [0.5, -30], [0, -33], [-4, -35.5], [-70, -35.5]] }]);
  function updRampExc(e, t, st, fl, zEnd) {
    const ka = lin(RM.arr[0], RM.arr[1], st), p = lin(RM.p[0], RM.p[1], st), ko = lin(RM.out[0], RM.out[1], st);
    const zE = 10 + (ZI - 10) * p;
    if (ka < 1) { const s = io(ka) * E1.rIn2.len, q = E1.rIn2.at(s); placeVeh(e.root, q.x, q.z, q.head, fl, zEnd, true); e.setTracks(s); e.pose({ slew: 0, p: [4.2, 0.4 - 1.07], bucket: -1.6 }); return; }
    if (ko > 0) { const s = io(ko) * E1.rOut2.len, q = E1.rOut2.at(s); placeVeh(e.root, q.x, q.z, q.head, fl, zEnd, true); e.setTracks(s + 500); e.pose({ slew: 0, p: [4.0, 0.6 - 1.07], bucket: -1.6 }); return; }
    let x = 15, z, head = -PI / 2;     // virada para +z (descendo a rampa)
    if (zE >= -11.5) z = zE - 3.4;
    else { const k = io(lin(0.742, 0.82, p)); z = -14.9 + (-22.4 + 14.9) * k; }
    const y = placeVeh(e.root, x, z, head, fl, zEnd, true); e.setTracks(z);
    // escava a frente da rampa e joga no caminhão (atrás, morro acima, ou no topo)
    const tz = truckRampZ(p), tTop = p >= 0.742;
    const dumpT = tTop ? { x: 8.6, z: -27.0, h: 4.1 - y } : { x: 15, z: tz + 1.0, h: groundY(15, tz, fl, zEnd, true) + 4.0 - y };
    excCycle(e, t, 0.3, { x, z }, y, { x: 15, z: zE + 0.5 }, dumpT, 2.0, Math.max(0, y - Math.max(fl, rampTop(zE + 0.5, zEnd))));
  }
  const truckRampZ = (p) => { const zE = 10 + (ZI - 10) * p; return Math.min(-1.5, zE - 3.4 - 8.6); };
  function updRampTruck(t, st, fl, zEnd) {
    const ka = lin(RM.arr[0] + 0.15, RM.arr[1] + 0.1, st), p = lin(RM.p[0], RM.p[1], st), ko = lin(RM.out[0] - 0.2, RM.out[1] - 0.2, st);
    if (st < RM.arr[0] + 0.15 || ko >= 1) return;
    TR.root.visible = true; TR.loadM.color.set(layerCol(-6));
    let q, s, ld = Math.min(1, p * 1.25);
    if (ka < 1) { s = io(ka) * trIn2.len; q = trIn2.at(s); ld = 0; }
    else if (ko > 0) { s = io(ko) * trOut2.len; q = trOut2.at(s); ld = 1; s += 900; }
    else if (p < 0.742) { const z = truckRampZ(p); q = { x: 15, z, head: PI / 2 }; s = z; }
    else { const k = io(lin(0.742, 0.79, p)); s = k * trTop2.len; q = trTop2.at(s); s += 700; }
    placeVeh(TR.root, q.x, q.z, q.head, fl, zEnd, true, 2.8); TR.set(s, ld);
  }

  /* ======================= CENTRAL: chegada e saída dos módulos (poliguindaste) ======================= */
  const HT = MC.hookTruck(); HT.root.rotation.order = 'YZX'; root.add(HT.root);
  const carrier = new THREE.Object3D(); HT.root.add(carrier);
  const PX = -28.75;
  const U = PL.units.map((u, i) => {
    const z0 = u.home.z - u.len / 2, zStop = z0 - 4.75;
    const rin = R([{ pts: [[-70, -35.5], [-6, -35.5], [-1.2, -33.5], [0, -30], [-2, -27.6], [-10, -26.6], [-20, -26.6], [-25.5, -27.4], [-27.2, -28.9]] },
      { rev: true, pts: [[-27.2, -28.9], [-28.2, -27.2], [PX, -25.2], [PX, zStop]] }]);
    const rout = R([{ pts: [[PX, zStop], [PX, -25.8], [-27.4, -28.4], [-24, -28.9], [-10, -28.5], [-2, -29], [0, -31], [0.8, -35], [4, -39.2], [70, -39.2]] }]);
    return { ...u, i, rin, rout, zStop, deliver: [[27.9, 28.35], [28.35, 28.8], [28.8, 29.25]][2 - i], pick: [[52.4, 55.0], [55.0, 57.4], [57.4, 59.8]][i] };
  });
  const M4 = new THREE.Matrix4();
  function unitOnTruck(u, k) {
    // k 0 = no chão (casa), 1 = sobre o quadro do caminhão. O quadro bascula, o módulo é puxado pela ponta.
    const tilt = 0.5 * Math.sin(PI * k);
    HT.set(0, tilt);
    const xs = -4.75 - u.len / 2, xe = -4.4 + u.len / 2 + 0.3, kk = io(k);
    carrier.position.set(xs + (xe - xs) * kk, 1.36 * Math.min(1, k * 1.6), 0);
    carrier.rotation.set(0, 0, tilt * (k < 1 ? 1 : 0)); carrier.rotateY(-PI / 2);
    HT.root.updateMatrixWorld(true);
    M4.copy(carrier.matrixWorld); M4.decompose(u.root.position, u.root.quaternion, u.root.scale);
  }
  function updPlant(t, S, st) {
    // módulos em casa por padrão; visíveis do fim da entrega até o fim da retirada
    HT.root.visible = false;
    let anyOn = false;
    for (const u of U) {
      const vis = st >= u.deliver[0] && st < u.pick[1];
      u.root.visible = vis; anyOn ||= vis;
      if (!vis) continue;
      u.root.position.copy(u.home); u.root.quaternion.identity(); u.root.scale.set(1, 1, 1);
      const del = lin(u.deliver[0], u.deliver[1], st), pk = lin(u.pick[0], u.pick[1], st);
      const mode = del < 1 ? 'del' : pk > 0 ? 'pick' : null;
      if (!mode) continue;
      const q = mode === 'del' ? del : pk;
      HT.root.visible = true;
      let s, P, k;
      if (q < 0.4) { const v = q / 0.4, uf = U[0].rin.parts[0].len / u.rin.len; s = v < uf ? io(v / uf) * u.rin.parts[0].len : u.rin.parts[0].len + io((v - uf) / (1 - uf)) * (u.rin.len - u.rin.parts[0].len); P = u.rin.at(s); k = mode === 'del' ? 1 : 0; }
      else if (q < 0.65) { s = u.rin.len; P = u.rin.at(s); const v = (q - 0.4) / 0.25; k = mode === 'del' ? 1 - v : v; }
      else { const v = io((q - 0.65) / 0.35); s = u.rin.len + v * u.rout.len; P = u.rout.at(v * u.rout.len); k = mode === 'del' ? 0 : 1; }
      HT.root.position.set(P.x, 0, P.z); HT.root.rotation.set(0, P.head, 0); HT.set(s * (P.rev ? -1 : 1), 0);
      if (k > 0) unitOnTruck(u, k); else HT.set(s, 0);
      if (mode === 'del' && q < 0.4) unitOnTruck(u, 1);
      if (mode === 'pick' && q >= 0.65) unitOnTruck(u, 1);
    }
    PL.sand.visible = anyOn && st >= 29.0 && st < U[2].pick[0] + 0.6;
    const sk = 0.5 + 0.5 * lin(29.0, 47.6, st); PL.sand.scale.set(sk, sk, sk);
    // mangotes: até o painel herói durante a parede diafragma; até a borda da cava de 30,4 a 47,6
    const d = S.build.dwall;
    PL.heroHose.visible = st >= 29.0 && d > 0 && d < DW.H.pour[1];
    const hoseOn = d >= 1 && st < 47.8;
    PL.supply.visible = PL.ret.visible = hoseOn; PL.conns.forEach((c) => { c.visible = hoseOn; });
    PL.animate(t, st > 28.9 && st < 47.6);
  }

  /* ======================= POEIRA ======================= */
  const dust = Mt.dust(root, { n: 150, color: '#b49b78', size: 2.9, rise: 3.6, opacity: 0.5 });

  return {
    update(t, S, cam) {
      const st = S.st, b = S.build;
      dustEm.length = 0;
      const fl = -DEPTH * b.excav;
      const zEnd = 10 + (ZI - 10) * lin(RM.p[0], RM.p[1], st);
      const rampOn = b.excav > 0 && lin(RM.p[0], RM.p[1], st) < 1;
      DW.update(t, S);
      // rampa (some com o raio-x do solo para revelar as estacas)
      if (rampOn) updRamp(fl, zEnd, S.xray); else ramp.m.visible = false;
      cranes.forEach((cr) => updCrane(cr, t, S, st));
      TR.root.visible = false;
      updExc(t, S, st, fl, zEnd, rampOn);
      updTrucks(t, S, st, fl, zEnd, rampOn);
      if (st >= RM.arr[0] && st < RM.out[1]) updRampTruck(t, st, fl, zEnd);
      // monte de repasse
      const pk = b.excav > 0 && b.excav < 1 ? Math.sin(PI * Math.min(1, b.excav * 1.15)) : 0;
      pile.visible = pk > 0.03 && st < 32.0;
      if (pile.visible) { pile.position.set(PILE.x, fl, PILE.z); pile.scale.set(0.6 + 0.4 * pk, 0.3 + 0.7 * pk, 0.6 + 0.4 * pk); pileM.color.set(layerCol(fl - 0.6)); }
      updPlant(t, S, st);
      // poeira (escavadeiras, caçambas, caminhões na rampa); mais forte no fundo de areia
      const amt = (b.excav > 0 && b.excav < 1 ? 1 : 0) + (b.dwall > 0 && b.dwall < 1 ? 0.6 : 0) + (st > RM.p[0] && st < RM.p[1] ? 0.8 : 0);
      dust.update(t, cam, dustEm, Math.min(1, amt));
    }
  };
}
