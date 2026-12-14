// Objetos de cena do cenário apollo: saco de coleta (plástico transparente, anel adesivo, dedeira, conteúdo difuso,
// cápsula de germicida que se rompe), fitas adesivas, guardanapo, lista de verificação, lápis, bolsa de comida,
// relógio de pulso (no braço) e a cena da lente de ampliação com o mostrador do relógio (ponteiros girando, setor de 45 min).
import * as Mt from '../comum/materials.js';

/* ---------- saco de coleta ---------- */
// origem = centro da abertura (anel adesivo); o saco pende para −y; achatado em z.
export function makeBag(L) {
  const { THREE } = L, TAU = Math.PI * 2, root = new THREE.Group(); root.name = 'saco';
  const rd = L.rng(5);
  const plastic = new THREE.MeshPhysicalMaterial({ color: '#eef4f6', roughness: 0.22, metalness: 0, transparent: true, opacity: 0.38, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide, depthWrite: false });
  // casca: anéis elípticos do bocal (redondo) ao fundo (costura achatada), com rugas
  const N = 22, S = 28, rings = [];
  for (let k = 0; k <= N; k++) {
    const u = k / N, y = -0.02 - u * 0.25;
    const w = u < 0.2 ? L.lerp(0.052, 0.088, L.ease.out(u / 0.2)) : L.lerp(0.088, 0.075, (u - 0.2) / 0.8);
    const d = L.lerp(0.052, 0.006, Math.pow(u, 1.6)) + (u < 0.95 ? 0.022 * Math.sin(u * Math.PI) : 0);
    const ring = [];
    for (let j = 0; j < S; j++) {
      const a = (j / S) * TAU, wr = 1 + 0.06 * Math.sin(a * 3 + u * 9 + 1.3) * Math.sin(u * Math.PI) + 0.04 * Math.sin(a * 7 - u * 13);
      ring.push(new THREE.Vector3(Math.cos(a) * w * wr, y + 0.006 * Math.sin(a * 5 + u * 7), Math.sin(a) * d * wr));
    }
    rings.push(ring);
  }
  const shell = L.loft(rings, plastic, { closed: true }); shell.castShadow = false; shell.renderOrder = 22; root.add(shell);
  // costura do fundo
  root.add(L.box(0.15, 0.006, 0.004, Mt.plastic('#dfe6e8'), 0, -0.272, 0, { cast: false }));
  // dedeira (bolsinha em forma de dedo na lateral)
  { const g = new THREE.CapsuleGeometry(0.011, 0.05, 4, 10); const m = new THREE.Mesh(g, plastic); m.position.set(0.05, -0.08, 0.03); m.rotation.set(0.5, 0, -0.6); m.renderOrder = 23; root.add(m); }
  // anel adesivo (bocal) + papel protetor
  const flange = new THREE.Group(); root.add(flange);
  const ringM = Mt.plastic('#f3efe2');
  { const g = new THREE.TorusGeometry(0.056, 0.011, 10, 40); g.rotateX(Math.PI / 2); g.scale(1, 0.45, 1); flange.add(L.mesh(g, ringM)); }
  const backing = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.072, 40), Mt.plastic('#f7f1c8', { m: { side: THREE.DoubleSide } })); backing.rotation.x = -Math.PI / 2; backing.position.y = 0.006; flange.add(backing);
  // conteúdo: massa marrom difusa (várias bolhas translúcidas sobrepostas, sem forma definida)
  const content = new THREE.Group(); content.position.set(0, -0.19, 0); root.add(content);
  const cMats = [], blobs = [];
  for (let i = 0; i < 7; i++) {
    // opaco: transparente atrás do plástico some (ordem de transparências); o plástico por cima já difunde
    const m = new THREE.MeshStandardMaterial({ color: '#5a3a1e', roughness: 0.9 });
    cMats.push(m);
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), m);
    const r = 0.028 + rd() * 0.016; b.scale.set(r * 1.3, r, r * 0.55);
    b.userData.base = [(rd() - 0.5) * 0.05, (rd() - 0.5) * 0.06, (rd() - 0.5) * 0.008, r]; b.renderOrder = 21;
    content.add(b); blobs.push(b);
  }
  // cápsula de germicida (azul) e nuvem azul depois de rompida
  const germ = new THREE.Group(); germ.position.set(-0.035, -0.1, 0.004); germ.rotation.z = 0.6; root.add(germ);
  const gm = new THREE.MeshPhysicalMaterial({ color: '#2f86ff', roughness: 0.2, transmission: 0, transparent: true, opacity: 0.92, clearcoat: 1 });
  const halfA = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.024, 6, 12, 1), gm), halfB = halfA.clone();
  halfA.scale.y = 0.55; halfB.scale.y = 0.55; halfA.position.y = 0.009; halfB.position.y = -0.009; germ.add(halfA, halfB);
  const cloud = new THREE.Group(); root.add(cloud); cloud.position.set(-0.02, -0.14, 0);
  const cloudM = new THREE.MeshStandardMaterial({ color: '#2b7cff', emissive: '#0a3a9a', emissiveIntensity: 0.4, roughness: 0.4, transparent: true, opacity: 0.0, depthWrite: false });
  const puffs = [];
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 2), cloudM); p.userData.a = rd() * TAU; p.userData.r = 0.015 + rd() * 0.03; p.userData.y = (rd() - 0.5) * 0.08; p.renderOrder = 22; cloud.add(p); puffs.push(p); }
  const BROWN = new THREE.Color('#6b3a12'), MIX = new THREE.Color('#4f4a26'), _c = new THREE.Color();

  /**
   * st: { closed 0..1 (bocal fechado), fill 0..1 (conteúdo visível), germ 0..1 (cápsula visível),
   *       burst 0..1 (rompimento), mix 0..1 (germicida misturado), squeeze 0..1 (amassando), t (tempo para ondulações),
   *       frost 0..1 (plástico embaçado/leitoso), backing 0..1 (papel protetor no anel) }
   */
  function update(st) {
    const t = st.t ?? 0, sq = st.squeeze ?? 0;
    flange.scale.set(1 + 0.12 * (st.closed ?? 0), 1, Math.max(0.12, 1 - 0.88 * (st.closed ?? 0)));
    backing.visible = (st.backing ?? 0) > 0.02; backing.scale.setScalar(Math.max(0.01, st.backing ?? 0));
    // amassar: o saco se deforma (função pura de t)
    const w1 = Math.sin(t * 7.0), w2 = Math.sin(t * 9.3 + 1.1);
    shell.scale.set(1 - 0.12 * sq * w1, 1 + 0.05 * sq * w2, 1 + 0.35 * sq * Math.abs(w1));
    shell.rotation.z = 0.05 * sq * w2;
    const fill = st.fill ?? 0; content.visible = fill > 0.01;
    _c.copy(BROWN).lerp(MIX, L.clamp01(st.mix ?? 0) * 0.65);
    blobs.forEach((b, i) => {
      const [x, y, z, r] = b.userData.base, s = fill * (1 + 0.25 * sq * Math.sin(t * 8 + i * 1.7));
      b.position.set(x * (1 + 0.4 * sq * Math.sin(t * 6 + i)), y, z); b.scale.set(r * 1.3 * s, r * s, r * 0.55 * s);
      cMats[i].color.copy(_c);
    });
    plastic.opacity = 0.22 + 0.08 * (st.frost ?? 0); plastic.roughness = 0.2 + 0.3 * (st.frost ?? 0);
    const g = st.germ ?? 0, bu = L.clamp01(st.burst ?? 0);
    germ.visible = g > 0.01 && bu < 0.98; germ.scale.setScalar(Math.max(0.01, g * (1 - 0.6 * bu)));
    halfA.position.y = 0.009 + 0.03 * bu; halfB.position.y = -0.009 - 0.03 * bu; halfA.rotation.z = 0.8 * bu; halfB.rotation.z = -0.6 * bu;
    const mix = L.clamp01(st.mix ?? 0), cl = bu > 0 ? Math.min(1, bu * 1.5) * (1 - 0.7 * mix) : 0;
    cloudM.opacity = 0.75 * cl; cloud.visible = cl > 0.01;
    puffs.forEach((p, i) => { const a = p.userData.a + t * (1.5 + i * 0.3) * (0.4 + mix); const rr = (0.012 + 0.045 * bu) * (0.6 + 0.4 * Math.sin(i * 2.1)); p.position.set(Math.cos(a) * rr, p.userData.y * (0.3 + bu), Math.sin(a) * rr * 0.25); p.scale.set(p.userData.r * (0.4 + bu), p.userData.r * 0.8 * (0.4 + bu), p.userData.r * 0.35); });
  }
  update({});
  const top = new THREE.Object3D(); top.position.set(0, 0.0, 0); root.add(top);
  return { root, update, flange, germ, content, top, plastic };
}

