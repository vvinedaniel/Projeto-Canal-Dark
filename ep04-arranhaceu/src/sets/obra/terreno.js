// módulo TERRENO — bloco de solo da maquete (Ep. 04). Contrato em docs/MODULOS.md.
//  • faces do bloco (frente z = ZF, laterais, trás, base) num só material "por profundidade" (6 camadas com contatos
//    ondulados, grão, pedregulhos, raízes, lentes de areia, fraturas) + pedras/concreções instanciadas nas faces;
//  • máscara da face: furos de shared.faceHoles (lidos no update), vão da cava (|x| < PIT.x1 acima do fundo atual);
//  • topo do lote (mato + entulho → limpeza → terra batida com marcas de esteira → piso acabado), miolo da cava que
//    desce com S.build.excav, brita no fundo (S.build.lean0), solo fora do lote em y = 0 (a cidade pavimenta por cima);
//  • didática: camadas acendendo uma a uma (S.sond.layers), lençol d'água tracejado, raio-x (S.xray), janela circular
//    de raio-x no chão (S.window) e bulbo de tensões sob o radier na janela do recalque (S.settle).
import { makeContacts, makeUniforms, depthMaterial, topMaterial, mask } from './terreno/soilmat.js';
import { blob, tuftGeo, TM } from './terreno/geo.js';

