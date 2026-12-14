// Cenário `agua` — o sistema de recuperação de água da estação, como maquete em CORTE dentro de um rack.
// Rack (x −1..1, y 0..3, z −0.9..0; frente aberta). Três prateleiras:
//   em cima:  tanque de urina pré-tratada → bomba → DESTILADOR a vácuo (tambor centrífugo girando, vapor subindo
//             e condensando na serpentina do compressor);
//   no meio:  CONDENSADOR do ar da cabine (ventilador, aletas, gotas) → tanque de água servida ← destilado;
//             PROCESSADOR DE SALMOURA (bolsa, resistência, ar quente e seco circulando);
//   embaixo:  filtro de partículas → 3 FILTROS (cartuchos com leito em camadas) → REATOR catalítico (brilho)
//             → SENSOR de pureza (✔ verde) → tanque de água potável → dispensador na lateral do rack.
// Cor da água: amarelo (xixi) → turvo (destilado + condensado) → azul transparente (potável).
export function buildPlant(L, K, Mt, root) {
  const { THREE } = L, PI = Math.PI, { M, bx, rbx, cylA, rod, flange, pipe, smooth, cutShell, liquid, sticker } = K;
  const S = new THREE.Group(); // estático (vai para o bake)
  const MAT = {
    rack: Mt.panelWhite('#e7e9e5'), rackIn: Mt.panelWhite('#d9ddda', { key: 'pw2' }), cut: M('#d8d1c1', { roughness: 0.85, side: THREE.DoubleSide }),
    alu: Mt.steel('#c3cad1', { m: { roughness: 0.32 } }), dark: M('#262b31', { roughness: 0.55 }), black: M('#15181c', { roughness: 0.4 }),
    tank: Mt.steel('#cfd5da', { m: { roughness: 0.28 } }), paintW: Mt.paint('#eceee9', { color: 0.08, streak: 0.05, tint2: '#9a9a90' }),
    grey: Mt.paint('#8d9aa6', { color: 0.1, tint2: '#55606a' }), motor: Mt.paint('#46566a', { color: 0.1, tint2: '#2a3440' }),
    blue: Mt.paint('#2f6fbf', { color: 0.08, tint2: '#20406a' }), copper: L.metal('#c98552', { roughness: 0.3 }),
    foil: Mt.foil('#d9a441'), red: M('#c8352b', { roughness: 0.4 }), yellow: M('#f2c230', { roughness: 0.45 }),
    green: M('#2fa36a', { roughness: 0.45 }), rubber: Mt.rubber('#1d2024'), fabric: Mt.fabric('#e9e6dc', { key: 'fab2' }),
    cable: M('#3a3f46', { roughness: 0.7 }), cableO: M('#d8792a', { roughness: 0.6 }), cableB: M('#2c5f9e', { roughness: 0.6 }),
    tubeG: L.glass('#e9f4f7', 0.3, { side: THREE.DoubleSide, roughness: 0.05 }), glassIn: L.glass('#dfeef3', 0.12, { side: THREE.DoubleSide }),
    carbon: Mt.soil('#26272a', { scale: 0.06, color: 0.5, bump: 0.9, key: 'carb' }), resin: Mt.soil('#c88a2c', { scale: 0.05, color: 0.45, bump: 0.8, key: 'res' }),
    beads: Mt.soil('#ebe6d6', { scale: 0.05, color: 0.35, bump: 0.8, key: 'bead' }), pellet: Mt.soil('#5d6168', { scale: 0.05, color: 0.4, bump: 0.9, key: 'pel' }),
    fin: L.metal('#d5dade', { roughness: 0.25 })
  };
  const inM = (m) => { const c = m.clone(); c.side = THREE.DoubleSide; return c; };
  const tankIn = inM(MAT.tank), paintIn = inM(MAT.paintW);

  /* ================= RACK ================= */
  const X0 = -1, X1 = 1, Y1 = 3, Z0 = -0.9, TH = 0.04;
  S.add(bx([X0, 0, Z0], [X1, Y1, Z0 + TH], MAT.rackIn));                     // fundo
  S.add(rbx([X0 - 0.01, 0, Z0], [X0 + TH, Y1, 0], 0.012, MAT.rack), rbx([X1 - TH, 0, Z0], [X1 + 0.01, Y1, 0], 0.012, MAT.rack)); // laterais
  S.add(rbx([X0, Y1 - TH, Z0], [X1, Y1 + 0.02, 0], 0.012, MAT.rack), rbx([X0, -0.02, Z0], [X1, TH, 0], 0.012, MAT.rack));       // topo e base
  // face de corte (frente dos painéis) em cor de corte, levemente à frente
  [[X0 - 0.01, X0 + TH], [X1 - TH, X1 + 0.01]].forEach(([a, b]) => S.add(bx([a, 0, 0.001], [b, Y1, 0.004], MAT.cut)));
  // prateleiras com borda
  [1.0, 1.98].forEach((y) => { S.add(bx([X0 + TH, y - 0.025, Z0 + TH], [X1 - TH, y + 0.025, -0.02], MAT.rackIn), bx([X0 + TH, y - 0.035, -0.03], [X1 - TH, y + 0.035, 0], MAT.alu)); });
  // montantes frontais de alumínio com furação (instanciada)
  [X0 - 0.03, X1 + 0.03].forEach((x) => S.add(bx([x - 0.035, -0.02, -0.02], [x + 0.035, Y1 + 0.02, 0.03], MAT.alu)));
  const holes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.009, 0.009, 0.01, 8), MAT.black, 2 * 46);
  { const d = new THREE.Object3D(); let i = 0; [X0 - 0.03, X1 + 0.03].forEach((x) => { for (let k = 0; k < 46; k++) { d.position.set(x, 0.08 + k * 0.064, 0.032); d.rotation.set(PI / 2, 0, 0); d.updateMatrix(); holes.setMatrixAt(i++, d.matrix); } }); }
  holes.userData.keep = true; S.add(holes);
  // corrimãos externos (laterais) com suportes
  [[X0 - 0.09, -1], [X1 + 0.09, 1]].forEach(([x, s]) => { S.add(rod([x, 0.35, -0.2], [x, 0.95, -0.2], 0.018, MAT.alu)); [0.35, 0.95].forEach((y) => S.add(rod([x - s * 0.07, y, -0.2], [x, y, -0.2], 0.014, MAT.alu))); });
  // feixes de cabos no fundo, com abraçadeiras
  [[0.92, MAT.cable], [1.92, MAT.cableB], [2.9, MAT.cable]].forEach(([y, m], j) => {
    pipe(S, [[X0 + 0.06, y, -0.82], [X1 - 0.06, y, -0.82]], 0.018, m, { ends: false, step: 0.2 });
    pipe(S, [[X0 + 0.06, y - 0.045, -0.83], [X1 - 0.06, y - 0.045, -0.83]], 0.009, j === 1 ? MAT.cableO : MAT.cableB, { ends: false, step: 0.2 });
    for (let x = X0 + 0.2; x < X1 - 0.1; x += 0.36) S.add(bx([x - 0.012, y - 0.07, -0.86], [x + 0.012, y + 0.03, -0.79], MAT.dark));
  });
  // caixas de eletrônica e conectores no fundo
  [[-0.9, 0.08, 0.28, 0.2], [0.62, 0.08, 0.3, 0.12], [-0.92, 2.06, 0.2, 0.16]].forEach(([x, y, w, h], i) => {
    S.add(rbx([x, y, -0.86], [x + w, y + h, -0.7], 0.01, MAT.grey));
    for (let k = 0; k < 3; k++) S.add(cylA(0.016, 0.03, MAT.dark, x + 0.05 + k * (w - 0.1) / 2, y + h * 0.5, -0.685, 'z', 10));
  });
  // adesivos e tarjas
  const stickers = [];
  const addSt = (w, h, x, y, z, seed, style, ry = 0) => { const p = sticker(w, h, seed, style); p.position.set(x, y, z); p.rotation.y = ry; stickers.push(p); root.add(p); };
  addSt(0.24, 0.1, -0.2, 2.86, -0.855, 3); addSt(0.2, 0.08, 0.5, 1.07, -0.855, 4); addSt(0.3, 0.04, -0.5, 1.1, -0.855, 5, 'warn');
  addSt(0.22, 0.09, X1 + 0.012, 2.4, -0.3, 6, 'id', PI / 2); addSt(0.3, 0.05, X1 + 0.012, 0.25, -0.45, 7, 'warn', PI / 2);
  addSt(0.22, 0.09, X0 - 0.012, 2.3, -0.5, 8, 'id', -PI / 2);
  // grelha de entrada de ar na lateral esquerda (ar da cabine)
  for (let i = 0; i < 7; i++) S.add(bx([X0 - 0.03, 1.32 + i * 0.06, -0.75], [X0 - 0.01, 1.35 + i * 0.06, -0.15], MAT.dark));
  S.add(bx([X0 - 0.035, 1.28, -0.78], [X0 - 0.012, 1.3, -0.12], MAT.alu), bx([X0 - 0.035, 1.74, -0.78], [X0 - 0.012, 1.76, -0.12], MAT.alu));

  const flows = [], chevs = [], dyn = {};
  const dropMat = (c, e = 0.35, o = {}) => L.mat(c, { emissive: c, emissiveIntensity: e, roughness: 0.18, metalness: 0.05, ...o });
  const addFlow = (curve, o) => { const f = new L.Flow(curve, { color: '#ffffff', ...o }); root.add(f.mesh); flows.push(f); return f; };

  /* ================= PRATELEIRA DE CIMA: tanque de urina + destilador ================= */
  const ZC = -0.42; // plano de corte das máquinas
  // tanque de urina pré-tratada (vertical)
  const UT = { x: -0.6, y0: 2.18, y1: 2.72, r: 0.22 };
  { const sh = cutShell(UT.r, UT.y0, UT.y1, MAT.tank, { inM: tankIn, cutM: MAT.cut, dome: 0.08 }); sh.group.position.set(UT.x, 0, ZC); S.add(sh.group);
    // anéis de reforço e pés
    [UT.y0 + 0.06, UT.y1 - 0.06].forEach((y) => S.add(new THREE.Mesh(new THREE.CylinderGeometry(UT.r + 0.012, UT.r + 0.012, 0.03, 32, 1, true, PI / 2, PI), MAT.alu).translateX(UT.x).translateY(y).translateZ(ZC)));
    S.add(bx([UT.x - 0.15, 2.0, ZC - 0.15], [UT.x - 0.11, UT.y0 - 0.02, ZC + 0.02], MAT.alu), bx([UT.x + 0.11, 2.0, ZC - 0.15], [UT.x + 0.15, UT.y0 - 0.02, ZC + 0.02], MAT.alu));
    const lq = liquid(sh.ri, L.water('#e7bf25', 0.9, { side: THREE.DoubleSide })); lq.position.set(UT.x, UT.y0 - 0.04, ZC); root.add(lq); dyn.urineLiq = lq;
    // dosador de pré-tratamento (cartucho com tampa vermelha) e linha fina até o tanque
    S.add(cylA(0.05, 0.22, MAT.paintW, -0.88, 2.25, -0.55), cylA(0.055, 0.04, MAT.red, -0.88, 2.38, -0.55), cylA(0.03, 0.03, MAT.dark, -0.88, 2.42, -0.55));
    pipe(S, [[-0.88, 2.44, -0.55], [-0.88, 2.82, -0.55], [UT.x, 2.82, -0.55], [UT.x, 2.78, -0.45]], 0.008, MAT.alu, { ends: false });
  }
  // bomba entre tanque e destilador
  { const x = -0.25, y = 2.12;
    S.add(rbx([x - 0.1, 2.0, -0.6], [x + 0.1, 2.04, -0.25], 0.01, MAT.dark));
    S.add(cylA(0.06, 0.14, MAT.motor, x - 0.02, y, -0.48, 'z', 20), cylA(0.065, 0.02, MAT.alu, x - 0.02, y, -0.4, 'z', 20));
    for (let i = 0; i < 10; i++) { const a = (i / 10) * L.TAU; const f = L.box(0.008, 0.016, 0.12, MAT.motor, x - 0.02 + Math.cos(a) * 0.065, y + Math.sin(a) * 0.065, -0.48); f.rotation.z = a; S.add(f); }
    S.add(cylA(0.05, 0.06, MAT.grey, x - 0.02, y, -0.37, 'z', 20)); }
  // DESTILADOR a vácuo (eixo x): carcaça em corte, tambor centrífugo girando, motor, compressor (serpentina)
  const DS = { x0: -0.04, x1: 0.58, y: 2.42, r: 0.3 };
  const DC = { x: (DS.x0 + DS.x1) / 2 };
  { const sh = cutShell(DS.r, -(DS.x1 - DS.x0) / 2, (DS.x1 - DS.x0) / 2, MAT.paintW, { inM: paintIn, cutM: MAT.cut, dome: 0.07, wall: 0.025 });
    sh.group.rotation.z = -PI / 2; sh.group.position.set(DC.x, DS.y, ZC); S.add(sh.group);
    // cintas e pés
    [DS.x0 + 0.08, DS.x1 - 0.08].forEach((x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(DS.r + 0.015, DS.r + 0.015, 0.035, 36, 1, true, PI / 2, PI), MAT.alu); c.rotation.z = PI / 2; c.position.set(x, DS.y, ZC); S.add(c);
      S.add(bx([x - 0.03, 2.0, ZC - 0.28], [x + 0.03, DS.y - DS.r * 0.7, ZC - 0.2], MAT.alu)); });
    // eixo e mancais
    S.add(cylA(0.025, DS.x1 - DS.x0 + 0.2, MAT.alu, DC.x, DS.y, ZC - 0.002, 'x', 12));
    // motor do tambor (lado direito)
    const mx = DS.x1 + 0.13;
    S.add(cylA(0.12, 0.2, MAT.motor, mx, DS.y, ZC, 'x', 24), cylA(0.125, 0.03, MAT.alu, mx - 0.1, DS.y, ZC, 'x', 24), cylA(0.1, 0.03, MAT.dark, mx + 0.11, DS.y, ZC, 'x', 24));
    for (let i = 0; i < 18; i++) { const a = (i / 18) * L.TAU; const f = L.box(0.17, 0.012, 0.025, MAT.motor, mx, DS.y + Math.sin(a) * 0.125, ZC + Math.cos(a) * 0.125); f.rotation.x = -a; S.add(f); }
    S.add(rbx([mx - 0.06, DS.y + 0.12, ZC - 0.05], [mx + 0.06, DS.y + 0.2, ZC + 0.05], 0.01, MAT.motor), bx([mx - 0.08, 2.0, ZC - 0.1], [mx + 0.08, DS.y - 0.1, ZC + 0.1], MAT.alu));
    // compressor: serpentina de cobre acima da carcaça + duto de vapor
    const coil = [], cx0 = DS.x0 + 0.05, cx1 = DS.x1 - 0.05, cy = 2.83, cr = 0.06;
    for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * 9 * L.TAU; coil.push([L.lerp(cx0, cx1, u), cy + Math.sin(a) * cr, ZC - 0.05 + Math.cos(a) * cr]); }
    S.add(L.tube(coil, 0.012, MAT.copper, 400, 8));
    S.add(cylA(0.09, 0.08, MAT.paintW, DC.x, DS.y + DS.r + 0.02, ZC - 0.1, 'y', 20), cylA(0.11, 0.02, MAT.alu, DC.x, DS.y + DS.r + 0.065, ZC - 0.1, 'y', 20));
    [cx0 - 0.02, cx1 + 0.02].forEach((x) => S.add(bx([x - 0.012, 2.74, ZC - 0.14], [x + 0.012, 2.95, ZC + 0.04], MAT.alu)));
    // manômetro de vácuo
    S.add(rod([DS.x0 + 0.04, DS.y + 0.24, ZC - 0.1], [DS.x0 - 0.06, DS.y + 0.34, ZC - 0.1], 0.008, MAT.alu), cylA(0.045, 0.025, MAT.alu, DS.x0 - 0.07, DS.y + 0.36, ZC - 0.08, 'z', 20));
    const dial = new THREE.Mesh(new THREE.CircleGeometry(0.038, 24), M('#f4f2ea', { roughness: 0.4 })); dial.position.set(DS.x0 - 0.07, DS.y + 0.36, ZC - 0.066); S.add(dial);
    S.add(bx([DS.x0 - 0.072, DS.y + 0.355, ZC - 0.064], [DS.x0 - 0.04, DS.y + 0.362, ZC - 0.062], MAT.red));
  }
  // tambor rotativo (gira em x) com película amarela por dentro e nervuras
  const drum = new THREE.Group(); drum.position.set(DC.x, DS.y, ZC); root.add(drum); dyn.drum = drum;
  { const len = DS.x1 - DS.x0 - 0.12, r = 0.21, g = new THREE.Group();
    [-len / 2, len / 2, 0].forEach((x, i) => g.add(cylA(r, i === 2 ? 0.025 : 0.035, MAT.alu, x, 0, 0, 'x', 32)));
    for (let i = 0; i < 14; i++) { const a = (i / 14) * L.TAU; g.add(L.box(len, 0.03, 0.02, MAT.alu, 0, Math.sin(a) * r, Math.cos(a) * r).rotateX(-a)); }
    for (let i = 0; i < 6; i++) { const a = (i / 6) * L.TAU; const s = L.box(0.02, r * 2 * 0.96, 0.025, MAT.alu, -len / 2 - 0.01, 0, 0); s.rotation.x = a; g.add(s); }
    const bk = K.bake(g); drum.add(bk);
    const film = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, len * 0.94, 32, 1, true), L.water('#e9c23a', 0.82, { side: THREE.DoubleSide }));
    film.rotation.z = PI / 2; drum.add(film); dyn.film = film;
  }
  // vapor subindo do tambor até a serpentina (3 colunas)
  dyn.vapor = [0.05, 0.2, 0.35, 0.5].map((x, i) => addFlow(L.curve([[x + DS.x0 + 0.02, DS.y + 0.2, ZC + 0.06], [x + DS.x0 + 0.06 + 0.02 * Math.sin(i), DS.y + 0.3, ZC + 0.05], [x + DS.x0 + 0.03, 2.82, ZC + 0.02]]),
    { n: 16, size: 0.03, sizeVar: 0.6, jitter: [0.035, 0.01, 0.03], seed: 40 + i, material: L.mat('#f4f8fb', { transparent: true, opacity: 0.6, depthWrite: false, roughness: 0.9, emissive: '#cfe3ee', emissiveIntensity: 0.25 }) }));
  dyn.vapor.forEach((f) => { f.mesh.renderOrder = 6; });
  // gotinhas condensando na serpentina (pingando)
  dyn.cdrops = addFlow(L.curve([[DS.x0 + 0.06, 2.78, ZC + 0.03], [DC.x, 2.775, ZC + 0.035], [DS.x1 - 0.04, 2.77, ZC + 0.03], [DS.x1 + 0.02, 2.76, ZC + 0.02]]), { n: 12, size: 0.014, seed: 47, material: dropMat('#d9e3cf', 0.4) });

  /* ================= PRATELEIRA DO MEIO: condensador do ar, tanque de água servida, salmoura ================= */
  // CONDENSADOR (trocador de calor do ar da cabine)
  const CH = { x0: -0.93, x1: -0.22, y0: 1.08, y1: 1.88 };
  { const zb = -0.82, zf = -0.08, w = 0.02;
    S.add(bx([CH.x0, CH.y0, zb], [CH.x1, CH.y0 + w, zf], MAT.paintW), bx([CH.x0, CH.y1 - w, zb], [CH.x1, CH.y1, zf], MAT.paintW), bx([CH.x0, CH.y0, zb], [CH.x1, CH.y1, zb + w], MAT.paintW), bx([CH.x1 - w, CH.y0, zb], [CH.x1, CH.y1, zf], MAT.paintW));
    S.add(bx([CH.x0, CH.y0 - 0.002, zf - 0.002], [CH.x1, CH.y0 + w + 0.002, zf + 0.002], MAT.cut), bx([CH.x0, CH.y1 - w, zf - 0.002], [CH.x1, CH.y1, zf + 0.002], MAT.cut));
    // duto do ventilador (entrada lateral) — anel e grade
    S.add(cylA(0.2, 0.06, MAT.grey, CH.x0 + 0.05, 1.52, -0.45, 'x', 32), L.torus(0.2, 0.015, MAT.alu, CH.x0 + 0.08, 1.52, -0.45).rotateY(PI / 2));
    S.add(cylA(0.05, 0.12, MAT.motor, CH.x0 + 0.13, 1.52, -0.45, 'x', 18));
    // núcleo aletado
    const fx0 = CH.x0 + 0.24, fx1 = CH.x1 - 0.08;
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.004, 0.5, 0.56), MAT.fin, 26);
    { const d = new THREE.Object3D(); for (let i = 0; i < 26; i++) { d.position.set(L.lerp(fx0, fx1, i / 25), 1.53, -0.45); d.updateMatrix(); fins.setMatrixAt(i, d.matrix); } }
    fins.castShadow = fins.receiveShadow = true; fins.userData.keep = true; S.add(fins);
    // tubos do líquido de arrefecimento atravessando as aletas (vai e volta)
    for (let k = 0; k < 4; k++) { const y = 1.36 + k * 0.11; S.add(cylA(0.012, fx1 - fx0 + 0.08, MAT.copper, (fx0 + fx1) / 2, y, -0.34, 'x', 10)); S.add(L.torus(0.055, 0.012, MAT.copper, fx1 + 0.04, y + 0.055, -0.34).rotateY(0)); }
    S.add(bx([fx0 - 0.02, 1.26, -0.76], [fx1 + 0.02, 1.28, -0.14], MAT.alu), bx([fx0 - 0.02, 1.78, -0.76], [fx1 + 0.02, 1.8, -0.14], MAT.alu));
    // bandeja de condensado + separador rotativo
    S.add(bx([fx0 - 0.03, 1.14, -0.72], [fx1 + 0.04, 1.17, -0.16], MAT.alu), bx([fx0 - 0.03, 1.14, -0.17], [fx1 + 0.04, 1.2, -0.15], MAT.alu));
    S.add(cylA(0.045, 0.1, MAT.grey, CH.x1 - 0.06, 1.2, -0.4, 'z', 18));
  }
  const fan = new THREE.Group(); fan.position.set(CH.x0 + 0.08, 1.52, -0.45); root.add(fan); dyn.fan = fan;
  { const g = new THREE.Group(); g.add(cylA(0.045, 0.05, MAT.dark, 0, 0, 0, 'x', 16));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * L.TAU, b = L.box(0.012, 0.16, 0.06, MAT.blue, 0, Math.sin(a) * 0.1, Math.cos(a) * 0.1); b.rotation.set(-a, 0, 0.35); b.rotateY(0.5); g.add(b); }
    fan.add(K.bake(g)); }
  // ar da cabine entrando (partículas azul-claras) e gotículas
  dyn.air = [0, 1, 2].map((i) => addFlow(L.curve([[-1.75, 1.45 + i * 0.07, -0.45 + (i - 1) * 0.18], [-1.25, 1.5 + i * 0.03, -0.45 + (i - 1) * 0.12], [CH.x0 + 0.1, 1.52, -0.45 + (i - 1) * 0.08], [CH.x1 - 0.1, 1.5 + (i - 1) * 0.12, -0.45 + (i - 1) * 0.1]]),
    { n: 18, size: 0.016, sizeVar: 0.4, jitter: [0.02, 0.04, 0.04], seed: 60 + i, material: L.mat('#bfe6ff', { transparent: true, opacity: 0.7, depthWrite: false, emissive: '#8fd0ff', emissiveIntensity: 0.6 }) }));
  dyn.airChev = new L.Chevrons(L.curve([[-1.7, 1.52, -0.1], [-1.35, 1.52, -0.1], [-1.06, 1.52, -0.1]]), { n: 3, size: 0.07, color: '#8fd0ff', normal: [0, 0, 1] }); root.add(dyn.airChev.mesh); chevs.push(dyn.airChev);
  dyn.chxDrops = [0, 1, 2, 3].map((i) => addFlow(L.curve([[CH.x0 + 0.28 + i * 0.1, 1.76, -0.16], [CH.x0 + 0.29 + i * 0.1, 1.45, -0.15], [CH.x0 + 0.28 + i * 0.1, 1.18, -0.16]]), { n: 4, size: 0.011, seed: 70 + i, material: L.glossy('#9fd8f5', { roughness: 0.05, emissive: '#5fb8e8', emissiveIntensity: 0.4 }) }));

  // tanque de água servida (recebe destilado + condensado)
  const WT = { x: -0.07, y0: 1.2, y1: 1.74, r: 0.1 };
  { const sh = cutShell(WT.r, WT.y0, WT.y1, MAT.tank, { inM: tankIn, cutM: MAT.cut, dome: 0.04 }); sh.group.position.set(WT.x, 0, -0.35); S.add(sh.group);
    S.add(bx([WT.x - 0.09, 1.03, -0.42], [WT.x + 0.09, WT.y0 - 0.02, -0.38], MAT.alu));
    const lq = liquid(sh.ri, L.water('#c9c39a', 0.86, { side: THREE.DoubleSide })); lq.position.set(WT.x, WT.y0 - 0.02, -0.35); lq.scale.y = 0.38; root.add(lq); dyn.wasteLiq = lq; }

  // PROCESSADOR DE SALMOURA (bolsa, resistência, ar quente e seco circulando)
  const BP = { x0: 0.12, x1: 0.93, y0: 1.08, y1: 1.88 };
  { const zb = -0.82, zf = -0.08, w = 0.02;
    S.add(bx([BP.x0, BP.y0, zb], [BP.x1, BP.y0 + w, zf], MAT.grey), bx([BP.x0, BP.y1 - w, zb], [BP.x1, BP.y1, zf], MAT.grey), bx([BP.x0, BP.y0, zb], [BP.x1, BP.y1, zb + w], MAT.grey), bx([BP.x0, BP.y0, zb], [BP.x0 + w, BP.y1, zf], MAT.grey), bx([BP.x1 - w, BP.y0, zb], [BP.x1, BP.y1, zf], MAT.grey));
    [[BP.x0, BP.x0 + w], [BP.x1 - w, BP.x1]].forEach(([a, b]) => S.add(bx([a, BP.y0, zf], [b, BP.y1, zf + 0.003], MAT.cut)));
    // resistência (grade que brilha) no alto
    const heat = M('#ff7a2a', { emissive: '#ff5a1a', emissiveIntensity: 0.2, roughness: 0.4 }); dyn.heatM = heat;
    for (let i = 0; i < 9; i++) S.add(cylA(0.008, 0.5, heat, BP.x0 + 0.16 + i * 0.06, BP.y1 - 0.1, -0.45, 'z', 8));
    S.add(bx([BP.x0 + 0.12, BP.y1 - 0.13, -0.72], [BP.x1 - 0.12, BP.y1 - 0.12, -0.18], MAT.alu));
    // ventilador
    S.add(cylA(0.11, 0.05, MAT.dark, BP.x1 - 0.1, 1.55, -0.45, 'x', 24));
    // bandeja e suportes da bolsa
    S.add(bx([BP.x0 + 0.08, 1.12, -0.7], [BP.x1 - 0.2, 1.14, -0.2], MAT.alu));
  }
  const bladder = L.rbox(0.48, 0.24, 0.46, 0.11, L.glossy('#a8823c', { roughness: 0.28, clearcoat: 0.8 }), 0, 0, 0); bladder.position.set(BP.x0 + 0.3, 1.27, -0.45); root.add(bladder); dyn.bladder = bladder;
  const bfan = new THREE.Group(); bfan.position.set(BP.x1 - 0.13, 1.55, -0.45); root.add(bfan); dyn.bfan = bfan;
  { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const a = (i / 5) * L.TAU, b = L.box(0.01, 0.09, 0.04, MAT.alu, 0, Math.sin(a) * 0.055, Math.cos(a) * 0.055); b.rotation.set(-a, 0, 0.4); g.add(b); } bfan.add(K.bake(g)); }
  dyn.hotAir = new L.Chevrons(L.curve([[BP.x1 - 0.18, 1.62, -0.2], [BP.x0 + 0.45, 1.68, -0.2], [BP.x0 + 0.1, 1.5, -0.2], [BP.x0 + 0.2, 1.42, -0.2], [BP.x0 + 0.5, 1.44, -0.2], [BP.x1 - 0.16, 1.5, -0.2]]), { n: 7, size: 0.045, color: '#ff8a3a', normal: [0, 0, 1] });
  root.add(dyn.hotAir.mesh); chevs.push(dyn.hotAir);

  /* ================= PRATELEIRA DE BAIXO: filtros, reator, sensor, tanque de água potável ================= */
  const ZF = -0.36;
  // filtro de partículas
  { const sh = cutShell(0.07, 0.5, 0.8, MAT.paintW, { inM: paintIn, cutM: MAT.cut, dome: 0.03 }); sh.group.position.set(-0.83, 0, ZF); S.add(sh.group);
    for (let i = 0; i < 8; i++) S.add(bx([-0.83 - 0.05, 0.52 + i * 0.035, ZF - 0.04], [-0.83 + 0.05, 0.535 + i * 0.035, ZF - 0.01], MAT.beads));
    S.add(bx([-0.9, 0.04, ZF - 0.08], [-0.76, 0.48, ZF - 0.05], MAT.alu)); }
  // 3 cartuchos de filtragem (leito em camadas)
  const MF = [-0.58, -0.34, -0.1], MFr = 0.1, MFy0 = 0.16, MFy1 = 0.86;
  const layers = [[MAT.beads, MAT.carbon, MAT.resin, MAT.carbon], [MAT.resin, MAT.beads, MAT.resin, MAT.carbon], [MAT.beads, MAT.resin, MAT.beads, MAT.resin]];
  MF.forEach((x, i) => {
    const sh = cutShell(MFr, MFy0, MFy1, MAT.blue, { inM: inM(MAT.blue), cutM: MAT.cut, dome: 0.035, wall: 0.012 }); sh.group.position.set(x, 0, ZF); S.add(sh.group);
    const ri = sh.ri * 0.97, h = (MFy1 - MFy0 - 0.08) / 4;
    layers[i].forEach((m, k) => { const y = MFy0 + 0.04 + k * h;
      S.add(L.mesh(new THREE.CylinderGeometry(ri, ri, h - 0.006, 24, 1, false, PI / 2, PI), m, x, y + h / 2, ZF));
      S.add(L.mesh(new THREE.PlaneGeometry(2 * ri, h - 0.006), m, x, y + h / 2, ZF + 0.002));
      S.add(bx([x - ri, y - 0.004, ZF - ri], [x + ri, y + 0.004, ZF + 0.004], MAT.alu)); }); // telas entre camadas
    [MFy0 - 0.03, MFy1 + 0.03].forEach((y) => flange(S, x, y, ZF - 0.02, 0.05, 'y', MAT.alu, 6));
    S.add(bx([x - 0.012, 0.04, ZF - 0.12], [x + 0.012, MFy0, ZF - 0.08], MAT.alu));
  });
  // setas dentro dos cartuchos (a água atravessa o leito de cima para baixo), cor de turvo a azul
  dyn.mfChev = MF.map((x, i) => { const c = new L.Chevrons(L.curve([[x, MFy1 - 0.02, ZF + 0.012], [x, (MFy0 + MFy1) / 2, ZF + 0.012], [x, MFy0 + 0.02, ZF + 0.012]]), { n: 3, size: 0.05, color: ['#d8d08a', '#9fd0c0', '#5fc8f0'][i], normal: [0, 0, 1] }); root.add(c.mesh); chevs.push(c); return c; });
  // REATOR catalítico (eixo x), com manta isolante dourada, leito de pastilhas e núcleo que brilha
  const RC = { x0: 0.06, x1: 0.6, y: 0.66, r: 0.15 };
  { const len = RC.x1 - RC.x0, sh = cutShell(RC.r, -len / 2, len / 2, MAT.foil, { inM: inM(MAT.alu), cutM: MAT.cut, dome: 0.05, wall: 0.035 });
    sh.group.rotation.z = -PI / 2; sh.group.position.set((RC.x0 + RC.x1) / 2, RC.y, ZF); S.add(sh.group);
    [RC.x0 + 0.04, RC.x1 - 0.04].forEach((x) => { S.add(bx([x - 0.02, 0.04, ZF - 0.1], [x + 0.02, RC.y - 0.1, ZF - 0.04], MAT.alu)); });
    // leito de pastilhas (meio-cilindro) em volta do núcleo
    const pel = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, len - 0.06, 24, 1, false, PI / 2, PI), MAT.pellet); pel.rotation.z = PI / 2; pel.position.set((RC.x0 + RC.x1) / 2, RC.y, ZF); S.add(pel);
    // cabos da resistência
    pipe(S, [[RC.x0 + 0.1, RC.y + RC.r, ZF - 0.05], [RC.x0 + 0.1, 0.94, ZF - 0.05], [RC.x0 + 0.1, 0.94, -0.8]], 0.009, MAT.cableO, { ends: false });
  }
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, RC.x1 - RC.x0 - 0.04, 20), M('#ffb04a', { emissive: '#ff7a1a', emissiveIntensity: 0.15, roughness: 0.35 }));
  core.rotation.z = PI / 2; core.position.set((RC.x0 + RC.x1) / 2, RC.y, ZF + 0.03); root.add(core); dyn.core = core;
  const coreFace = new THREE.Mesh(new THREE.PlaneGeometry(RC.x1 - RC.x0 - 0.06, 0.2), L.mat('#ffd28a', { emissive: '#ff9a3a', emissiveIntensity: 0, transparent: true, opacity: 0, depthWrite: false }));
  coreFace.position.set((RC.x0 + RC.x1) / 2, RC.y, ZF + 0.006); coreFace.renderOrder = 5; root.add(coreFace); dyn.coreFace = coreFace;
  // SENSOR de pureza (caixa com tela)
  const SN = { x0: 0.67, x1: 0.92, y0: 0.5, y1: 0.86, z: -0.16 };
  { S.add(rbx([SN.x0, SN.y0, -0.55], [SN.x1, SN.y1, SN.z], 0.02, MAT.paintW));
    S.add(rbx([SN.x0 + 0.025, SN.y0 + 0.12, SN.z - 0.01], [SN.x1 - 0.025, SN.y1 - 0.03, SN.z + 0.008], 0.01, MAT.black));
    for (let i = 0; i < 3; i++) S.add(cylA(0.012, 0.014, [MAT.green, MAT.yellow, MAT.red][i], SN.x0 + 0.06 + i * 0.065, SN.y0 + 0.06, SN.z + 0.006, 'z', 12));
    S.add(bx([SN.x0 + 0.05, 0.04, -0.4], [SN.x1 - 0.05, SN.y0, -0.3], MAT.alu)); }
  const scr = (ok) => K.canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = ok ? '#0b2a1d' : '#1d1a10'; c.fillRect(0, 0, W, H);
    c.strokeStyle = ok ? '#3df08f' : '#f0b33d'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20);
    if (ok) { c.lineWidth = 30; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(62, 132); c.lineTo(108, 182); c.lineTo(196, 78); c.stroke(); }
    else { c.fillStyle = '#f0b33d'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(78 + i * 50, 128, 14, 0, L.TAU); c.fill(); } }
  });
  const screenMat = [scr(false), scr(true)].map((tx) => new THREE.MeshBasicMaterial({ map: tx, toneMapped: false }));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SN.x1 - SN.x0 - 0.07, SN.y1 - SN.y0 - 0.17), screenMat[0]);
  screen.position.set((SN.x0 + SN.x1) / 2, (SN.y0 + 0.12 + SN.y1 - 0.03) / 2, SN.z + 0.011); root.add(screen); dyn.screen = screen; dyn.screenMat = screenMat;
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), L.mat('#3df08f', { emissive: '#3df08f', emissiveIntensity: 0 })); led.position.set(SN.x0 + 0.06, SN.y0 + 0.06, SN.z + 0.016); root.add(led); dyn.led = led;
  // tanque de água potável (horizontal, embaixo do reator)
  const PT = { x0: 0.06, x1: 0.6, y: 0.24, r: 0.14 };
  { const len = PT.x1 - PT.x0, sh = cutShell(PT.r, -len / 2, len / 2, MAT.tank, { inM: tankIn, cutM: MAT.cut, dome: 0.05, wall: 0.012 });
    sh.group.rotation.z = -PI / 2; sh.group.position.set((PT.x0 + PT.x1) / 2, PT.y, ZF); S.add(sh.group);
    [PT.x0 + 0.06, PT.x1 - 0.06].forEach((x) => S.add(bx([x - 0.02, 0.04, ZF - 0.08], [x + 0.02, PT.y - PT.r + 0.01, ZF - 0.02], MAT.alu)));
    // escala de nível (marcas)
    for (let i = 0; i <= 8; i++) S.add(bx([PT.x1 + 0.055, PT.y - 0.11 + i * 0.0275, ZF + 0.002], [PT.x1 + 0.075 + (i % 4 === 0 ? 0.015 : 0), PT.y - 0.11 + i * 0.0275 + 0.004, ZF + 0.006], MAT.dark));
  }
  // nível de água potável: caixa com face no corte (horizontal: altura variável)
  { const len = PT.x1 - PT.x0 - 0.02, ri = PT.r - 0.014;
    const wm = L.water('#3ab8ee', 0.8, { side: THREE.DoubleSide });
    const g = new THREE.Group(); g.position.set((PT.x0 + PT.x1) / 2, PT.y, ZF);
    // corpo: meio-cilindro deitado recortado pelo nível → aproximado por caixa sob o plano (dentro do raio), escalada em y
    const body = new THREE.Mesh(new THREE.BoxGeometry(len, 1, ri * 0.98), wm); body.position.z = -ri * 0.49; g.add(body);
    root.add(g); dyn.potable = { g, body, ri };
  }
  // DISPENSADOR na lateral direita externa (bico + botões)
  const DP = { x: X1 + 0.1, y: 1.2, z: -0.12 };
  { S.add(rbx([X1 + 0.01, 1.08, -0.34], [X1 + 0.2, 1.42, 0.02], 0.025, MAT.paintW));
    S.add(rbx([X1 + 0.05, 1.3, 0.015], [X1 + 0.17, 1.39, 0.03], 0.008, MAT.black));
    [[MAT.blue, 1.33], [MAT.red, 1.36]].forEach(([m, y], i) => S.add(cylA(0.014, 0.012, m, X1 + 0.07 + i * 0.05, 1.345, 0.032, 'z', 12)));
    S.add(cylA(0.022, 0.07, MAT.alu, DP.x, 1.05, DP.z + 0.05, 'y', 14), cylA(0.012, 0.04, MAT.dark, DP.x, 1.0, DP.z + 0.05, 'y', 12)); }

  /* ================= LINHAS DE PROCESSO (tubos transparentes + gotas) ================= */
  const lines = {};
  const line = (id, pts, r, color, o = {}) => {
    const p = pipe(S, pts, r, MAT.tubeG, { ends: true, endM: MAT.alu, cast: false, ...o });
    p.mesh.renderOrder = 4;
    const f = addFlow(smooth(p.path, 120), { n: o.n ?? Math.max(6, Math.round(p.path.getLength() * 26)), size: r * 0.78, sizeVar: 0.25, seed: o.seed ?? 3, material: dropMat(color, o.glow ?? 0.35) });
    lines[id] = { path: p.path, flow: f, len: p.path.getLength() };
    return lines[id];
  };
  // xixi: do tanque para o destilador (via bomba)
  line('u2', [[UT.x + 0.1, UT.y0 - 0.05, ZC], [UT.x + 0.1, 2.12, ZC], [-0.25, 2.12, -0.3], [DS.x0 - 0.02, 2.12, -0.3], [DS.x0 + 0.08, DS.y - DS.r + 0.03, ZC + 0.05]], 0.016, '#efc425', { seed: 5 });
  // destilado: da serpentina, desce pela direita até o tanque de água servida
  line('dist', [[DS.x1 + 0.02, 2.78, ZC + 0.02], [0.86, 2.78, -0.12], [0.96 - 0.05, 2.6, -0.12], [0.91, 2.04, -0.12], [WT.x + 0.04, 2.04, -0.12], [WT.x + 0.04, WT.y1 + 0.03, -0.3]], 0.016, '#d6d2a8', { seed: 6 });
  // salmoura: do fundo do destilador à bolsa
  line('brine', [[DC.x + 0.1, DS.y - DS.r + 0.02, ZC + 0.02], [DC.x + 0.1, 2.0, -0.2], [BP.x0 + 0.3, 1.9, -0.2], [BP.x0 + 0.3, 1.4, -0.3]], 0.012, '#b6862c', { seed: 7, n: 10 });
  // condensado do ar: do separador ao tanque de água servida
  line('cond', [[CH.x1 - 0.06, 1.2, -0.34], [CH.x1 + 0.02, 1.2, -0.25], [WT.x - 0.03, 1.32, -0.25], [WT.x - 0.03, 1.32, -0.33]], 0.014, '#dceff6', { seed: 8, n: 8 });
  // água servida → filtro de partículas → cartuchos (serpentina) → reator → sensor → tanque potável → dispensador
  line('w1', [[WT.x, WT.y0 - 0.06, -0.3], [WT.x, 0.95, -0.16], [-0.83, 0.95, -0.16], [-0.83, 0.82, ZF + 0.02]], 0.016, '#c4bd8c', { seed: 9 });
  line('w2', [[-0.83, 0.5, ZF + 0.02], [-0.83, 0.1, -0.16], [-0.7, 0.1, -0.16], [-0.7, 0.92, -0.16], [MF[0], 0.92, -0.16], [MF[0], MFy1 + 0.04, ZF + 0.02]], 0.014, '#b8b98e', { seed: 10 });
  line('w3', [[MF[0], MFy0 - 0.04, ZF + 0.02], [MF[0], 0.08, -0.14], [-0.46, 0.08, -0.14], [-0.46, 0.92, -0.14], [MF[1], 0.92, -0.14], [MF[1], MFy1 + 0.04, ZF + 0.02]], 0.014, '#9fb8a4', { seed: 11 });
  line('w4', [[MF[1], MFy0 - 0.04, ZF + 0.02], [MF[1], 0.08, -0.14], [-0.22, 0.08, -0.14], [-0.22, 0.92, -0.14], [MF[2], 0.92, -0.14], [MF[2], MFy1 + 0.04, ZF + 0.02]], 0.014, '#80b8c8', { seed: 12 });
  line('w5', [[MF[2], MFy0 - 0.04, ZF + 0.02], [MF[2], 0.08, -0.14], [0.0, 0.08, -0.14], [0.0, RC.y, -0.2], [RC.x0 - 0.02, RC.y, ZF]], 0.014, '#5cb6da', { seed: 13 });
  line('w6', [[RC.x1 + 0.02, RC.y, ZF], [0.64, RC.y, -0.3], [0.64, 0.42, -0.3], [0.64, PT.y + 0.08, ZF + 0.05], [PT.x1 - 0.02, PT.y + 0.05, ZF + 0.02]], 0.014, '#3ab8ee', { seed: 14 });
  line('w7', [[PT.x1, PT.y - 0.06, ZF + 0.02], [0.95, PT.y - 0.06, -0.12], [0.95, 0.98, -0.12], [0.95, 1.1, -0.12], [X1 + 0.06, 1.1, -0.12]], 0.014, '#3ab8ee', { seed: 15 });
  // urina vindo do vaso: tubo de entrada na lateral esquerda (o trecho externo é criado em agua.js)
  line('uin', [[X0 - 0.02, 2.58, ZC], [UT.x - UT.r - 0.12, 2.58, ZC], [UT.x - UT.r + 0.02, 2.58, ZC + 0.04]], 0.018, '#f1c62a', { seed: 16, n: 6 });
  S.add(cylA(0.035, 0.05, MAT.alu, X0 - 0.01, 2.58, ZC, 'x', 16));

  const baked = K.bake(S); root.add(baked);
  return { MAT, dyn, flows, chevs, lines, P: { UT, DS, DC, CH, WT, BP, MF, RC, SN, PT, DP, ZC, ZF, X0, X1, Y1 } };
}
