// módulo SONDAGEM (Ep. 04) — investigação do subsolo antes da obra (docs/MODULOS.md, docs/CIENCIA.md seção 3).
//
// tempo da história (st) → tela
//   13,4–15,2  (sondRig 0–0,45)  caminhão de carroceria entra pelo portão e estaciona ao lado do furo 1; marcações
//                                 (estacas com fita) nos pontos dos furos
//   15,2–17,4  (sondRig 0,45–1)  equipe descarrega o tripé (feixe de tubos), ergue o quadro em A sobre o furo 1 na
//                                 face, a perna traseira desliza; cabrestante, corda, martelo, 1ª haste e amostrador
//   17,9–21,0  (spt1)            golpes ritmados do martelo de 65 kg (queda de 75 cm, função de t); a cada metro a
//                                 composição desce e ganha uma haste (luva); no corte: furo em meia seção, revestimento
//                                 no topo, hastes e o amostrador bipartido com o solo da camada dentro (time-lapse que
//                                 acelera depois dos primeiros metros)
//   19,6–23,3  (samples)         caixas de amostras enchem divisória por divisória (cor da camada); amostrador aberto
//   21,0–21,9  (rotary)          no topo da rocha (impenetrável à percussão) troca para o barrilete com coroa diamantada:
//                                 a composição gira e o testemunho cinza aparece; caixa de testemunhos
//   21,4–23,3  (spt23)           2º tripé, time-lapse: furo 2, desmonta, furo 3, volta ao caminhão; tampas nos furos
//   25,4–27,8  (profile)         perfil de resistência: barras por metro crescendo à direita do furo 1 na face
//   28,0–29,0  (sondGone)        hastes retiradas, tripé desmontado e carregado, caminhão sai pelo portão (andando)
//   28,6–29,4  (build.clear)     marcações e tampas somem com a limpeza do lote
import { makeKit } from './sondagem/kit.js';
import { makeTripod } from './sondagem/tripod.js';
import { makeTruck } from './sondagem/truck.js';
import { makeHole } from './sondagem/hole.js';
import { makeBench } from './sondagem/bench.js';
import { makeProfile } from './sondagem/profile.js';