export function create(ctx) {
  const { L, THREE, scene, Lo, St, Mt, shared } = ctx;
  const { BGU } = L;
  const B = Lo.BLOCK, ZF = Lo.ZF, PIT = Lo.PIT, LOT = Lo.LOT;
  const C = makeContacts(Lo);
  const U = makeUniforms(Lo, C);
  const root = new THREE.Group(); root.name = 'terreno'; scene.add(root);
  const WIN_R = 29.5, WIN_BOT = -52;   // janela de raio-x: cabe no lote (o lote vai de −30 a 30)

  /* ---------- materiais ---------- */
  const mFace = depthMaterial(Mt, U, Lo);                                            // faces do bloco e paredes da cava
  const mWin = depthMaterial(Mt, U, Lo, { defines: ['T_ZCLIP'], side: THREE.DoubleSide, key: 'win' });   // parede/fundo da janela
  const mTop = topMaterial(Mt, U, Lo);                                               // topo do lote
  const mPit = topMaterial(Mt, U, Lo, { defines: ['T_PIT', 'T_WINCUT'], key: 'pit' });   // miolo da cava
  const mOut = Mt.soil('#5e5044', { key: 'tout' });                                  // topo fora do lote (sob a cidade)
  const mGravel = mask(Mt.soil('#6b665d', { key: 'tbrita', scale: 0.9, bump: 1, color: 0.75, pores: 0.7, tint2: '#4a4744' }), U, Lo, { defines: ['T_WINCUT'], key: 'brita' });
  const mRock = Mt.soil('#ffffff', { key: 'trock', scale: 1.2, bump: 0.9, color: 0.5 });
  const mGrass = Mt.grass('#ffffff', { m: { vertexColors: true, side: THREE.DoubleSide }, key: 'ttuft' });
  const mDebris = Mt.concrete('#ffffff', { key: 'tdebris', scale: 1.5 });
  const mBoard = Mt.wood('#8a6a48', { key: 'tboard' });
  const mTire = Mt.rubber('#1d1e20', { key: 'ttire' });
  const mRim = mask(L.mat(Lo.COL.xray, { emissive: Lo.COL.xray, emissiveIntensity: 2.2, transparent: true, opacity: 0.95, depthWrite: false }), U, Lo, { defines: ['T_ZCLIP'], key: 'rim' });
  const mBulb = new THREE.ShaderMaterial({   // bulbo de tensões: casca translúcida com borda luminosa e ondas descendo
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { uOp: { value: 0 }, uT: { value: 0 }, uC: { value: new THREE.Color(Lo.COL.raft) } },
    vertexShader: 'varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform float uOp, uT; uniform vec3 uC; varying vec3 vW; varying vec3 vN;
      void main(){ if (vW.z > ${ZF.toFixed(3)}) discard;
        vec3 v = normalize(cameraPosition - vW); float fr = pow(1.0 - abs(dot(normalize(vN), v)), 2.2);
        float wave = 0.5 + 0.5 * sin(-vW.y * 0.9 + uT * 3.2);
        gl_FragColor = vec4(uC, uOp * (0.06 + 0.7 * fr) * (0.65 + 0.35 * wave)); }`
  });
  const xrayMats = [mFace, mWin, mTop, mPit, mOut, mGravel];
  const layerMats = Lo.LAYERS.map((l) => Mt.soil(l.color, { key: 'tlay' }));

  /* ---------- faces do bloco (planos: as camadas são do shader) ---------- */
  const W = B.x1 - B.x0, H = 0 - B.bottom, D = B.z1 - B.z0, cx = (B.x0 + B.x1) / 2, cz = (B.z0 + B.z1) / 2, cy = B.bottom / 2;
  const plane = (w, h, m, sx = 1, sy = 1) => { const g = new THREE.PlaneGeometry(w, h, sx, sy); g.applyMatrix4(m); g.deleteAttribute('uv'); return g; };
  const faceGeo = BGU.mergeGeometries([
    plane(W, H, TM(cx, cy, ZF)),                                   // frente (corte)
    plane(W, H, TM(cx, cy, B.z0, 0, Math.PI, 0)),                  // trás
    plane(D, H, TM(B.x0, cy, cz, 0, -Math.PI / 2, 0)),             // esquerda
    plane(D, H, TM(B.x1, cy, cz, 0, Math.PI / 2, 0)),              // direita
    plane(W, D, TM(cx, B.bottom, cz, Math.PI / 2, 0, 0))           // base
  ]);
  const faces = new THREE.Mesh(faceGeo, mFace); faces.receiveShadow = true; faces.castShadow = false; root.add(faces);

  // paredes de solo da cava (atrás da parede diafragma; aparecem no vão enquanto a contenção é feita)
  const PD = ZF - PIT.z0, ph = -PIT.bottom + 0.3;
  const pitWalls = new THREE.Mesh(BGU.mergeGeometries([
    plane(PD, ph, TM(PIT.x0, -ph / 2, (PIT.z0 + ZF) / 2, 0, Math.PI / 2, 0)),
    plane(PD, ph, TM(PIT.x1, -ph / 2, (PIT.z0 + ZF) / 2, 0, -Math.PI / 2, 0)),
    plane(PIT.x1 - PIT.x0, ph, TM(0, -ph / 2, PIT.z0))
  ]), mFace);
  pitWalls.castShadow = true; pitWalls.receiveShadow = true; root.add(pitWalls);

  /* ---------- topo ---------- */
  // topo em retângulos (o lote e a cava tocam a face: nada de furos encostando na borda)
  const rects = (list) => BGU.mergeGeometries(list.map(([x0, z0, x1, z1]) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.max(1, Math.round((x1 - x0) / 10)), Math.max(1, Math.round((z1 - z0) / 10))); g.rotateX(-Math.PI / 2); g.translate((x0 + x1) / 2, 0, (z0 + z1) / 2); g.deleteAttribute('uv'); return g; }));
  const lotTop = new THREE.Mesh(rects([[LOT.x0, LOT.z0, PIT.x0, ZF], [PIT.x1, LOT.z0, LOT.x1, ZF], [PIT.x0, LOT.z0, PIT.x1, PIT.z0]]), mTop);
  lotTop.receiveShadow = true; root.add(lotTop);
  const outTop = new THREE.Mesh(rects([[B.x0, B.z0, LOT.x0, ZF], [LOT.x1, B.z0, B.x1, ZF], [LOT.x0, B.z0, LOT.x1, LOT.z0]]), mOut);
  outTop.position.y = -0.01; outTop.receiveShadow = true; root.add(outTop);
  // miolo da cava: desce com a escavação (malha com montes e conchadas durante a escavação)
  const NX = 38, NZ = 35;
  const pitGeo = new THREE.PlaneGeometry(PIT.x1 - PIT.x0, ZF - PIT.z0, NX, NZ); pitGeo.rotateX(-Math.PI / 2); pitGeo.translate(0, 0, (PIT.z0 + ZF) / 2); pitGeo.deleteAttribute('uv');
  const pitBase = Float32Array.from(pitGeo.attributes.position.array);
  const pitTop = new THREE.Mesh(pitGeo, mPit); pitTop.receiveShadow = true; pitTop.castShadow = true; root.add(pitTop);
  // brita do fundo (regularização): espalha de trás para a frente
  const gravelGeo = new THREE.BoxGeometry(PIT.x1 - PIT.x0 - 0.02, 0.16, 1); gravelGeo.translate(0, -13.5 - 0.06, 0.5);   // topo 2 cm acima do fundo (fica sob o concreto magro) gravelGeo.deleteAttribute('uv');
  const gravel = new THREE.Mesh(gravelGeo, mGravel); gravel.position.z = PIT.z0; gravel.receiveShadow = true; root.add(gravel);

  /* ---------- pedras e concreções nas faces ---------- */
  const rd = L.rng(4417);
  const XS = Lo.PILE.xs, spt = Lo.SPT.holes[0], DEMO = Lo.DEMO;
  const blockedFront = (x, y, r) => (Math.abs(x) < PIT.x1 + 1.6 && y > PIT.bottom - 1.2) || (Math.abs(x) > 17.5 && Math.abs(x) < 21.5 && y > Lo.DWALL.bottom - 1.2)
    || (y > -51 && XS.some((xs) => Math.abs(x - xs) < 0.7 + r + 0.5)) || Math.abs(x - spt.x) < 1.4 + r
    || (Math.abs(x - DEMO.x) < DEMO.w / 2 + 2.5 && y > -5);
  const kinds = [   // por camada: n, raio, achatamento, cores, angular?
    { n: 110, r: [0.14, 0.45], sy: 0.75, cols: ['#8a3f2c', '#a65a3e', '#9c9890', '#7d7a74', '#6a5848', '#bdb6aa'], ang: true },
    { n: 16, r: [0.08, 0.18], sy: 0.6, cols: ['#3b3a30', '#d8d2c2', '#5a5444'], ang: false },
    { n: 80, r: [0.12, 0.36], sy: 0.7, cols: ['#d9c9a8', '#b8a07a', '#8f8678', '#e6dcc6', '#a88d64'], ang: false },
    { n: 30, r: [0.16, 0.42], sy: 0.8, cols: ['#6e3f2c', '#8a8378', '#5a3424'], ang: false },
    { n: 90, r: [0.2, 0.7], sy: 0.85, cols: ['#7a3a1e', '#934b26', '#e8e0d0', '#5e3020', '#b0703e'], ang: false },
    { n: 46, r: [0.6, 1.8], sy: 0.8, cols: ['#8d9196', '#767a80', '#a5a7a8', '#5f6368'], ang: true }
  ];
  const rocks = [];
  kinds.forEach((k, li) => {
    for (let i = 0, tries = 0; i < k.n && tries < k.n * 40; tries++) {
      const side = rd() < 0.8 ? 0 : (rd() < 0.5 ? 1 : 2);   // 0 frente, 1 esquerda, 2 direita
      const u = side === 0 ? B.x0 + 0.8 + rd() * (W - 1.6) : B.z0 + 0.8 + rd() * (D - 1.6);
      const x = side === 0 ? u : (side === 1 ? B.x0 : B.x1), z = side === 0 ? ZF : u;
      const r = k.r[0] + Math.pow(rd(), 2) * (k.r[1] - k.r[0]);
      const yT = C.contactY(li, x, z) - r - 0.08, yB = C.contactY(li + 1, x, z) + r + 0.08;
      if (yT <= yB) continue;
      const y = yB + rd() * (yT - yB);
      if (side === 0 && blockedFront(x, y, r)) continue;
      const out = r * (0.25 + rd() * 0.25);
      const px = side === 1 ? x - out : side === 2 ? x + out : x, pz = side === 0 ? z + out : z;
      const ry = side === 0 ? 0 : Math.PI / 2;   // eixo local z = normal da face (pedra achatada contra o corte)
      rocks.push({ m: TM(px, y, pz, (rd() - 0.5) * 0.5, ry + (rd() - 0.5) * 0.5, rd() * 6, r * (0.8 + rd() * 0.5), r * k.sy, r * 0.55), c: k.cols[Math.floor(rd() * k.cols.length)], ang: k.ang });
      i++;
    }
  });
  const rockSets = [false, true].map((ang) => {
    const list = rocks.filter((r) => r.ang === ang);
    const g = ang ? blob(1, 0, 0.32, 7) : blob(1, 1, 0.22, 3);
    const im = new THREE.InstancedMesh(g, mRock, list.length);
    list.forEach((r, i) => { im.setMatrixAt(i, r.m); im.setColorAt(i, new THREE.Color(r.c)); });
    im.castShadow = true; im.receiveShadow = true; root.add(im); return im;
  });

  /* ---------- mato alto e entulho do lote vazio ---------- */
  const inLot = (x, z) => x > LOT.x0 + 0.6 && x < LOT.x1 - 0.6 && z > LOT.z0 + 0.6 && z < LOT.z1 - 0.3;
  const tufts = [];
  for (let i = 0; tufts.length < 1500 && i < 6000; i++) {
    // agrupado em manchas (densidade por ruído)
    const x = LOT.x0 + rd() * (LOT.x1 - LOT.x0), z = LOT.z0 + rd() * (LOT.z1 - LOT.z0);
    const dens = 0.5 + 0.3 * Math.sin(x * 0.21 + 1.3) * Math.sin(z * 0.17 + 0.4) + 0.2 * Math.sin(x * 0.53 - z * 0.41);
    if (!inLot(x, z) || rd() > dens) continue;
    const s = 0.8 + rd() * 0.9 * dens;
    tufts.push({ x, z, s, ry: rd() * 6, nz: rd() });
  }
  const tuftMesh = new THREE.InstancedMesh(BGU.mergeGeometries([tuftGeo(11, 10, 1.35)]), mGrass, tufts.length);
  tuftMesh.castShadow = false; tuftMesh.receiveShadow = true; root.add(tuftMesh);
  // entulho: torrões/montes de terra, blocos de concreto e tijolo, tábuas, pneus velhos
  const heaps = [[-21, -20, 3.2], [17, -24, 2.6], [-6, 6, 2.2], [22, 8, 2.8], [-25, 5, 2.0]];
  const chunks = [], boards = [], tires = [], mounds = [];
  heaps.forEach(([hx, hz, hr], hi) => {
    mounds.push({ x: hx, z: hz, m: [hr, hr * 0.32], ry: rd() * 6, nz: rd() });
    for (let i = 0; i < 16; i++) { const a = rd() * 6.28, d = rd() * hr * 1.1; chunks.push({ x: hx + Math.cos(a) * d, z: hz + Math.sin(a) * d, y: hr * 0.3 * (1 - d / (hr * 1.2)), s: 0.2 + rd() * 0.45, rot: [rd() * 6, rd() * 6, rd() * 6], c: ['#9c968c', '#8a3f2c', '#a8a39a', '#b0563a', '#7a7670'][Math.floor(rd() * 5)], nz: rd() }); }
    for (let i = 0; i < 3; i++) boards.push({ x: hx + (rd() - 0.5) * hr * 1.6, z: hz + (rd() - 0.5) * hr * 1.6, y: 0.25 + rd() * hr * 0.2, ry: rd() * 6, rz: (rd() - 0.5) * 0.5, len: 2 + rd() * 2, nz: rd() });
    if (hi % 2 === 0) tires.push({ x: hx + hr * 0.9, z: hz + hr * 0.4, ry: rd() * 6, nz: rd() });
  });
  for (let i = 0; i < 40; i++) { const x = LOT.x0 + 2 + rd() * 56, z = LOT.z0 + 2 + rd() * 40; chunks.push({ x, z, y: 0.05, s: 0.12 + rd() * 0.3, rot: [rd() * 6, rd() * 6, rd() * 6], c: ['#9c968c', '#8a3f2c', '#a8a39a'][Math.floor(rd() * 3)], nz: rd() }); }
  const mkIM = (g, m, list, cast = true) => { const im = new THREE.InstancedMesh(g, m, list.length); im.castShadow = cast; im.receiveShadow = true; root.add(im); return im; };
  const chunkMesh = mkIM(blob(1, 0, 0.3, 5), mDebris, chunks);
  chunks.forEach((c, i) => chunkMesh.setColorAt(i, new THREE.Color(c.c)));
  const moundMesh = mkIM(blob(1, 2, 0.18, 9), mTop, mounds);   // mesmo material do topo (mato/terra)
  const boardGeo = new THREE.BoxGeometry(1, 0.05, 0.25); boardGeo.deleteAttribute('uv');
  const boardMesh = mkIM(boardGeo, mBoard, boards);
  const tireGeo = new THREE.TorusGeometry(0.42, 0.17, 8, 18); tireGeo.rotateX(Math.PI / 2); tireGeo.deleteAttribute('uv');
  const tireMesh = mkIM(tireGeo, mTire, tires);

  /* ---------- janela circular de raio-x ---------- */
  const winH = -WIN_BOT;
  const cylGeo = new THREE.CylinderGeometry(1, 1, winH, 96, 1, true); cylGeo.translate(0, -winH / 2, 0); cylGeo.deleteAttribute('uv');
  const winCyl = new THREE.Mesh(cylGeo, mWin); winCyl.receiveShadow = true; root.add(winCyl);
  const discGeo = new THREE.CircleGeometry(1, 96); discGeo.rotateX(-Math.PI / 2); discGeo.deleteAttribute('uv');
  const winDisc = new THREE.Mesh(discGeo, mWin); winDisc.position.y = WIN_BOT; root.add(winDisc);
  const rimGeo = BGU.mergeGeometries([
    (() => { const g = new THREE.RingGeometry(0.986, 1.0, 160); g.rotateX(-Math.PI / 2); g.translate(0, 0.06, 0); return g; })(),
    (() => { const g = new THREE.CylinderGeometry(1.002, 1.002, 0.35, 160, 1, true); g.translate(0, -0.12, 0); return g; })()
  ].map((g) => { g.deleteAttribute('uv'); return g; }));
  const rim = new THREE.Mesh(rimGeo, mRim); rim.renderOrder = 6; root.add(rim);
  const rimBot = new THREE.Mesh(rimGeo, mRim); rimBot.renderOrder = 6; root.add(rimBot);

  /* ---------- bulbo de tensões sob o radier (recalque, didático) ---------- */
  const bulbGeo = new THREE.SphereGeometry(1, 64, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2); bulbGeo.deleteAttribute('uv');
  const bulb = new THREE.Mesh(bulbGeo, mBulb); bulb.scale.set(25, 34, 25); bulb.position.set(0, -13.1, 0); bulb.renderOrder = 5; root.add(bulb);

  /* ---------- registro para os outros módulos ---------- */
  shared.soilMats = { layers: layerMats, depth: mFace, top: mTop, gravel: mGravel, contactY: C.contactY, layerIndex: C.layerIndex };
  shared.layerAt = (x, y, z) => Lo.LAYERS[C.layerIndex(x, y, z)];
  /** cota do chão: 0 no lote e fora dele; dentro da cava, o fundo atual (passe S para saber a escavação) */
  shared.groundY = (x, z, S) => {
    if (S && x > PIT.x0 && x < PIT.x1 && z > PIT.z0 && z < ZF) return PIT.bottom * S.build.excav + (S.build.lean0 > 0 ? 0 : 0);
    return 0;
  };

  /* ---------- update ---------- */
  const M4 = new THREE.Matrix4(), col = new THREE.Color(), colB = new THREE.Color();
  const ss = St.ss;
  const clearK = (x, nz, clear) => ss(-0.06, 0.06, clear * 1.35 - 0.2 - (x + 30) / 60 - 0.15 * nz);

  return {
    update(t, S, cam) {
      const b = S.build, st = S.st;
      const excav = b.excav, excY = PIT.bottom * excav;
      U.uTX.value = S.xray; U.uTExcY.value = excY; U.uTExc.value = excav; U.uTClear.value = b.clear; U.uTFinish.value = b.finish;

      // furos da face (registrados pelos outros módulos no create deles)
      let n = 0;
      for (const h of shared.faceHoles || []) {
        if (n >= 32) break;
        let d = h;
        if (h.fn) { const r = h.fn(S); if (!r) continue; d = { ...h, ...r }; }
        const y0 = Math.min(d.y0, d.y1), y1 = Math.max(d.y0, d.y1);   // aceita y0/y1 em qualquer ordem
        if (!(d.r > 0) || !(y1 > y0)) continue;
        U.uTHoles.value[n++].set(d.x, y0, y1, d.r);
      }
      U.uTNH.value = n;

      // cor do fundo da cava = camada na cota atual (terra revolvida, um pouco mais clara)
      const li = C.layerIndex(0, excY - 0.4, 0);
      col.set(Lo.LAYERS[li].color); colB.set('#7b6a58'); col.lerp(colB, 0.35); U.uTPitCol.value.copy(col);

      // miolo da cava: montes e conchadas durante a escavação (plano no começo e no fim)
      const amp = 0.9 * Math.sin(Math.PI * Math.min(1, excav * 1.02)) * (1 - b.lean0);
      const pa = pitGeo.attributes.position;
      for (let i = 0; i < pa.count; i++) {
        const x = pitBase[i * 3], z = pitBase[i * 3 + 2];
        const edge = ss(0, 3, x - PIT.x0) * ss(0, 3, PIT.x1 - x) * ss(0, 3, z - PIT.z0) * ss(0, 2.5, ZF - z);
        const bump = Math.sin(x * 0.31 + 1.2) * Math.sin(z * 0.27 + excav * 9) * 0.7 + 0.45 * Math.sin(x * 0.83 - z * 0.61 + 2) - 0.25;
        pa.setY(i, amp * edge * bump);
      }
      pa.needsUpdate = true; pitGeo.computeVertexNormals();
      pitTop.position.y = excY;

      // brita
      gravel.visible = b.lean0 > 0.002; gravel.scale.z = Math.max(0.001, b.lean0 * (ZF - PIT.z0));
      pitWalls.visible = excav > 0.002 && S.xray < 0.3;

      // camadas acendendo uma a uma + lençol d'água
      const LK = S.sond.layers, fade = 1 - ss(28.2, 29.0, st);
      for (let i = 0; i < 6; i++) {
        const g = ss(i / 6, i / 6 + 0.1, LK) * fade, ti = 23.8 + i * 2.6 / 6;
        U.uTGlow.value[i] = g * 0.45;
        U.uTFlash.value[i] = g * (1 - ss(ti + 0.6, ti + 1.1, st));
      }
      U.uTDim.value = 0.35 * ss(0, 0.06, LK) * fade;
      const drillNA = ss(0, 0.05, S.hero.drill) * (1 - ss(0.3, 1, S.hero.cageLift));
      U.uTNA.value = Math.max(ss(0.1, 0.3, LK) * fade, 0.75 * drillNA);

      // limpeza do lote: mato e entulho somem com a frente da limpeza
      const clear = b.clear;
      tuftMesh.visible = clear < 0.999;
      if (!tuftMesh.visible) for (const v of U.uTPatch.value) v.w = 0;
      if (tuftMesh.visible) {
        // capim pisado nas áreas de trabalho (shared.groundPatches: {x, z, r, from, to} em tempo da história)
        const P = (shared.groundPatches || []).map((g) => ({ ...g, a: ss(g.from, g.from + 0.5, st) * (1 - ss(g.to - 0.3, g.to, st)) })).filter((g) => g.a > 0.001);
        for (let i = 0; i < 4; i++) { const g = P[i]; U.uTPatch.value[i].set(g ? g.x : 0, g ? g.z : 0, g ? g.r : 0, g ? g.a : 0); }
        tufts.forEach((p, i) => {
          const k = 1 - clearK(p.x, p.nz, clear);
          let tr = 0; for (const g of P) tr = Math.max(tr, g.a * ss(g.r + 0.8, g.r - 1.2, Math.hypot(p.x - g.x, p.z - g.z)));
          const sh = p.s * k + 1e-4, hy = 1 - 0.8 * tr;          // pisado: bem mais baixo, aberto e tombado
          M4.copy(TM(p.x, 0, p.z, 0.5 * tr * (p.nz - 0.5), p.ry, 0.5 * tr * (0.5 - p.nz), sh * (1 + 0.3 * tr), sh * hy, sh * (1 + 0.3 * tr)));
          tuftMesh.setMatrixAt(i, M4);
        });
        tuftMesh.instanceMatrix.needsUpdate = true;
      }
      const debrisOn = clear < 0.999;
      for (const im of [chunkMesh, moundMesh, boardMesh, tireMesh]) im.visible = debrisOn;
      if (debrisOn) {
        chunks.forEach((c, i) => { const k = 1 - clearK(c.x, c.nz, clear); chunkMesh.setMatrixAt(i, TM(c.x, c.y * k, c.z, ...c.rot, c.s * k + 1e-4)); });
        mounds.forEach((c, i) => { const k = 1 - clearK(c.x, c.nz, clear); moundMesh.setMatrixAt(i, TM(c.x, -c.m[1] * 0.25, c.z, 0, c.ry, 0, c.m[0], c.m[1] * k + 1e-4, c.m[0])); });
        boards.forEach((c, i) => { const k = 1 - clearK(c.x, c.nz, clear); boardMesh.setMatrixAt(i, TM(c.x, c.y * k, c.z, 0, c.ry, c.rz, c.len * k + 1e-4, k + 1e-4, k + 1e-4)); });
        tires.forEach((c, i) => { const k = 1 - clearK(c.x, c.nz, clear); tireMesh.setMatrixAt(i, TM(c.x, 0.15 * k, c.z, 0, c.ry, 0.2, k + 1e-4)); });
        for (const im of [chunkMesh, moundMesh, boardMesh, tireMesh]) im.instanceMatrix.needsUpdate = true;
      }

      // janela circular de raio-x
      const R = WIN_R * S.window;
      U.uTWinR.value = R; U.uTWinBot.value = WIN_BOT;
      const won = R > 0.3;
      winCyl.visible = winDisc.visible = rim.visible = rimBot.visible = won;
      if (won) {
        winCyl.scale.set(R + 0.03, 1, R + 0.03); winDisc.scale.set(R + 0.03, 1, R + 0.03);
        rim.scale.set(R, 1, R); rimBot.scale.set(R, 1, R); rimBot.position.y = WIN_BOT + 0.2;
        mRim.opacity = 0.95 * ss(0.05, 0.35, S.window);
      }

      // raio-x do solo
      const xr = S.xray;
      for (const m of xrayMats) Mt.xray(m, xr, 0.3);
      for (const im of rockSets) im.visible = xr < 0.3 && !won;

      // bulbo de tensões (recalque) — discreto, só no raio-x da fundação
      const ba = S.settle.a * ss(0.05, 0.6, S.settle.dy / -0.9);
      bulb.visible = ba > 0.01; mBulb.uniforms.uOp.value = 0.55 * ba; mBulb.uniforms.uT.value = t;
      bulb.position.y = -13.1 + S.settle.dy;
    }
  };
}
