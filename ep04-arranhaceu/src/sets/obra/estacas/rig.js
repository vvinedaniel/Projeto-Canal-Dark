// PERFURATRIZ ROTATIVA de esteira (classe ~25–30 t·m): material rodante com sapatas, superestrutura giratória
// (deck, contrapeso, casa de máquinas com grelhas, cabine envidraçada, tanque hidráulico, guinchos), cinemática do
// mastro (braços + 2 cilindros de levantamento), mastro em caixão com trilhos, cilindro de avanço (crowd), cabeça
// rotativa (mesa) com motores, BARRA KELLY TELESCÓPICA (4 seções com chavetas), caçamba de perfuração com dentes e
// fundo basculante, cabeçote com roldanas no topo e cabos de aço (guincho principal e auxiliar).
// Referencial local: chão em y = 0, centro de giro na origem, FRENTE = +z, eixo da kelly em z = KZ.
export function makeRig(L, Mt, P) {
  const { THREE } = L, PI = Math.PI;
  const yel = Mt.paint('#eaa21b'), yel2 = Mt.paint('#d98d12'), dark = Mt.paint('#2b2e33', { color: 0.1 }), steel = Mt.steel('#7a8088');
  const chrome = new THREE.MeshStandardMaterial({ color: '#d9dde2', metalness: 1, roughness: 0.18 });
  const glass = new THREE.MeshStandardMaterial({ color: '#1a252e', metalness: 0.6, roughness: 0.12 });
  const rubber = Mt.rubber(), shoeM = Mt.steel('#3a3d42', { m: { roughness: 0.6 } }), rope = new THREE.MeshStandardMaterial({ color: '#2a2b2d', metalness: 0.7, roughness: 0.45 });
  const hazard = Mt.paint('#141414');
  const KZ = 4.5, PIV = [0, 1.75, 3.05], HEAD_Y = 1.9;          // pivô do mastro (no deck) e base da mesa (local do mastro)
  const root = new THREE.Group(); root.name = 'perfuratriz';

  /* ---------- material rodante ---------- */
  const tr = P.tracks({ len: 5.6, gauge: 3.5, R: 0.45, shoeW: 0.8, mat: shoeM, rollerMat: steel, frameMat: dark });
  tr.group.rotation.y = -PI / 2; root.add(tr.group);
  const cb = new THREE.Group();
  cb.add(L.rbox(2.2, 0.7, 3.4, 0.1, dark, 0, 0.95, 0));
  cb.add(L.cyl(1.25, 1.25, 0.2, steel, 0, 1.4, 0, 32));
  root.add(P.bake(cb));

  /* ---------- superestrutura (gira) ---------- */
  const upper = new THREE.Group(); upper.position.y = 1.5; root.add(upper);
  const us = new THREE.Group();
  us.add(L.rbox(3.1, 0.45, 6.4, 0.08, yel, 0, 0.22, -0.55));                       // deck
  us.add(L.rbox(3.3, 1.7, 1.15, 0.2, yel2, 0, 1.15, -3.45));                       // contrapeso
  for (let i = 0; i < 4; i++) us.add(L.box(3.32, 0.06, 0.05, dark, 0, 0.55 + i * 0.38, -4.03));
  [-1, 1].forEach((s) => { for (let i = 0; i < 5; i++) us.add(L.box(0.06, 0.32, 0.18, i % 2 ? yel : hazard, s * 1.66, 0.62, -3.85 + i * 0.18)); });
  us.add(L.rbox(2.5, 1.55, 2.9, 0.16, yel, 0.25, 1.22, -1.55));                     // casa de máquinas
  for (let i = 0; i < 9; i++) us.add(L.box(0.04, 0.9, 0.08, dark, 1.51, 1.25, -2.7 + i * 0.26));   // grelha lateral
  for (let i = 0; i < 6; i++) us.add(L.box(1.6, 0.03, 0.12, dark, 0.25, 2.0, -2.5 + i * 0.3));     // grelha do teto
  us.add(L.cyl(0.08, 0.08, 0.9, steel, 0.9, 2.35, -2.2, 10));                        // escapamento
  us.add(L.cyl(0.1, 0.1, 0.12, dark, 0.9, 2.82, -2.2, 10));
  us.add(L.rbox(0.9, 1.2, 1.4, 0.1, yel2, 1.05, 1.05, 0.55));                       // tanque hidráulico
  // cabine (frente-esquerda)
  const cab = new THREE.Group(); cab.position.set(-0.95, 0.45, 1.25);
  cab.add(L.rbox(1.15, 0.25, 1.9, 0.06, yel, 0, 0.12, 0));
  cab.add(L.rbox(1.15, 0.12, 1.95, 0.05, yel, 0, 2.18, 0));
  [[-0.54, -0.92], [0.54, -0.92], [-0.54, 0.92], [0.54, 0.92]].forEach(([x, z]) => cab.add(L.box(0.08, 1.95, 0.08, dark, x, 1.18, z)));
  cab.add(L.box(1.02, 1.8, 0.03, glass, 0, 1.2, 0.93), L.box(0.03, 1.8, 1.78, glass, -0.56, 1.2, 0), L.box(0.03, 1.8, 1.78, glass, 0.56, 1.2, 0), L.box(1.02, 1.8, 0.03, glass, 0, 1.2, -0.93));
  cab.add(L.rbox(0.5, 0.6, 0.55, 0.08, dark, 0, 0.6, -0.2));
  cab.add(L.box(0.5, 0.06, 0.04, steel, 0, 2.0, 0.96));                              // limpador
  us.add(cab);
  // guarda-corpo e escada
  [-1.5, 1.5].forEach((x) => { us.add(L.box(0.04, 0.04, 2.6, steel, x, 1.45, -3.0)); for (let i = 0; i < 4; i++) us.add(L.box(0.04, 1.0, 0.04, steel, x, 0.95, -4.1 + i * 0.75)); });
  // guinchos principal e auxiliar (tambores atrás do mastro)
  us.add(L.cyl(0.48, 0.48, 1.3, dark, 0, 2.55, -0.35, 20).rotateZ(PI / 2));
  us.add(L.cyl(0.36, 0.36, 1.0, dark, 0, 2.3, 0.6, 16).rotateZ(PI / 2));
  [-0.7, 0.7].forEach((x) => us.add(L.box(0.12, 1.2, 1.6, yel2, x, 2.0, 0.1)));
  // cinemática: braços do paralelogramo até o pivô do mastro
  [-0.75, 0.75].forEach((x) => { us.add(L.rbox(0.22, 0.4, 2.6, 0.05, yel2, x, 1.0, 2.0)); us.add(L.cyl(0.13, 0.13, 0.35, steel, x, PIV[1], PIV[2], 12).rotateZ(PI / 2)); });
  us.add(L.box(1.7, 0.5, 0.5, yel, 0, 1.0, 3.05));
  upper.add(P.bake(us));
  // cilindros de levantamento do mastro (camisa + haste cromada, posicionados por quadro)
  const lifts = [-0.55, 0.55].map((x) => { const b = P.rod(yel2, 0.13), r = P.rod(chrome, 0.075); upper.add(b, r); return { x, b, r }; });

  /* ---------- mastro (gira em torno do pivô para levantar) ---------- */
  const mast = new THREE.Group(); mast.position.set(...PIV); upper.add(mast);
  const MZ = 0.55, MT = 21.5, KZL = KZ - PIV[2];                 // centro do caixão do mastro e eixo da kelly (local)
  const ms = new THREE.Group();
  ms.add(L.box(0.92, MT + 1.3, 0.72, yel, 0, (MT - 1.3) / 2, MZ));
  for (let y = -1; y < MT; y += 1.6) { ms.add(L.box(0.94, 0.08, 0.74, yel2, 0, y, MZ)); ms.add(L.cyl(0.05, 0.05, 0.02, dark, 0.47, y + 0.4, MZ, 6).rotateZ(PI / 2)); }
  [-0.32, 0.32].forEach((x) => ms.add(L.box(0.16, MT + 0.6, 0.14, steel, x, MT / 2 - 0.6, MZ + 0.43)));   // trilhos da mesa
  ms.add(L.box(0.06, MT, 0.06, hazard, -0.47, MT / 2, MZ - 0.2));
  // cilindro de avanço (crowd) e mangueiras
  ms.add(L.cyl(0.11, 0.11, 6.5, yel2, 0, 6.2, MZ - 0.5, 12), L.cyl(0.06, 0.06, 3, chrome, 0, 2.2, MZ - 0.5, 10));
  ms.add(L.tube([[0.35, 0.5, MZ - 0.45], [0.42, 6, MZ - 0.55], [0.38, 12, MZ - 0.45], [0.3, 16, MZ + 0.2]], 0.05, dark, 40, 6));
  ms.add(L.tube([[-0.35, 0.5, MZ - 0.45], [-0.42, 6, MZ - 0.55], [-0.38, 12, MZ - 0.45], [-0.3, 16, MZ + 0.2]], 0.05, dark, 40, 6));
  // pé do mastro
  ms.add(L.rbox(1.2, 0.5, 1.2, 0.08, yel2, 0, -1.25, MZ + 0.2));
  // cabeçote do topo com roldanas sobre a kelly
  ms.add(L.box(1.0, 0.5, 2.0, yel, 0, MT + 0.2, MZ + 0.55));
  [-0.3, 0.3].forEach((x) => ms.add(L.box(0.1, 1.3, 1.9, yel2, x, MT + 0.95, MZ + 0.55)));
  ms.add(L.cyl(0.55, 0.55, 0.16, steel, 0, MT + 1.05, KZL - 0.5, 24).rotateZ(PI / 2));
  ms.add(L.cyl(0.45, 0.45, 0.14, steel, 0, MT + 0.95, MZ - 0.1, 24).rotateZ(PI / 2));
  ms.add(L.cyl(0.08, 0.08, 0.8, dark, 0, MT + 1.05, KZL - 0.5, 10).rotateZ(PI / 2));
  ms.add(L.cyl(0.08, 0.08, 1.2, L.glow('#ff8a2a', 1.4), 0, MT + 1.9, MZ + 0.55, 8));  // farol de topo
  mast.add(P.bake(ms));
  // mesa rotativa (sobe/desce um pouco no trilho: crowd) com anel girando
  const head = new THREE.Group(); head.position.set(0, HEAD_Y, KZL); mast.add(head);
  const hs = new THREE.Group();
  hs.add(L.rbox(1.7, 1.3, 1.6, 0.1, yel, 0, 0.65, -0.2));
  hs.add(L.box(1.2, 0.8, 0.5, yel2, 0, 0.65, -0.95));                               // carro do trilho
  [-0.5, 0.5].forEach((x) => { hs.add(L.cyl(0.24, 0.24, 0.75, dark, x, 1.65, -0.55, 14)); hs.add(L.cyl(0.26, 0.26, 0.06, steel, x, 2.04, -0.55, 14)); });
  hs.add(L.box(1.72, 0.08, 1.62, hazard, 0, 1.0, -0.2));
  head.add(P.bake(hs));
  const ring = new THREE.Group(); head.add(ring);
  { const rg = new THREE.Group(); rg.add(L.cyl(0.62, 0.62, 0.35, steel, 0, -0.1, 0, 20));
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; rg.add(L.box(0.14, 0.38, 0.1, steel, Math.cos(a) * 0.66, -0.1, Math.sin(a) * 0.66)); }
    ring.add(P.bake(rg)); }
  // barra kelly telescópica: 4 tubos com 3 chavetas cada
  const kSteel = Mt.steel('#7a8088'), kSteel2 = Mt.steel('#8b9098'), kDark = Mt.paint('#2b2e33', { color: 0.1 }), bDark = Mt.paint('#2b2e33', { color: 0.1, m: { side: THREE.DoubleSide } }), bYel = Mt.paint('#d98d12'), bSteel = Mt.steel('#7a8088', { m: { side: THREE.DoubleSide } }), bTooth = Mt.steel('#c4c8cc');
  const clipMats = [kSteel, kSteel2, kDark, bDark, bYel, bSteel, bTooth];
  const LS = 9.2, KR = [0.3, 0.25, 0.2, 0.15], kelly = [];
  KR.forEach((r, i) => {
    const g = new THREE.Group(); mast.add(g);
    const tube = L.cyl(r, r, LS, i % 2 ? kSteel : kSteel2, 0, LS / 2, 0, 18); g.add(tube);
    for (let k = 0; k < 3; k++) { const a = k / 3 * 2 * PI; g.add(L.box(0.06, LS * 0.96, 0.06, kDark, Math.cos(a) * (r + 0.02), LS / 2, Math.sin(a) * (r + 0.02))); }
    g.add(L.cyl(r + 0.05, r + 0.05, 0.25, kDark, 0, LS - 0.12, 0, 18));
    if (i === 3) g.add(L.cyl(0.22, 0.22, 0.4, yel2, 0, LS + 0.2, 0, 12));            // cabeçote giratório (swivel)
    const bk = P.bake(g); g.clear(); g.add(bk); kelly.push(g);
  });
  // caçamba de perfuração (fundo basculante com dentes) + solo dentro
  const bucket = new THREE.Group(); mast.add(bucket);
  const bks = new THREE.Group(), BR = 0.66, BH = 1.6;
  bks.add(L.lathe([[BR, 0.15], [BR, BH - 0.1], [BR - 0.06, BH], [0.3, BH], [0.3, BH + 0.35]], bDark, 28));
  for (let i = 0; i < 4; i++) bks.add(L.box(2 * BR + 0.04, 0.08, 0.05, bYel, 0, 0.4 + i * 0.38, BR * 0, {}).rotateY(i * PI / 4));
  bks.add(L.cyl(BR + 0.03, BR + 0.03, 0.1, bSteel, 0, BH - 0.05, 0, 28));
  bks.add(L.box(0.5, 0.45, 0.5, bSteel, 0, BH + 0.5, 0));                            // caixa de engate da kelly
  bucket.add(P.bake(bks));
  const flap = new THREE.Group(); flap.position.set(-BR, 0.15, 0); bucket.add(flap);  // fundo basculante (dobradiça em x = −BR)
  const fs = new THREE.Group();
  fs.add(L.cyl(BR, BR, 0.12, bSteel, BR, -0.06, 0, 28));
  for (let i = 0; i < 7; i++) { const x = BR + (i - 3) * 0.17, th = L.cyl(0.0, 0.06, 0.24, bTooth, x, -0.24, (i % 2 ? 0.25 : -0.25), 4); th.rotation.x = PI; fs.add(th); }
  fs.add(L.cyl(0.07, 0.0, 0.35, bTooth, BR, -0.3, 0, 6));                // ponta piloto
  flap.add(P.bake(fs));
  const soilM = Mt.soil('#a07850'); clipMats.push(soilM);
  const fill = L.cyl(BR - 0.04, BR - 0.04, 1, soilM, 0, 0, 0, 20); fill.castShadow = false; bucket.add(fill);
  const clump = L.sph(1, soilM, 0, 0, 0); clump.castShadow = true; bucket.add(clump);  // torrão caindo no despejo
  // cabos: principal (topo → swivel da kelly) e do guincho (tambor → cabeçote)
  const ropeMain = P.rod(rope, 0.035, 6), ropeWinch = P.rod(rope, 0.035, 6), ropeAux = P.rod(rope, 0.03, 6);
  mast.add(ropeMain); upper.add(ropeWinch, ropeAux);
  L.shadows(root); fill.castShadow = false;

  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), kCol = new THREE.Color();
  /**
   * o: { x, y, z, yaw, pitch, travelL, travelR, slew, mast (0 deitado → 1 em pé), drop (m da base da mesa até o topo da
   *      caçamba), spin (rad), push (avanço 0..1), fill (0..1 solo na caçamba), soil (cor), open (0..1 fundo aberto),
   *      clump (0..1 queda do torrão) }
   */
  function set(o) {
    root.position.set(o.x, o.y, o.z); root.rotation.set(o.pitch ?? 0, o.yaw ?? 0, 0, 'YXZ');
    tr.set(o.travelL ?? 0, o.travelR ?? o.travelL ?? 0);
    upper.rotation.y = o.slew ?? 0;
    mast.rotation.x = -(1 - (o.mast ?? 1)) * 1.42;               // deitado sobre a cabine para o transporte
    // cilindros de levantamento: do deck até o mastro (no referencial da superestrutura)
    for (const c of lifts) {
      _a.set(c.x, 0.6, 1.2); _b.set(c.x, 6.0, MZ - 0.36).applyEuler(mast.rotation).add(mast.position);
      const m = _a.clone().lerp(_b, 0.55); P.placeRod(c.b, _a, m); P.placeRod(c.r, m.clone().lerp(_a, 0.1), _b);
    }
    head.position.y = HEAD_Y - 0.35 * (o.push ?? 0);
    ring.rotation.y = o.spin ?? 0;
    // kelly: base da mesa em hy; topo da caçamba em by = hy − drop (local do mastro)
    const hy = head.position.y, by = hy - Math.max(0.25, o.drop ?? 0.3), ov = 0.8;
    const bot = [0, 0, 0, 0];
    bot[0] = Math.max(by + 0.35, hy + 1.6 - LS);
    bot[1] = Math.max(by + 0.35, bot[0] - (LS - ov));
    bot[2] = Math.max(by + 0.35, bot[1] - (LS - ov));
    bot[3] = by + 0.35;
    kelly.forEach((g, i) => { g.position.set(0, bot[i], KZL); g.rotation.y = (o.spin ?? 0); });
    bucket.position.set(0, by - BH, KZL); bucket.rotation.y = o.spin ?? 0;
    flap.rotation.z = -(o.open ?? 0) * 1.1;
    const f = o.fill ?? 0; fill.visible = f > 0.02 && (o.open ?? 0) < 0.3; fill.scale.set(1, 1.3 * f, 1); fill.position.y = 0.2 + 0.65 * f;
    if (o.soil) { kCol.set(o.soil); soilM.color.copy(kCol); }
    const c = o.clump ?? 0; clump.visible = c > 0.01 && c < 0.99; clump.position.set(0.1, -0.2 - 3.0 * c * c, 0); clump.scale.set(0.6, 0.45 + 0.2 * c, 0.55);
    // cabos
    _a.set(0, MT + 1.05, KZL - 0.5 + 0.55); _b.set(0, bot[3] + LS + 0.4, KZL); P.placeRod(ropeMain, _b, _a);
    _a.set(0, MT + 0.95, MZ - 0.55).applyEuler(mast.rotation).add(mast.position); _b.set(0, 3.0, -0.35); P.placeRod(ropeWinch, _b, _a);
    _a.set(0.2, MT + 0.95, MZ - 0.5).applyEuler(mast.rotation).add(mast.position); _b.set(0.2, 2.65, 0.6); P.placeRod(ropeAux, _b, _a);
  }
  set({ x: 0, y: 0, z: 0 });
  /** altura (no referencial do mastro em pé, a partir do chão da máquina) da base da mesa */
  const headBase = (push = 0) => upper.position.y + PIV[1] + HEAD_Y - 0.35 * push;
  return { root, set, KZ, headBase, BH, upper, mast, clipMats };
}
