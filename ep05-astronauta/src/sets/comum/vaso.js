// Vaso a vácuo da estação espacial (dono: agente banheiro). Inspirado no "Universal Waste Management System"
// (NASA, 2020) e nos vasos russos anteriores: assento pequeno com tampa articulada, apoios de pés, presilhas de coxa,
// alças, funil amarelo na ponta de uma mangueira sanfonada, caixa do ventilador/separador, recipiente cilíndrico de
// sólidos com saquinho e êmbolo de compactação, cortina de privacidade (opcional). Sem logotipos.
//
//   makeToilet(L, { curtain = false, seed = 1 }) → { root, parts, setXray(x), update(t, st) }
//
// Sistema local (metros): origem no PISO sob o centro do assento, +y para cima (direção "cabeça" do astronauta),
// a pessoa senta olhando para +x (pés em +x), a caixa do ventilador fica atrás (−x), a mangueira/saída para −z
// (encoste o −z numa parede). Altura do assento ≈ 0,5 m.
//
// parts: { seat (centro do assento, no topo), lid (Group articulado), fan (rotor, gira em x local... use update),
//          funnel (Group do funil), hose (Mesh da mangueira), hoseCurve (curva funil → caixa, coords locais),
//          outCurve (caixa → parede, coords locais), canister (Group REMOVÍVEL: casca + saquinho + êmbolo + camadas),
//          bagSpot (Object3D na boca do saquinho, dentro do recipiente), airIn (Object3D: centro do furo do assento),
//          fanBox (Object3D no centro do ventilador), outlet (Object3D onde a saída entra na parede),
//          thighL/thighR (presilhas), curtain (Group | null) }
// update(t, st): st = { fan: 0..1 (velocidade) ou fanAngle (rad), lid: 0..1 (0 fechada, 1 aberta), piston: 0..1
//          (0 em cima, 1 compactando), layers: 0..8 (saquinhos já compactados no fundo), bag: 0..1 (saquinho aberto
//          visível), curtain: 0..1 (0 aberta, 1 fechada até o meio), thigh: 0..1 (presilhas baixadas), hoseGlow }
// setXray(x): 0..1 deixa a carenagem da caixa, do recipiente, do assento e da mangueira translúcidas (vê o rotor,
//          o saquinho, o êmbolo e o que corre na mangueira).
import * as Mt from './materials.js';
import { makeKit } from './modulo.js';

