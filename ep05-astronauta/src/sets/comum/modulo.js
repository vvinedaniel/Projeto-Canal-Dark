// Interior de um módulo da estação espacial em CORTE (dono: agente banheiro).
//   makeModule(L, { length = 4, cut = true, window = false, seed = 1, xray = null, keep = [], clutter = 1, ends = true })
//     → { root, anchors, setXray(k), kit }
//
// Geometria (metros, eixo do módulo em x, centro na origem):
//   casco cilíndrico de 4,2 m de diâmetro interno; corredor quadrado de 2 × 2 m com cantos chanfrados (0,3 m),
//   paredes de racks no PISO (y = −1), TETO (y = +1) e FUNDO (z = −1). A frente (z > +1) é o CORTE: a câmera olha
//   de +z para −z. As faces cortadas aparecem em cor de seção (bege), o casco por fora é a manta branca.
//   Racks: painéis brancos/bege com tampas, travas, puxadores, etiquetas coloridas sem texto, conectores; corrimãos
//   amarelos e cinza; cabos e mangueiras presos com abraçadeiras nos chanfros; duto de ventilação sanfonado; bolsas de
//   tecido com tiras e velcro; notebook preso num braço; painéis de LED; janela redonda opcional no fundo.
//
// Opções:
//   window: true (no centro) | número (x da janela) — janela redonda no fundo, com a Terra azul do lado de fora.
//   xray:   { x0, x1 } — trecho da parede do FUNDO que pode ficar transparente (setXray(k), k 0..1) para mostrar o que
//           passa por trás (tubos, tanques). anchors.behindZ = z para correr tubos por trás da parede (−1,35).
//   keep:   [{ face: 'back'|'floor'|'ceiling', x0, x1 }] — trechos livres (só painéis lisos, sem bolsas/corrimãos/
//           notebook), para encaixar equipamentos de outros cenários (vaso, rack de reciclagem...).
//   clutter: 0..1 quantidade de bolsas/velcro/objetos soltos.  ends: tampas/anéis nas pontas.
//
// anchors: { x0, x1, floorY: −1, ceilY: 1, backZ: −1, frontZ: 1, behindZ, hullR, center: Object3D,
//            faces: { back, floor, ceiling } (cada um { o, U, V, N } p/ posicionar coisas na face), window? }
// Desempenho: ~16 malhas mescladas por módulo (1 por material), sombras ligadas.
import * as Mt from './materials.js';

/* ---------------- kit: junta geometrias por material (1 draw call por material) ---------------- */
export function makeKit(L) {
  const { THREE } = L;
  const groups = new Map();
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _c = new THREE.Color();
  function norm(geo, color) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    const n = g.attributes.position.count, col = new Float32Array(n * 3); _c.set(color ?? '#ffffff');
    for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }
  const kit = {
    /** add(material, geometry, matrix4 | {p:[x,y,z], r:[rx,ry,rz], s:[sx,sy,sz]}, color) */
    add(m, geo, tr, color) {
      let mx = tr;
      if (!tr || !tr.isMatrix4) { const o = tr || {}; _p.fromArray(o.p || [0, 0, 0]); _q.setFromEuler(_e.fromArray([...(o.r || [0, 0, 0]), 'XYZ'])); _s.fromArray(o.s || [1, 1, 1]); mx = _m.compose(_p, _q, _s); }
      const g = norm(geo, color); g.applyMatrix4(mx);
      if (!groups.has(m)) groups.set(m, []);
      groups.get(m).push(g);
      return kit;
    },
    /** junta tudo e põe em parent; devolve Map(material → mesh) */
    build(parent, o = {}) {
      const out = new Map();
      for (const [m, list] of groups) {
        if (!list.length) continue;
        const g = L.BGU.mergeGeometries(list, false); list.forEach((x) => x.dispose());
        // cópia com cores por vértice (o material original pode ser usado em malhas sem atributo de cor)
        const mc = m.clone(); mc.onBeforeCompile = m.onBeforeCompile; mc.customProgramCacheKey = m.customProgramCacheKey; mc.userData = m.userData; mc.vertexColors = true;
        const mesh = new THREE.Mesh(g, mc); mesh.castShadow = o.cast !== false; mesh.receiveShadow = true;
        parent.add(mesh); out.set(m, mesh);
      }
      groups.clear();
      return out;
    }
  };
  return kit;
}

