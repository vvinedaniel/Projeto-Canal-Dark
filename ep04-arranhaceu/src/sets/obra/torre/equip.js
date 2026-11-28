// torre — equipamentos de estrutura: FÔRMA TREPANTE amarela do núcleo (plataformas em 3 níveis, painéis, telas,
// cilindros de escalada, armadura de espera), LANÇA DE DISTRIBUIÇÃO de concreto no topo, BOMBA ESTACIONÁRIA com tubulação
// subindo pelo núcleo, ELEVADOR DE CREMALHEIRA na fachada direita.
import { Merge, T } from './kit.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lin = (a, b, x) => clamp01((x - a) / (b - a));
const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

export function buildEquipment(ctx, root, sceneRoot, M, st) {
  const { THREE, Lo, L, St } = ctx, TW = Lo.TOWER, LY = Lo.levelY, D = new THREE.Object3D();

  /* ================= fôrma trepante (sistema autotrepante) ================= */
  const form = new THREE.Group(); root.add(form);
  const lower = new THREE.Group(), upper = new THREE.Group(); form.add(lower, upper);
  // painéis de fôrma do segmento (escala y = altura do segmento): externos e internos, com travessas metálicas
  const pn = new Merge(), pw = new Merge();
  for (const [o, i] of [[6.12, 0.1], [5.28, -0.1]]) {
    pn.bounds(-o, o, 0, 1, o - 0.06, o + 0.06); pn.bounds(-o, o, 0, 1, -o - 0.06, -o + 0.06);
    pn.bounds(o - 0.06, o + 0.06, 0, 1, -o, o); pn.bounds(-o - 0.06, -o + 0.06, 0, 1, -o, o);
    for (const y of [0.15, 0.5, 0.85]) { const q = o + i; pw.bounds(-q, q, y - 0.03, y + 0.03, q - 0.08, q + 0.08); pw.bounds(-q, q, y - 0.03, y + 0.03, -q - 0.08, -q + 0.08); pw.bounds(q - 0.08, q + 0.08, y - 0.03, y + 0.03, -q, q); pw.bounds(-q - 0.08, -q + 0.08, y - 0.03, y + 0.03, -q, q); }
  }
  const panels = new THREE.Group(); panels.add(L.mesh(pn.geometry(), M.ply), L.mesh(pw.geometry(), M.steelDark)); lower.add(panels);
  // plataformas (anel de 6,2 a 8,4): grade metálica; níveis relativos: topo do painel (upper), -0,3 (trabalho) e -3,3 (acabamento)
  const ring = (m, y, r0 = 6.2, r1 = 8.4, th = 0.12) => { m.bounds(-r1, r1, y - th, y, r0, r1); m.bounds(-r1, r1, y - th, y, -r1, -r0); m.bounds(r0, r1, y - th, y, -r0, r0); m.bounds(-r1, -r0, y - th, y, -r0, r0); };
  const dkL = new Merge(); ring(dkL, -0.3); ring(dkL, -3.3, 6.2, 7.6); const dkU = new Merge(); ring(dkU, 0.25, 5.5, 8.4);
  // plataforma interna (poço) no topo
  dkU.bounds(-5.2, 5.2, 0.13, 0.25, -5.2, 5.2);
  const deckL = L.mesh(dkL.geometry(), M.grating), deckU = L.mesh(dkU.geometry(), M.grating); lower.add(deckL); upper.add(deckU);
  // estrutura: montantes verticais (do nível de acabamento ao guarda-corpo do topo) + consoles; fixos ao "lower" com altura via escala
  const posts = []; for (let v = -8.3; v <= 8.31; v += 2.075) for (const [x, z] of [[v, 8.35], [v, -8.35], [8.35, v], [-8.35, v]]) posts.push([x, z]);
  const pg = new Merge(); pg.box(0.16, 1, 0.16, 0, 0.5, 0);
  const postIM = new THREE.InstancedMesh(pg.geometry(), M.yellow, posts.length); lower.add(postIM);
  // revestimento amarelo (telas metálicas) da faixa superior + tela aberta embaixo
  const cl = new Merge(), C = 8.46;
  for (const [w, x, z, ry] of [[16.92, 0, C, 0], [16.92, 0, -C, Math.PI], [16.92, C, 0, Math.PI / 2], [16.92, -C, 0, -Math.PI / 2]]) {
    cl.add(new THREE.BoxGeometry(w, 1, 0.05), T(x, 0.5, z, 0, ry, 0));
  }
  const clad = L.mesh(cl.geometry(), M.yellow); lower.add(clad);
  const rib = new Merge();
  for (let v = -8.2; v <= 8.21; v += 0.82) for (const [x, z] of [[v, C + 0.05], [v, -C - 0.05], [C + 0.05, v], [-C - 0.05, v]]) rib.box(0.08, 1, 0.08, x, 0.5, z);
  for (const y of [0.04, 0.96]) for (const s of [-1, 1]) { rib.box(17.1, 0.1, 0.1, 0, y, s * (C + 0.06)); rib.box(0.1, 0.1, 17.1, s * (C + 0.06), y, 0); }
  const ribs = L.mesh(rib.geometry(), M.yellowDark); lower.add(ribs);
  // faixa de advertência e guarda-corpo do nível de acabamento
  const lr = new Merge(); for (const y of [-3.3 + 0.55, -3.3 + 1.1]) for (const s of [-1, 1]) { lr.box(15.3, 0.05, 0.05, 0, y, s * 7.65); lr.box(0.05, 0.05, 15.3, s * 7.65, y, 0); }
  for (let v = -7.6; v <= 7.61; v += 1.9) for (const [x, z] of [[v, 7.65], [v, -7.65], [7.65, v], [-7.65, v]]) lr.box(0.05, 1.15, 0.05, x, -3.3 + 0.575, z);
  // cilindros hidráulicos de escalada e consoles
  for (const [x, z] of [[-4, 6.5], [4, 6.5], [-4, -6.5], [4, -6.5], [6.5, -4], [6.5, 4], [-6.5, -4], [-6.5, 4]]) { lr.cyl(0.11, 0.11, 2.6, x, -1.8, z, 10); lr.box(0.5, 0.3, 0.9, x, -3.1, z); }
  const lowRail = L.mesh(lr.geometry(), M.yellow); lower.add(lowRail);
  // armadura de espera do núcleo (barras verticais nas paredes) — escala y
  const bars = []; for (let v = -5.6; v <= 5.61; v += 0.4) for (const s of [-1, 1]) { bars.push([v, s * 5.72]); bars.push([s * 5.72, v]); }
  for (let v = -5.2; v <= 5.21; v += 0.5) { bars.push([0, v]); if (v > 0.2) bars.push([v, 0]); }
  const barIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), M.rebar, bars.length); barIM.frustumCulled = false; lower.add(barIM);
  barIM.castShadow = false;
  // concreto fresco no topo do segmento recém-concretado
  const wetTop = L.mesh(new THREE.BoxGeometry(12.04, 0.05, 12.04), M.wet); lower.add(wetTop); wetTop.castShadow = false;
  for (const o of [panels, deckL, deckU, clad]) o.traverse((m) => (m.userData.cast = true));

  /* ================= lança de distribuição (no deck superior da fôrma) ================= */
  const boom = new THREE.Group(); upper.add(boom); boom.position.set(-7.3, 0.25, -3);
  const bm = new Merge(), bmS = new Merge();
  bm.cyl(0.35, 0.45, 3.2, 0, 1.6, 0, 12); bm.box(1.4, 0.25, 1.4, 0, 0.12, 0);
  const slew = new THREE.Group(); slew.position.y = 3.2; boom.add(slew);
  const s1 = new Merge(); s1.cyl(0.55, 0.55, 0.6, 0, 0.3, 0, 14); s1.box(0.9, 0.8, 0.8, 0, 0.9, 0);
  const A1 = 11, A2 = 9.5;
  s1.bounds(0, A1, 0.95, 1.45, -0.24, 0.24);
  const arm2 = new THREE.Group(); arm2.position.set(A1, 1.2, 0); slew.add(arm2);
  const s2 = new Merge(); s2.bounds(0, A2, -0.2, 0.2, -0.2, 0.2); s2.cyl(0.3, 0.3, 0.5, 0, 0, 0, 12, Math.PI / 2, 0, 0);
  const sp1 = new Merge(); sp1.cyl(0.08, 0.08, A1, A1 / 2, 1.58, 0, 8, 0, 0, Math.PI / 2); sp1.cyl(0.08, 0.08, 1.8, 0.6, 0.9, 0.35, 8);   // tubo de concreto
  sp1.bar([1.0, 0.9, 0.3], [4.2, 1.3, 0.3], 0.14, true);    // cilindro hidráulico
  const sp2 = new Merge(); sp2.cyl(0.075, 0.075, A2, A2 / 2, 0.28, 0, 8, 0, 0, Math.PI / 2);
  slew.add(L.mesh(s1.geometry(), M.red), L.mesh(sp1.geometry(), M.steel));
  arm2.add(L.mesh(s2.geometry(), M.red), L.mesh(sp2.geometry(), M.steel));
  boom.add(L.mesh(bm.geometry(), M.steelDark)); void bmS;
  // mangote na ponta (pendurado): cilindro de altura variável
  const hose = L.mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8), M.rubber); hose.geometry.translate(0, -0.5, 0); root.add(hose);
  L.shadows(boom);

  /* ================= bomba estacionária + tubulação ================= */
  const P = Lo.SITE.statPump, pump = new THREE.Group(); pump.position.set(P.x, 0, P.z); sceneRoot.add(pump);
  {
    const pB = new Merge(), pS = new Merge(), pR = new Merge(), pC = new Merge();
    pS.bounds(-3.4, 3.2, 0.75, 0.95, -0.55, 0.55);                                          // chassi
    pB.add(new THREE.BoxGeometry(3.4, 1.6, 2.1), T(-0.9, 1.75, 0));                          // carenagem do motor
    pB.add(new THREE.BoxGeometry(1.3, 0.9, 2.1), T(1.4, 1.4, 0));                            // caixa hidráulica
    for (let i = 0; i < 9; i++) pS.box(0.04, 0.9, 0.02, -2.3 + i * 0.32, 1.85, 1.06);        // venezianas
    pS.add(new THREE.CylinderGeometry(0.7, 0.35, 0.9, 16), T(2.65, 1.75, 0));               // funil (tremonha) traseiro
    pS.bounds(2.1, 3.2, 0.95, 1.3, -0.55, 0.55);
    pC.cyl(0.13, 0.13, 2.6, 0.9, 1.25, 0.35, 12, 0, 0, Math.PI / 2); pC.cyl(0.13, 0.13, 2.6, 0.9, 1.25, -0.35, 12, 0, 0, Math.PI / 2);   // cilindros de bombeamento
    for (const s of [-1, 1]) { pR.cyl(0.45, 0.45, 0.32, -0.4, 0.45, s * 1.0, 18, Math.PI / 2, 0, 0); pS.bounds(-2.2, 1.4, 0.85, 1.0, s * 0.95 - 0.08, s * 0.95 + 0.08); }
    for (const [x, s] of [[-3.0, 1], [-3.0, -1], [2.0, 1], [2.0, -1]]) { pS.bar([x, 0.9, s * 0.5], [x, 0.9, s * 1.7], 0.14); pS.bar([x, 0.9, s * 1.7], [x, 0.08, s * 1.7], 0.12); pS.box(0.4, 0.06, 0.4, x, 0.03, s * 1.7); }
    pS.bar([-3.4, 0.9, 0], [-4.6, 0.7, 0], 0.12);                                            // engate
    const meshes = [L.mesh(pB.geometry(), M.pumpPaint), L.mesh(pS.geometry(), M.steelDark), L.mesh(pR.geometry(), M.rubber), L.mesh(pC.geometry(), M.chrome)];
    meshes.forEach((m) => { pump.add(m); m.userData.cast = true; });
  }
  // tubulação: saída da bomba → ao longo do chão até o núcleo → sobe pela face oeste do núcleo
  const RX = -6.65, RZ = -3;
  const pipeG = new Merge();
  const path = [[P.x + 3.2, 1.25, P.z], [P.x + 4.2, 0.45, P.z], [-21.5, 0.45, P.z], [-21.5, 0.45, RZ], [RX, 0.45, RZ]];
  for (let i = 0; i < path.length - 1; i++) pipeG.bar(path[i], path[i + 1], 0.25, true);
  for (let i = 1; i < path.length; i++) pipeG.add(new THREE.SphereGeometry(0.2, 10, 8), T(...path[i]));
  for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], n = Math.floor(Math.hypot(b[0] - a[0], b[2] - a[2]) / 3); for (let k = 1; k < n; k++) { const u = k / n; pipeG.box(0.3, 0.45, 0.3, a[0] + (b[0] - a[0]) * u, 0.22, a[2] + (b[2] - a[2]) * u); } }
  const pipe = L.mesh(pipeG.geometry(), M.pipe); root.add(pipe);
  const riser = L.mesh(new THREE.CylinderGeometry(0.125, 0.125, 1, 10), M.pipe); riser.geometry.translate(0, 0.5, 0); riser.position.set(RX, 0.45, RZ); root.add(riser);
  const clampIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.18, 0.4), M.steelDark, 48); clampIM.frustumCulled = false; root.add(clampIM);

  /* ================= elevador de cremalheira (fachada direita) ================= */
  const HQ = Lo.SITE.hoist, hoist = new THREE.Group(); hoist.position.set(HQ.x + 0.15, 0, HQ.z); sceneRoot.add(hoist);
  const hs = new Merge(), a = 0.33;
  for (const [x, z] of [[-a, -a], [a, -a], [a, a], [-a, a]]) hs.cyl(0.04, 0.04, 1.5, x, 0.75, z, 6);
  for (const [p, q] of [[[-a, 0, -a], [a, 1.5, -a]], [[a, 0, a], [-a, 1.5, a]], [[-a, 0, a], [-a, 1.5, -a]], [[a, 0, -a], [a, 1.5, a]]]) hs.bar(p, q, 0.04, true);
  for (const s of [-1, 1]) { hs.box(0.7, 0.04, 0.04, 0, 0.02, s * a); hs.box(0.04, 0.04, 0.7, s * a, 0.02, 0); }
  hs.box(0.06, 1.5, 0.12, a + 0.08, 0.75, 0);                                                // cremalheira
  const hosts = 110, mastIM = new THREE.InstancedMesh(hs.geometry(), M.hoistGrey, hosts); mastIM.frustumCulled = false; hoist.add(mastIM); mastIM.castShadow = true;
  const hTie = new Merge(); hTie.bar([-a, 0.7, -a], [-1.0, 0.7, -1.2], 0.08); hTie.bar([-a, 0.7, a], [-1.0, 0.7, 1.2], 0.08); hTie.box(0.1, 0.3, 2.6, -1.0, 0.7, 0);
  const tieIM = new THREE.InstancedMesh(hTie.geometry(), M.hoistGrey, 20); tieIM.frustumCulled = false; hoist.add(tieIM);
  const cage = new THREE.Group(); hoist.add(cage);
  { const cb = new Merge(), cm = new Merge(), x0 = 0.5, x1 = 2.1, z0 = -1.6, z1 = 1.6, h = 2.5;
    cb.bounds(x0, x1, 0, 0.12, z0, z1); cb.bounds(x0, x1, h - 0.08, h, z0, z1);
    for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) cb.box(0.08, h, 0.08, x, h / 2, z);
    cb.bounds(x0, x1, 1.05, 1.15, z0, z0 + 0.06); cb.bounds(x0, x1, 1.05, 1.15, z1 - 0.06, z1); cb.bounds(x1 - 0.06, x1, 1.05, 1.15, z0, z1);
    cb.bounds(0.36, 0.5, 0.2, 2.3, -0.4, 0.4);                                              // carro-guia na cremalheira
    cm.bounds(x0, x1, 0.12, 1.05, z0 - 0.01, z0 + 0.02); cm.bounds(x0, x1, 0.12, 1.05, z1 - 0.02, z1 + 0.01); cm.bounds(x1 - 0.02, x1 + 0.01, 0.12, 1.05, z0, z1);
    cm.bounds(x0 + 0.1, x1 - 0.1, h, h + 0.5, -0.5, 0.5);                                   // caixa do motor no teto
    cage.add(L.mesh(cb.geometry(), M.hoistGrey), L.mesh(cm.geometry(), M.pumpPaint));
  }
  const hBase = L.mesh(new THREE.BoxGeometry(3.4, 1.1, 4.0), M.hoistGrey); hBase.position.set(1.2, 0.55, 0); hoist.add(hBase); L.shadows(hBase);
  // gradil da base (cerca)
  const fence = new Merge(); for (const [p, q] of [[[-0.2, 0, -2.4], [3.2, 0, -2.4]], [[3.2, 0, -2.4], [3.2, 0, 2.4]], [[-0.2, 0, 2.4], [3.2, 0, 2.4]]]) { fence.bar([p[0], 2, p[2]], [q[0], 2, q[2]], 0.05); fence.bar([p[0], 1, p[2]], [q[0], 1, q[2]], 0.05); fence.bar([p[0], 0, p[2]], [p[0], 2, p[2]], 0.05); }
  hoist.add(L.mesh(fence.geometry(), M.pumpPaint));

  const setI = (im, i, x, y, z, sx = 1, sy = 1, sz = 1) => { D.position.set(x, y, z); D.rotation.set(0, 0, 0); D.scale.set(sx, sy, sz); D.updateMatrix(); im.setMatrixAt(i, D.matrix); };

  return {
    /** informação para a grua (alvo do balde no núcleo) */
    formTop: 0,
    update(t, S) {
      const B = S.build, cn = B.core, kN = Math.floor(cn + 1e-6), fN = cn - kN;
      const F = B.floors, kS = Math.floor(F + 1e-6), fr = F - kS;
      /* ---- fôrma trepante ---- */
      const formOn = cn > 0.2 && B.crown < 0.35, formIn = lin(0.2, 0.55, cn);
      form.visible = formOn;
      let yb = 0, hS = 3.5;
      if (formOn) {
        const kA = Math.max(1, kN), climb = kN >= 1 ? io(lin(0.04, 0.34, fN)) : 1;
        const segNext = Math.min(41, kN + 1);
        const yPrev = st.coreY(kA - 1), yCur = st.coreY(kN);
        yb = kN >= 1 ? yPrev + (yCur - yPrev) * climb : 0;
        hS = st.coreY(segNext) - st.coreY(segNext - 1);
        if (kN >= 41) { yb = st.coreY(40); hS = st.coreY(41) - st.coreY(40); }
        const hide = lin(0, 0.35, B.crown);          // desmontagem no coroamento: desce e some
        form.position.y = yb - hide * 4 + (1 - io(formIn)) * 9; form.scale.setScalar(1);
        panels.scale.y = hS + 0.3; clad.position.y = -1.2; clad.scale.y = hS + 2.9; ribs.position.y = clad.position.y; ribs.scale.y = clad.scale.y;
        postIM.position.y = -3.5; postIM.scale.y = 1; postIM.count = posts.length; posts.forEach(([x, z], i) => setI(postIM, i, x, 0, z, 1, hS + 4.9, 1));
        upper.position.y = hS + 0.3;
        // armadura de espera: aparece entre 0,34 e 0,7 da fase; some quando o segmento é concretado
        const pb = lin(0.34, 0.68, fN), hb = kN >= 41 ? 0 : pb * (hS + 1.1);
        barIM.visible = hb > 0.05; if (barIM.visible) bars.forEach(([x, z], i) => setI(barIM, i, x, hb / 2, z, 1, hb, 1));
        barIM.position.y = kN >= 1 ? (yCur - yb) : 0;
        wetTop.visible = kN >= 1 && fN < 0.25; wetTop.position.y = (yCur - yb) + 0.03;
        this.formTop = yb + hS + 0.3 + 0.25;
      }
      /* ---- lança de distribuição: segue a frente de concreto da laje em obra; mangote até a laje ---- */
      const pourK = lin(0.6, 0.97, fr), pouring = formOn && kS < 40 && pourK > 0 && pourK < 1;
      boom.visible = formOn; hose.visible = formOn;
      if (formOn) {
        const bx = -7.3, bz = -3, reach = A1 + A2 * Math.cos(0.55);
        let psi;
        if (pouring) { const xf = -15 + 30 * pourK; psi = Math.acos(Math.max(-1, Math.min(1, (xf - bx) / reach))) * (0.55 + 0.45 * Math.sin(t * 0.5)); void bz; }
        else psi = 0.6 * Math.sin(t * 0.21) + (fN > 0.68 ? -2.4 : 0.4);    // sobre o núcleo quando concreta o núcleo
        slew.rotation.y = -psi; slew.rotation.z = 0.12; arm2.rotation.z = -0.55 - 0.08 * Math.sin(t * 0.6);
        // ponta do braço em coordenadas do mundo
        boom.updateMatrixWorld(true);
        const tip = new THREE.Vector3(A2, 0.28, 0); arm2.localToWorld(tip); root.worldToLocal(tip);
        const yTarget = pouring ? Lo.levelY(kS + 1) + 0.6 : tip.y - 1.6;
        hose.position.copy(tip); hose.scale.y = Math.max(0.5, tip.y - yTarget);
      }
      /* ---- bomba e tubulação (do fim do subsolo até o acabamento) ---- */
      const pumpOn = B.basement > 0.9 && B.finish < 0.05 && B.crown < 0.98;
      pump.visible = pipe.visible = riser.visible = clampIM.visible = pumpOn;
      if (pumpOn) {
        const top = formOn ? this.formTop + 3.2 - 1 : Lo.levelY(Math.max(0, kS)) + 1;
        riser.scale.y = Math.max(0.5, top - 0.45); let n = 0;
        for (let y = 3; y < top - 1 && n < 48; y += 3.5) setI(clampIM, n++, RX, y, RZ);
        clampIM.count = n;
        pump.children[3].position.x = 0.15 * Math.sin(t * 5.2);                         // pistões trabalhando
      }
      /* ---- elevador de cremalheira ---- */
      const hoistOn = kS >= 3 && S.st < 94.4;   // integrador: retirado antes do recalque (95 s)
      hoist.visible = hoistOn;
      if (hoistOn) {
        const shrink = lin(92.6, 94.4, S.st), Hh = Math.max(3, (Lo.levelY(Math.min(40, kS)) + 4) * (1 - shrink));
        const n = Math.min(hosts, Math.ceil(Hh / 1.5)); mastIM.count = n;
        for (let i = 0; i < n; i++) setI(mastIM, i, St.swayDx(S, i * 1.5), i * 1.5, 0);
        let m = 0; for (let y = 9; y < Hh - 2 && m < 20; y += 10.5) setI(tieIM, m++, St.swayDx(S, y), y, 0); tieIM.count = m;
        const ph = (t * 0.07) % 1, up = ph < 0.5 ? io(ph * 2) : io(2 - ph * 2), yc = 0.2 + up * Math.max(0, Hh - 4);
        cage.position.set(St.swayDx(S, yc), yc, 0); cage.visible = shrink < 0.4;
      }
    }
  };
}