export function create(ctx) {
  const { L, THREE, scene, Lo, St, Mt } = ctx;
  const K = makeKit(ctx), PI = Math.PI, ZF = Lo.ZF, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const H1 = Lo.SPT.holes[0], H2 = Lo.SPT.holes[1], H3 = Lo.SPT.holes[2], HX = H1.x;
  const clamp01 = (x) => Math.min(1, Math.max(0, x)), lin = (a, b, x) => clamp01((x - a) / (b - a));
  const ss = (a, b, x) => { const k = lin(a, b, x); return k * k * (3 - 2 * k); };
  const io = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  /* ---------- materiais (todos de materials.js; L.mat só para emissivos/gráfico) ---------- */
  const M = {
    galv: Mt.steel('#aab2b9'), galvDark: Mt.steel('#6e767e'), dark: Mt.steel('#2c3034', { m: { roughness: 0.6, metalness: 0.5 } }),
    pulley: Mt.steel('#58606a'), hammer: Mt.paint('#b8321f'), yellow: Mt.paint('#f0b323'), red: Mt.paint('#c8321e'), blue: Mt.paint('#2b5fa8'),
    cab: Mt.paint('#eef0ee'), orange: Mt.paint('#ee7a1c'), wood: Mt.wood('#9a6b3f'), woodLight: Mt.wood('#c49a64'),
    rubber: Mt.rubber(), rim: Mt.steel('#c9cfd4'), glass: L.mat('#1c2a33', { roughness: 0.08, metalness: 0.6 }), lamp: L.glow('#fff6d8', 0.8),
    ibc: Mt.paint('#e9e7df', { m: { roughness: 0.4, metalness: 0 } }),
    rope: L.mat('#c9b07a', { roughness: 0.9 }),
    holeWall: Mt.soil('#ffffff', { m: { vertexColors: true, side: THREE.DoubleSide, roughness: 1, emissive: '#ffffff', emissiveIntensity: 0.0 }, key: 'hw' }),
    holeBot: Mt.soil('#4a4038'), lip: L.mat('#15110e', { roughness: 1 }),
    casing: Mt.steel('#8a9097', { m: { metalness: 0.35, roughness: 0.5 } }), casingCut: L.mat('#d8dde2', { roughness: 0.3, metalness: 0.6 }),
    rod: Mt.steel('#aab2ba', { m: { metalness: 0.45, roughness: 0.4 } }), rodDark: Mt.steel('#5b6168', { m: { metalness: 0.4 } }), chalk: L.mat('#f4f1e6', { roughness: 0.9 }),
    sampler: Mt.steel('#9aa1a8', { m: { metalness: 0.4, roughness: 0.45 } }), sampleSoil: Mt.soil('#8a5a44', { key: 's1' }), sampleSoil2: Mt.soil('#8a5a44', { key: 's2' }),
    barrel: Mt.steel('#8d949c', { m: { metalness: 0.4, roughness: 0.45 } }), crown: Mt.steel('#c7a64a'), diamond: L.glow('#f2f6ff', 0.6), rockCore: Mt.concrete('#80858b', { key: 'rock' }),
    paper: L.mat('#f2efe6', { roughness: 0.9 }), sampleBox: Mt.soil('#ffffff', { key: 'sb' }), tape: L.mat('#e8392c', { roughness: 0.6 }), cap: Mt.paint('#e07b2a'),
    panel: L.mat('#06121a', { transparent: true, opacity: 0.5, depthWrite: false, roughness: 1 }),
    axis: L.mat('#f4f1e6', { emissive: '#f4f1e6', emissiveIntensity: 0.55 }),
    bar: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.55, emissive: '#ffffff', emissiveIntensity: 0.0 })
  };
  M.holeWall.onBeforeCompile = ((prev) => (sh, r) => { prev(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = vColor * 0.32;'); })(M.holeWall.onBeforeCompile);
  // barras: a cor de instância também alimenta o brilho (leitura sobre a face escura)
  M.bar.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_INSTANCING_COLOR\ntotalEmissiveRadiance = vColor * 0.28;\n#endif'); };

  const root = new THREE.Group(); root.name = 'sondagem'; scene.add(root);
  if (ctx.q?.has('debug')) window.__sond = { root, scene };

  /* ---------- terreno de teste (só quando o módulo terreno não está carregado) ---------- */
  const only = ctx.q?.get('mods');
  if (only && !only.split(',').includes('terreno')) {
    const g = new THREE.Group();
    Lo.LAYERS.forEach((ly) => {
      const h = ly.top - ly.bot, m = Mt.soil(ly.color);
      g.add(L.box(HX - 0.36 - (-70), h, 40, m, (-70 + HX - 0.36) / 2, (ly.top + ly.bot) / 2, ZF - 20));
      g.add(L.box(70 - (HX + 0.36), h, 40, m, (70 + HX + 0.36) / 2, (ly.top + ly.bot) / 2, ZF - 20));
      g.add(L.box(0.72, h, 40 - 0.8, m, HX, (ly.top + ly.bot) / 2, ZF - 20 - 0.4));
    });
    g.add(L.box(140, 0.04, 95, Mt.soil('#6f6250'), 0, 0.0, ZF - 47.5));
    L.shadows(g, false, true); scene.add(g);
  }

  /* ---------- peças ---------- */
  const truck = makeTruck(ctx, K, M); root.add(truck.root);
  const rig1 = makeTripod(ctx, K, M); rig1.root.position.set(HX, 0, ZF); root.add(rig1.root);
  const rig2 = makeTripod(ctx, K, M); root.add(rig2.root);
  const hole = makeHole(ctx, K, M, HX); root.add(hole.root);
  const prof = makeProfile(ctx, K, M, HX);
  const EXTRA = [{ x: 14, z: 8 }, { x: -12, z: -17 }];          // pontos de furo adicionais (marcados; tampados no time-lapse)
  const MARKS = [{ x: HX, z: ZF - 0.3, sx: 1.1, sz: -0.9, noCap: true }, { x: H2.x, z: H2.z }, { x: H3.x, z: H3.z }, ...EXTRA];
  const bench = makeBench(ctx, K, M, { x: -17.6, z: 12.3, marks: MARKS }); root.add(bench.root);

  // feixes de tubos do tripé (transporte) — mesma leitura do tripé deitado
  function bundle() {
    const g = new THREE.Group();
    [[-0.09, 0], [0.09, 0], [0, 0.14]].forEach(([z, y]) => { const c = L.cyl(0.065, 0.065, 5.8, M.galv, 0, y + 0.07, z, 10); c.rotation.z = PI / 2; g.add(c); });
    g.add(L.rbox(0.5, 0.2, 0.42, 0.04, M.dark, 2.9, 0.12, 0));
    [-1.6, 1.2].forEach((x) => g.add(L.box(0.06, 0.32, 0.36, M.tape, x, 0.1, 0)));
    const b = K.bake(g); L.shadows(b); return b;
  }
  const bun1 = bundle(), bun2 = bundle(); root.add(bun1, bun2);
  // cabrestante solto (transporte) = o do tripé é mostrado só montado; aqui uma caixa do mesmo motor
  function winchCrate() { const g = new THREE.Group(); g.add(L.box(1.2, 0.1, 0.7, M.dark, 0, 0.05, 0)); g.add(L.rbox(0.46, 0.4, 0.42, 0.05, M.yellow, -0.25, 0.3, 0)); g.add(L.rbox(0.28, 0.16, 0.3, 0.05, M.red, -0.25, 0.58, 0)); g.add(L.cyl(0.14, 0.14, 0.44, M.galv, 0.35, 0.4, 0, 14)); const b = K.bake(g); L.shadows(b); return b; }
  const crate1 = winchCrate(), crate2 = winchCrate(); root.add(crate1, crate2);

  // cabeça rotativa (ensaio rotativo): motor hidráulico com mandril e mangueira de água/óleo até a unidade
  const rotHead = new THREE.Group(); root.add(rotHead);
  {
    const g = new THREE.Group();
    g.add(L.rbox(0.62, 0.42, 0.5, 0.06, M.yellow, 0, 0.42, -0.35));
    g.add(L.cyl(0.14, 0.14, 0.3, M.dark, 0, 0.15, 0, 14));
    g.add(L.box(0.12, 0.12, 0.5, M.dark, 0, 0.42, -0.1));
    g.add(L.cyl(0.05, 0.05, 0.4, M.galvDark, 0, 0.8, -0.35, 8));
    rotHead.add(K.bake(g));
  }
  const chuck = L.cyl(0.11, 0.11, 0.16, M.rodDark, 0, 0.0, 0, 6); rotHead.add(chuck);
  const hose = L.tube([[0, 0.95, -0.35], [0.5, 1.6, -0.9], [1.6, 0.9, -1.3], [2.3, 0.35, -1.35]], 0.045, M.dark, 32, 8); rotHead.add(hose);
  L.shadows(rotHead);

  /* ---------- equipe ---------- */
  const mkW = (o) => { const w = K.worker({ animated: true, ...o }); root.add(w.root); return w; };
  const wOp = mkW({}), wEng = mkW({ clipboard: true, helmet: '#ffffff' }), wHelp = mkW({ helmet: '#f2c230' }), wB1 = mkW({ helmet: '#f2c230' }), wB2 = mkW({});
  const crew = [wOp, wEng, wHelp, wB1, wB2];

  /* ---------- trajetos do caminhão ---------- */
  const PATH_IN = L.curve([[0, 0, -46], [0, 0, -30], [-1, 0, -17], [-4, 0, -5], [-8, 0, 3.4], [-11.6, 0, 6.5], [-15.6, 0, 7.0]], false, 0.5);
  const PATH_OUT = L.curve([[-15.6, 0, 7.0], [-19.5, 0, 6.6], [-22.5, 0, 2.5], [-21.5, 0, -7], [-14, 0, -17], [-5, 0, -24], [0, 0, -31], [0, 0, -48]], false, 0.5);
  const LIN = PATH_IN.getLength(), LOUT = PATH_OUT.getLength();
  const tp = V(0, 0, 0), tt = V(0, 0, 0);
  function placeTruck(c, u, distBase) {
    c.getPointAt(u, tp); c.getTangentAt(u, tt);
    truck.root.position.copy(tp); truck.root.rotation.y = Math.atan2(-tt.z, tt.x);
    truck.set(distBase);
  }
  const truckLocal = (p) => truck.root.localToWorld(p.clone());

  /* ---------- auxiliares de movimento ---------- */
  const arc = (a, b, k, h = 1.2) => { const p = a.clone().lerp(b, k); p.y += Math.sin(PI * k) * h; return p; };
  /** põe um operário andando de a até b (k 0..1), virado para o destino; em pé no fim olhando para 'face' (ângulo) */
  function walk(w, a, b, k, faceAng, pose = 'stand', poseK = 0) {
    const p = a.clone().lerp(b, k), moving = k > 0.001 && k < 0.999 && a.distanceToSquared(b) > 0.01;
    w.root.position.set(p.x, 0, p.z);
    w.root.rotation.y = moving ? Math.atan2(b.x - a.x, b.z - a.z) : faceAng;
    w.pose(moving ? (pose === 'carry' ? 'carry' : 'stand') : pose, moving ? a.distanceTo(b) * k : null, poseK);
  }

  /* ---------- furo na face: máscara do terreno ---------- */
  const dSPT = (spt1) => { const u = Math.min(1, spt1 / 0.84); return u < 0.5 ? 2.2 * (u / 0.5) : 2.2 + 53.8 * (0.1 * ((u - 0.5) / 0.5) + 0.9 * Math.pow((u - 0.5) / 0.5, 2)); };
  const depthOf = (S) => dSPT(S.sond.spt1) + 5 * S.sond.rotary;
  const holeOn = (S) => S.build.sondRig >= 0.97 && S.build.sondGone < 0.6 && S.st < 60;
  (ctx.shared.faceHoles ||= []).push({ x: HX, y0: -61.2, y1: 0.3, r: 0.36,
    fn: (S) => (holeOn(S) ? { y0: -Math.max(0.3, depthOf(S)) - 0.05, y1: 0.3, r: 0.36 } : null) });
  // pedido ao terreno: mato pisado/baixo nestas áreas enquanto a sondagem trabalha (equipamento e equipe legíveis)
  (ctx.shared.groundPatches ||= []).push({ id: 'sondagem', x: -19.5, z: 10.5, r: 7.5, from: 13.4, to: 29.0 }, { id: 'sond2', x: H2.x, z: H2.z - 1.5, r: 4, from: 21.4, to: 29.0 }, { id: 'sond3', x: H3.x, z: H3.z - 1.5, r: 4, from: 21.4, to: 29.0 });
  ctx.shared.sondagem = { hole: { x: HX, z: ZF, r: 0.35 }, depthOf, profileX0: prof.X0, profileLen: prof.LMAX };

  const hide = () => { root.visible = false; K.crowd.flush(scene); prof.set(0, 1); bench.set({ show: false, nSamples: 0, cores: 0, marks: MARKS.map(() => ({ grow: 0, cap: 0 })) }); };

  return {
    update(t, S, cam) {
      const B = S.build, D = S.sond, r = B.sondRig, gone = B.sondGone;
      // nada da sondagem existe antes da chegada, no presente e depois da limpeza do lote (exceto o perfil, que recolhe)
      const active = r > 0 && gone < 1 && S.st < 40;
      const marksOn = r > 0.02 && B.clear < 1 && S.st < 40;
      if (!active && !marksOn) { hide(); return; }
      root.visible = true;

      /* ---- caminhão ---- */
      truck.root.visible = active;
      const kIn = io(lin(0, 0.45, r)), kOut = io(lin(0.5, 1, gone));
      if (gone > 0.5) placeTruck(PATH_OUT, kOut, LIN + kOut * LOUT); else placeTruck(PATH_IN, kIn, kIn * LIN);
      if (gone >= 0.999) truck.root.visible = false;

      /* ---- tripé 1 (furo 1): feixe sai do caminhão, deitado, erguido; desmontado na saída ---- */
      const lyingC = V(HX, 0.2, ZF - 3.0);
      const kUnload = lin(0.45, 0.58, r), kRaise = ss(0.6, 0.85, r), kFold = ss(0.25, 0.4, gone), kLoad = lin(0.4, 0.5, gone);
      const raise1 = kRaise * (1 - kFold);
      const rigOnGround = r >= 0.58 && gone < 0.4;
      rig1.root.visible = active && rigOnGround;
      // feixe 1
      bun1.visible = active && !rigOnGround;
      if (bun1.visible) {
        const onTruck = truckLocal(truck.slots.tripod1);
        let p, ry = truck.root.rotation.y;
        if (gone >= 0.4) { p = arc(lyingC, onTruck, kLoad); if (kLoad >= 1) p = onTruck; ry = PI / 2 + (truck.root.rotation.y - PI / 2) * kLoad; }
        else { p = r < 0.45 ? onTruck : arc(onTruck, lyingC, kUnload); ry = truck.root.rotation.y + (PI / 2 - truck.root.rotation.y) * kUnload; }
        bun1.position.copy(p); bun1.rotation.y = ry;
      }

      /* ---- profundidade e ensaio ---- */
      const dS = dSPT(D.spt1), rot = D.rotary, depth = dS + 5 * rot;
      const u = Math.min(1, D.spt1 / 0.84), fast = ss(0.42, 0.58, u);
      const isRot = rot > 0 && depth >= 55.99;
      const toolsOn = r >= 0.97 && gone < 0.3;
      // cabeça de bater: desce 1 m a cada metro (e ganha uma haste); no time-lapse fica no meio
      const frac = ((dS % 1) + 1) % 1;
      let anvilY = (0.75 + (1 - frac) * 0.9) * (1 - fast) + 1.15 * fast;
      if (D.spt1 <= 0) anvilY = 1.65;
      if (isRot) anvilY = 1.05;
      // martelo: ergue (corda puxada no cabrestante) e cai em queda livre de 75 cm — golpes ritmados (função de t)
      const ph = ((t * 1.55) % 1 + 1) % 1;
      const lift = ph < 0.58 ? 0.75 * Math.sin((ph / 0.58) * PI / 2) : ph < 0.7 ? 0.75 * (1 - Math.pow((ph - 0.58) / 0.12, 2)) : 0;
      const hammering = toolsOn && D.spt1 > 0 && D.spt1 < 0.84 && !isRot;
      const pullTop = gone > 0 ? (depth + 2) * ss(0, 0.25, gone) : 0;

      rig1.set({ raise: raise1, anvilY: toolsOn ? Math.max(anvilY, pullTop > 0 ? 1.0 : 0) : null, lift: hammering ? lift : 0, hold: isRot || gone > 0, drum: t * 9, showTools: toolsOn, showWinch: rigOnGround && r >= 0.97 && gone < 0.4, noAnvil: isRot });
      // cabrestante: chega do caminhão (0,85–0,97) e volta (gone 0,4–0,5)
      const winchW = rig1.root.localToWorld(rig1.WINCH.clone());
      crate1.visible = active && !(r >= 0.97 && gone < 0.4);
      if (crate1.visible) {
        const onT = truckLocal(truck.slots.winch);
        crate1.position.copy(gone >= 0.4 ? (kLoad >= 1 ? onT : arc(winchW, onT, kLoad, 0.8)) : arc(onT, winchW, lin(0.85, 0.97, r), 0.8));
        crate1.rotation.y = truck.root.rotation.y;
      }
      // cabeça rotativa no topo da composição
      rotHead.visible = toolsOn && isRot;
      if (rotHead.visible) { rotHead.position.set(HX, anvilY, ZF - 0.07); chuck.rotation.y = t * 9; }

      /* ---- furo em meia seção ---- */
      const hs = holeOn(S);
      hole.set({ show: hs, depth: Math.max(0.3, depth), anvilY: Math.max(anvilY, 0.5), mode: isRot ? 'rot' : 'spt', rotDrill: 5 * rot, spin: isRot && rot < 1 ? t * 9 : 0,
        pullTop, tool: toolsOn && pullTop < depth + 0.5, fillK: frac });

      /* ---- amostras e bancada ---- */
      const nS = Math.min(Math.floor(dS), D.samples * 56);
      const lastLayer = Lo.layerAt(-Math.max(1, Math.floor(nS)) + 0.01);
      const marks = MARKS.map((m, i) => {
        const grow = ss(0.05 + i * 0.06, 0.15 + i * 0.06, r);
        let cap = 0;
        if (i === 1) cap = ss(0.42, 0.46, D.spt23);
        if (i === 2) cap = ss(0.86, 0.9, D.spt23);
        if (i >= 3) cap = ss(0.9 + (i - 3) * 0.04, 0.94 + (i - 3) * 0.04, D.spt23);
        return { grow, cap, sink: ss(0, 1, B.clear) };
      });
      bench.set({ show: active && r >= 0.5 && gone < 0.5, nSamples: nS, openSoil: active && nS >= 1 && gone < 0.3 ? lastLayer.color : null, cores: lin(21.25, 22.6, S.st), marks });
      if (bench.root.visible) {             // a bancada com as caixas sai da carroceria e volta para ela na saída
        const onT = truckLocal(truck.slots.boxes).add(V(0, -0.8, 0)), fin = V(-17.6, 0, 12.3);
        const kb = gone >= 0.4 ? 1 - lin(0.4, 0.5, gone) : lin(0.5, 0.62, r);
        bench.root.position.copy(kb >= 1 ? fin : arc(onT, fin, kb, 1.0));
        bench.root.rotation.y = (1 - kb) * (truck.root.rotation.y - PI);
      }

      /* ---- tripé 2: furos 2 e 3 em time-lapse ---- */
      const p2 = D.spt23, H2p = V(H2.x, 0, H2.z), H3p = V(H3.x, 0, H3.z);
      const lie = (h) => V(h.x, 0.2, h.z - 3.0);
      let r2 = 0, at = null, bunP = null, work = false;
      if (p2 > 0 && p2 < 1) {
        if (p2 < 0.1) bunP = arc(truckLocal(truck.slots.tripod2), lie(H2p), p2 / 0.1, 1.0);
        else if (p2 < 0.42) { at = H2p; r2 = ss(0.1, 0.18, p2); work = p2 > 0.19; }
        else if (p2 < 0.48) { at = H2p; r2 = 1 - ss(0.42, 0.48, p2); }
        else if (p2 < 0.56) bunP = arc(lie(H2p), lie(H3p), (p2 - 0.48) / 0.08, 1.0);
        else if (p2 < 0.86) { at = H3p; r2 = ss(0.56, 0.64, p2); work = p2 > 0.65; }
        else if (p2 < 0.92) { at = H3p; r2 = 1 - ss(0.86, 0.92, p2); }
        else bunP = arc(lie(H3p), truckLocal(truck.slots.tripod2), (p2 - 0.92) / 0.08, 1.0);
      }
      rig2.root.visible = active && !!at;
      bun2.visible = active && !at;
      if (bun2.visible) { const pp = bunP || truckLocal(truck.slots.tripod2); bun2.position.copy(pp); bun2.rotation.y = bunP ? PI / 2 : truck.root.rotation.y; }
      if (rig2.root.visible) {
        rig2.root.position.copy(at);
        const wk = work && r2 > 0.999;
        const fr2 = (((t * 2.3) % 1) + 1) % 1;
        rig2.set({ raise: r2, anvilY: r2 > 0.999 ? 0.8 + 0.6 * (1 - fr2) : null, lift: wk ? lift : 0, drum: t * 9, showTools: r2 > 0.999, showWinch: r2 > 0.999 });
      }
      crate2.visible = active && !rig2.root.visible;
      if (crate2.visible) { const pp = bunP ? bunP.clone().add(V(0.9, -0.15, 0.6)) : truckLocal(truck.slots.winch.clone().add(V(-1.2, 0, -1.1))); crate2.position.copy(pp); crate2.rotation.y = truck.root.rotation.y; }

      /* ---- equipe ---- */
      const cabDoor = truckLocal(V(2.4, 0, 1.4));
      const opSpot = rig1.root.localToWorld(rig1.handPt.clone()).setY(0).add(V(0.35, 0, 0.25));
      const rearSpot = V(HX + 0.6, 0, ZF - 6.2), footSpot = V(HX - 2.6, 0, ZF - 0.6);
      const engSpot = V(-16.9, 0, 14.15), helpSpot = V(HX + 1.25, 0, ZF - 0.55), benchCrouch = V(-18.2, 0, 14.0);
      crew.forEach((w) => { w.root.visible = active && r >= 0.45 && gone < 0.5; });
      if (wOp.root.visible) {
        const leave = lin(0.4, 0.5, gone);
        if (leave > 0) walk(wOp, opSpot, cabDoor, leave, 0);
        else if (r < 0.6) walk(wOp, cabDoor, lyingC.clone().setY(0).add(V(1.0, 0, -0.5)), lin(0.45, 0.58, r), -PI / 2, 'carry');
        else if (r < 0.86) walk(wOp, rearSpot, rearSpot, 1, PI, 'pull', 0.3);
        else walk(wOp, rearSpot, opSpot, lin(0.86, 0.95, r), -PI * 0.55, hammering ? 'pull' : 'stand', ph);
        if (gone > 0 && gone < 0.4 && leave <= 0) wOp.pose('stand');
      }
      if (wEng.root.visible) {
        const leave = lin(0.4, 0.5, gone);
        if (leave > 0) walk(wEng, engSpot, cabDoor, leave, 0);
        else if (r < 0.6) walk(wEng, cabDoor, lyingC.clone().setY(0).add(V(-1.0, 0, 0.5)), lin(0.45, 0.58, r), PI / 2, 'carry');
        else if (r < 0.88) walk(wEng, footSpot, footSpot, 1, PI * 0.8, 'point');
        else walk(wEng, footSpot, engSpot, lin(0.88, 0.97, r), PI * 0.15, 'clip');
      }
      if (wHelp.root.visible) {
        const leave = lin(0.4, 0.5, gone);
        if (leave > 0) walk(wHelp, helpSpot, cabDoor, leave, 0);
        else walk(wHelp, cabDoor, helpSpot, lin(0.5, 0.95, r), -PI * 0.25, (S.st > 19.6 && S.st < 23.3) ? 'stand' : 'stand');
      }
      // equipe do 2º tripé: carregam o feixe e operam
      [wB1, wB2].forEach((w, i) => {
        if (!w.root.visible) return;
        const idle = truckLocal(V(-1.0 - i * 1.2, 0, -1.8));
        if (p2 <= 0 || p2 >= 1) { walk(w, idle, idle, 1, truck.root.rotation.y + PI / 2, i ? 'stand' : 'clip'); if (S.st < 21.4) w.root.position.copy(i ? benchCrouch : idle); if (S.st < 21.4 && i) { w.root.rotation.y = PI; w.pose('crouch'); } return; }
        if (bunP) { const pp = bunP.clone().setY(0).add(V((i ? -1.8 : 1.8), 0, 0.6)); w.root.position.copy(pp); w.root.rotation.y = PI / 2; w.pose('carry', p2 * 60 + i); return; }
        const base = rig2.root.position;
        if (i === 0) walk(w, base.clone().add(V(3.1, 0, -0.4)), base.clone().add(V(3.1, 0, -0.4)), 1, -PI * 0.55, work ? 'pull' : 'stand', ((t * 1.55) % 1));
        else walk(w, base.clone().add(V(-1.3, 0, 0.5)), base.clone().add(V(-1.3, 0, 0.5)), 1, PI * 0.25, 'clip');
      });

      /* ---- perfil de resistência na face ---- */
      prof.set(D.profile, ss(0, 0.6, gone));
      root.updateMatrixWorld(true); K.crowd.flush(scene);
      void cam;
    }
  };
}
