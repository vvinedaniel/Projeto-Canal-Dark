// Cenário `lixo` (59,8–74,3 s, PH14–16): o destino do cocô. Dono: agente lixo.
// Dentro (59,8–70,1): vaso da estação em corte → o cocô cai no saquinho → o saquinho desce ao recipiente → a aba
//   fecha → o êmbolo prensa → "Dias depois" o recipiente enche → o astronauta o tira (braço esticado, careta), tampa e
//   leva até a pilha de lixo → empurra tudo pela escotilha. Mergulho na escotilha (troca de túnel, escuro curto).
// Fora (70,1–74,3): dentro do porão da nave de carga em raio-x (bolsas e recipientes se acomodando) → a câmera sai pelo
//   casco e recua mostrando a nave acoplada à estação, Terra embaixo — pronta para o corte de `reentrada`.
import * as Mt from './comum/materials.js';
import { spaceBackdrop } from './comum/fundo.js';
import { makeModule } from './comum/modulo.js';
import { makeToilet } from './comum/vaso.js';
import { makeAstronaut, POSES, mixPose } from './comum/astronauta.js';
import { makeStation } from './comum/iss.js';
import { makeCargo } from './comum/cargueiro.js';
import { makeEarth } from './comum/terra.js';
import { makeSpace } from './comum/espaco.js';
import { faceEarth } from './orbita.js';
import { makeCanister } from './lixo/recipiente.js';
import { makeTrashKit } from './lixo/lixo.js';

