// Cenário `agua` — peças comuns: fusão por material, cascas em corte (tanques, carcaças), líquidos, tubos com joelhos,
// texturas em canvas. Tudo determinístico (sem Math.random).
export function makeKit(L, Mt) {
  const { THREE, BGU } = L, PI = Math.PI;
  const cache = new Map();
  const M = (color, o = {}) => { const k = 'm' + color + JSON.stringify(o); if (!cache.has(k)) cache.set(k, L.mat(color, o)); return cache.get(k); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z), up = V(0, 1, 0);

  /** Funde as malhas de um grupo em uma malha por material (instanciadas, com mapa ou userData.keep ficam como estão). */
  function bake(src) {
    src.updateMatrixWorld(true);
    const by = new Map(), out = new THREE.Group(), keep = [];
    src.traverse((m) => {
      if (m.isInstancedMesh || (m.isMesh && m.material.map) || m.userData.keep) { keep.push(m); return; }
      if (!m.isMesh) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      Object.keys(g.attributes).forEach((k) => { if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); });
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(m.matrixWorld);
      const key = m.material.uuid + (m.castShadow ? 1 : 0) + (m.receiveShadow ? 1 : 0);
      if (!by.has(key)) by.set(key, { m, list: [] });
      by.get(key).list.push(g);
    });
    by.forEach(({ m, list }) => { const mm = new THREE.Mesh(BGU.mergeGeometries(list), m.material); mm.castShadow = m.castShadow; mm.receiveShadow = m.receiveShadow; out.add(mm); });
    keep.forEach((m) => { const mw = m.matrixWorld.clone(); out.add(m); mw.decompose(m.position, m.quaternion, m.scale); });
    return out;
  }
  /** cilindro de a até b */
  function rod(a, b, r, m, seg = 12) {
    a = L.v3(a); b = L.v3(b);
    const d = b.clone().sub(a), c = L.cyl(r, r, d.length(), m, 0, 0, 0, seg);
    c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(up, d.clone().normalize());
    return c;
  }
  /** caixa do canto a=[x,y,z] ao canto b */
  const bx = (a, b, m) => L.box(b[0] - a[0], b[1] - a[1], b[2] - a[2], m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  const rbx = (a, b, r, m) => L.rbox(b[0] - a[0], b[1] - a[1], b[2] - a[2], r, m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  const rotTo = (o, dir) => { if (dir === 'x') o.rotation.z = PI / 2; if (dir === 'z') o.rotation.x = PI / 2; return o; };
  /** cilindro com eixo em x|y|z */
  const cylA = (r, h, m, x, y, z, dir = 'y', seg = 24, r2) => rotTo(L.cyl(r, r2 ?? r, h, m, x, y, z, seg), dir);
  /** flange com parafusos */
  function flange(g, x, y, z, r, dir, m, bolts = 6, boltM) {
    g.add(rotTo(L.cyl(r * 1.5, r * 1.5, r * 0.4, m, x, y, z, 18), dir));
    for (let i = 0; i < bolts; i++) {
      const a = (i / bolts) * L.TAU + 0.3, R = r * 1.28, c = Math.cos(a) * R, s = Math.sin(a) * R;
      const b = L.cyl(r * 0.09, r * 0.09, r * 0.56, boltM || m, 0, 0, 0, 6);
      if (dir === 'y') b.position.set(x + c, y, z + s); if (dir === 'x') b.position.set(x, y + c, z + s); if (dir === 'z') b.position.set(x + c, y + s, z);
      g.add(rotTo(b, dir));
    }
  }
  /** caminho por polilinha com joelhos arredondados */
  function polyPath(pts, bend = 0.06) {
    pts = pts.map(L.v3);
    const path = new THREE.CurvePath();
    let cur = pts[0].clone();
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i];
      if (i < pts.length - 1) {
        const din = p.clone().sub(pts[i - 1]).normalize(), dout = pts[i + 1].clone().sub(p).normalize();
        const k = Math.min(bend, p.distanceTo(pts[i - 1]) * 0.45, p.distanceTo(pts[i + 1]) * 0.45);
        const a = p.clone().addScaledVector(din, -k), b = p.clone().addScaledVector(dout, k);
        if (cur.distanceTo(a) > 1e-4) path.add(new THREE.LineCurve3(cur, a));
        path.add(new THREE.QuadraticBezierCurve3(a, p.clone(), b)); cur = b;
      } else path.add(new THREE.LineCurve3(cur, p.clone()));
    }
    return path;
  }
  /** tubo por polilinha (joelhos arredondados), com luvas nas pontas; devolve { mesh, path } */
  function pipe(g, pts, r, m, o = {}) {
    const path = polyPath(pts, o.bend ?? r * 2.2);
    const n = Math.max(16, Math.round(path.getLength() / (o.step ?? 0.03)));
    const t = L.mesh(new THREE.TubeGeometry(path, n, r, o.radial ?? 12, false), m, 0, 0, 0, { cast: o.cast !== false });
    if (o.keep) t.userData.keep = true;
    g.add(t);
    if (o.ends !== false) {
      const P = pts.map(L.v3);
      [[P[0], P[1]], [P[P.length - 1], P[P.length - 2]]].forEach(([p, q]) => {
        const d = q.clone().sub(p).normalize(), c = L.cyl(r * 1.35, r * 1.35, r * 1.6, o.endM || m, 0, 0, 0, 14);
        c.position.copy(p).addScaledVector(d, r * 0.8); c.quaternion.setFromUnitVectors(up, d); g.add(c);
      });
    }
    return { mesh: t, path };
  }
  /** curva "lisa" (para Flow/Chevrons) a partir do mesmo caminho do tubo */
  const smooth = (path, n = 80) => L.curve(path.getSpacedPoints(n).map((p) => [p.x, p.y, p.z]), false, 0.5);

  /** Casca cilíndrica vertical em CORTE (metade de trás), com tampos abaulados e face de corte.
      Origem no eixo, y de y0 a y1; o plano de corte é z = 0 (o corpo fica em z < 0).
      o: { r, wall, dome (altura do tampo), cutM } */
  function cutShell(r, y0, y1, m, o = {}) {
    const wall = o.wall ?? r * 0.08, ri = r - wall, dome = o.dome ?? r * 0.35, g = new THREE.Group(), n = 10;
    const prof = (R, dm) => {
      const p = [];
      for (let i = 0; i <= n; i++) { const a = (i / n) * PI / 2; p.push([Math.max(0.0005, Math.sin(a) * R), y0 - Math.cos(a) * dm]); }
      for (let i = 0; i <= n; i++) { const a = (i / n) * PI / 2; p.push([Math.max(0.0005, Math.cos(a) * R), y1 + Math.sin(a) * dm]); }
      return p;
    };
    const outer = prof(r, dome), inner = prof(ri, Math.max(0.001, dome - wall));
    g.add(L.lathe(outer, m, 40, PI / 2, PI));
    const inM = o.inM ?? m; const li = L.lathe(inner.slice().reverse(), inM, 40, PI / 2, PI); g.add(li);
    // face de corte: contorno externo com furo interno
    const ring = (p) => [...p.map(([x, y]) => [x, y]), ...p.slice().reverse().map(([x, y]) => [-x, y])];
    const s = new THREE.Shape(ring(outer).map((q) => new THREE.Vector2(q[0], q[1])));
    s.holes.push(new THREE.Path(ring(inner).map((q) => new THREE.Vector2(q[0], q[1]))));
    const face = L.mesh(new THREE.ShapeGeometry(s, 4), o.cutM ?? M('#e9e4da', { roughness: 0.85, side: THREE.DoubleSide }), 0, 0, 0.001);
    g.add(face);
    return { group: g, ri, r, y0, y1 };
  }
  /** Líquido dentro de uma casca em corte (meio-cilindro de altura 1 + face no corte + superfície). Escale y para o nível. */
  function liquid(ri, m) {
    const g = new THREE.Group(), r = ri * 0.985;
    const side = L.mesh(new THREE.CylinderGeometry(r, r, 1, 32, 1, true, PI / 2, PI), m, 0, 0.5, 0, { cast: false }); g.add(side);
    const face = L.mesh(new THREE.PlaneGeometry(2 * r, 1), m, 0, 0.5, 0.004, { cast: false }); g.add(face);
    const top = L.mesh(new THREE.CircleGeometry(r, 32, 0, PI), m, 0, 1, 0, { cast: false }); top.rotation.x = -PI / 2; g.add(top);
    return g;
  }
  /** textura de canvas */
  function canvasTex(w, h, draw) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); draw(c, w, h);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.ctx = c; t.userData.cv = cv; return t;
  }
  /** adesivo/placa de identificação sem texto legível (faixas, código de barras, tarja) */
  function sticker(w, h, seed = 1, style = 'id') {
    const r = L.rng(seed);
    const tex = canvasTex(256, Math.round(256 * h / w), (c, W, H) => {
      c.fillStyle = style === 'warn' ? '#f2c230' : '#f4f3ee'; c.fillRect(0, 0, W, H);
      if (style === 'warn') { c.fillStyle = '#1a1a1a'; for (let x = -H; x < W; x += 28) { c.beginPath(); c.moveTo(x, H); c.lineTo(x + 14, H); c.lineTo(x + 14 + H, 0); c.lineTo(x + H, 0); c.fill(); } return; }
      c.fillStyle = '#2b5fa8'; c.fillRect(0, 0, W, H * 0.22);
      c.fillStyle = '#333'; for (let i = 0; i < 4; i++) c.fillRect(12, H * 0.32 + i * H * 0.15, (0.35 + r() * 0.55) * (W - 24), H * 0.06);
      c.fillStyle = '#111'; for (let x = W * 0.7; x < W - 10; x += 3 + Math.floor(r() * 4)) c.fillRect(x, H * 0.62, 1 + Math.floor(r() * 2), H * 0.28);
    });
    const m = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.receiveShadow = true; return p;
  }
  /** integral numérica de f(t) de a até b (função pura) */
  const integ = (f, a, b, dt = 1 / 60) => { if (b <= a) return 0; let s = 0; for (let t = a; t < b; t += dt) s += f(Math.min(b, t + dt * 0.5)) * Math.min(dt, b - t); return s; };

  return { M, V, bake, rod, bx, rbx, rotTo, cylA, flange, polyPath, pipe, smooth, cutShell, liquid, canvasTex, sticker, integ };
}