export function makeToilet(L, { curtain = false, seed = 1 } = {}) {
  const { THREE } = L;
  const root = new THREE.Group(); root.name = 'vaso';
  const kit = makeKit(L);
  const M = {
    frame: Mt.steel('#9ea6ae', { key: 'vframe', m: { roughness: 0.38 } }),
    body: Mt.paint('#d9dcdc', { key: 'vbody', m: { metalness: 0.1, roughness: 0.55 } }),
    seat: Mt.plastic('#ece7da', { key: 'vseat' }),
    dark: Mt.plastic('#2a2e33', { key: 'vdark' }),
    rubber: Mt.rubber('#3a3f45', { key: 'vrub' }),
    yellow: Mt.paint('#f0b323', { key: 'vyel', m: { roughness: 0.42, metalness: 0.05 } }),
    blue: Mt.paint('#2f6fb8', { key: 'vblue' }),
    label: Mt.plastic('#ffffff', { key: 'vlabel' }),
    strap: Mt.fabric('#5a636d', { key: 'vstrap', scale: 0.5, bump: 0.05, pores: 0.05, color: 0.1 })
  };
  // materiais que entram no raio-x (próprios, não mesclados com o resto)
  const X = {
    box: Mt.paint('#cfd4d6', { key: 'vxbox', m: { metalness: 0.1, roughness: 0.5 } }),
    can: Mt.steel('#b8c0c6', { key: 'vxcan', m: { roughness: 0.3 } }),
    house: Mt.paint('#c6cbce', { key: 'vxhouse', m: { metalness: 0.2, roughness: 0.45 } }),
    hose: Mt.plastic('#8d969e', { key: 'vxhose' })
  };
  const xg = []; // malhas que ficam translúcidas
  const add = (parent, m) => { parent.add(m); m.castShadow = true; m.receiveShadow = true; return m; };

  /* ---------- base, trilhos e apoios ---------- */
  kit.add(M.frame, new L.RoundedBoxGeometry(0.86, 0.04, 0.52, 2, 0.015), { p: [-0.13, 0.02, 0] });
  for (const z of [-0.2, 0.2]) kit.add(M.dark, new THREE.BoxGeometry(0.84, 0.012, 0.04), { p: [-0.13, 0.046, z] });
  // gaiola do recipiente: 3 montantes + 2 anéis
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; kit.add(M.frame, new THREE.CylinderGeometry(0.012, 0.012, 0.34, 8), { p: [Math.cos(a) * 0.14, 0.21, Math.sin(a) * 0.14] }); }
  for (const y of [0.07, 0.36]) kit.add(M.frame, new THREE.TorusGeometry(0.14, 0.012, 8, 40).rotateX(Math.PI / 2), { p: [0, y, 0] });
  // apoio dos pés (barra em U com tira de tecido)
  {
    const pts = [[0.42, 0.04, -0.2], [0.46, 0.12, -0.2], [0.5, 0.15, -0.12], [0.5, 0.15, 0.12], [0.46, 0.12, 0.2], [0.42, 0.04, 0.2]].map((p) => new THREE.Vector3(...p));
    kit.add(M.frame, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.018, 8));
    kit.add(M.strap, new L.RoundedBoxGeometry(0.1, 0.03, 0.34, 2, 0.01), { p: [0.5, 0.165, 0], r: [0, 0, -0.3] });
    kit.add(M.frame, new L.RoundedBoxGeometry(0.4, 0.03, 0.14, 2, 0.01), { p: [0.3, 0.05, 0] });
  }

  /* ---------- recipiente de sólidos (removível) ---------- */
  const can = new THREE.Group(); can.name = 'recipiente'; can.position.set(0, 0.05, 0); root.add(can);
  const CR = 0.11, CH = 0.3;
  const canShell = add(can, L.lathe([[0.0, 0], [CR - 0.01, 0], [CR, 0.01], [CR, CH - 0.02], [CR + 0.012, CH - 0.012], [CR + 0.012, CH], [CR - 0.01, CH]], X.can, 40));
  canShell.material.side = THREE.DoubleSide; xg.push(canShell);
  const canRibs = new THREE.Group(); can.add(canRibs);
  for (const y of [0.07, 0.15, 0.23]) add(canRibs, L.torus(CR + 0.003, 0.005, X.can, 0, y, 0)).rotation.x = Math.PI / 2;
  canRibs.children.forEach((m) => xg.push(m));
  add(can, L.box(0.07, 0.025, 0.02, M.dark, 0, 0.04, CR + 0.01));                  // alça do recipiente
  add(can, L.box(0.06, 0.04, 0.002, M.label, 0, 0.12, CR + 0.004)).material = M.label; // etiqueta lisa
  // saquinho (filme fino, levemente amassado), aberto em cima
  const bagGeo = (() => {
    const prof = []; for (let i = 0; i <= 16; i++) { const k = i / 16; prof.push([0.012 + (CR - 0.018) * Math.sin(Math.min(1, k * 1.6) * Math.PI / 2), 0.03 + k * (CH - 0.05)]); }
    const g = new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p[0], p[1])), 36); const pa = g.attributes.position, r = L.rng(seed + 9);
    const bump = Array.from({ length: 64 }, () => r());
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x), k = 1 - 0.07 * Math.abs(Math.sin(a * 5 + y * 40)) - 0.03 * bump[(Math.floor(a * 4 + 13) + Math.floor(y * 30)) & 63]; pa.setXYZ(i, x * k, y, z * k); }
    g.computeVertexNormals(); return g;
  })();
  const bagMat = new THREE.MeshPhysicalMaterial({ color: '#f2f0ea', roughness: 0.35, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, clearcoat: 0.6 });
  const bag = new THREE.Mesh(bagGeo, bagMat); bag.renderOrder = 3; can.add(bag);
  const bagRim = add(can, L.torus(CR - 0.012, 0.004, M.seat, 0, CH - 0.02, 0)); bagRim.rotation.x = Math.PI / 2;
  // camadas de saquinhos já compactados no fundo
  const layerGeo = new THREE.CylinderGeometry(CR - 0.012, CR - 0.016, 0.022, 28); { const pa = layerGeo.attributes.position; const r = L.rng(seed + 4); for (let i = 0; i < pa.count; i++) pa.setY(i, pa.getY(i) * (0.8 + 0.4 * r())); layerGeo.computeVertexNormals(); }
  const layerMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, vertexColors: false });
  const layers = new THREE.InstancedMesh(layerGeo, layerMat, 8); layers.castShadow = true; can.add(layers);
  { const d = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < 8; i++) { d.position.set(0, 0.022 + i * 0.024, 0); d.rotation.y = i * 1.3; d.updateMatrix(); layers.setMatrixAt(i, d.matrix); layers.setColorAt(i, c.set(i % 2 ? '#bdb6a6' : '#a89f8b')); } }
  layers.count = 0;
  // êmbolo de compactação: disco + haste (desce de dentro da carenagem do assento)
  const piston = new THREE.Group(); can.add(piston);
  add(piston, L.cyl(CR - 0.016, CR - 0.016, 0.018, M.frame, 0, 0, 0, 36));
  add(piston, L.cyl(0.012, 0.012, 0.28, M.frame, 0.06, 0.14, 0, 10));
  const bagSpot = new THREE.Object3D(); bagSpot.position.set(0, CH - 0.06, 0); can.add(bagSpot);

  /* ---------- carenagem do assento + assento + tampa ---------- */
  const house = add(root, L.lathe([[0.125, 0.35], [0.13, 0.37], [0.15, 0.42], [0.17, 0.46], [0.172, 0.47]], X.house, 48));
  house.material.side = THREE.DoubleSide; xg.push(house);
  // assento (anel com almofada), furo pequeno
  const seatG = new THREE.LatheGeometry([[0.055, 0.47], [0.058, 0.49], [0.075, 0.5], [0.13, 0.502], [0.162, 0.49], [0.168, 0.47]].map((p) => new THREE.Vector2(...p)), 48);
  const seatM = add(root, new THREE.Mesh(seatG, M.seat));
  // funil interno do assento (escuro) até o recipiente
  add(root, L.lathe([[0.055, 0.47], [0.075, 0.42], [0.095, 0.37]], M.dark, 32)).material.side = THREE.DoubleSide;
  // tampa articulada atrás (−x)
  const lid = new THREE.Group(); lid.position.set(-0.165, 0.505, 0); root.add(lid);
  add(lid, L.cyl(0.158, 0.162, 0.018, M.body, 0.165, 0.009, 0, 48));
  add(lid, L.box(0.06, 0.012, 0.05, M.dark, 0.31, 0.012, 0));                     // pegador
  for (const z of [-0.07, 0.07]) add(lid, L.cyl(0.012, 0.012, 0.035, M.frame, 0, 0.006, z, 10)).rotation.x = Math.PI / 2;
  // duto do assento até a caixa do ventilador (ar sai por baixo do assento)
  kit.add(M.body, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.12, 0.4, 0], [-0.18, 0.39, 0], [-0.24, 0.36, 0]].map((p) => new THREE.Vector3(...p))), 12, 0.045, 12));
  kit.add(M.frame, new THREE.TorusGeometry(0.05, 0.01, 8, 24).rotateY(Math.PI / 2), { p: [-0.2, 0.385, 0] });
  // presilhas de coxa (barras acolchoadas articuladas nas laterais)
  const thigh = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(-0.05, 0.47, s * 0.2); root.add(g);
    const arm = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0.12, 0.11, -s * 0.01], [0.28, 0.13, -s * 0.06]].map((p) => new THREE.Vector3(...p))), 16, 0.014, 8);
    add(g, new THREE.Mesh(arm, M.frame));
    const pad = add(g, L.rbox(0.16, 0.04, 0.07, 0.018, M.strap, 0.24, 0.14, -s * 0.06)); pad.rotation.y = 0;
    add(g, L.cyl(0.025, 0.025, 0.03, M.dark, 0, 0, 0, 14)).rotation.x = Math.PI / 2;
    thigh.push(g);
  }

  /* ---------- caixa do ventilador / separador ---------- */
  const BX = -0.4, BY = 0.3, BW = 0.3, BH = 0.44, BD = 0.34;
  const boxShell = add(root, L.rbox(BW, BH, BD, 0.03, X.box, BX, BY, 0)); xg.push(boxShell);
  // grelhas, painéis, etiquetas (por fora: somem no raio-x junto com a carenagem)
  const boxDeco = new THREE.Group(); root.add(boxDeco);
  for (let i = 0; i < 6; i++) add(boxDeco, L.box(0.16, 0.008, 0.004, M.dark, BX + 0.02, BY - 0.13 + i * 0.022, BD / 2 + 0.002));
  add(boxDeco, L.box(0.07, 0.04, 0.003, M.label, BX - 0.06, BY + 0.12, BD / 2 + 0.002)).material = M.label;
  add(boxDeco, L.box(0.03, 0.012, 0.004, M.yellow, BX + 0.08, BY + 0.14, BD / 2 + 0.002));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(boxDeco, L.cyl(0.008, 0.008, 0.006, M.frame, BX + sx * (BW / 2 - 0.03), BY + sy * (BH / 2 - 0.03), BD / 2 + 0.003, 10)).rotation.x = Math.PI / 2;
    // por dentro: voluta do ventilador + motor + rotor (gira em torno de z)
  const inside = new THREE.Group(); root.add(inside);
  const FX = BX, FY = BY - 0.02;
  const vol = add(inside, L.lathe([[0.11, -0.04], [0.118, -0.03], [0.118, 0.03], [0.11, 0.04]], M.body, 40)); vol.rotation.x = Math.PI / 2; vol.position.set(FX, FY, 0.04); vol.material = M.frame;
  add(inside, L.cyl(0.065, 0.065, 0.14, M.blue, FX, FY, -0.08, 28)).rotation.x = Math.PI / 2;              // motor
  for (let i = 0; i < 6; i++) add(inside, L.box(0.006, 0.13, 0.12, M.frame, FX + Math.cos(i) * 0.066, FY + Math.sin(i) * 0.066, -0.08)).rotation.z = i; // aletas do motor
  add(inside, L.box(0.05, 0.16, 0.03, M.frame, FX + 0.11, FY + 0.1, 0.04));                                  // bocal de saída da voluta
  // separador (tambor) acima do ventilador
  add(inside, L.cyl(0.06, 0.06, 0.12, M.frame, FX - 0.04, BY + 0.15, -0.06, 24));
  const fan = new THREE.Group(); fan.position.set(FX, FY, 0.06); inside.add(fan);
  add(fan, L.cyl(0.03, 0.03, 0.04, M.dark, 0, 0, 0, 20)).rotation.x = Math.PI / 2;
  const bladeM = L.mat('#ffcf3a', { emissive: '#f0a800', emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2 });
  for (let i = 0; i < 7; i++) {
    const b = add(fan, L.box(0.075, 0.034, 0.006, bladeM, 0, 0, 0)); const a = i / 7 * Math.PI * 2;
    b.position.set(Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0); b.rotation.set(0.45, 0, a);
  }
  add(fan, L.torus(0.102, 0.006, M.dark, 0, 0, 0));
  const fanBox = new THREE.Object3D(); fanBox.position.set(FX, FY, 0.06); root.add(fanBox);

  /* ---------- mangueira sanfonada + funil ---------- */
  const funnel = new THREE.Group(); funnel.position.set(-0.36, 0.86, 0.04); funnel.rotation.set(0, 0, -0.85); root.add(funnel);
  add(funnel, L.lathe([[0.012, -0.02], [0.016, 0.0], [0.03, 0.06], [0.055, 0.12], [0.06, 0.13], [0.056, 0.132], [0.05, 0.122], [0.026, 0.062], [0.012, 0.0]], M.yellow, 40)).material.side = THREE.DoubleSide;
  add(funnel, L.torus(0.058, 0.006, M.yellow, 0, 0.13, 0)).rotation.x = Math.PI / 2;
  add(funnel, L.cyl(0.02, 0.02, 0.04, M.dark, 0, -0.035, 0, 16));
  // suporte (presilha) do funil num mastro atrás
  kit.add(M.frame, new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10), { p: [-0.5, 0.72, -0.12] });
  kit.add(M.frame, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.5, 0.82, -0.12], [-0.44, 0.84, -0.04], [-0.38, 0.84, 0.0]].map((p) => new THREE.Vector3(...p))), 10, 0.01, 8));
  kit.add(M.dark, new THREE.TorusGeometry(0.03, 0.008, 8, 20).rotateX(Math.PI / 2).rotateZ(-0.85), { p: [-0.37, 0.845, 0.035] });
  // alças amarelas
  kit.add(M.yellow, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.56, 0.4, 0.12], [-0.62, 0.46, 0.13], [-0.62, 0.62, 0.13], [-0.56, 0.68, 0.12]].map((p) => new THREE.Vector3(...p))), 16, 0.015, 8));
  kit.add(M.yellow, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.02, 0.62, -0.32], [0.12, 0.7, -0.33], [0.3, 0.7, -0.33], [0.4, 0.62, -0.32]].map((p) => new THREE.Vector3(...p))), 16, 0.015, 8));
  for (const p of [[0.02, 0.6, -0.32], [0.4, 0.6, -0.32]]) kit.add(M.frame, new THREE.CylinderGeometry(0.012, 0.012, 0.6, 8), { p: [p[0], 0.3, p[2]] });
  // mangueira: do funil desce em curva até o topo da caixa
  const fbot = new THREE.Vector3(0, -0.055, 0).applyEuler(funnel.rotation).add(funnel.position);
  const hoseCurve = new THREE.CatmullRomCurve3([fbot, fbot.clone().add(new THREE.Vector3(-0.05, -0.08, 0.02)), new THREE.Vector3(-0.47, 0.66, 0.1), new THREE.Vector3(-0.52, 0.58, 0.07), new THREE.Vector3(-0.47, BY + BH / 2 + 0.01, 0.06)]);
  const hoseGeo = (() => {
    const segs = 120, rad = 12, g = new THREE.TubeGeometry(hoseCurve, segs, 0.019, rad), pa = g.attributes.position, nn = g.attributes.normal;
    for (let i = 0; i < pa.count; i++) { const ring = Math.floor(i / (rad + 1)), k = 0.0028 * Math.cos(ring * Math.PI * 0.5); pa.setXYZ(i, pa.getX(i) + nn.getX(i) * k, pa.getY(i) + nn.getY(i) * k, pa.getZ(i) + nn.getZ(i) * k); }
    g.computeVertexNormals(); return g;
  })();
  const hose = add(root, new THREE.Mesh(hoseGeo, X.hose)); xg.push(hose);
  // saída: da caixa para a parede (−z), tubo rígido com conexões
  const outCurve = new THREE.CatmullRomCurve3([[BX - 0.06, BY - 0.12, -0.1], [BX - 0.06, BY - 0.12, -0.25], [BX - 0.06, BY - 0.13, -0.38], [BX - 0.06, BY - 0.13, -0.47]].map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.1);
  const outPipe = add(root, new THREE.Mesh(new THREE.TubeGeometry(outCurve, 16, 0.018, 12), X.hose)); xg.push(outPipe);
  for (const z of [-0.2, -0.36]) kit.add(M.frame, new THREE.CylinderGeometry(0.026, 0.026, 0.03, 14).rotateX(Math.PI / 2), { p: [BX - 0.06, BY - 0.125, z] });
  const outlet = new THREE.Object3D(); outlet.position.copy(outCurve.getPointAt(1)); root.add(outlet);
  const airIn = new THREE.Object3D(); airIn.position.set(0, 0.5, 0); root.add(airIn);
  const seatSpot = new THREE.Object3D(); seatSpot.position.set(0, 0.505, 0); root.add(seatSpot);

  /* ---------- cortina de privacidade (opcional) ---------- */
  let cur = null;
  if (curtain) {
    const o = typeof curtain === 'object' ? curtain : {};
    const cz = o.z ?? 0.42, xa = o.x0 ?? -0.75, xb = o.x1 ?? 0.8, top = o.top ?? 1.9;
    cur = new THREE.Group(); cur.name = 'cortina'; root.add(cur);
    kit.add(M.frame, new THREE.CylinderGeometry(0.012, 0.012, xb - xa + 0.1, 8).rotateZ(Math.PI / 2), { p: [(xa + xb) / 2, top, cz] });
    // pano com pregas (o grupo encolhe em x a partir de xb)
    const W = xb - xa, n = 140, rows = 24, pos = [], idx = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const u = i / n, v = j / rows; pos.push(-u * W, top - 0.04 - v * (top - 0.12), Math.sin(u * W * 40) * 0.026 + Math.sin(u * 7 + v * 2) * 0.01); }
    for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + 1, c = a + n + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const cm = Mt.fabric('#8fa3b3', { key: 'vcurt', scale: 0.6, bump: 0.04, pores: 0.04, color: 0.08 }); cm.side = THREE.DoubleSide;
    const cloth = new THREE.Mesh(g, cm); cloth.castShadow = true; cloth.receiveShadow = true;
    const slide = new THREE.Group(); slide.position.set(xb, 0, cz); slide.add(cloth); cur.add(slide);
    // argolas
    for (let i = 0; i <= 14; i++) { const r = L.torus(0.02, 0.004, M.frame, -i / 14 * W, top - 0.02, 0); r.rotation.y = Math.PI / 2; slide.add(r); }
    cur.userData = { slide, W };
  }

  kit.build(root);
  // junta as peças pequenas de cada grupo por material (menos draw calls); grupos animados continuam separados
  const bake = (grp) => { const k = makeKit(L); [...grp.children].forEach((c) => { if (c.isMesh && !c.isInstancedMesh && !c.isSkinnedMesh && !(c.material && c.material.transparent)) { c.updateMatrix(); k.add(c.material, c.geometry, c.matrix); grp.remove(c); } }); k.build(grp); };
  [boxDeco, inside, fan, lid, funnel, piston, ...thigh].forEach(bake);
  if (cur) bake(cur.userData.slide);

  const parts = { seat: seatSpot, seatMesh: seatM, lid, fan, funnel, hose, hoseCurve, outCurve, canister: can, bagSpot, bag, piston, layers, airIn, fanBox, outlet, thighL: thigh[0], thighR: thigh[1], curtain: cur, box: boxShell };
  return {
    root, parts,
    setXray(x) {
      for (const m of new Set(xg.map((o) => o.material))) Mt.xray(m, x, m === X.hose ? 0.35 : m === X.can ? 0.07 : 0.12);
      xg.forEach((o) => { o.castShadow = x < 0.4; o.renderOrder = x > 0.01 ? 5 : 0; });
      boxDeco.visible = x < 0.6;
    },
    update(t, st = {}) {
      fan.rotation.z = st.fanAngle ?? (st.fan ?? 0) * t * 38;
      lid.rotation.z = (st.lid ?? 0) * 1.75;
      piston.position.y = L.lerp(CH - 0.035, 0.03 + (st.layers ?? 0) * 0.024 + 0.02, L.clamp01(st.piston ?? 0));
      piston.visible = (st.piston ?? 0) > 0.001 || st.showPiston === true;
      layers.count = Math.max(0, Math.min(8, Math.round(st.layers ?? 0)));
      bag.visible = (st.bag ?? 1) > 0.01;
      thigh.forEach((g, i) => { g.rotation.z = L.lerp(0.9, 0, st.thigh ?? 1); });
      if (cur) { const k = L.clamp01(st.curtain ?? 0.5); cur.userData.slide.scale.x = L.lerp(0.12, 1, k); }
    }
  };
}