export function create(L, { PH, def }) {
  const { THREE, V, sstep, prog, pulse, lerp, ease } = L;
  const scene = new THREE.Scene();
  const T = {
    bagIn: 60.2, fall0: 60.5, fall1: 61.1, close0: 61.2, close1: 61.65,
    bagDrop0: 61.75, bagDrop1: 62.75,                       // "saquinho, que vai para um recipiente"
    lid0: 63.1, lid1: 63.55, press0: 63.95, press1: 64.45,   // "fechado" e "prensado"
    lapse0: 64.75, lapse1: 65.35,                            // dias depois: enche
    pull0: 65.45, pull1: 66.3, cap0: 66.25, cap1: 66.75,    // "não pode ficar lá": tira e tampa
    turn0: 66.75, turn1: 67.55, carry0: 67.0, carry1: 68.45, // leva até a pilha ("recipientes vão para o lixo")
    push0: 68.55, push1: 69.85, dive: 70.1                   // empurra pela escotilha; mergulho
  };
  const INSIDE = (t) => t < T.dive;

  /* ================= DENTRO: módulo + vaso + recipiente + astronauta + lixo ================= */
  const inside = new THREE.Group(); scene.add(inside);
  const holdIn = new THREE.Group(); inside.add(holdIn);
  const rig = spaceBackdrop(L, holdIn, { studio: { size: 3, sunDir: [0.45, 1, 0.8], sun: 2.6, hemi: 0.9 }, earth: { dir: [0.05, -0.85, -0.52], ang: 0.5 } });
  const bgIn = holdIn.background, fogIn = holdIn.fog;

  const mod = makeModule(L, { length: 5.4, cut: true, window: false, seed: 14, clutter: 0.8,
    keep: [{ face: 'floor', x0: -2.0, x1: -0.4 }, { face: 'back', x0: -2.0, x1: -0.4 }, { face: 'floor', x0: 1.0, x1: 2.7 }] });
  inside.add(mod.root);
  const A = mod.anchors || {};
  const floorY = A.floorY ?? -1;

  // vaso (mesmo modelo do cenário banheiro) no piso, encostado na parede do fundo
  const toilet = makeToilet(L, {});
  const toiletPos = V(-1.2, floorY, -0.5);
  toilet.root.position.copy(toiletPos); inside.add(toilet.root);
  inside.updateMatrixWorld(true);
  // o recipiente do vaso é trocado pelo nosso (em corte, com camadas, aba e êmbolo), no mesmo lugar e tamanho
  const P = toilet.parts || {};
  // tamanho: caixa da casca do recipiente do vaso (1ª malha do grupo); posição: origem do grupo (fundo do recipiente)
  const shell = P.canister ? P.canister.children.find((o) => o.isMesh && !o.isInstancedMesh) : null;
  const cb = new THREE.Box3(); if (shell) cb.setFromObject(shell); if (cb.isEmpty()) cb.setFromCenterAndSize(V(toiletPos.x, toiletPos.y + 0.2, toiletPos.z), V(0.22, 0.3, 0.22));
  const cs = cb.getSize(V());
  const canBase = P.canister ? P.canister.getWorldPosition(V()) : V(toiletPos.x, cb.min.y, toiletPos.z);
  const seatTop = P.seat ? P.seat.getWorldPosition(V()).y - canBase.y : cs.y + 0.2;
  const can = makeCanister(L, Mt, { r: Math.min(0.16, Math.max(0.08, Math.min(cs.x, cs.z) / 2 - 0.012)), h: Math.min(0.5, Math.max(0.2, cs.y - 0.012)), max: 10, seatY: seatTop });
  if (P.canister) P.canister.visible = false;
  can.root.position.copy(canBase); inside.add(can.root);
  // fluxo de ar (setas azul-claras) puxando para dentro do assento e descendo ao recipiente
  const air = new L.Chevrons([[canBase.x, canBase.y + seatTop + 0.3, canBase.z], [canBase.x, canBase.y + seatTop, canBase.z], [canBase.x, canBase.y + can.h + 0.05, canBase.z]], { n: 5, size: 0.035, color: '#9fe3ff', normal: [0, 0, 1] });
  inside.add(air.mesh);

  // astronauta de bordo (polo + calça)
  const astro = makeAstronaut(L, { outfit: 'iss', seed: 5 });
  astro.root.rotation.order = 'YXZ'; inside.add(astro.root);

  // escotilha aberta no fim do módulo (anteparo no formato do corredor, aro, porta rebatida) + vestíbulo escuro
  const hatchX = (A.x1 ?? 2.7) - 0.12, hatch = V(hatchX, floorY + 1.0, 0);
  const hatchG = new THREE.Group(); hatchG.position.set(hatchX, 0, 0); inside.add(hatchG);
  const wallM = Mt.panelWhite('#dfe2df'), ringM = Mt.steel('#a9b0b7', { scale: 1.5, bump: 0.04, color: 0.08, pores: 0.03 }), darkM = L.mat('#1b2229', { roughness: 0.9, side: THREE.DoubleSide });
  {
    const hw = 0.62, hr = 0.16;
    const sq = (s) => { const p = []; const c = [[hw - hr, hw - hr], [-(hw - hr), hw - hr], [-(hw - hr), -(hw - hr)], [hw - hr, -(hw - hr)]]; c.forEach(([x, y], i) => { for (let k = 0; k <= 6; k++) { const a = (i * Math.PI) / 2 + (k / 6) * (Math.PI / 2); p.push([x + Math.cos(a) * hr * s, y + Math.sin(a) * hr * s]); } }); return p; };
    const Ah = 1.0, Ch = 0.3, disk = [[Ah, -(Ah - Ch)], [Ah, Ah - Ch], [Ah - Ch, Ah], [-(Ah - Ch), Ah], [-Ah, Ah - Ch], [-Ah, -(Ah - Ch)], [-(Ah - Ch), -Ah], [Ah - Ch, -Ah]];
    const y0 = floorY + 1.0;
    const wall = L.extrude(disk, 0.05, wallM, { holes: [sq(1)] }); wall.rotation.y = -Math.PI / 2; wall.position.set(0, y0, 0); hatchG.add(wall);
    const rim = L.extrude(sq(1.12), 0.12, ringM, { holes: [sq(1)] }); rim.rotation.y = -Math.PI / 2; rim.position.set(-0.06, y0, 0); hatchG.add(rim);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * L.TAU + 0.39; hatchG.add(L.cyl(0.018, 0.018, 0.03, ringM, -0.13, y0 + Math.sin(a) * 0.62, Math.cos(a) * 0.62, 10).rotateZ(Math.PI / 2)); } // travas
    const tun = L.extrude(sq(1.05), 0.7, darkM, { holes: [sq(1)] }); tun.rotation.y = -Math.PI / 2; tun.position.set(0.7, y0, 0); hatchG.add(tun);
    const door = L.extrude(sq(1.06), 0.07, Mt.panelWhite('#cfd3d0'), {}); door.rotation.y = -Math.PI / 2 - 1.75; door.position.set(-0.12, y0, -0.75); hatchG.add(door);
    const crank = L.torus(0.12, 0.014, ringM, -0.05, y0, -0.95); crank.rotation.y = 1.75 - Math.PI / 2; hatchG.add(crank);
    hatchG.add(L.box(0.04, 1.1, 1.1, L.glow('#bfe2ff', 0.18), 0.68, y0, 0)); // luz fria lá dentro (a nave de carga)
  }

  // lixo flutuando antes da escotilha: bolsas de tecido, sacos enrolados com fita, outros recipientes
  const kit = makeTrashKit(L, Mt);
  const pileHome = V(hatchX - 0.95, floorY + 1.0, 0.05);
  const items = [], rd = L.rng(77);
  const addItem = (obj, x, y, z) => { const g = new THREE.Group(); g.add(obj); inside.add(g); items.push({ g, base: V(x, y, z), ph: rd() * 6, spin: (rd() - 0.5) * 0.5, r0: V(rd() * 6, rd() * 6, rd() * 6) }); return g; };
  addItem(kit.ctb(1, 0.9), 0.15, 0.22, -0.05); addItem(kit.ctb(2, 0.8), -0.2, -0.3, 0.2); addItem(kit.ctb(3, 0.95), 0.4, -0.2, -0.3);
  addItem(kit.wrapped(4), -0.15, 0.4, -0.3); addItem(kit.wrapped(5, 1.1), 0.45, 0.35, 0.2); addItem(kit.wrapped(6, 0.9), -0.35, 0.05, -0.25);
  addItem(kit.wrapped(8, 1.0), 0.15, -0.42, 0.05);
  addItem(kit.canister(1), 0.0, 0.0, 0.35); addItem(kit.canister(2), 0.6, 0.05, -0.05);

  /* ================= FORA: estação + nave de carga acoplada + Terra ================= */
  const outside = new THREE.Group(); scene.add(outside);
  const holdOut = new THREE.Group(); outside.add(holdOut);
  const SUN = [0.6, 0.55, 0.45]; // mesmo sol do cenário orbita
  const space = makeSpace(L, holdOut, { sunDir: SUN });
  const bgOut = holdOut.background || new THREE.Color('#02040a');
  const station = makeStation(L, {}); outside.add(station.root);
  const cargo = makeCargo(L, {});
  const port = station.ports && station.ports.cargo;
  // convenção (iss.js/cargueiro.js): escotilha da nave na origem do porto, corpo indo para −Y local
  if (port) port.add(cargo.root); else outside.add(cargo.root);
  outside.updateMatrixWorld(true);
  // porão: c.hold (centro), c.holdRadius, c.holdHalf; eixo da nave = −Y local (da escotilha para a popa)
  const q = cargo.root.getWorldQuaternion(new THREE.Quaternion());
  const AX = V(0, -1, 0).applyQuaternion(q).normalize();
  const O = cargo.hold ? cargo.hold.getWorldPosition(V()) : V(0, -2.9, 0).applyMatrix4(cargo.root.matrixWorld);
  const hl = cargo.holdHalf ?? 2.0, rc = cargo.holdRadius ?? 1.35;
  // lado da câmera: pelo vão entre as prateleiras do porão (ângulo ≈ 1,45 rad no plano xz local), de frente para o sol
  const SD = V(Math.cos(1.45), 0, Math.sin(1.45)).applyQuaternion(q).normalize(), UP = V().crossVectors(SD, AX).normalize();
  const cfr = (a, s, u) => O.clone().addScaledVector(AX, a).addScaledVector(SD, s).addScaledVector(UP, u);
  // carga dentro do porão (no espaço do mundo, acompanhando a nave)
  const cargoItems = [], rc2 = L.rng(9);
  for (let i = 0; i < 18; i++) {   // coluna central do porão (entre as prateleiras), enchendo da popa para a escotilha
    const kind = i % 3, obj = kind === 0 ? kit.canister(i) : kind === 1 ? kit.wrapped(20 + i, 1.5) : kit.ctb(30 + i, 1.15);
    const g = new THREE.Group(); g.add(obj); outside.add(g);
    const row = Math.floor(i / 3), ang = (i % 3) * 2.1 + row * 0.9, rr = 0.32;
    const a = lerp(hl * 0.8, -hl * 0.85, row / 5);
    cargoItems.push({ g, home: cfr(a, Math.cos(ang) * rr, Math.sin(ang) * rr), from: cfr(-hl - 1.2, (rc2() - 0.5) * 0.3, (rc2() - 0.5) * 0.3), t0: 69.2 + i * 0.13, rot: V(rc2() * 6, rc2() * 6, rc2() * 6) });
  }
  const earth = makeEarth(L, { radius: 400, sunDir: SUN }); outside.add(earth.root);
  faceEarth(THREE, earth, 10.5, -81);
  earth.root.position.set(0, -470, 0);

  /* ================= trajeto do recipiente (no espaço do módulo) ================= */
  const canOut = V(canBase.x + 0.3, floorY + 1.05, canBase.z + 0.8);          // puxado para fora e para cima
  const canPile = V(pileHome.x - 0.55, pileHome.y - 0.05, pileHome.z + 0.35);   // chega na pilha
  const toHatch = V().subVectors(hatch, pileHome);
  const canPos = (t) => {
    const pull = ease.io(prog(t, T.pull0, T.pull1)), carry = ease.io(prog(t, T.carry0, T.carry1)), push = ease.io(prog(t, T.push0, T.push1));
    const p = V().lerpVectors(canBase, canOut, pull).lerp(canPile, carry);
    p.addScaledVector(toHatch, push * 0.75); p.x += sstep(0.6, 1, push) * 0.9; p.z = lerp(p.z, 0, sstep(0.5, 1, push));
    return p;
  };

  /* ================= câmera ================= */
  const C = canBase, c = (x, y, z) => [C.x + x, C.y + y, C.z + z];
  const ph = pileHome, hp = hatch;
  const camIn = L.camRail([
    { t: 59.8, p: c(0.75, 1.55, 2.35), l: c(0, 0.2, 0), fov: 34 },
    { t: 61.3, p: c(0.5, 1.25, 2.05), l: c(0, 0.12, 0), fov: 34 },
    { t: 62.7, p: c(0.38, 0.7, 1.65), l: c(0, 0.06, 0), fov: 34 },
    { t: 64.6, p: c(-0.22, 0.62, 1.55), l: c(0, 0.06, 0), fov: 34 },
    { t: 65.75, p: [-0.5, 0.6, 3.75], l: [-0.8, -0.5, -0.1], fov: 38 },
    { t: 66.7, p: [-0.25, 0.65, 3.7], l: [-0.5, -0.35, 0.1], fov: 38 },
    { t: 67.6, p: [-0.15, 0.6, 3.7], l: [-0.4, -0.35, 0.1], fov: 38 },
    { t: 68.6, p: [1.05, 0.7, 3.5], l: [1.2, -0.35, 0.0], fov: 38 },
    { t: 69.75, p: [1.55, 0.45, 2.6], l: [2.4, -0.12, 0], fov: 40 },
    { t: 70.15, p: [hp.x - 0.35, hp.y + 0.03, 0.2], l: [hp.x + 1.2, hp.y, 0], fov: 44 }
  ], { drift: 0.01 });
  const wo = (x, y, z) => [O.x + x, O.y + y, O.z + z];
  const camOut = L.camRail([   // a nave fica em pé na tela (eixo = y do mundo); no fim, de cima, Terra ao fundo
    { t: 70.0, p: wo(1.4, 2.4, 10.5), l: wo(0, -1.9, 0), fov: 42 },
    { t: 71.4, p: wo(2.2, 3.6, 13), l: wo(0, -2.7, 0), fov: 40 },
    { t: 72.8, p: wo(3, 5.5, 15.5), l: wo(0, -3.4, 0), fov: 38 },
    { t: 74.3, p: wo(5.5, 10, 23.5), l: wo(0, -4.2, 0), fov: 36 }
  ], { drift: 0.006 });

  /* ================= astronauta: poses ================= */
  // frente do boneco = +z local; esquerda = +x. Puxando: vira para o vaso (−x) com a esquerda para a câmera e a cabeça
  // virada para a câmera (longe do recipiente). Levando: vira para a escotilha (+x), cabeça virada para a câmera.
  const LEGS = { hipL: [-0.75, 0, 0.14], hipR: [-0.45, 0, 0.1], kneeL: 1.25, kneeR: 0.85, ankleL: 0.5, ankleR: 0.4 };
  const GRIM = { brow: -0.7, browTilt: 0.5, smile: -0.75, lid: 0.5 };   // careta discreta
  const PZ = {
    float: { ...(POSES?.float || {}), face: { smile: 0.1 } },
    reach: { ...LEGS, waist: [0.25, 0, 0], chest: [0.12, 0, 0], head: [0.1, 0.1, 0], shoulderL: [-1.2, 0, 0.1], elbowL: 0.2, gripL: 0.15, spreadL: 0.4,
      shoulderR: [-0.45, 0.2, 0.5], elbowR: 1.25, gripR: 0.8 },
    pull: { ...LEGS, waist: [-0.1, 0, 0], chest: [-0.1, 0, 0], neck: [-0.05, 0.45, 0], head: [-0.15, 0.6, -0.12], shoulderL: [-1.4, 0, 0.05], elbowL: 0.04, gripL: 0.85,
      shoulderR: [-0.5, 0.2, 0.55], elbowR: 1.2, gripR: 0.8, face: { ...GRIM, lookX: 0.4 } },
    cap: { ...LEGS, waist: [-0.04, 0, 0], neck: [-0.05, 0.4, 0], head: [-0.12, 0.5, -0.1], shoulderL: [-1.4, 0, 0.05], elbowL: 0.04, gripL: 0.85,
      shoulderR: [-1.4, 0.45, -0.25], elbowR: 0.3, gripR: 0.8, face: { ...GRIM, lookX: 0.4 } },
    carry: { hipL: [0.05, 0, 0.1], hipR: [0.25, 0, 0.06], kneeL: 0.7, kneeR: 0.35, ankleL: 0.6, ankleR: 0.55, waist: [-0.1, 0, 0], chest: [-0.1, 0, 0],
      neck: [-0.25, -0.45, 0], head: [-0.25, -0.6, 0.12], shoulderL: [-1.85, 0, -0.02], shoulderR: [-1.85, 0, -0.02], elbowL: 0.04, elbowR: 0.04, gripL: 0.85, gripR: 0.85,
      face: { ...GRIM, lookX: -0.4 } },
    push: { hipL: [-0.5, 0, 0.12], hipR: [-0.2, 0, 0.1], kneeL: 0.9, kneeR: 0.5, ankleL: 0.5, ankleR: 0.5, waist: [0.15, 0, 0], chest: [0.1, 0, 0], head: [-0.1, -0.3, 0],
      shoulderL: [-1.5, 0, 0.12], shoulderR: [-1.5, 0, 0.12], elbowL: 0.08, elbowR: 0.08, gripL: 0.1, gripR: 0.1, spreadL: 0.5, spreadR: 0.5, face: { smile: 0.45, brow: 0.3, lookX: -0.3 } }
  };
  const mix = (a, b, k) => (mixPose ? mixPose(a, b, k) : (k < 0.5 ? a : b));
  const AN = astro.anchors || {};
  const _e = new THREE.Euler();
  /** aplica a pose e posiciona o quadril para que a mão (L, R ou média M) caia no ponto alvo */
  function placeAstro(p, rot, target, which) {
    if (astro.pose) astro.pose(p);
    astro.root.position.set(0, 0, 0); astro.root.rotation.set(rot[0], rot[1], rot[2]); astro.root.updateMatrixWorld(true);
    const g = V();
    if (AN.gripL && AN.gripR) {
      const a = AN.gripL.getWorldPosition(V()), b = AN.gripR.getWorldPosition(V());
      g.copy(which === 'L' ? a : which === 'R' ? b : a.add(b).multiplyScalar(0.5));
    } else g.set(0, 0.35, 0.55).applyEuler(_e.set(rot[0], rot[1], rot[2]));
    astro.root.position.copy(target).sub(g);
    astro.root.updateMatrixWorld(true);
  }
  const YAW_PULL = -Math.PI / 2 + 0.45, YAW_CARRY = Math.PI / 2 - 0.5;

  /* ================= estado do recipiente (função pura de t) ================= */
  function state(t) {
    const pressK = prog(t, T.press0, T.press1);
    let press = Math.pow(Math.sin(Math.min(1, pressK) * Math.PI), 0.7); // desce e volta
    let layers = t >= T.press0 + 0.25 ? 4 : 3;
    const lp = prog(t, T.lapse0, T.lapse1); // time-lapse: ciclos rápidos de êmbolo enquanto a pilha cresce
    if (lp > 0) { layers = 4 + 6 * ease.io(lp); press = Math.max(0, Math.sin(lp * Math.PI * 4)) * 0.8 * (1 - lp); }
    const lid = t < T.lapse1 ? sstep(T.lid0, T.lid1, t) : 1 - sstep(T.pull0 - 0.25, T.pull0 + 0.05, t);
    return {
      layers, newBag: t >= T.bagIn && t < T.press0 + 0.25, bagDrop: prog(t, T.bagDrop0, T.bagDrop1), squash: sstep(T.press0, T.press0 + 0.25, t),
      fall: prog(t, T.fall0, T.fall1), close: sstep(T.close0, T.close1, t), lid, press,
      cut: sstep(61.9, 62.5, t) * (1 - sstep(T.pull1 - 0.1, T.pull1 + 0.3, t)),
      cap: t >= T.cap1 ? 1 : 0
    };
  }

  return {
    scene,
    ao: { radius: 0.12, intensity: 0.8 },
    envIntensity: 0.55,
    update(t, camera, ui) {
      const inn = INSIDE(t);
      inside.visible = inn; outside.visible = !inn;
      scene.background = inn ? bgIn : bgOut;
      scene.fog = inn ? fogIn : null;
      if (inn) {
        const look = camIn(t, camera);
        can.update(state(t));
        air.update(t, { speed: 0.9, amount: pulse(t, 60.2, 62.0, 0.3, 0.4) });
        if (toilet.setXray) toilet.setXray(sstep(60.6, 61.4, t) * (1 - sstep(T.pull0 - 0.3, T.pull0, t)) * 0.85);
        if (toilet.update) toilet.update(t, { fan: t < T.bagDrop1 ? 1 : 0.15, lid: 1 - sstep(T.lid0, T.lid1, t), bag: 0, layers: 0, piston: 0, thigh: 0 });
        if (mod.setXray) mod.setXray(0);

        // recipiente: sai do vaso, é tampado, levado até a pilha e empurrado com ela
        const cp = canPos(t), carry = ease.io(prog(t, T.carry0, T.carry1)), push = ease.io(prog(t, T.push0, T.push1));
        can.body.position.copy(cp).sub(canBase);
        can.body.rotation.set(0.2 * carry + 0.4 * push, 0.5 * carry, -0.15 * carry + Math.sin(t * 1.3) * 0.04 * carry + push * 0.6);

        // astronauta: chega flutuando, puxa com a mão esquerda (braço esticado, careta), tampa com a direita,
        // gira e leva com os dois braços esticados até a pilha, empurra tudo
        astro.root.visible = t > 65.15;
        if (astro.root.visible) {
          const enter = ease.out(prog(t, 65.15, T.pull0 + 0.1)), capK = prog(t, T.cap0, T.cap1), turn = ease.io(prog(t, T.turn0, T.turn1));
          const side = V(can.r + 0.03, can.h * 0.5, 0).applyEuler(can.body.rotation);
          const mid = V(0, can.h * 0.55, 0).applyEuler(can.body.rotation).add(cp);
          let p, yaw = YAW_PULL, target = cp.clone().add(side), which = 'L';
          if (t < T.pull0) { p = mix(PZ.float, PZ.reach, enter); target.add(V(0.5, 0.35, 0.7).multiplyScalar(1 - enter)); }
          else if (t < T.cap0) p = mix(PZ.reach, PZ.pull, ease.io(prog(t, T.pull0, T.pull0 + 0.45)));
          else if (t < T.turn0) p = mix(PZ.pull, PZ.cap, ease.io(capK));
          else {
            const pushK = ease.io(prog(t, T.push0 - 0.25, T.push0 + 0.45));
            p = mix(mix(PZ.cap, PZ.carry, turn), PZ.push, pushK);
            yaw = lerp(YAW_PULL, YAW_CARRY, turn); which = 'M';
            target = target.lerp(mid, turn);
            if (t > T.push0) target.add(V(0.35, 0, -0.1).multiplyScalar(ease.io(prog(t, T.push0, T.push0 + 0.8)))); // segue o empurrão
            if (t > T.push0 + 0.8) { // solta e recua (ação e reação), abrindo caminho para a câmera
              const tp = canPos(T.push0 + 0.8).add(V(0, can.h * 0.55, 0)).add(V(0.35, 0, -0.1));
              target = tp.add(V(-0.9, 0.05, -0.45).multiplyScalar(ease.out(prog(t, T.push0 + 0.8, T.dive + 0.2))));
            }
          }
          const pitch = lerp(0.95, 0.05, ease.io(prog(t, T.pull0 - 0.2, T.pull1))) + 0.55 * ease.io(prog(t, T.turn0, T.carry0 + 0.6)) * (1 - 0.6 * ease.io(prog(t, T.push0, T.push1)));
          placeAstro(p, [pitch + 0.06 * Math.sin(t * 0.8), yaw + 0.05 * Math.sin(t * 0.5), 0.05 * Math.sin(t * 0.6)], target, which);
          if (t < T.cap1 && AN.gripR) { // tampa de transporte: na mão direita até encaixar
            const hand = AN.gripR.getWorldPosition(V()).sub(cp);
            can.capFromHand(hand.applyEuler(_e.set(-can.body.rotation.x, -can.body.rotation.y, -can.body.rotation.z, 'ZYX')), ease.io(capK));
          }
        }

        // câmera: entre 65,6 e 69,6 acompanha o par astronauta + recipiente (o trilho cuida do resto)
        const wF = sstep(65.45, 66.0, t) * (1 - sstep(69.15, 69.75, t));
        if (wF > 0) {
          const F = V().copy(canPos(t)).add(V(0, can.h * 0.5, 0)).lerp(astro.root.position, 0.45);
          const camF = V(F.x + 0.25, F.y + 1.0, F.z + 3.75), lookF = V(F.x, F.y - 0.62, F.z);
          camera.position.lerp(camF, wF); look.lerp(lookF, wF); camera.lookAt(look);
        }
        rig.focus(look.x, look.y, look.z, 1.8);
        rig.update(t, camera);

        // pilha de lixo: flutua devagar; empurrada, entra pela escotilha (as de trás primeiro)
        for (const it of items) {
          const k = Math.min(1, push * (1.15 + it.base.x * 0.5) - Math.max(0, -it.base.x) * 0.1);
          const into = sstep(0.45, 1, k);
          const P0 = V().copy(pileHome).add(it.base).addScaledVector(toHatch, k * 0.8);
          P0.x += into * 0.9; P0.y = lerp(P0.y, hatch.y + it.base.y * 0.5, into); P0.z = lerp(P0.z, it.base.z * 0.5, into);
          P0.y += Math.sin(t * 0.9 + it.ph) * 0.03; P0.x += Math.sin(t * 0.7 + it.ph * 2) * 0.02;
          it.g.position.copy(P0);
          it.g.rotation.set(it.r0.x + t * it.spin * 0.6, it.r0.y + t * it.spin, it.r0.z + push * 0.8);
        }

        // rótulos (no máximo 2, em sequência) e selo do time-lapse
        const bagP = V().copy(can.root.position).add(can.bag.position).add(V(0, 0.06, 0));
        ui.label('saco', 'Saquinho', bagP, pulse(t, 60.9, 62.45, 0.3, 0.25), { cls: 'accent', stem: 60, dx: -40 });
        ui.label('rec', 'Recipiente', V().copy(canBase).add(V(-can.r, can.h * 0.6, 0)), pulse(t, 62.55, 64.7, 0.3, 0.25), { cls: 'accent', stem: 70, dx: -60 });
        ui.label('cheio', 'Cheio', V().copy(cp).add(V(0, can.h + 0.04, 0)), pulse(t, 65.0, 66.75, 0.25, 0.25), { cls: 'warn', stem: 50 });
        const pc = items.reduce((a, it) => a.add(it.g.position), V()).multiplyScalar(1 / items.length);
        ui.label('lixo', 'Lixo da estação', pc.add(V(-0.45, 0.35, 0)), pulse(t, 68.75, 69.4, 0.2, 0.2), { cls: 'accent', stem: 40, dx: -110 });
        ui.badge('Dias depois', pulse(t, T.lapse0 - 0.05, T.lapse1 + 0.45, 0.2, 0.3));
        ui.dark(sstep(69.92, 70.1, t));
      } else {
        const look = camOut(t, camera);
        if (space.update) space.update(t, camera);
        if (space.focus) space.focus(look.x, look.y, look.z, Math.max(8, hl * 2.5));
        if (earth.update) earth.update(t);
        if (cargo.cutaway) cargo.cutaway(1 - 0.35 * sstep(73.2, 74.3, t));
        for (const it of cargoItems) {
          const k = ease.out(prog(t, it.t0, it.t0 + 1.2));
          it.g.position.lerpVectors(it.from, it.home, k);
          it.g.rotation.set(it.rot.x * (1 - k) + 0.2, it.rot.y * (1 - k), it.rot.z * (1 - k));
        }
        ui.label('nave', 'Nave de carga', cfr(-hl * 0.3, 1.6, 0), pulse(t, 71.95, 74.25, 0.3, 0.2), { cls: 'accent', stem: 60 });
        ui.dark(1 - sstep(70.1, 70.35, t));
      }
    }
  };
}