/* ---------- fitas adesivas (duas faixas claras cruzando o anel até a roupa) ---------- */
export function makeTape(L) {
  const { THREE } = L, g = new THREE.Group(), m = Mt.plastic('#f1e7c4', { m: { roughness: 0.55 } });
  for (const [x, rz] of [[-0.05, 0.35], [0.05, -0.35]]) {
    const geo = new THREE.BoxGeometry(0.035, 0.18, 0.003, 1, 8, 1), P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setZ(i, P.getZ(i) + 0.02 * Math.cos(y * 12)); }
    geo.computeVertexNormals();
    const s = L.mesh(geo, m, x, 0, 0); s.rotation.z = rz; g.add(s);
  }
  return g;
}

/* ---------- guardanapo (pano branco ondulando) ---------- */
export function makeNapkin(L) {
  const { THREE } = L, geo = new THREE.PlaneGeometry(0.24, 0.24, 10, 10), base = geo.attributes.position.array.slice();
  const m = L.mesh(geo, Mt.fabric('#f4f3ee', { m: { side: THREE.DoubleSide }, scale: 0.4, color: 0.05, bump: 0.2 }));
  m.castShadow = true;
  function update(t, k = 1) {
    const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], d = Math.hypot(x + 0.12, y - 0.12); P.setZ(i, k * (0.03 * Math.sin(d * 18 - t * 9) * d * 4 + 0.05 * d * d * 10)); }
    P.needsUpdate = true; geo.computeVertexNormals();
  }
  update(0); return { mesh: m, update };
}