export function makeModule(L, { length = 4, cut = true, window = false, seed = 1, xray = null, keep = [], clutter = 1, ends = true } = {}) {
  const { THREE } = L;
  const root = new THREE.Group(); root.name = 'modulo';
  const rd = L.rng(seed * 101 + 7);
  const R = 2.1, A = 1, C = 0.3, x0 = -length / 2, x1 = length / 2;
  const kit = makeKit(L), kitX = makeKit(L);

  /* ---------- materiais ---------- */
  const M = {
    cut: Mt.panelWhite('#b8ab95', { key: 'mcut', scale: 2 }),
    hull: Mt.grain(new THREE.MeshStandardMaterial({ color: '#e9e6dc', roughness: 0.9 }), { scale: 0.8, color: 0.15, rough: 0.05, bump: 0.12, pores: 0.1, key: 'mhull' }),
    rack: Mt.panelWhite('#ebe9e1', { key: 'mrack' }),
    dark: Mt.plastic('#2b2f34', { key: 'mdark' }),
    metal: Mt.steel('#b3bac2', { key: 'mmetal', m: { roughness: 0.35 } }),
    railY: Mt.paint('#e4b62c', { key: 'mrailY' }),
    railG: Mt.paint('#9aa3ab', { key: 'mrailG' }),
    bag: Mt.grain(new THREE.MeshStandardMaterial({ color: '#ece6d4', roughness: 0.88 }), { scale: 0.45, color: 0.12, rough: 0.05, bump: 0.05, pores: 0.06, key: 'mbag' }),
    strap: Mt.fabric('#56606b', { key: 'mstrap', scale: 0.5, bump: 0.05, pores: 0.05, color: 0.1 }),
    label: Mt.plastic('#ffffff', { key: 'mlabel' }),
    cable: Mt.rubber('#2f3338', { key: 'mcable' }),
    light: L.mat('#fff4e2', { emissive: '#fff1da', emissiveIntensity: 1.5, roughness: 0.4 }),
    screen: L.mat('#1a3550', { emissive: '#3d7fb8', emissiveIntensity: 0.9, roughness: 0.25 })
  };
  M.cut.side = THREE.DoubleSide;

  /* ---------- casco + estrutura (seções em C, extrudadas em x) ---------- */
  const s2 = Math.SQRT1_2, cm = A - C / 2; // ponto médio do chanfro
  const arc = (a0, a1, n = 28) => { const p = []; for (let i = 0; i <= n; i++) { const a = L.lerp(a0, a1, i / n); p.push([Math.cos(a) * R, Math.sin(a) * R]); } return p; }; // [z, y], ângulo a partir de +z
  const zc = Math.sqrt(R * R - A * A), aCut = Math.atan2(zc, A); // ponto do casco no plano do corte (z = 1)
  // polígonos [z, y]
  const back = [[-cm, cm], [-A, A - C], [-A, -(A - C)], [-cm, -cm], ...arc(Math.PI * 1.25, Math.PI * 0.75)];
  const floor = [[A, -A], [-(A - C), -A], [-cm, -cm], ...arc(Math.PI * 1.25, Math.PI * 2 - aCut), [A, -zc]];
  const ceil = floor.map(([z, y]) => [z, -y]).reverse();
  const MX = new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1); // shape (X=−z, Y=y, Zext) → mundo
  function section(poly, xa, xb) {
    const sh = new THREE.Shape(poly.map(([z, y]) => new THREE.Vector2(-z, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: xb - xa, bevelEnabled: false, curveSegments: 4 });
    g.applyMatrix4(MX); g.translate(xa, 0, 0); return g;
  }
  kit.add(M.cut, section(floor, x0, x1)); kit.add(M.cut, section(ceil, x0, x1));
  const xr = xray ? [Math.max(x0, xray.x0), Math.min(x1, xray.x1)] : null;
  if (xr) {
    if (xr[0] > x0) kit.add(M.cut, section(back, x0, xr[0]));
    if (xr[1] < x1) kit.add(M.cut, section(back, xr[1], x1));
  } else kit.add(M.cut, section(back, x0, x1));
  // manta externa (só aparece de fora / nas bordas)
  {
    const th0 = cut ? aCut : 0, len = cut ? Math.PI * 2 - 2 * aCut : Math.PI * 2;
    // CylinderGeometry: x = r·sen θ, z = r·cos θ; girando o eixo y para x, o arco fica em z = r·cos θ (θ a partir de +z)
    const g = new THREE.CylinderGeometry(R + 0.07, R + 0.07, length, 72, 1, true, th0, len);
    g.rotateZ(-Math.PI / 2);
    kit.add(M.hull, g);
    for (let x = x0 + 0.5; x < x1; x += 1.2) { const b = new THREE.CylinderGeometry(R + 0.09, R + 0.09, 0.05, 72, 1, true, th0, len); b.rotateZ(-Math.PI / 2); kit.add(M.strap, b, { p: [x, 0, 0] }); }
    if (ends) for (const xe of [x0, x1]) { // anel de flange nas pontas (seção do casco)
      const ring = new THREE.RingGeometry(R - 0.02, R + 0.1, 72, 1, cut ? -Math.PI + aCut : 0, len); ring.rotateY(Math.PI / 2); // plano yz: z = −cos a, y = sen a
      kit.add(M.metal, ring, { p: [xe + (xe > 0 ? 0.004 : -0.004), 0, 0] });
    }
  }

  /* ---------- faces do corredor ---------- */
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const faces = {
    back: { o: V3(0, 0, -A), U: V3(1, 0, 0), V: V3(0, 1, 0), N: V3(0, 0, 1), v0: -(A - C), v1: A - C },
    floor: { o: V3(0, -A, 0), U: V3(1, 0, 0), V: V3(0, 0, -1), N: V3(0, 1, 0), v0: -A, v1: A - C },
    ceiling: { o: V3(0, A, 0), U: V3(1, 0, 0), V: V3(0, 0, 1), N: V3(0, -1, 0), v0: -(A - C), v1: A },
    chB: { o: V3(0, -cm, -cm), U: V3(1, 0, 0), V: V3(0, -s2, s2), N: V3(0, s2, s2), v0: -C * s2, v1: C * s2 },   // fundo-piso
    chT: { o: V3(0, cm, -cm), U: V3(1, 0, 0), V: V3(0, s2, s2), N: V3(0, -s2, s2), v0: -C * s2, v1: C * s2 }    // fundo-teto
  };
  // garante base direita (U × V = N)
  for (const f of Object.values(faces)) { const n = new THREE.Vector3().crossVectors(f.U, f.V); if (n.dot(f.N) < 0) f.V.negate(), [f.v0, f.v1] = [-f.v1, -f.v0]; }
  const _B = new THREE.Matrix4(), _T = new THREE.Matrix4();
  /** matriz de um objeto na face f, posição (u, v), afastado d da face, girado rot em torno da normal */
  function onFace(f, u, v, d = 0, rot = 0, sc = [1, 1, 1]) {
    _B.makeBasis(f.U, f.V, f.N); _B.setPosition(f.o.x + f.U.x * u + f.V.x * v + f.N.x * d, f.o.y + f.U.y * u + f.V.y * v + f.N.y * d, f.o.z + f.U.z * u + f.V.z * v + f.N.z * d);
    _T.makeRotationZ(rot); _B.multiply(_T); _T.makeScale(sc[0], sc[1], sc[2]); _B.multiply(_T);
    return _B.clone();
  }
  const kept = (face, xa, xb) => keep.some((k) => k.face === face && xb > k.x0 && xa < k.x1);
  const inX = (face, xa, xb) => face === 'back' && xr && xb > xr[0] + 1e-3 && xa < xr[1] - 1e-3;
  const K = (face, xa, xb) => (inX(face, xa, xb) ? kitX : kit);
  const box = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, 0, d / 2); return g; };
  const rbox = (w, h, d, r) => { const g = new L.RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)); g.translate(0, 0, d / 2); return g; };
  const WHITES = ['#f1efe8', '#e9e6dc', '#dedbd2', '#e8e3d3', '#d5d7d6', '#f4f2ec'];
  const LABELS = ['#f2c230', '#f7f7f2', '#3f7fc7', '#d8433a', '#f2c230', '#9ad06a', '#ffffff'];

  /* rack: frente subdividida em painéis/gavetas/armários */
  function rack(face, f, ua, ub, plain) {
    const k = K(face, ua, ub), w = ub - ua, uc = (ua + ub) / 2, va = f.v0 + 0.02, vb = f.v1 - 0.02, h = vb - va;
    k.add(M.rack, box(w - 0.02, h, 0.012), onFace(f, uc, (va + vb) / 2, 0.006), '#d9d6cc');           // fundo/moldura
    k.add(M.metal, box(0.025, h, 0.03), onFace(f, ua + 0.02, (va + vb) / 2, 0.004));                    // montantes do rack
    k.add(M.metal, box(0.025, h, 0.03), onFace(f, ub - 0.02, (va + vb) / 2, 0.004));
    if (plain) { k.add(M.rack, rbox(w - 0.08, h - 0.06, 0.02, 0.01), onFace(f, uc, (va + vb) / 2, 0.012), WHITES[2]); return; }
    // divide em 2..4 faixas ao longo de v
    const nb = 2 + Math.floor(rd() * 3), cuts = [0]; for (let i = 1; i < nb; i++) cuts.push(i / nb + (rd() - 0.5) * 0.12); cuts.push(1);
    for (let b = 0; b < nb; b++) {
      const pa = va + h * cuts[b] + 0.012, pb = va + h * cuts[b + 1] - 0.012, ph = pb - pa, pv = (pa + pb) / 2;
      const kind = rd(), dep = 0.02 + rd() * 0.03, col = WHITES[Math.floor(rd() * WHITES.length)];
      if (kind < 0.28 && ph > 0.25) { // armário de gavetinhas
        const cols = 2 + Math.floor(rd() * 3), rows = Math.max(2, Math.floor(ph / 0.13));
        const cw = (w - 0.1) / cols, chh = (ph - 0.02) / rows;
        for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
          const u = ua + 0.05 + cw * (i + 0.5), v = pa + 0.01 + chh * (j + 0.5);
          k.add(M.rack, rbox(cw - 0.012, chh - 0.012, dep, 0.006), onFace(f, u, v, 0.012), col);
          k.add(M.dark, box(0.05, 0.012, 0.012), onFace(f, u, v - chh * 0.28, 0.012 + dep));                 // puxador
          if (rd() < 0.5) k.add(M.label, box(0.05, 0.022, 0.002), onFace(f, u, v + chh * 0.15, 0.012 + dep), LABELS[Math.floor(rd() * LABELS.length)]);
        }
      } else if (kind < 0.55) { // tampa grande com travas e etiquetas
        k.add(M.rack, rbox(w - 0.1, ph, dep, 0.015), onFace(f, uc, pv, 0.012), col);
        for (const su of [-1, 1]) for (const sv of [-1, 1]) {
          k.add(M.dark, box(0.03, 0.03, 0.012), onFace(f, uc + su * (w / 2 - 0.09), pv + sv * (ph / 2 - 0.04), 0.012 + dep));
          k.add(M.metal, new THREE.CylinderGeometry(0.008, 0.008, 0.01, 10).rotateX(Math.PI / 2).translate(0, 0, 0.005), onFace(f, uc + su * (w / 2 - 0.09), pv + sv * (ph / 2 - 0.04), 0.024 + dep));
        }
        const nl = 1 + Math.floor(rd() * 3);
        for (let i = 0; i < nl; i++) k.add(M.label, box(0.06 + rd() * 0.12, 0.025 + rd() * 0.03, 0.002), onFace(f, uc + (rd() - 0.5) * (w - 0.35), pv + (rd() - 0.5) * (ph - 0.12), 0.012 + dep), LABELS[Math.floor(rd() * LABELS.length)]);
        if (rd() < 0.6) { // puxadores em U
          const g = new THREE.TorusGeometry(0.04, 0.008, 6, 12, Math.PI); g.rotateX(Math.PI / 2);
          k.add(M.metal, g, onFace(f, uc, pv - ph / 2 + 0.06, 0.012 + dep, 0, [1, 1, 1]));
        }
      } else if (kind < 0.78) { // painel de equipamento: conectores, chaves, LEDs
        k.add(M.rack, rbox(w - 0.1, ph, dep, 0.01), onFace(f, uc, pv, 0.012), '#d0d3d3');
        const nc = 3 + Math.floor(rd() * 6);
        for (let i = 0; i < nc; i++) {
          const u = uc + (rd() - 0.5) * (w - 0.25), v = pv + (rd() - 0.5) * (ph - 0.1);
          if (rd() < 0.6) k.add(M.dark, new THREE.CylinderGeometry(0.018, 0.02, 0.025, 14).rotateX(Math.PI / 2).translate(0, 0, 0.012), onFace(f, u, v, 0.012 + dep));
          else k.add(M.label, box(0.012, 0.012, 0.006), onFace(f, u, v, 0.012 + dep), rd() < 0.5 ? '#46e07a' : '#f2c230');
        }
        k.add(M.dark, box(w * 0.5, 0.05, 0.004), onFace(f, uc, pv + ph * 0.3, 0.012 + dep));
      } else { // bolsa de tecido presa na frente do rack
        k.add(M.rack, rbox(w - 0.1, ph, 0.015, 0.01), onFace(f, uc, pv, 0.012), col);
        if (clutter > rd() * 1.2) {
          const bw = (w - 0.2) * (0.6 + rd() * 0.35), bh = ph * (0.55 + rd() * 0.35), bd = 0.08 + rd() * 0.1;
          k.add(M.bag, rbox(bw, bh, bd, 0.035), onFace(f, uc, pv, 0.027), rd() < 0.7 ? '#efe9d8' : '#cfd9e0');
          k.add(M.strap, box(0.035, bh + 0.02, bd + 0.012), onFace(f, uc - bw * 0.3, pv, 0.022));
          k.add(M.strap, box(0.035, bh + 0.02, bd + 0.012), onFace(f, uc + bw * 0.3, pv, 0.022));
          k.add(M.label, box(0.08, 0.05, 0.002), onFace(f, uc, pv + bh * 0.2, 0.028 + bd), '#f7f7f2');
        }
      }
    }
  }
  // racks ao longo de cada face
  for (const face of ['back', 'floor', 'ceiling']) {
    const f = faces[face], n = Math.max(1, Math.round(length / 1.06)), w = length / n;
    for (let i = 0; i < n; i++) {
      const ua = x0 + i * w, ub = ua + w;
      if (inX(face, ua, ub) && (ua < xr[0] - 1e-3 || ub > xr[1] + 1e-3)) { // rack cortado pela janela de raio-x: divide
        const parts = [[ua, Math.max(ua, xr[0])], [Math.max(ua, xr[0]), Math.min(ub, xr[1])], [Math.min(ub, xr[1]), ub]].filter(([a, b]) => b - a > 0.05);
        parts.forEach(([a, b]) => rack(face, f, a, b, kept(face, a, b) || b - a < 0.4));
      } else rack(face, f, ua, ub, kept(face, ua, ub));
    }
  }

  /* ---------- chanfros: tampas, luzes, cabos ---------- */
  for (const ch of ['chB', 'chT']) {
    const f = faces[ch], face = 'back';
    for (let x = x0; x < x1 - 0.01; x += 0.5) {
      const xb = Math.min(x1, x + 0.5);
      K(face, x, xb).add(M.rack, box(xb - x - 0.01, f.v1 - f.v0 - 0.06, 0.01), onFace(f, (x + xb) / 2, 0, 0.006), '#cfccc2');
    }
    if (ch === 'chT') for (let x = x0 + 0.6; x < x1 - 0.4; x += 1.25) { // luminárias LED
      K(face, x - 0.3, x + 0.3).add(M.dark, rbox(0.62, 0.17, 0.03, 0.01), onFace(f, x, 0, 0.01));
      K(face, x - 0.3, x + 0.3).add(M.light, rbox(0.56, 0.12, 0.012, 0.005), onFace(f, x, 0, 0.04));
    }
  }
  // luzes no teto, perto do corte
  for (let x = x0 + 1.2; x < x1 - 0.4; x += 2.1) { kit.add(M.dark, rbox(0.7, 0.2, 0.03, 0.01), onFace(faces.ceiling, x, 0.55, 0.01)); kit.add(M.light, rbox(0.64, 0.15, 0.012, 0.005), onFace(faces.ceiling, x, 0.55, 0.04)); }
  // feixes de cabos e mangueiras ao longo dos chanfros (com caimento entre abraçadeiras)
  const CAB = ['#2f3338', '#b9b5aa', '#3c4f6e', '#2f3338', '#c9c2a8'];
  for (const ch of ['chB', 'chT']) {
    const f = faces[ch];
    for (let c = 0; c < 4; c++) {
      const off = (c - 1.5) * 0.045, pts = [];
      for (let x = x0 + 0.05; x <= x1 - 0.05 + 1e-6; x += 0.075) {
        const sag = 0.012 * Math.pow(Math.sin((x - x0 - 0.3) * Math.PI / 0.75), 2);
        const p = f.o.clone().addScaledVector(f.U, x).addScaledVector(f.V, off).addScaledVector(f.N, 0.06 + c * 0.012 + sag);
        pts.push(p);
      }
      const r = c === 1 ? 0.016 : 0.009 + c * 0.002;
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), Math.round(length * 24), r, 8);
      kit.add(c === 1 ? M.bag : M.cable, g, null, CAB[c]);
    }
    for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.75) // abraçadeiras
      kit.add(M.strap, new THREE.BoxGeometry(0.03, 0.2, 0.1).translate(0, 0, 0.05), onFace(f, x, 0, 0.04));
  }
  // duto de ventilação sanfonado ao longo do teto (fundo)
  {
    const f = faces.ceiling, pts = [];
    for (let x = x0 + 0.02; x <= x1 - 0.02 + 1e-6; x += 0.3) pts.push(f.o.clone().addScaledVector(f.U, x).addScaledVector(f.V, -0.45).addScaledVector(f.N, 0.12 + 0.02 * Math.sin(x * 2.3)));
    const crv = new THREE.CatmullRomCurve3(pts), segs = Math.round(length * 60), g = new THREE.TubeGeometry(crv, segs, 0.085, 12);
    const pa = g.attributes.position, nn = g.attributes.normal; // sanfona: raio modulado ao longo do tubo
    for (let i = 0; i < pa.count; i++) { const ring = Math.floor(i / 13), k = 1 + 0.07 * Math.cos(ring * Math.PI); pa.setXYZ(i, pa.getX(i) + nn.getX(i) * 0.085 * (k - 1), pa.getY(i) + nn.getY(i) * 0.085 * (k - 1), pa.getZ(i) + nn.getZ(i) * 0.085 * (k - 1)); }
    g.computeVertexNormals(); kit.add(M.bag, g, null, '#dcdfe0');
    for (let x = x0 + 0.4; x < x1; x += 0.9) kit.add(M.strap, new THREE.TorusGeometry(0.095, 0.012, 6, 20).rotateY(Math.PI / 2), { p: [x, A - 0.12 - 0.02 * Math.sin(x * 2.3), -0.45] });
  }

  /* ---------- corrimãos, velcro, objetos presos ---------- */
  function handrail(f, face, u, v, len, rot, yellow = true) {
    const k = K(face, u - len / 2, u + len / 2), m = yellow ? M.railY : M.railG, hgt = 0.075;
    const pts = [[-len / 2, 0, 0], [-len / 2, 0, hgt * 0.8], [-len / 2 + 0.04, 0, hgt], [len / 2 - 0.04, 0, hgt], [len / 2, 0, hgt * 0.8], [len / 2, 0, 0]].map((p) => new THREE.Vector3(...p));
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2), 24, 0.016, 8);
    k.add(m, g, onFace(f, u, v, 0.012, rot));
    for (const s of [-1, 1]) k.add(M.metal, new THREE.CylinderGeometry(0.03, 0.034, 0.02, 12).rotateX(Math.PI / 2).translate(0, 0, 0.01), onFace(f, u + Math.cos(rot) * s * len / 2, v + Math.sin(rot) * s * len / 2, 0.012));
  }
  for (const face of ['back', 'floor', 'ceiling']) {
    const f = faces[face];
    for (let x = x0 + 0.45; x < x1 - 0.3; x += 0.9 + rd() * 0.5) {
      if (kept(face, x - 0.35, x + 0.35)) continue;
      const v = face === 'back' ? (rd() < 0.5 ? 0.55 : -0.5) : (face === 'floor' ? -0.55 : 0.6);
      handrail(f, face, x, v, 0.42 + rd() * 0.2, rd() < 0.3 ? Math.PI / 2 : 0, rd() < 0.7);
    }
    // velcro: quadradinhos escuros espalhados (bem característico da estação)
    const nv = Math.round(length * 2 * clutter); // poucos: muitos viravam "confete" preto na tela
    for (let i = 0; i < nv; i++) {
      const mg = face === 'back' ? 0.1 : 0.3, u = L.lerp(x0 + 0.1, x1 - 0.1, rd()), v = L.lerp(f.v0 + mg, f.v1 - mg, rd()); // longe da borda do corte e dos chanfros (senão flutua)
      if (kept(face, u - 0.05, u + 0.05)) continue;
      K(face, u, u).add(M.rack, box(0.04 + rd() * 0.05, 0.03 + rd() * 0.03, 0.004), onFace(f, u, v, 0.055, rd() * 0.4), '#a7a294');
    }
  }
  // notebook preso num braço articulado (fundo), se houver espaço livre
  const lapX = (() => { for (let i = 0; i < 12; i++) { const x = L.lerp(x0 + 0.6, x1 - 0.6, rd()); if (!kept('back', x - 0.4, x + 0.4) && !inX('back', x - 0.4, x + 0.4)) return x; } return null; })();
  if (lapX !== null && clutter > 0.2) {
    const f = faces.back, v = 0.15;
    kit.add(M.metal, box(0.1, 0.1, 0.03), onFace(f, lapX - 0.25, v, 0.012));
    kit.add(M.metal, new THREE.CylinderGeometry(0.014, 0.014, 0.3, 8).rotateZ(Math.PI / 2).rotateY(-0.7), onFace(f, lapX - 0.14, v, 0.14));
    const lp = new THREE.Group(); lp.position.set(lapX, v - 0.02, -A + 0.3); lp.rotation.set(-0.15, -0.15, 0); lp.updateMatrixWorld();
    const base = new THREE.Matrix4().copy(lp.matrixWorld);
    kit.add(M.dark, new THREE.BoxGeometry(0.36, 0.02, 0.25), base.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0)));
    const scr = base.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.01, -0.125)).multiply(new THREE.Matrix4().makeRotationX(-1.75)).multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.125));
    kit.add(M.dark, new THREE.BoxGeometry(0.36, 0.012, 0.25), scr);
    kit.add(M.screen, new THREE.PlaneGeometry(0.32, 0.21).rotateX(-Math.PI / 2).translate(0, 0.0065, 0), scr);
    kit.add(M.label, new THREE.BoxGeometry(0.3, 0.004, 0.1).translate(0, 0.0115, 0.04), base, '#3a3f45'); // teclado
  }
  // bolsas grandes (CTB) e garrafinha/caneta presas no piso e no fundo
  const nb = Math.round(length * 0.8 * clutter);
  for (let i = 0; i < nb; i++) {
    const face = rd() < 0.5 ? 'floor' : 'back', f = faces[face], u = L.lerp(x0 + 0.4, x1 - 0.4, rd());
    if (kept(face, u - 0.35, u + 0.35)) continue;
    const v = face === 'floor' ? L.lerp(-0.6, 0.3, rd()) : L.lerp(-0.4, 0.3, rd()), bw = 0.35 + rd() * 0.2, bh = 0.25 + rd() * 0.12, bd = 0.18 + rd() * 0.1;
    const k = K(face, u - bw / 2, u + bw / 2), r = (rd() - 0.5) * 0.3;
    k.add(M.bag, rbox(bw, bh, bd, 0.05), onFace(f, u, v, 0.05, r), rd() < 0.75 ? '#efe9d8' : '#dcd3bd');
    k.add(M.strap, box(bw + 0.03, 0.03, bd + 0.01).translate(0, 0, -0.005), onFace(f, u, v + bh * 0.15, 0.048, r));
    k.add(M.strap, box(0.05, 0.08, 0.006), onFace(f, u + bw * 0.25, v - bh * 0.1, 0.051 + bd, r), '#c9c1a8');
    k.add(M.label, box(0.1, 0.06, 0.002), onFace(f, u - bw * 0.15, v - bh * 0.1, 0.051 + bd, r), '#f7f7f2');
  }

  /* ---------- janela redonda no fundo ---------- */
  let win = null;
  if (window !== false && window !== null) {
    const wx = window === true ? 0 : window, f = faces.back, r = 0.24;
    const ring = new THREE.TorusGeometry(r + 0.03, 0.035, 12, 48);
    kit.add(M.metal, ring, onFace(f, wx, 0, 0.02));
    kit.add(M.dark, new THREE.RingGeometry(r, r + 0.09, 48), onFace(f, wx, 0, 0.0135));
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; kit.add(M.metal, new THREE.CylinderGeometry(0.009, 0.009, 0.01, 8).rotateX(Math.PI / 2).translate(0, 0, 0.005), onFace(f, wx + Math.cos(a) * (r + 0.065), Math.sin(a) * (r + 0.065), 0.02)); }
    // "Terra" vista da janela: disco com degradê (azul e nuvens), emissivo
    const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g2 = cv.getContext('2d');
    const gr = g2.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#02040a'); gr.addColorStop(0.42, '#0a1530'); gr.addColorStop(0.5, '#7fc4ff'); gr.addColorStop(0.56, '#2a6fc0'); gr.addColorStop(1, '#123e7a');
    g2.fillStyle = gr; g2.fillRect(0, 0, 256, 256);
    const wr = L.rng(seed + 3); for (let i = 0; i < 40; i++) { g2.fillStyle = `rgba(255,255,255,${0.2 + wr() * 0.4})`; g2.beginPath(); g2.ellipse(wr() * 256, 140 + wr() * 116, 10 + wr() * 30, 3 + wr() * 6, 0, 0, Math.PI * 2); g2.fill(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const disk = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    disk.applyMatrix4(onFace(f, wx, 0, -0.02)); root.add(disk);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(r, 48), L.glass('#bfe6ff', 0.18)); gl.applyMatrix4(onFace(f, wx, 0, 0.018)); root.add(gl);
    win = new THREE.Object3D(); win.applyMatrix4(onFace(f, wx, 0, 0.02)); root.add(win);
  }

  /* ---------- monta ---------- */
  kit.build(root);
  const xrayMats = [];
  if (xr) {
    const xg = new THREE.Group(); xg.name = 'xray'; root.add(xg);
    // a seção do fundo no trecho de raio-x usa material próprio (pode ficar transparente)
    const mcx = Mt.panelWhite('#b8ab95', { key: 'mcutx', scale: 2 });
    kitX.add(mcx, section(back, xr[0], xr[1]));
    const built = kitX.build(xg);
    for (const [m, mesh] of built) { xrayMats.push(m); mesh.renderOrder = 2; }
    // materiais compartilhados com o resto do módulo precisam ser clonados para o raio-x não vazar
    xg.children.forEach((mesh) => { const m0 = mesh.material; if (m0 !== mcx) { const c = m0.clone(); c.onBeforeCompile = m0.onBeforeCompile; c.customProgramCacheKey = m0.customProgramCacheKey; c.userData = m0.userData; mesh.material = c; } });
    xrayMats.length = 0; xg.children.forEach((mesh) => xrayMats.push(mesh.material));
  }
  const center = new THREE.Object3D(); root.add(center);
  const anchors = { x0, x1, floorY: -A, ceilY: A, backZ: -A, frontZ: A, behindZ: -1.35, hullR: R, center, faces, window: win, onFace };
  return {
    root, anchors, kit,
    /** raio-x do trecho `xray` da parede do fundo: k 0 (opaco) .. 1 (quase transparente) */
    setXray(k) { xrayMats.forEach((m) => Mt.xray(m, k, 0.12)); if (root.getObjectByName('xray')) root.getObjectByName('xray').children.forEach((ms) => { ms.castShadow = k < 0.5; }); }
  };
}
