// Recipiente de sólidos do vaso da estação (lata de alumínio que recebe os saquinhos e é compactada).
// Dono: agente lixo. Tudo determinístico; o estado vem de update(st) com progressos 0..1.
//
//   const C = makeCanister(L, Mt, { r: 0.13, h: 0.42 })
//   C.body  → grupo que sai do vaso (casco, alça, camadas, tampa de transporte)
//   C.top   → conjunto fixo no vaso (aba da tampa + êmbolo)
//   C.update({ layers, newBag, bagDrop, squash, lid, press, cut, cap, handle })
//     layers  nº (contínuo) de camadas prensadas já no fundo (0..N)
//     bagDrop 0..1 saquinho novo descendo do assento até o topo da pilha; squash 0..1 ele vira camada
//     lid 0..1 aba fechando; press 0..1 êmbolo descendo (achata a camada de cima)
//     cut 0..1 metade da frente do casco some (corte); cap 0..1 tampa de transporte encaixando
import { makePoop } from '../comum/coco.js';

export function makeCanister(L, Mt, o = {}) {
  const { THREE, TAU } = L;
  const r = o.r ?? 0.13, h = o.h ?? 0.42, wall = 0.007, N = o.max ?? 10, lh = (h - 0.06) / N; // altura de uma camada prensada
  const root = new THREE.Group(), body = new THREE.Group(), top = new THREE.Group();
  root.add(body, top);
  const alu = Mt.steel('#c3c9cf', { scale: 0.8, color: 0.08, bump: 0.03, pores: 0.03 }), aluDark = Mt.steel('#8e969e', { scale: 0.6 });
  const cutM = L.mat('#e9edf0', { roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide });
  const inner = L.mat('#9aa3ab', { roughness: 0.55, metalness: 0.4, side: THREE.DoubleSide });
  const blue = Mt.paint('#2f6fb3', { scale: 0.5 }), black = Mt.rubber('#26292c');

  // perfil do casco: fundo chanfrado, três nervuras, flange no topo
  const prof = [[0.001, 0], [r - 0.012, 0], [r, 0.012]];
  for (const y of [0.11, 0.21, 0.31]) prof.push([r, y - 0.012], [r + 0.006, y - 0.006], [r + 0.006, y + 0.006], [r, y + 0.012]);
  prof.push([r, h - 0.03], [r + 0.012, h - 0.024], [r + 0.012, h - 0.004], [r - 0.004, h]);
  const back = L.lathe(prof, alu, 40, Math.PI / 2, Math.PI);
  const frontM = Mt.steel('#c3c9cf', { scale: 0.8, color: 0.08, bump: 0.03, pores: 0.03 });
  const front = L.lathe(prof, frontM, 40, -Math.PI / 2, Math.PI);
  const innerBack = L.lathe([[r - wall, 0.008], [r - wall, h - 0.004]], inner, 40, Math.PI / 2, Math.PI);
  const floor = L.cyl(r - wall, r - wall, 0.008, inner, 0, 0.008, 0, 40);
  body.add(back, front, innerBack, floor);
  // faces do corte (aparecem com cut)
  const faces = new THREE.Group();
  for (const s of [-1, 1]) faces.add(L.box(wall + 0.004, h - 0.01, 0.004, cutM, s * (r - wall / 2), h / 2, 0.001));
  body.add(faces);
  // alça lateral (tubo dobrado) e placa de identificação lisa
  const handle = L.tube([[r + 0.004, 0.27, -0.05], [r + 0.04, 0.26, -0.04], [r + 0.05, 0.2, 0], [r + 0.04, 0.14, 0.04], [r + 0.004, 0.13, 0.05]], 0.007, aluDark, 32, 8);
  body.add(handle);
  const plate = L.rbox(0.07, 0.05, 0.004, 0.002, blue, 0, 0.17, 0); plate.position.set(-Math.sin(0.4) * (r + 0.004), 0.17, -Math.cos(0.4) * (r + 0.004)); plate.rotation.y = Math.PI + 0.4; body.add(plate);
  // pezinhos de borracha
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + 0.4; body.add(L.cyl(0.012, 0.014, 0.01, black, Math.sin(a) * (r - 0.03), -0.004, Math.cos(a) * (r - 0.03), 10)); }

  // camadas de saquinhos prensados (discos amassados brancos, com nó)
  const rd = L.rng(o.seed ?? 31);
  const bagM = Mt.plastic('#eceae2', { scale: 0.12, bump: 0.4, color: 0.18 }), bagM2 = Mt.plastic('#dcd8cc', { scale: 0.12, bump: 0.4, color: 0.2 });
  const layerGeo = (seed) => {
    const g = new THREE.SphereGeometry(1, 28, 10), p = g.attributes.position, q = L.rng(seed);
    const k = [q() * 6, q() * 6, q() * 6];
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x);
      const w = 1 + 0.05 * Math.sin(a * 5 + k[0]) + 0.035 * Math.sin(a * 9 + k[1]) + 0.03 * Math.sin(y * 7 + a * 3 + k[2]);
      p.setXYZ(i, x * w, y * (1 + 0.25 * Math.sin(a * 7 + k[1]) * (1 - Math.abs(y))), z * w);
    }
    g.computeVertexNormals(); return g;
  };
  const geos = [layerGeo(3), layerGeo(7), layerGeo(11)];
  const layers = [];
  for (let i = 0; i < N; i++) {
    const m = L.mesh(geos[i % 3], i % 2 ? bagM2 : bagM);
    m.scale.set((r - wall) * 0.97, lh * 0.55, (r - wall) * 0.97); m.rotation.y = rd() * TAU;
    m.position.y = 0.012 + lh * (i + 0.5); m.visible = false; body.add(m); layers.push(m);
  }

  // saquinho novo (bolsa translúcida amassada, com elástico na boca) e o cocô que cai nele
  const bag = new THREE.Group();
  const bagMat = L.mat('#f6f4ec', { transparent: true, opacity: 0.5, roughness: 0.25, depthWrite: false, side: THREE.DoubleSide });
  const pouch = L.lathe([[0.001, -0.075], [0.045, -0.07], [0.072, -0.045], [0.082, -0.005], [0.078, 0.035], [0.06, 0.062], [0.04, 0.078]], bagMat, 30);
  { const p = pouch.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), w = 1 + 0.07 * Math.sin(a * 7 + y * 40) + 0.04 * Math.sin(a * 13 - y * 25); p.setXYZ(i, x * w, y, z * w); } pouch.geometry.computeVertexNormals(); }
  const neck = L.lathe([[0.04, 0], [0.05, 0.02], [0.075, 0.04], [0.1, 0.05]], bagMat, 30); neck.position.y = 0.078;
  { const p = neck.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), w = 1 + 0.12 * Math.sin(a * 9) * (y / 0.05); p.setXYZ(i, x * w, y, z * w); } neck.geometry.computeVertexNormals(); }
  [pouch, neck].forEach((m) => { m.renderOrder = 6; m.castShadow = false; });
  const tie = L.torus(0.04, 0.005, L.mat('#5aa0d8', { roughness: 0.5 }), 0, 0.08, 0); tie.rotation.x = Math.PI / 2;
  const poop = makePoop(L, { size: 0.85, seed: 4 });
  bag.add(poop, pouch, neck, tie); bag.visible = false; root.add(bag);

  // conjunto fixo do vaso: aba da tampa (dobradiça atrás) + êmbolo telescópico
  // êmbolo de compactação: desce de dentro da carenagem do assento (haste telescópica + disco azul com borda de borracha)
  const lidPivot = new THREE.Group(); top.add(lidPivot); // (compat.) — a tampa que fecha é a do assento do vaso
  const piston = new THREE.Group(); top.add(piston); const PY = (o.seatY ?? h + 0.2) - 0.06; piston.position.set(0, PY, 0);
  piston.add(L.cyl(0.03, 0.03, 0.03, aluDark, 0, 0, 0, 20));
  const rod = L.cyl(0.011, 0.011, 1, Mt.steel('#d9dee3'), 0, -0.5, 0, 14); piston.add(rod);
  const plunger = new THREE.Group(); piston.add(plunger);
  plunger.add(L.cyl(r - wall - 0.006, r - wall - 0.006, 0.014, blue, 0, 0, 0, 40), L.cyl(r - wall - 0.004, r - wall - 0.004, 0.004, black, 0, -0.008, 0, 40));
  // tampa de transporte (com 4 travas) — encaixa no corpo para levar ao lixo
  const cap = new THREE.Group(); body.add(cap);
  cap.add(L.cyl(r + 0.016, r + 0.016, 0.022, alu, 0, 0, 0, 40), L.cyl(r * 0.5, r * 0.55, 0.012, aluDark, 0, 0.016, 0, 32));
  const capHandle = L.tube([[-0.05, 0.02, 0], [-0.04, 0.05, 0], [0.04, 0.05, 0], [0.05, 0.02, 0]], 0.008, black, 20, 8); cap.add(capHandle);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + TAU / 8; const tr = L.box(0.02, 0.03, 0.01, aluDark, Math.sin(a) * (r + 0.018), -0.01, Math.cos(a) * (r + 0.018)); tr.rotation.y = a; cap.add(tr); }
  cap.visible = false;

  const topOfStack = (n) => 0.012 + lh * n;
  function update(st = {}) {
    const nL = st.layers ?? 3, cut = st.cut ?? 0, drop = st.bagDrop ?? 0, sq = st.squash ?? 0, press = st.press ?? 0;
    // casco: metade da frente some no corte (troca de opacidade)
    const on = cut > 0.01; if (frontM.transparent !== on) { frontM.transparent = on; frontM.depthWrite = !on; frontM.needsUpdate = true; }
    frontM.opacity = 1 - cut; front.visible = cut < 0.99; faces.visible = cut > 0.02; innerBack.visible = cut > 0.02;
    // altura do êmbolo: em repouso dentro da carcaça; prensando vai até o topo da pilha
    const full = Math.floor(nL), frac = nL - full;
    const pressTop = topOfStack(nL + (st.newBag ? 1 : 0)) + 0.008;
    const restY = h + 0.012 - PY, plungeY = pressTop - PY;
    const py = L.lerp(restY, plungeY, press);
    plunger.position.y = py; rod.scale.y = Math.max(0.02, -py); rod.position.y = py / 2;
    piston.visible = press > 0.002 || (st.showPiston ?? false);
    for (let i = 0; i < N; i++) {
      const m = layers[i];
      m.visible = i < full || (i === full && frac > 0.02);
      const g = i < full ? 1 : frac; m.scale.y = lh * 0.55 * Math.max(0.2, g); m.position.y = 0.012 + lh * i + lh * 0.5 * Math.max(0.2, g);
    }
    // saquinho novo: preso no assento com a boca aberta; o cocô cai dentro (fall), a boca fecha (close),
    // ele desce até o topo da pilha e achata quando prensado
    bag.visible = !!st.newBag && sq < 0.999;
    if (bag.visible) {
      const y0 = (o.seatY ?? h + 0.32) - 0.09, y1 = topOfStack(full) + 0.075;
      const k = L.ease.io(drop), cl = st.close ?? 1, fall = st.fall ?? 1;
      bag.position.set(Math.sin(drop * 3) * 0.01 * (1 - drop), L.lerp(y0, y1, k) - sq * 0.05, 0);
      bag.rotation.set(0.15 * Math.sin(drop * 5) * (1 - drop), drop * 1.4, 0);
      bag.scale.set(1 + sq * 0.55, 1 - sq * 0.7, 1 + sq * 0.55);
      neck.scale.set(L.lerp(1.5, 0.45, cl), L.lerp(1, 0.7, cl), L.lerp(1.5, 0.45, cl)); tie.scale.setScalar(L.lerp(1.6, 0.85, cl)); tie.position.y = 0.08 + cl * 0.004;
      poop.position.y = L.lerp(0.32, -0.025, L.ease.in(fall)); poop.rotation.set(0.3 * (1 - fall), fall * 2.2, 0.2 * (1 - fall));
    }
    // a camada nova (quando squash completa) é desenhada pelo nº de camadas no estado seguinte
    cap.visible = (st.cap ?? 0) > 0.001;
    if (cap.visible) { const k = L.ease.out(st.cap); cap.position.set(0, h + 0.012 + (1 - k) * 0.2, 0); cap.rotation.y = (1 - k) * 2.5; }
  }
  /** tampa vindo da mão (posição no espaço do corpo) até encaixar: k 0..1 */
  function capFromHand(hand, k) {
    cap.visible = true; const e = L.ease.io(k);
    cap.position.set(L.lerp(hand.x, 0, e), L.lerp(hand.y, h + 0.012, e), L.lerp(hand.z, 0, e));
    cap.rotation.set(L.lerp(1.2, 0, e), (1 - e) * 1.5, 0);
  }
  update({});
  return { root, body, top, bag, lidPivot, update, capFromHand, r, h, layerH: lh, max: N, topOfStack, faces };
}

/** Versão simples e fechada (para a pilha de lixo): casco, nervuras, tampa com alça. Retorna Group. */
export function makeClosedCanister(L, Mt, o = {}) {
  const { THREE } = L;
  const r = o.r ?? 0.13, h = o.h ?? 0.42, g = new THREE.Group();
  const prof = [[0.001, 0], [r - 0.012, 0], [r, 0.012]];
  for (const y of [0.11, 0.21, 0.31]) prof.push([r, y - 0.012], [r + 0.006, y - 0.006], [r + 0.006, y + 0.006], [r, y + 0.012]);
  prof.push([r, h - 0.03], [r + 0.016, h - 0.024], [r + 0.016, h + 0.012], [0.001, h + 0.012]);
  g.add(L.lathe(prof, o.mat ?? Mt.steel('#c3c9cf', { scale: 0.8, color: 0.08, bump: 0.03, pores: 0.03 }), 32));
  g.add(L.tube([[-0.05, h + 0.012, 0], [-0.04, h + 0.045, 0], [0.04, h + 0.045, 0], [0.05, h + 0.012, 0]], 0.008, Mt.rubber('#26292c'), 16, 8));
  return g;
}