/* ---------- lista de verificação (caderno com argolas) ---------- */
export function makeChecklist(L) {
  const { THREE } = L, g = new THREE.Group();
  g.add(L.rbox(0.16, 0.22, 0.02, 0.004, Mt.paint('#c9c2a6', { m: { roughness: 0.7, metalness: 0 } }), 0, 0, 0));
  const c = document.createElement('canvas'); c.width = 128; c.height = 176; const x = c.getContext('2d');
  x.fillStyle = '#f2efe4'; x.fillRect(0, 0, 128, 176); x.fillStyle = '#333';
  for (let i = 0; i < 18; i++) { x.fillRect(12, 14 + i * 8.6, 20 + ((i * 37) % 60), 2.2); x.fillRect(90, 14 + i * 8.6, 22, 2.2); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.145, 0.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })); page.position.z = 0.0105; g.add(page);
  for (let i = 0; i < 3; i++) g.add(L.torus(0.012, 0.0025, Mt.steel('#c0c5ca'), -0.06 + i * 0.06, 0.112, 0.0, {}));
  g.children.slice(-3).forEach((r) => { r.rotation.y = Math.PI / 2; });
  // tira de velcro no verso
  g.add(L.box(0.06, 0.04, 0.003, Mt.fabric('#3a3a36', { scale: 0.08 }), 0, 0, -0.012));
  L.shadows(g); return g;
}

