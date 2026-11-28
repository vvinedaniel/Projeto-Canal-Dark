// MÓDULO ESTACAS — a parte principal do Ep. 04: as 64 estacas escavadas com fluido estabilizante, a estaca da frente
// feita em tempo real no corte (camisa → perfuração com kelly e caçamba sob fluido → limpeza → gaiola içada pelo
// guindaste de esteira → tremonha → concreto subindo e expulsando o fluido → camisa retirada), o time-lapse das outras
// 63, o arrasamento das cabeças, as setas de carga (peso, ponta, atrito lateral) e o brilho das armaduras.
// Tudo é função pura de (t, S): S.build / S.hero dizem o que existe; t só move giros, partículas e setas.
import { makeParts } from './estacas/parts.js';
import { makeRig } from './estacas/rig.js';
import { makeCrane } from './estacas/crane.js';
import { makeMixer } from './estacas/mixer.js';

export async function create(ctx) {
  const { L, THREE, scene, settle, Lo, St, Mt, shared } = ctx;
  const P = makeParts(L), PI = Math.PI;
  const { ZF, PILE, HERO_PILE: HP, PILE_ORDER, PIT, COL } = Lo;
  const FLOOR = PIT.bottom, R = PILE.D / 2, CUT = PILE.cutoff, OVER = CUT + PILE.overPour - 0.4;   // topo antes do arrasamento: −12,6
  const ESP = 1.5, BAR_R = 0.036, RC = R - PILE.cage.cover - BAR_R - 0.02;      // esperas acima da cota; barra exagerada p/ leitura
  const NB = PILE.cage.bars, CAGE_TOP = CUT + ESP;
  const { lin, ss, clamp01 } = St;
  const hx = HP.x, HZ = ZF;
  const rampY = (z) => (z <= Lo.RAMP.z0 ? 0 : z >= Lo.RAMP.z1 ? FLOOR : FLOOR * (z - Lo.RAMP.z0) / (Lo.RAMP.z1 - Lo.RAMP.z0));
  const RAMP_X0 = PIT.x1 - Lo.DWALL.t - 8, RAMP_X1 = PIT.x1 - Lo.DWALL.t;     // rampa do módulo escavação: junto à parede direita
  const groundY = (x, z) => (Math.abs(x) < PIT.x1 && z > PIT.z0 && z <= ZF + 0.5 ? (x >= RAMP_X0 && x <= RAMP_X1 ? rampY(z) : FLOOR) : 0);
  const smooth = (k) => k * k * (3 - 2 * k);

  /* ================= materiais ================= */
  const clipZ = new THREE.Plane(new THREE.Vector3(0, 0, -1), ZF + 0.004), clipY = new THREE.Plane(new THREE.Vector3(0, 1, 0), -FLOOR - 0.05);
  const clip = (m) => { m.clippingPlanes = [clipZ, clipY]; m.clipIntersection = true; m.clipShadows = true; return m; };
  // brilho ciano das armaduras (frente de luz descendo) — injetado sobre o material de vergalhão (que já tem vGW)
  const GLOW = { uGlowY: { value: 100 }, uGlowA: { value: 0 }, uGlowC: { value: new THREE.Color(COL.xray) } };
  function glowable(m, key) {
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r); Object.assign(sh.uniforms, GLOW);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlowY, uGlowA; uniform vec3 uGlowC;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float gf = smoothstep(uGlowY - 0.8, uGlowY + 0.2, vGW.y); float band = exp(-abs(vGW.y - uGlowY) * 1.6);
  totalEmissiveRadiance += uGlowC * uGlowA * (gf * 0.75 + band * 2.2); }`);
    };
    m.customProgramCacheKey = () => 'grain-glow-' + key;
    return m;
  }
  const mRebar = clip(glowable(Mt.rebar('#9a5530'), 'rb'));
  const mConc = Mt.concrete('#b7b2a7', { m: { side: THREE.DoubleSide } });
  const mWet = Mt.wetConcrete('#8e8a82', { m: { side: THREE.DoubleSide } });
  const mConcB = Mt.concrete('#b7b2a7');
  const mSlurB = Mt.slurry(COL.slurry);
  const mSlurCut = new THREE.MeshStandardMaterial({ color: '#7d6b4e', roughness: 0.25, metalness: 0.05, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const mSlurTop = L.waterize(Mt.slurry('#6f5f45', { m: { roughness: 0.18 } }), 0.6);
  const mCasing = clip(Mt.steel('#5d6168', { m: { side: THREE.DoubleSide } }));
  const mTremie = clip(Mt.steel('#9aa0a8'));
  const holeMats = Lo.LAYERS.map((l) => Mt.soil(l.color, { m: { side: THREE.DoubleSide, color: new THREE.Color(l.color).multiplyScalar(0.78) } }));

  /* ================= estacas: dados por estaca ================= */
  const others = PILE_ORDER;                                      // 63, na ordem do time-lapse
  const all = PILE.list;
  const frontOthers = others.filter((p) => p.front), backs = all.filter((p) => !p.front);
  const W = 0.12;                                                 // janela de cada estaca no time-lapse (fração de piles)
  const startOf = (k) => (k / (others.length - 1)) * (1 - W);
  const kOf = new Map(others.map((p, k) => [p, k]));
  const cutOrder = new Map([HP, ...others].map((p, j) => [p, j]));
  /** estado de uma estaca do time-lapse: { hole (fundo do furo), slur (topo do fluido ou null), cage (desl. da gaiola ou null), conc (topo do concreto ou null) } */
  function pileState(p, S) {
    if (p === HP) return heroState(S);
    const k = kOf.get(p), u = clamp01((S.build.piles - startOf(k)) / W);
    const out = { hole: null, slur: null, cage: null, conc: null, wet: false };
    if (u <= 0) return out;
    const tip = p.tip, len = CAGE_TOP - (tip + 0.15);
    if (u < 0.4) { out.hole = FLOOR + (tip - FLOOR) * smooth(u / 0.4); out.slur = FLOOR + 0.6; return out; }
    out.hole = tip;
    if (u < 0.6) { out.cage = (1 - smooth((u - 0.4) / 0.2)) * (len + 2); out.slur = FLOOR + 0.6; return out; }
    out.cage = 0;
    const c = smooth((u - 0.6) / 0.4); out.conc = tip + (OVER - tip) * c; out.slur = c < 1 ? FLOOR + 0.6 : null; out.wet = c < 1;
    const j = cutOrder.get(p), cutK = clamp01((S.build.arras - (j / 64) * 0.82) / 0.18);
    if (u >= 1) out.conc = OVER - (OVER - CUT) * cutK;
    out.cut = cutK;
    return out;
  }

  /* ================= estaca da frente (herói): sub-fases ================= */
  const NCYC = 4, CAS_TOP = FLOOR + 1.0, CAS_LEN = PILE.casing, SLUR_TOP = CAS_TOP - 0.15, OVER_H = CAS_TOP - 0.15;
  function drillPhase(S) {
    const h = S.hero, tip = HP.tip, d0 = CAS_TOP - CAS_LEN;
    const r = { depth: null, bucket: null, spin: false, fill: 0, slew: 0, open: 0, clump: 0, dumps: 0, push: 0 };
    if (h.casing <= 0) return r;
    if (h.drill <= 0) { r.depth = FLOOR - (FLOOR - d0) * clamp01((h.casing - 0.3) / 0.7); r.spin = true; r.bucket = r.depth + 0.1; r.push = 1; return r; }
    if (h.clean > 0) { const c = h.clean, k = c < 0.5 ? smooth(c / 0.5) : 1 - smooth((c - 0.5) / 0.5); r.depth = tip; r.bucket = FLOOR + 3.2 + (tip - FLOOR - 3.2) * k; r.spin = true; r.dumps = NCYC; return r; }
    const u = Math.min(h.drill * NCYC, NCYC - 1e-6), k = Math.floor(u), f = u - k;
    const dk = d0 + (tip - d0) * (k / NCYC), dk1 = d0 + (tip - d0) * ((k + 1) / NCYC), top = FLOOR + 3.2;
    r.dumps = k; r.spin = true;
    if (f < 0.18) { r.depth = dk; r.bucket = top + (dk - top) * smooth(f / 0.18); }
    else if (f < 0.55) { const g = (f - 0.18) / 0.37; r.depth = dk + (dk1 - dk) * g; r.bucket = r.depth; r.fill = g; r.push = 1; }
    else if (f < 0.74) { r.depth = dk1; r.bucket = dk1 + (top - dk1) * smooth((f - 0.55) / 0.19); r.fill = 1; }
    else { r.depth = dk1; r.bucket = top; r.fill = 1; const g = (f - 0.74) / 0.26;
      r.slew = g < 0.4 ? smooth(g / 0.4) : g < 0.7 ? 1 : 1 - smooth((g - 0.7) / 0.3);
      r.open = g < 0.38 ? 0 : g < 0.7 ? smooth((g - 0.38) / 0.12) : 1 - smooth((g - 0.7) / 0.2);
      r.clump = g < 0.42 ? 0 : clamp01((g - 0.42) / 0.25); if (g > 0.55) r.fill = 0; if (r.clump >= 1) r.dumps = k + 1; }
    return r;
  }
  function heroState(S) {
    const h = S.hero, tip = HP.tip, out = { hole: null, slur: null, cage: null, conc: null, wet: false, cut: 0 };
    const dp = drillPhase(S);
    if (dp.depth !== null) out.hole = dp.depth;
    if (h.drill > 0 || h.clean > 0 || h.cageLift > 0) { out.hole = h.drill >= 1 ? tip : dp.depth ?? tip; out.slur = SLUR_TOP; }
    if (h.casing > 0.3 && h.drill <= 0) out.slur = SLUR_TOP;
    if (h.pour > 0) { const c = smooth(h.pour); out.conc = tip + (OVER_H - tip) * c; out.wet = true; if (c >= 1) out.slur = null; }
    if (h.casingOut >= 1) { out.wet = S.build.arras < 0.2; const cutK = clamp01(S.build.arras / 0.18); out.conc = OVER_H - (OVER_H - CUT) * cutK; out.cut = cutK; }
    return out;
  }

  /* ================= geometrias das estacas ================= */
  const cylU = new THREE.CylinderGeometry(R, R, 1, 18, 1); cylU.translate(0, 0.5, 0);
  const halfConc = P.halfSectionGeo(R, 0.44, 20);
  const halfSlur = (() => { const g1 = new THREE.PlaneGeometry(2 * R, 1); g1.translate(0, 0.5, 0); const g2 = new THREE.CircleGeometry(R, 20, 0, PI); g2.rotateX(-PI / 2); g2.translate(0, 1, 0); return L.BGU.mergeGeometries([g1.toNonIndexed(), g2.toNonIndexed()]); })();
  const holeWall = new THREE.LatheGeometry([new THREE.Vector2(R + 0.07, 0), new THREE.Vector2(R + 0.07, 1)], 20, PI / 2, PI);
  const barGeo = new THREE.CylinderGeometry(BAR_R, BAR_R, 1, 5, 1); barGeo.translate(0, 0.5, 0);
  const hoopGeo = new THREE.TorusGeometry(RC + BAR_R, BAR_R * 0.8, 3, 10); hoopGeo.rotateX(PI / 2);
  const FRONT_CAGE_LEN = CAGE_TOP - (HP.tip + 0.15);
  const helixFront = P.helixGeo(RC + BAR_R * 1.4, FRONT_CAGE_LEN - 0.4, 0.45, BAR_R * 0.62, 3, 10); helixFront.translate(0, 0.2, 0);
  const IM = (geo, mat, n, parent = settle, cast = true) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = true; m.count = n; parent.add(m); return m; };
  const imConcB = IM(cylU, mConcB, backs.length), imSlurB = IM(cylU, mSlurB, backs.length, settle, false);
  const imConcF = IM(halfConc, mConc, frontOthers.length), imSlurF = IM(halfSlur, mSlurCut, frontOthers.length, settle, false);
  imSlurF.renderOrder = 6;
  const imSlurTopF = IM(new THREE.CircleGeometry(R + 0.06, 20, 0, PI).rotateX(-PI / 2), mSlurTop, frontOthers.length, settle, false);
  const imHole = holeMats.map((m) => IM(holeWall, m, 8, settle, false));
  const otherCages = others;                                       // 63 gaiolas no time-lapse
  const imBars = IM(barGeo, mRebar, otherCages.length * NB);
  const HOOP_N = 19, imHoops = IM(hoopGeo, mRebar, backs.length * HOOP_N, settle, false);
  const imHelix = IM(helixFront, mRebar, frontOthers.length, settle, false);
  const rubbleGeo = (() => { const gs = []; const rd = L.rng(5); for (let i = 0; i < 9; i++) { const g = new THREE.IcosahedronGeometry(0.12 + rd() * 0.1, 0); const a = rd() * 2 * PI, r = R + 0.15 + rd() * 0.5; g.translate(Math.cos(a) * r, 0.05, Math.sin(a) * r); gs.push(g); } return L.BGU.mergeGeometries(gs); })();
  const imRubble = IM(rubbleGeo, Mt.concrete('#c9c4b8'), 64, settle, false);
  const _o = new THREE.Object3D(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const setI = (im, i, x, y, z, sy = 1, sx = 1, ry = 0) => { _o.position.set(x, y, z); _o.rotation.set(0, ry, 0); _o.scale.set(sx, Math.max(1e-4, sy), sx); _o.updateMatrix(); im.setMatrixAt(i, _o.matrix); };
  const hideI = (im, i) => im.setMatrixAt(i, ZERO);

  /* ================= estaca herói: malhas próprias ================= */
  const hero = new THREE.Group(); hero.name = 'estacaHeroi'; settle.add(hero);
  const hConc = new THREE.Mesh(halfConc, mWet); hConc.position.set(hx, 0, HZ); hConc.castShadow = true; hConc.receiveShadow = true; hero.add(hConc);
  const hSlur = new THREE.Mesh(halfSlur, mSlurCut); hSlur.position.set(hx, 0, HZ); hSlur.renderOrder = 6; hero.add(hSlur);
  const hSlurTop = new THREE.Mesh(new THREE.CircleGeometry(R + 0.05, 24).rotateX(-PI / 2), mSlurTop); hSlurTop.position.set(hx, SLUR_TOP, HZ); hero.add(hSlurTop);
  // camisa metálica (anel com espessura, dentes na base, faixa de solda, orelhas)
  const casing = new THREE.Group(); hero.add(casing);
  { const cs = new THREE.Group();
    cs.add(L.lathe([[0.72, 0], [0.77, 0], [0.77, CAS_LEN], [0.72, CAS_LEN], [0.72, 0]], mCasing, 28));
    cs.add(L.lathe([[0.77, CAS_LEN - 0.35], [0.82, CAS_LEN - 0.35], [0.82, CAS_LEN], [0.77, CAS_LEN]], mCasing, 28));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, th = L.cyl(0, 0.06, 0.16, mCasing, Math.cos(a) * 0.745, -0.07, Math.sin(a) * 0.745, 4); th.rotation.x = PI; cs.add(th); }
    [0, PI].forEach((a) => cs.add(L.box(0.12, 0.3, 0.35, mCasing, Math.cos(a) * 0.86, CAS_LEN - 0.2, Math.sin(a) * 0.86)));
    casing.add(P.bake(cs)); }
  // gaiola herói (barras + anéis | espiral | roletes e alças) — 3 malhas para a montagem em etapas
  const hCage = new THREE.Group(); hero.add(hCage);
  const cageLen = FRONT_CAGE_LEN;
  const barsGeo = (() => { const gs = []; for (let i = 0; i < NB; i++) { const a = i / NB * 2 * PI, g = new THREE.CylinderGeometry(BAR_R, BAR_R, cageLen, 5, 1); g.translate(Math.cos(a) * RC, cageLen / 2, Math.sin(a) * RC); gs.push(g.toNonIndexed()); }
    for (let y = 1.2; y < cageLen - 0.5; y += 3) { const g = new THREE.TorusGeometry(RC - BAR_R * 1.3, BAR_R * 0.9, 4, 18); g.rotateX(PI / 2); g.translate(0, y, 0); gs.push(g.toNonIndexed()); }
    return L.BGU.mergeGeometries(gs); })();
  const barVerts = barsGeo.attributes.position.count, perBar = new THREE.CylinderGeometry(BAR_R, BAR_R, 1, 5, 1).toNonIndexed().attributes.position.count;
  const hBars = new THREE.Mesh(barsGeo, mRebar); hBars.castShadow = true; hCage.add(hBars);
  const hHelixGeo = P.helixGeo(RC + BAR_R * 1.4, cageLen - 0.4, 0.32, BAR_R * 0.65, 4, 12); hHelixGeo.translate(0, 0.2, 0);
  const hHelix = new THREE.Mesh(hHelixGeo, mRebar); hHelix.castShadow = true; hCage.add(hHelix);
  const helixIdx = hHelixGeo.index.count;
  const extrasGeo = (() => { const gs = [];
    for (let y = 2; y < cageLen - 1.5; y += 4) for (let k = 0; k < 4; k++) { const a = (k / 4) * 2 * PI + ((y / 4) % 2 ? PI / 4 : 0), g = new THREE.CylinderGeometry(0.075, 0.075, 0.05, 10); g.rotateX(PI / 2); g.rotateY(-a + PI / 2); g.translate(Math.cos(a) * (RC + 0.09), y, Math.sin(a) * (RC + 0.09)); gs.push(g.toNonIndexed()); }
    for (let k = 0; k < 2; k++) { const g = new THREE.TorusGeometry(0.25, BAR_R, 4, 12, PI); g.rotateY(k * PI / 2 + PI / 4); g.translate(0, cageLen, 0); gs.push(g.toNonIndexed()); }
    return L.BGU.mergeGeometries(gs.map((g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; })); })();
  const hExtras = new THREE.Mesh(extrasGeo, clip(Mt.concrete('#cfcac0'))); hCage.add(hExtras);
  // lingas da gaiola até o gancho (4 cabos)
  const slings = [0, 1, 2, 3].map(() => { const r = P.rod(new THREE.MeshStandardMaterial({ color: '#3a3b3d', metalness: 0.6, roughness: 0.5 }), 0.022, 5); scene.add(r); return r; });
  // tremonha (tubo em segmentos com luvas) + funil
  const tremie = new THREE.Group(); hero.add(tremie);
  const tPipe = L.cyl(0.13, 0.13, 1, mTremie, 0, 0, 0, 14); tPipe.geometry.translate(0, 0.5, 0); tremie.add(tPipe);
  const collarGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.18, 14);
  const imCollar = new THREE.InstancedMesh(collarGeo, mTremie, 12); imCollar.frustumCulled = false; imCollar.castShadow = true; tremie.add(imCollar);
  const funnel = new THREE.Group(); hero.add(funnel);
  funnel.add(P.bake((() => { const g = new THREE.Group(); g.add(L.lathe([[0.15, 0], [0.18, 0.1], [0.8, 0.85], [0.84, 0.9], [0.84, 0.95]], Mt.steel('#8f969e', { m: { side: THREE.DoubleSide } }), 28));
    [0, PI].forEach((a) => g.add(L.torus(0.1, 0.025, Mt.steel('#5d6168'), Math.cos(a) * 0.86, 0.95, Math.sin(a) * 0.86))); return g; })()));
  const funnelConc = L.cyl(0.7, 0.3, 0.5, mWet, 0, 0.5, 0, 20); funnelConc.castShadow = false; funnel.add(funnelConc);
  const funnelChains = [0, 1].map(() => { const r = P.rod(Mt.steel('#3c3f44'), 0.02, 5); scene.add(r); return r; });
  // pedaços de concreto do arrasamento caindo (herói)
  const chunks = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.14, 0), Mt.concrete('#c4bfb3'), 8); chunks.frustumCulled = false; chunks.castShadow = true; hero.add(chunks);

  /* ================= máquinas ================= */
  const rig = makeRig(L, Mt, P); scene.add(rig.root); rig.clipMats.forEach(clip);
  const crane = makeCrane(L, Mt, P, scene); scene.add(crane.root);
  const mixer = makeMixer(L, Mt, P); scene.add(mixer.root);
  // pilha de solo retirado (torrões nas cores das camadas)
  const HEAP = new THREE.Vector3(hx - 4.5 * Math.sin(1.1), FLOOR, ZF - rig.KZ + 4.5 * Math.cos(1.1));
  const NLUMP = NCYC + 1, lumpM = Mt.soil('#ffffff', { m: { flatShading: true } });
  const imLump = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), lumpM, NLUMP * 3); imLump.frustumCulled = false; imLump.castShadow = true; imLump.receiveShadow = true; scene.add(imLump);
  { const d0 = CAS_TOP - CAS_LEN; const c = new THREE.Color();
    for (let i = 0; i < NLUMP; i++) { const y = i === 0 ? (FLOOR + d0) / 2 : d0 + (HP.tip - d0) * ((i - 0.5) / NCYC); c.set(Lo.layerAt(y).color).multiplyScalar(0.9); for (let j = 0; j < 3; j++) imLump.setColorAt(i * 3 + j, c); }
    imLump.instanceColor.needsUpdate = true; }
  // mangote de fluido (da central até a boca da camisa) com partículas
  const hp = shared.slurryHose;
  const hoseStart = hp ? (Array.isArray(hp) ? new THREE.Vector3(...hp) : hp.isVector3 ? hp.clone() : new THREE.Vector3(hp.x, hp.y ?? 0.6, hp.z)) : new THREE.Vector3(Lo.SITE.slurryPlant.x + 3, 0.6, Lo.SITE.slurryPlant.z + 4);
  const hosePts = [hoseStart, new THREE.Vector3(hoseStart.x - 0.4, 0.75, hoseStart.z + 3), new THREE.Vector3(-19.4, 0.75, ZF - 1.2), new THREE.Vector3(-18.6, -6, ZF - 0.9), new THREE.Vector3(-18.2, FLOOR + 0.18, ZF - 0.7),
    new THREE.Vector3(-4, FLOOR + 0.18, ZF - 0.55), new THREE.Vector3(hx - 1.6, FLOOR + 0.2, ZF - 0.5), new THREE.Vector3(hx - 0.95, CAS_TOP + 0.35, ZF - 0.3), new THREE.Vector3(hx - 0.55, CAS_TOP - 0.2, ZF - 0.25)];
  const hoseCurve = new THREE.CatmullRomCurve3(hosePts, false, 'catmullrom', 0.3);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 160, 0.1, 8), Mt.rubber('#1d1f22')); hose.castShadow = true; hose.receiveShadow = true; scene.add(hose);
  const hoseFlow = new L.Flow(hoseCurve, { n: 40, size: 0.07, color: '#cdb98a', material: L.glow('#d9c48f', 0.6) }); scene.add(hoseFlow.mesh);

  /* ================= setas de carga ================= */
  const fl = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, toneMapped: false, depthWrite: false });
  const loadG = new THREE.Group(); loadG.name = 'cargas'; scene.add(loadG);
  const AZ = ZF + 0.55;
  const mLoad = fl(COL.load), mTip = fl(COL.tip), mSide = fl(COL.side);
  const bigDown = L.arrow(4.2, { width: 1.0, headWidth: 2.2, headLen: 1.4, material: mLoad }); bigDown.rotation.z = -PI / 2; bigDown.renderOrder = 31; loadG.add(bigDown);
  const downChev = new L.Chevrons([[hx, CUT, AZ], [hx, (CUT + HP.tip) / 2, AZ], [hx, HP.tip + 0.6, AZ]], { n: 9, size: 1.0, color: COL.load, normal: [0, 0, 1] }); loadG.add(downChev.mesh);
  const tipArrGeo = L.arrow(4.2, { width: 0.75, headWidth: 1.7, headLen: 1.2 }).geometry;
  const tipXs = [-2.0, -1.0, 0, 1.0, 2.0];   // integrador: maiores para ler no celular
  const imTip = new THREE.InstancedMesh(tipArrGeo, mTip, tipXs.length); imTip.frustumCulled = false; imTip.renderOrder = 31; loadG.add(imTip);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(3.8, 40, PI, PI), fl(COL.tip, 0.4)); bulb.position.set(hx, HP.tip, ZF + 0.08); bulb.scale.set(1, 0.75, 1); bulb.renderOrder = 29; loadG.add(bulb);
  const tipLine = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.2, 0.05), fl(COL.tip)); tipLine.position.set(hx, HP.tip, ZF + 0.1); tipLine.renderOrder = 30; loadG.add(tipLine);
  const SIDE_STEP = 2.8, sideYs = []; for (let y = FLOOR - 1.0; y > HP.tip + 1.0; y -= SIDE_STEP) sideYs.push(y);
  const sideArrGeo = L.arrow(2.2, { width: 0.42, headWidth: 1.0, headLen: 0.8 }).geometry;
  const imSide = new THREE.InstancedMesh(sideArrGeo, mSide, sideYs.length * 2); imSide.frustumCulled = false; imSide.renderOrder = 31; loadG.add(imSide);
  const sideLines = [-1, 1].map((s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1, 0.05), fl(COL.side)); m.position.set(hx + s * (R + 0.04), (FLOOR + HP.tip) / 2, ZF + 0.1); m.scale.y = FLOOR - HP.tip; m.renderOrder = 30; loadG.add(m); return m; });
  const sideFlows = [-1, 1].map((s) => { const f = new L.Flow([[hx + s * (R + 0.12), HP.tip + 0.3, ZF + 0.2], [hx + s * (R + 0.12), FLOOR - 0.3, ZF + 0.2]], { n: 26, size: 0.07, material: L.glow(COL.side, 2.5), color: '#ffffff', seed: s > 0 ? 3 : 7, jitter: [0.06, 0, 0.03] }); loadG.add(f.mesh); return f; });

  /* ================= operários ================= */
  const mkW = (pose, seed) => { if (shared.makeWorker) { try { const w = shared.makeWorker({ pose, seed }); if (w) return w; } catch (e) { /* reserva */ } } return fallbackWorker(L, Mt, seed); };
  const workers = [mkW('crouch', 3), mkW('hold', 5), mkW('point', 8), mkW('hold', 11)];
  workers.forEach((w) => { L.shadows(w, true, true); scene.add(w); });
  const jack = new THREE.Group(); jack.add(L.cyl(0.07, 0.07, 0.7, Mt.paint('#d8433a'), 0, 0.55, 0, 10), L.cyl(0.02, 0.02, 0.5, Mt.steel(), 0, 0.0, 0, 6), L.box(0.45, 0.05, 0.05, Mt.paint('#222'), 0, 0.92, 0)); L.shadows(jack); scene.add(jack);
  const jack2 = jack.clone(); scene.add(jack2);

  /* ================= estante de teste (só sem o módulo terreno) ================= */
  const mods = ctx.q.get('mods');
  if (mods && !mods.split(',').includes('terreno')) standIn(ctx, P);

  /* ================= posições das máquinas ================= */
  const RIG_HOME = { x: hx, z: ZF - rig.KZ }, RIG_WAIT = { x: hx, z: -3.0 }, RAMP_X = (RAMP_X0 + RAMP_X1) / 2, RAMP_FOOT = Lo.RAMP.z1;
  const rigAt = (p) => (p.z >= 0 ? { x: p.x, z: p.z - rig.KZ, yaw: 0 } : { x: p.x, z: p.z + rig.KZ, yaw: PI });
  const yawLerp = (a, b, k) => { let d = b - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return a + d * k; };
  function machinePose(m, x, z, yaw, len) {   // altura e arfagem sobre o chão (rampa)
    const fx = Math.sin(yaw) * len / 2, fz = Math.cos(yaw) * len / 2;
    const yf = groundY(x + fx, z + fz), yr = groundY(x - fx, z - fz);
    return { x, z, y: (yf + yr) / 2, pitch: Math.atan2(yr - yf, len), yaw };
  }
  function rigPose(S, t) {
    const b = S.build, h = S.hero;
    if (b.rigIn <= 0 || b.rigOut >= 1) return null;
    let x, z, yaw = 0, travelL = 0, travelR = 0, mast = 1;
    const ri = b.rigIn;
    const top = { x: RAMP_X, z: Lo.RAMP.z0 - 7 }, foot = { x: RAMP_X, z: RAMP_FOOT };
    const yd = Math.atan2(RIG_HOME.x - foot.x, RIG_HOME.z - foot.z), dl = Math.hypot(RIG_HOME.x - foot.x, RIG_HOME.z - foot.z);
    if (ri < 1) {
      if (ri < 0.45) { const k = smooth(ri / 0.45); x = top.x; z = top.z + (foot.z - top.z) * k; travelL = travelR = (z - top.z); }
      else if (ri < 0.55) { const k = smooth((ri - 0.45) / 0.1); x = foot.x; z = foot.z; yaw = yd * k; travelL = foot.z - top.z - 2.2 * yd * k; travelR = foot.z - top.z + 2.2 * yd * k; }
      else if (ri < 0.75) { const k = smooth((ri - 0.55) / 0.2); x = foot.x + (RIG_HOME.x - foot.x) * k; z = foot.z + (RIG_HOME.z - foot.z) * k; yaw = yd; travelL = foot.z - top.z - 2.2 * yd + dl * k; travelR = travelL + 4.4 * yd; }
      else { const k = smooth(clamp01((ri - 0.75) / 0.12)); x = RIG_HOME.x; z = RIG_HOME.z; yaw = yd * (1 - k); travelL = foot.z - top.z - 2.2 * yd + dl - 2.2 * yd * (1 - k) + 2.2 * yd; travelR = travelL - 4.4 * yd * k; }
      mast = smooth(clamp01((ri - 0.62) / 0.38));
      return { x, z, yaw, travelL, travelR, mast, drill: null };
    }
    // na estaca da frente
    if (b.piles <= 0) {
      const back = clamp01((h.cageLift - 0.0) / 0.35);   // recua para liberar o guindaste
      const k = smooth(back); x = RIG_HOME.x; z = RIG_HOME.z + (RIG_WAIT.z - RIG_HOME.z) * k;
      return { x, z, yaw: 0, travelL: z - RIG_HOME.z, travelR: z - RIG_HOME.z, mast: 1, drill: back <= 0 ? drillPhase(S) : null };
    }
    // time-lapse: de estaca em estaca
    const kf = clamp01((b.piles - 0.2 * W) / (1 - W)) * (others.length - 1);
    const pts = (k) => rigAt(others[Math.max(0, Math.min(others.length - 1, k))]);
    let a, c, f;
    if (b.piles < 0.2 * W) { a = { ...RIG_WAIT, yaw: 0 }; c = pts(0); f = smooth(b.piles / (0.2 * W)); }
    else { const i = Math.floor(kf); a = pts(i); c = pts(i + 1); f = smooth(kf - i); }
    x = a.x + (c.x - a.x) * f; z = a.z + (c.z - a.z) * f; yaw = yawLerp(a.yaw, c.yaw, f);
    let tl = kf * 4.6;
    if (b.rigOut > 0) {   // sai pela rampa
      const o = b.rigOut, s0 = { x, z };
      if (o < 0.45) { const k = smooth(o / 0.45); x = s0.x + (foot.x - s0.x) * k; z = s0.z + (foot.z - s0.z) * k; yaw = yawLerp(yaw, Math.atan2(foot.x - s0.x, foot.z - s0.z), Math.min(1, k * 3)); }
      else { const k = smooth((o - 0.45) / 0.55); x = foot.x; z = foot.z + (top.z - 6 - foot.z) * k; yaw = PI; }
      tl += o * 40;
    }
    return { x, z, yaw, travelL: tl, travelR: tl, mast: 1, drill: null, spin: true };
  }
  function cranePose(S) {
    const b = S.build, h = S.hero, ci = lin(33.0, 34.6, S.st);      // entra depois da perfuratriz (a rampa é uma só)
    if (ci <= 0 || b.rigOut >= 1) return null;
    const home = Lo.SITE.crawler, top = { x: RAMP_X, z: Lo.RAMP.z0 - 9 }, foot = { x: RAMP_X, z: RAMP_FOOT - 1 }, ctl = { x: 8.5, z: 1.0 };
    let x, z, yaw, travel;
    const bez = (u) => { const iu = 1 - u; return [iu * iu * foot.x + 2 * iu * u * ctl.x + u * u * home.x, iu * iu * foot.z + 2 * iu * u * ctl.z + u * u * home.z,
      2 * iu * (ctl.x - foot.x) + 2 * u * (home.x - ctl.x), 2 * iu * (ctl.z - foot.z) + 2 * u * (home.z - ctl.z)]; };
    const yd = (() => { const q = bez(1); return Math.atan2(q[2], q[3]); })();
    if (ci < 0.55) { const k = smooth(ci / 0.55); x = top.x; z = top.z + (foot.z - top.z) * k; yaw = 0; travel = z - top.z; }
    else { const k = smooth((ci - 0.55) / 0.45), q = bez(k); x = q[0]; z = q[1]; yaw = yawLerp(0, Math.atan2(q[2], q[3]), Math.min(1, k * 4)); travel = foot.z - top.z + k * 16; }
    if (b.rigOut > 0) { const o = b.rigOut; if (o < 0.4) { const k = smooth(o / 0.4); x = home.x + (foot.x - home.x) * k; z = home.z + (foot.z - home.z) * k; yaw = yawLerp(yd, Math.atan2(foot.x - home.x, foot.z - home.z), Math.min(1, k * 3)); }
      else { const k = smooth((o - 0.4) / 0.6); x = foot.x; z = foot.z + (top.z - foot.z) * k; yaw = PI; } travel = 60 + o * 50; }
    return { x, z, yaw, travel, moving: ci < 1 || b.rigOut > 0 };
  }

  /* ================= registro dos furos na face ================= */
  for (const p of all.filter((q) => q.front)) {
    shared.faceHoles.push({ x: p.x, y0: p.tip, y1: FLOOR + 0.1, r: p === HP ? R + 0.08 : R + 0.07, fn: (S) => {
      const st = pileState(p, S); if (st.hole === null && st.conc === null) return null;
      const bot = st.conc !== null && st.hole === null ? p.tip : st.hole;
      return { y0: Math.min(bot, FLOOR - 0.05) - 0.05, y1: FLOOR + 0.1, r: p === HP ? R + 0.08 : R + 0.07 };
    } });
  }

  const tmpV = new THREE.Vector3(), tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3();
  /* ================= update ================= */
  function update(t, S, cam) {
    const b = S.build, h = S.hero, st = S.st;
    const anyPile = b.rigIn > 0 || b.piles > 0;
    settle.visible = true;
    // ---------- brilho ----------
    GLOW.uGlowA.value = Math.min(1, S.glow * 5); GLOW.uGlowY.value = CAGE_TOP + 0.5 - S.glow * (CAGE_TOP - (-50));
    { const gx = Math.min(1, S.glow * 4) * 0.75; [mConc, mConcB, mWet].forEach((m) => Mt.xray(m, gx, 0.3)); }   // concreto translúcido: armaduras acesas à mostra (ref. 17)
    // ---------- estacas do time-lapse ----------
    let ib = 0, ifr = 0, ih = 0, ibar = 0, ihoop = 0;
    const holeCount = [0, 0, 0, 0, 0, 0].map(() => 0);
    const putHole = (p, bottom) => {
      Lo.LAYERS.forEach((ly, li) => { const y1 = Math.min(ly.top, FLOOR), y0 = Math.max(ly.bot, bottom); if (y1 - y0 > 0.01) setI(imHole[li], holeCount[li]++, p.x, y0, ZF, y1 - y0); });
    };
    for (const p of all) {
      const isHero = p === HP, s = pileState(p, S);
      if (isHero) { if (s.hole !== null) putHole(p, s.hole); continue; }
      const k = kOf.get(p);
      if (p.front) {
        if (s.hole !== null) putHole(p, s.hole);
        if (s.conc !== null) setI(imConcF, ifr, p.x, p.tip, ZF, s.conc - p.tip); else hideI(imConcF, ifr);
        if (s.slur !== null && s.hole !== null) { const y0 = s.conc ?? s.hole; setI(imSlurF, ifr, p.x, y0, ZF, Math.max(0.01, Math.min(FLOOR, s.slur) - y0)); setI(imSlurTopF, ifr, p.x, s.slur, ZF); }
        else { hideI(imSlurF, ifr); hideI(imSlurTopF, ifr); }
        if (s.cage !== null) setI(imHelix, ifr, p.x, p.tip + 0.15 + s.cage, ZF); else hideI(imHelix, ifr);
        ifr++;
      } else {
        if (s.conc !== null) setI(imConcB, ib, p.x, p.tip, p.z, s.conc - p.tip); else hideI(imConcB, ib);
        if (s.slur !== null && s.hole !== null) { const y0 = s.conc ?? s.hole; setI(imSlurB, ib, p.x, y0, p.z, Math.max(0.01, s.slur - y0)); } else hideI(imSlurB, ib);
        const len = CAGE_TOP - (p.tip + 0.15);
        for (let j = 0; j < HOOP_N; j++) { const y = p.tip + 0.6 + j * 1.95; if (s.cage !== null && y < CAGE_TOP - 0.4) setI(imHoops, ihoop, p.x, y + s.cage, p.z); else hideI(imHoops, ihoop); ihoop++; }
        void len; ib++;
      }
      const len = CAGE_TOP - (p.tip + 0.15);
      for (let i = 0; i < NB; i++) { const a = i / NB * 2 * PI; if (s.cage !== null) setI(imBars, ibar, p.x + Math.cos(a) * RC, p.tip + 0.15 + s.cage, p.z + Math.sin(a) * RC, len); else hideI(imBars, ibar); ibar++; }
      void k;
    }
    imHole.forEach((m, li) => { for (let i = holeCount[li]; i < 8; i++) hideI(m, i); m.instanceMatrix.needsUpdate = true; m.visible = holeCount[li] > 0; });
    [imConcB, imSlurB, imConcF, imSlurF, imSlurTopF, imBars, imHoops, imHelix].forEach((m) => (m.instanceMatrix.needsUpdate = true));
    imConcF.material = mConc;
    // entulho do arrasamento (some sob o concreto magro)
    const lean = b.raftLean ?? 0;
    [HP, ...others].forEach((p, j) => { const s = pileState(p, S), c = s.cut ?? 0; if (c > 0.02 && lean < 0.6) setI(imRubble, j, p.x, FLOOR, p.z, 1, 0.3 + 0.7 * c, j * 1.3); else hideI(imRubble, j); });
    imRubble.instanceMatrix.needsUpdate = true;

    // ---------- estaca herói ----------
    const hs = heroState(S), dp = drillPhase(S);
    const heroOn = h.casing > 0 || hs.conc !== null;
    hero.visible = heroOn;
    if (heroOn) {
      // concreto
      hConc.visible = hs.conc !== null; if (hConc.visible) { hConc.position.y = HP.tip; hConc.scale.y = Math.max(0.01, hs.conc - HP.tip); hConc.material = hs.wet ? mWet : mConc; }
      // fluido
      const slurOn = hs.slur !== null && hs.hole !== null;
      hSlur.visible = hSlurTop.visible = slurOn;
      if (slurOn) { const y0 = hs.conc ?? hs.hole; hSlur.position.y = y0; hSlur.scale.y = Math.max(0.01, Math.min(FLOOR - 0.02, hs.slur) - y0); hSlur.visible = y0 < FLOOR - 0.03; hSlurTop.position.y = hs.slur; }
      // camisa
      const cOut = h.casingOut;
      casing.visible = h.casing > 0 && cOut < 1;
      let casY = h.casing < 0.3 ? FLOOR + 5 - 5 * smooth(h.casing / 0.3) : FLOOR - (CAS_LEN - 1) * smooth((h.casing - 0.3) / 0.7);
      casY += cOut * 8;
      casing.position.set(hx, casY, HZ); casing.rotation.y = h.casing < 1 ? t * 3.2 : 0;
      // gaiola
      cagePose(S, t);
      // tremonha + funil
      const tOn = h.tremie > 0 && h.casingOut < 1;
      tremie.visible = funnel.visible = tOn;
      const FUN_BOT = CAS_TOP + 0.25;
      if (tOn) {
        const cTopNow = hs.conc ?? HP.tip;
        const bot = h.pour > 0 ? Math.max(HP.tip + 0.3, Math.min(cTopNow - 2.8, FLOOR - 2)) : FUN_BOT - (FUN_BOT - (HP.tip + 0.3)) * smooth(h.tremie);
        tremie.position.set(hx, bot, HZ); tPipe.scale.y = FUN_BOT - bot;
        for (let i = 0; i < 12; i++) { const y = (FUN_BOT - bot) - 0.4 - i * 3; if (y > 0.1) { _o.position.set(0, y, 0); _o.scale.set(1, 1, 1); _o.rotation.set(0, 0, 0); _o.updateMatrix(); imCollar.setMatrixAt(i, _o.matrix); } else imCollar.setMatrixAt(i, ZERO); }
        imCollar.instanceMatrix.needsUpdate = true;
        funnel.position.set(hx, FUN_BOT, HZ); funnelConc.visible = h.pour > 0.02 && h.pour < 0.98;
      }
      // arrasamento: pedaços caindo da cabeça da estaca herói
      const cutK = hs.cut ?? 0, falling = cutK > 0 && cutK < 1;
      chunks.visible = falling;
      if (falling) for (let i = 0; i < 8; i++) { const ph = L.fract(t * 1.6 + i / 8), a = i * 2.4; _o.position.set(hx + Math.cos(a) * (0.5 + ph * 0.8), Math.max(FLOOR + 0.1, OVER_H - 0.2 - ph * ph * 3), HZ - 0.3 + Math.sin(a) * 0.3); _o.rotation.set(t * 3 + i, i, 0); _o.scale.setScalar(0.8 + (i % 3) * 0.3); _o.updateMatrix(); chunks.setMatrixAt(i, _o.matrix); }
      chunks.instanceMatrix.needsUpdate = true;
    } else slings.forEach((s) => (s.visible = false));
    if (!heroOn) funnelChains.forEach((c) => (c.visible = false));

    // ---------- perfuratriz ----------
    const rp = rigPose(S, t);
    rig.root.visible = !!rp;
    if (rp) {
      const mp = machinePose(rig, rp.x, rp.z, rp.yaw, 5.6);
      const o = { x: mp.x, y: mp.y, z: mp.z, yaw: rp.yaw, pitch: rp.mast < 1 ? mp.pitch : 0, travelL: rp.travelL, travelR: rp.travelR, mast: rp.mast };
      const d = rp.drill;
      if (d && d.bucket !== null) {
        const push = d.push ?? 0;
        o.push = push; o.drop = rig.headBase(push) - 1.7 - (d.bucket - mp.y);
        o.spin = d.spin ? t * 3.2 : 0; o.fill = d.fill; o.open = d.open; o.clump = d.clump; o.slew = -1.1 * d.slew;
        const ly = Lo.layerAt(Math.min(FLOOR - 0.1, d.depth ?? FLOOR)); o.soil = ly.color;
      } else { o.drop = 0.3; o.spin = rp.spin ? t * 3.2 : 0; o.slew = 0; o.fill = 0; }
      rig.set(o);
    }
    // pilha de solo
    const dumps = dp.dumps + (h.casing >= 1 ? 1 : 0), heapOut = 1 - ss(45.3, 46.3, st);
    for (let i = 0; i < NLUMP; i++) for (let j = 0; j < 3; j++) {
      const on = i < dumps && heapOut > 0.01 && b.rigIn > 0;
      if (!on) { imLump.setMatrixAt(i * 3 + j, ZERO); continue; }
      const a = i * 1.9 + j * 2.1, r = 0.2 + j * 0.45 + i * 0.12;
      _o.position.set(HEAP.x + Math.cos(a) * r, HEAP.y + 0.05 + 0.18 * (NLUMP - i) * 0.15, HEAP.z + Math.sin(a) * r * 0.8);
      _o.rotation.set(a * 0.3, a * 0.7, 0); _o.scale.set((0.95 - 0.1 * j) * heapOut, (0.3 + 0.05 * i) * heapOut, (0.8 - 0.1 * j) * heapOut); _o.updateMatrix(); imLump.setMatrixAt(i * 3 + j, _o.matrix);
    }
    imLump.instanceMatrix.needsUpdate = true;
    // mangote: abastece durante a perfuração, recolhe durante a concretagem
    const hoseOn = h.casing > 0.3 && h.casingOut < 1;
    hose.visible = hoseFlow.mesh.visible = hoseOn;
    if (hoseOn) hoseFlow.update(t, { speed: h.pour > 0 ? -0.18 : 0.16, amount: (h.drill > 0 && h.drill < 1) || (h.pour > 0 && h.pour < 1) ? 1 : 0.0001, size: 0.09 });

    // ---------- guindaste ----------
    const cp = cranePose(S);
    crane.root.visible = !!cp; crane.hook.visible = !!cp;
    if (cp) {
      const mp = machinePose(crane, cp.x, cp.z, cp.yaw, 7.2);
      let target = [cp.x + Math.sin(cp.yaw) * 14, cp.z + Math.cos(cp.yaw) * 14], hookY = mp.y + 30;
      const hk = craneHook(S, t);
      if (hk && !cp.moving) { target = [hk.x, hk.z]; hookY = hk.y; }
      const res = crane.set({ x: mp.x, y: mp.y, z: mp.z, yaw: cp.yaw, pitch: cp.moving ? mp.pitch : 0, travel: cp.travel, target, hookY });
      // lingas até a gaiola / correntes até o funil
      const cageHang = hk && hk.kind === 'cage' && !cp.moving;
      slings.forEach((s, i) => { s.visible = !!cageHang; if (cageHang) { hCage.updateMatrixWorld(true); const a = i / 4 * 2 * PI + PI / 4; tmpA.set(RC * Math.cos(a), cageLen, RC * Math.sin(a)).applyMatrix4(hCage.matrixWorld); tmpB.copy(res.hook).add(tmpV.set(0, -1.3, 0)); P.placeRod(s, tmpA, tmpB); } });
      const fun = hk && hk.kind === 'funnel' && !cp.moving;
      funnelChains.forEach((c, i) => { c.visible = !!fun; if (fun) { tmpA.set(hx + (i ? 0.86 : -0.86), funnel.position.y + 0.95, HZ); tmpB.copy(res.hook).add(tmpV.set(0, -1.3, 0)); P.placeRod(c, tmpA, tmpB); } });
    } else { slings.forEach((s) => (s.visible = false)); funnelChains.forEach((c) => (c.visible = false)); }

    // ---------- betoneira ----------
    const arr = lin(41.3, 43.4, st), dep = lin(45.1, 46.4, st);
    const mixOn = arr > 0 && dep < 1;
    mixer.root.visible = mixOn;
    if (mixOn) {
      // desce a rampa de ré (x = MX) e faz a curva de ré até ficar com a traseira para o funil
      const MX = RAMP_X1 - 1.4, A = [MX, 6.0], Cc = [MX, 14.15], C = [hx + 2.0 + 4.95, 14.15], START = Lo.RAMP.z0 - 14;
      const s = dep > 0 ? 1 - smooth(dep) : smooth(arr), s0 = 0.62;     // s: 0 = no alto da rua de trás, 1 = estacionada
      let x, z, yaw, dist;
      if (s < s0) { const k = s / s0; x = MX; z = START + (A[1] - START) * k; yaw = PI; dist = z; }
      else { const u = (s - s0) / (1 - s0), iu = 1 - u;
        x = iu * iu * A[0] + 2 * iu * u * Cc[0] + u * u * C[0]; z = iu * iu * A[1] + 2 * iu * u * Cc[1] + u * u * C[1];
        const tx = 2 * iu * (Cc[0] - A[0]) + 2 * u * (C[0] - Cc[0]), tz = 2 * iu * (Cc[1] - A[1]) + 2 * u * (C[1] - Cc[1]);
        yaw = Math.atan2(-tx, -tz); dist = A[1] - START + u * 9; }
      const mp = machinePose(mixer, x, z, yaw, 6.4);
      const parked = arr >= 1 && dep <= 0;
      const pouring = h.pour > 0 && h.pour < 1;
      mixer.set({ x: mp.x, y: mp.y, z: mp.z, yaw, pitch: mp.pitch, dist, drum: pouring ? -t * 2.6 : t * 1.2,
        chuteYaw: parked ? Math.atan2(HZ - 14.15, 2.0) : 0, chutePitch: parked ? 0.12 : -0.15, flow: pouring ? 1 : 0, streamDrop: 0.6 });
    }
    // ---------- setas de carga ----------
    const ld = S.load, la = ld.a;
    loadG.visible = la > 0.01;
    if (loadG.visible) {
      const both = ld.both;
      mLoad.opacity = la * (1 - 0.35 * Math.max(ld.tip, ld.side) + 0.35 * both);
      bigDown.position.set(hx, CUT + 0.35 + 4.2 + (1 - ld.down) * 6 + 0.25 * Math.sin(t * 5) * ld.down, AZ + 0.1); bigDown.visible = ld.down > 0.01;
      downChev.update(t, { speed: 0.35, amount: la * ld.down * (0.55 + 0.45 * both), size: 1.1 });
      // ponta: setas para cima sob a ponta (pressão do solo)
      mTip.opacity = la * ld.tip; bulb.material.opacity = 0.58 * la * ld.tip; tipLine.material.opacity = la * ld.tip;
      imTip.visible = bulb.visible = tipLine.visible = ld.tip > 0.01;
      tipXs.forEach((dx, i) => { const k = clamp01(ld.tip * 1.6 - Math.abs(i - 2) * 0.25), pul = 0.12 * Math.sin(t * 5 + i), len = 1 - 0.18 * Math.abs(dx); _o.position.set(hx + dx, HP.tip - 4.0 - 0.25 * (1 - k) + pul, AZ); _o.rotation.set(0, 0, PI / 2); _o.scale.set(len * k, k, 1); _o.updateMatrix(); imTip.setMatrixAt(i, _o.matrix); });
      imTip.instanceMatrix.needsUpdate = true;
      // lateral: setas para cima no contato estaca–solo, acendendo de cima para baixo
      mSide.opacity = la * Math.min(1, ld.side * 1.4);
      imSide.visible = ld.side > 0.01;
      sideYs.forEach((y, i) => { const k = clamp01(ld.side * (sideYs.length + 3) - i); [-1, 1].forEach((s, j) => { const off = 0.18 * Math.sin(t * 4 - i * 0.7); _o.position.set(hx + s * (R + 1.0), y - 1.1 + off, AZ); _o.rotation.set(0, 0, PI / 2); _o.scale.set(k, k, 1); _o.updateMatrix(); imSide.setMatrixAt(i * 2 + j, _o.matrix); }); });
      imSide.instanceMatrix.needsUpdate = true;
      sideLines.forEach((m) => { m.visible = ld.side > 0.01; m.material.opacity = la * ld.side * 0.9; const k = clamp01(ld.side * 1.15); m.scale.y = Math.max(0.01, (FLOOR - HP.tip) * k); m.position.y = FLOOR - (FLOOR - HP.tip) * k / 2; });
      sideFlows.forEach((f) => { f.mesh.visible = ld.side > 0.01; f.update(t, { speed: 0.05, amount: la * ld.side, head: clamp01(ld.side * 1.2) > 0.99 ? 1 : 1, tail: 1 - clamp01(ld.side * 1.15) }); });
    }

    // ---------- operários ----------
    workersUpdate(S, t);
    void anyPile; void cam;
  }

  /* ---------- gaiola herói: montagem deitada → içamento → descida ---------- */
  const CAGE_T = new THREE.Vector3(-5, FLOOR, 10), CAGE_F = new THREE.Vector3(-9, FLOOR, -19.1);   // topo e pé da gaiola deitada
  const CAGE_H = new THREE.Vector3().subVectors(CAGE_T, CAGE_F).normalize();                        // direção horizontal pé → topo
  const _Y = new THREE.Vector3(0, 1, 0), _ax = new THREE.Vector3(), _sw = new THREE.Euler();
  function cagePose(S, t) {
    const h = S.hero, st = S.st;
    const asm = lin(33.6, 37.6, st);
    hCage.visible = asm > 0;
    if (!hCage.visible) return;
    // montagem: barras (uma a uma) → espiral (enrolando) → roletes e alças
    const nb = Math.min(NB, Math.ceil(smooth(clamp01(asm / 0.35)) * NB));
    hBars.geometry.setDrawRange(0, asm >= 0.35 ? Infinity : nb * perBar);
    hHelix.visible = asm > 0.35; hHelix.geometry.setDrawRange(0, Math.floor(helixIdx * clamp01((asm - 0.35) / 0.5) / 3) * 3);
    hExtras.visible = asm > 0.85;
    void barVerts;
    const lift = h.cageLift, down = h.cageDown;
    const hook = craneHook(S, t);
    if (lift < 0.6) {  // deitada sobre calços; no içamento o topo sobe sob o gancho e o pé arrasta
      const a = smooth(clamp01(lift / 0.6)) * PI / 2, y0 = FLOOR + 0.25 + RC;
      _ax.copy(CAGE_H).multiplyScalar(Math.cos(a)); _ax.y = Math.sin(a); _ax.normalize();
      const foot = new THREE.Vector3(CAGE_T.x - CAGE_H.x * cageLen * Math.cos(a), y0, CAGE_T.z - CAGE_H.z * cageLen * Math.cos(a));
      hCage.position.copy(foot); hCage.quaternion.setFromUnitVectors(_Y, _ax);
      if (lift > 0) hCage.rotateY(0.04 * Math.sin(t * 2.3));
      return;
    }
    if (down >= 1) { hCage.position.set(hx, HP.tip + 0.15, HZ); hCage.rotation.set(0, 0, 0); return; }
    // em pé, pendurada no gancho (balança um pouco)
    const sway = 0.012 * Math.sin(t * 1.7) * (1 - down), sway2 = 0.01 * Math.cos(t * 1.3) * (1 - down);
    const bot = hook ? hook.y - 2.6 - cageLen : FLOOR;
    hCage.position.set(hook ? hook.x : hx, Math.max(bot, HP.tip + 0.15), hook ? hook.z : HZ); hCage.rotation.set(sway, 0, sway2);
  }
  /** onde o gancho do guindaste está (mundo) e o que carrega */
  function craneHook(S, t) {
    const h = S.hero, b = S.build;
    const SLING = 2.6;
    if (h.casingOut > 0 && h.casingOut < 1) return { x: hx, z: HZ, y: FLOOR - CAS_LEN + 1 + h.casingOut * 8 + CAS_LEN + SLING, kind: 'casing' };
    if (b.piles > 0) {   // time-lapse: gaiola da estaca em içamento
      const kc = clamp01((b.piles - 0.5 * W) / (1 - W)) * (others.length - 1), i = Math.round(kc), p = others[Math.min(others.length - 1, i)];
      const s = pileState(p, S); const off = s.cage ?? 0;
      return { x: p.x, z: p.z, y: CAGE_TOP + off + SLING, kind: 'pile' };
    }
    if (h.tremie > 0 || h.pour > 0) return { x: hx, z: HZ, y: CAS_TOP + 0.25 + 0.95 + SLING, kind: 'funnel' };
    if (h.cageDown > 0) { const k = smooth(h.cageDown); const bot = FLOOR + 1.5 + ((HP.tip + 0.15) - (FLOOR + 1.5)) * k; return { x: hx, z: HZ, y: bot + cageLen + SLING, kind: 'cage' }; }
    if (h.cageLift > 0) {
      const lift = h.cageLift;
      if (lift < 0.6) { const a = smooth(lift / 0.6) * PI / 2; return { x: CAGE_T.x, z: CAGE_T.z, y: FLOOR + 0.25 + RC + cageLen * Math.sin(a) + SLING + 0.3, kind: 'cage' }; }
      const k = smooth((lift - 0.6) / 0.4), c = Lo.SITE.crawler;
      const a0 = Math.atan2(CAGE_T.x - c.x, CAGE_T.z - c.z), a1 = Math.atan2(hx - c.x, HZ - c.z), r0 = Math.hypot(CAGE_T.x - c.x, CAGE_T.z - c.z), r1 = Math.hypot(hx - c.x, HZ - c.z);
      const a = a0 + (a1 - a0) * k, r = r0 + (r1 - r0) * k;
      return { x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r, y: FLOOR + 1.5 + Math.sin(k * PI) * 1.2 + cageLen + SLING, kind: 'cage' };
    }
    if (S.st >= 33.6 && S.st < 39) return { x: CAGE_T.x, z: CAGE_T.z, y: FLOOR + 9 + 0.5 * Math.sin(t * 0.7), kind: 'idle' };
    return null;
  }
  /* ---------- operários: montagem da gaiola, guia da gaiola, funil, arrasamento ---------- */
  function workersUpdate(S, t) {
    const h = S.hero, b = S.build, st = S.st;
    const set = (w, on, x, z, ry, y = FLOOR) => { w.visible = on; if (on) { w.position.set(x, y, z); w.rotation.set(0, ry, 0); } };
    const asm = st >= 33.6 && h.cageLift < 0.3;
    const arr = b.arras > 0 && b.arras < 1;
    if (asm) {
      const k = lin(33.6, 38.6, st);
      const nx = CAGE_H.z, nz = -CAGE_H.x, at = (u, side) => [CAGE_T.x - CAGE_H.x * cageLen * u + nx * side, CAGE_T.z - CAGE_H.z * cageLen * u + nz * side];
      const w0 = at(0.15 + 0.6 * k, 1.15), w1 = at(0.8 - 0.55 * k, -1.2), ang = Math.atan2(nx, nz);
      set(workers[0], true, w0[0], w0[1], ang + PI);
      set(workers[1], true, w1[0], w1[1], ang);
    } else if (arr) {
      const j = Math.min(63, Math.floor(b.arras * 64 / 1.0)), pa = [HP, ...others][j], pb = [HP, ...others][Math.min(63, j + 7)];
      set(workers[0], true, pa.x + 1.0, (pa.front ? pa.z - 1.2 : pa.z + 0.9), pa.front ? -2.4 : -PI / 2);
      set(workers[1], true, pb.x - 1.0, pb.z + 0.9, PI / 2);
    } else { workers[0].visible = workers[1].visible = false; }
    jack.visible = jack2.visible = arr;
    if (arr) { const sh = 0.02 * Math.sin(t * 60); jack.position.set(workers[0].position.x - 0.45 * Math.sin(workers[0].rotation.y), FLOOR + 0.45 + sh, workers[0].position.z - 0.45 * Math.cos(workers[0].rotation.y)).add(tmpV.set(Math.sin(workers[0].rotation.y) * 0.9, 0, Math.cos(workers[0].rotation.y) * 0.9)); jack.rotation.z = 0.15;
      jack2.position.set(workers[1].position.x + Math.sin(workers[1].rotation.y) * 0.45, FLOOR + 0.45 - sh, workers[1].position.z + Math.cos(workers[1].rotation.y) * 0.45); jack2.rotation.z = -0.15; }
    // guia da gaiola junto ao furo e operador do funil
    const guide = h.cageDown > 0 && h.cageDown < 1 || (h.cageLift > 0.6);
    set(workers[2], guide || (h.tremie > 0 && h.casingOut < 1), hx - 2.2, HZ - 1.6, 0.9);
    set(workers[3], h.pour > 0 && h.pour < 1 || (h.tremie > 0 && h.pour <= 0), hx + 1.3, HZ - 2.2, -0.6);
  }

  return { update };
}

/** operário de reserva (se o módulo cidade não publicar shared.makeWorker) */
function fallbackWorker(L, Mt, seed) {
  const g = new L.THREE.Group();
  g.add(L.cyl(0.17, 0.15, 0.85, Mt.paint('#2f4f7a'), 0, 0.42, 0, 10));
  g.add(L.cyl(0.22, 0.2, 0.62, Mt.paint('#ff7a1a'), 0, 1.15, 0, 10));
  g.add(L.sph(0.12, Mt.paint('#c68e64'), 0, 1.6, 0));
  g.add(L.sph(0.14, Mt.paint(seed % 2 ? '#f5f5f0' : '#f2c230'), 0, 1.68, 0));
  return g;
}

/** estante de teste: chão da cava e face em camadas com furos (só quando o módulo terreno não está carregado) */
function standIn(ctx, P) {
  const { L, THREE, scene, Lo, Mt } = ctx, ZF = Lo.ZF, F = Lo.PIT.bottom;
  const g = new THREE.Group(); scene.add(g);
  const floor = L.box(38, 0.4, 35, Mt.soil('#9c8466'), 0, F - 0.2, (Lo.PIT.z0 + ZF) / 2); g.add(floor);
  const ramp = new THREE.Mesh(new THREE.PlaneGeometry(8, Math.hypot(28.2, 13.5)), Mt.soil('#8f7a5e', { m: { side: THREE.DoubleSide } }));
  ramp.rotation.x = -PI2 + Math.atan2(13.5, 28.2); ramp.position.set(12, F / 2 + 0.05, (Lo.RAMP.z0 + Lo.RAMP.z1) / 2); g.add(ramp);
  for (const ly of Lo.LAYERS) {
    const top = Math.min(ly.top, 0), bot = ly.bot;
    const s = new THREE.Shape([[-70, bot], [70, bot], [70, top], [-70, top]].map((p) => new THREE.Vector2(...p)));
    if (top > F) s.holes.push(new THREE.Path([[-19, Math.max(F, bot) + 0.001], [19, Math.max(F, bot) + 0.001], [19, top - 0.001], [-19, top - 0.001]].map((p) => new THREE.Vector2(...p))));
    for (const p of Lo.PILE.list.filter((q) => q.front)) { const y1 = Math.min(top, F) - 0.002, y0 = Math.max(bot, p.tip - 0.1) + 0.002; if (y1 - y0 > 0.05) s.holes.push(new THREE.Path([[p.x - 0.78, y0], [p.x + 0.78, y0], [p.x + 0.78, y1], [p.x - 0.78, y1]].map((q) => new THREE.Vector2(...q)))); }
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), Mt.soil(ly.color)); m.position.z = ZF; m.receiveShadow = true; g.add(m);
  }
  const top = L.box(140, 0.3, 95, Mt.soil('#7b6a58'), 0, -0.15, ZF - 47.5); top.visible = false; g.add(top);
}
const PI2 = Math.PI / 2;