/* ---------- lápis e bolsa de comida (objetos flutuando) ---------- */
export function makePencil(L) {
  const { THREE } = L, g = new THREE.Group();
  const b = L.cyl(0.0045, 0.0045, 0.15, L.mat('#e8b23a', { roughness: 0.5 }), 0, 0, 0, 6); g.add(b);
  g.add(L.cyl(0.0045, 0.0005, 0.02, L.mat('#d8b58a'), 0, 0.085, 0, 6), L.cyl(0.0047, 0.0047, 0.012, L.mat('#e58a9a'), 0, -0.08, 0, 8));
  return g;
}
export function makeFoodBag(L) {
  const { THREE } = L, g = new THREE.Group();
  const pm = new THREE.MeshPhysicalMaterial({ color: '#f2f6f8', roughness: 0.25, transparent: true, opacity: 0.4, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const shell = L.rbox(0.11, 0.15, 0.04, 0.018, pm, 0, 0, 0); shell.castShadow = false; shell.renderOrder = 20; g.add(shell);
  const cubeM = L.mat('#c88a4a', { roughness: 0.7 }), rd = L.rng(12);
  for (let i = 0; i < 6; i++) g.add(L.rbox(0.028, 0.028, 0.028, 0.006, cubeM, (rd() - 0.5) * 0.06, (rd() - 0.5) * 0.09, (rd() - 0.5) * 0.01));
  g.add(L.cyl(0.008, 0.008, 0.03, L.mat('#2f7fd6'), 0, 0.085, 0, 10));
  return g;
}

/* ---------- relógio de pulso (pequeno, no braço) ---------- */
export function makeWristwatch(L) {
  const { THREE } = L, g = new THREE.Group();
  const strap = L.mesh(new THREE.TorusGeometry(0.036, 0.007, 6, 24), Mt.rubber('#2a2622')); strap.scale.set(1.15, 1, 0.75); strap.rotation.x = Math.PI / 2; g.add(strap);
  const caseM = Mt.steel('#c9ced4', { m: { roughness: 0.25 } });
  const c = L.cyl(0.02, 0.02, 0.012, caseM, 0, 0, 0, 24); c.rotation.z = Math.PI / 2; c.position.x = 0.04; g.add(c);
  const dial = L.cyl(0.016, 0.016, 0.002, L.mat('#111214', { roughness: 0.3 }), 0.0465, 0, 0, 24); dial.rotation.z = Math.PI / 2; g.add(dial);
  L.shadows(g); return g;
}

/* ---------- cena da lente: mostrador do relógio (cronógrafo genérico, sem marca) ---------- */
export function makeWatchScene(L) {
  const { THREE } = L, TAU = Math.PI * 2;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#0d1b26');
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 10); camera.position.set(0.0, -0.02, 0.36); camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight('#dfefff', '#28323c', 1.2));
  const sun = new THREE.DirectionalLight('#fff1dc', 2.6); sun.position.set(0.3, 0.5, 0.6); scene.add(sun);
  const g = new THREE.Group(); scene.add(g);
  const steel = Mt.steel('#cfd4da', { m: { roughness: 0.22, metalness: 0.95 } });
  // caixa, luneta taquimétrica, coroa e botões, pulseira
  const caseG = new THREE.LatheGeometry([[0, -0.012], [0.07, -0.012], [0.078, -0.004], [0.079, 0.006], [0.072, 0.012], [0, 0.012]].map((p) => new THREE.Vector2(p[0], p[1])), 64);
  const cs = new THREE.Mesh(caseG, steel); cs.rotation.x = Math.PI / 2; g.add(cs);
  const bez = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.007, 10, 64), L.mat('#151618', { roughness: 0.3 })); bez.position.z = 0.012; g.add(bez);
  const crown = L.cyl(0.008, 0.008, 0.014, steel, 0.084, 0, 0, 16); crown.rotation.z = Math.PI / 2; g.add(crown);
  for (const a of [0.55, -0.55]) { const p = L.cyl(0.005, 0.005, 0.016, steel, Math.cos(a) * 0.083, Math.sin(a) * 0.083, 0, 12); p.rotation.z = a + Math.PI / 2; g.add(p); }
  const strapM = Mt.rubber('#2a2622');
  for (const s of [1, -1]) g.add(L.rbox(0.07, 0.12, 0.012, 0.005, strapM, 0, s * 0.12, -0.006));
  // mostrador: textura com índices, minutos, sub-mostradores (sem números)
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#121315'; x.beginPath(); x.arc(256, 256, 256, 0, TAU); x.fill();
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, big = i % 5 === 0; x.strokeStyle = big ? '#f2f0e8' : '#bfbcb2'; x.lineWidth = big ? 9 : 3; x.beginPath(); x.moveTo(256 + Math.sin(a) * (big ? 200 : 222), 256 - Math.cos(a) * (big ? 200 : 222)); x.lineTo(256 + Math.sin(a) * 240, 256 - Math.cos(a) * 240); x.stroke(); }
  for (const [cx, cy] of [[160, 256], [352, 256], [256, 360]]) { x.strokeStyle = '#8f8c84'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, 52, 0, TAU); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.beginPath(); x.moveTo(cx + Math.sin(a) * 42, cy - Math.cos(a) * 42); x.lineTo(cx + Math.sin(a) * 50, cy - Math.cos(a) * 50); x.stroke(); } }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.064, 64), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4 })); dial.position.z = 0.0125; g.add(dial);
  // setor de 45 minutos (amarelo translúcido), cresce com o ponteiro
  const wedgeM = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.55, depthWrite: false });
  const wedge = new THREE.Mesh(new THREE.CircleGeometry(0.058, 64, Math.PI / 2, -0.0001), wedgeM); wedge.position.z = 0.0132; g.add(wedge);
  // ponteiros
  const handM = L.mat('#f4f2ea', { roughness: 0.35, emissive: '#2a2a26' });
  const mkHand = (len, w, z) => { const p = new THREE.Group(); const m = L.box(w, len, 0.002, handM, 0, len / 2 - 0.006, 0); p.add(m); p.position.z = z; g.add(p); return p; };
  const hourH = mkHand(0.034, 0.006, 0.0142), minH = mkHand(0.054, 0.0045, 0.0152);
  const secH = (() => { const p = new THREE.Group(); p.add(L.box(0.0016, 0.062, 0.0015, L.glow('#ff8a3a', 1.2), 0, 0.022, 0)); p.position.z = 0.0162; g.add(p); return p; })();
  g.add(L.cyl(0.004, 0.004, 0.004, steel, 0, 0, 0.017, 12).rotateX(Math.PI / 2));
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.12, clearcoat: 1, depthWrite: false });
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.07, 32, 8, 0, TAU, 0, 0.35), glassM); glass.rotation.x = Math.PI / 2; glass.position.z = -0.045; glass.renderOrder = 5; g.add(glass);
  /** minutes: minutos decorridos (0..45+); start: posição inicial do ponteiro de minutos (min) */
  function update(minutes, t, start = 5) {
    const m = start + minutes;
    minH.rotation.z = -(m / 60) * TAU; hourH.rotation.z = -((10 + m / 60) / 12) * TAU; secH.rotation.z = -t * 9.0;
    const span = Math.max(0.0001, Math.min(45, minutes) / 60 * TAU);
    wedge.geometry.dispose(); wedge.geometry = new THREE.CircleGeometry(0.058, 64, Math.PI / 2 - (start / 60) * TAU, -span);
    g.rotation.set(-0.12 + 0.03 * Math.sin(t * 0.7), 0.15 + 0.04 * Math.sin(t * 0.5), 0.02);
  }
  update(0, 0);
  return { scene, camera, update };
}
