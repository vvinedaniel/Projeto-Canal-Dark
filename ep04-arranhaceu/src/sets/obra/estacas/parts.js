// Peças comuns do módulo estacas: fusão de geometria por material ("bake"), hastes entre dois pontos (cabos,
// cilindros hidráulicos), esteiras com sapatas que andam, treliças, gaiola de armadura e seção em corte.
// Tudo determinístico; nada é criado no update.
export function makeParts(L) {
  const { THREE, BGU } = L;
  const PI = Math.PI;

  /** junta todas as malhas (não instanciadas) de um grupo em uma malha por material. Devolve um Group novo. */
  function bake(root, o = {}) {
    root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), buckets = new Map();
    root.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh) return;
      let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      const key = m.material.uuid; if (!buckets.has(key)) buckets.set(key, { mat: m.material, geos: [], cast: m.castShadow });
      buckets.get(key).geos.push(g);
    });
    const out = new THREE.Group();
    for (const { mat, geos, cast } of buckets.values()) {
      const mm = new THREE.Mesh(BGU.mergeGeometries(geos), mat);
      mm.castShadow = o.cast ?? cast; mm.receiveShadow = true; out.add(mm);
    }
    return out;
  }

  /** cilindro unitário (altura 1 em y) posicionado de a até b */
  const UNIT = new THREE.CylinderGeometry(1, 1, 1, 8, 1); UNIT.translate(0, 0.5, 0);
  const _y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _q = new THREE.Quaternion();
  function rod(mat, r, seg = 8) {
    const g = seg === 8 ? UNIT : new THREE.CylinderGeometry(1, 1, 1, seg, 1).translate(0, 0.5, 0);
    const m = new THREE.Mesh(g, mat); m.userData.r = r; m.scale.set(r, 1, r); m.castShadow = true; m.receiveShadow = true; return m;
  }
  /** posiciona uma haste (rod) de a até b (Vector3 no espaço do pai) */
  function placeRod(m, a, b) {
    _d.subVectors(b, a); const len = _d.length();
    m.position.copy(a); m.visible = len > 1e-4;
    if (len > 1e-4) { _q.setFromUnitVectors(_y, _d.multiplyScalar(1 / len)); m.quaternion.copy(_q); }
    m.scale.set(m.userData.r, Math.max(1e-4, len), m.userData.r);
  }

  /** treliça entre dois pontos: 4 banzos + diagonais (geometria mesclada). w×h = seção; n = módulos */
  function lattice(len, w, h, n, chordR, lacR, taper = 1) {
    const geos = [], add = (a, b, r) => {
      const v = new THREE.Vector3().subVectors(b, a), l = v.length(), g = new THREE.CylinderGeometry(r, r, l, 6, 1);
      g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(_y, v.normalize())); g.translate(a.x, a.y, a.z);
      geos.push(g);
    };
    const corner = (s, i) => { const k = 1 - (1 - taper) * Math.max(0, (s / len - 0.82) / 0.18); const sx = (i & 1 ? 1 : -1) * w / 2 * k, sz = (i & 2 ? 1 : -1) * h / 2 * k; return new THREE.Vector3(sx, s, sz); };
    for (let i = 0; i < 4; i++) for (let j = 0; j < n; j++) add(corner(j * len / n, i), corner((j + 1) * len / n, i), chordR);
    const faces = [[0, 1], [1, 3], [3, 2], [2, 0]];
    for (let j = 0; j < n; j++) {
      const s0 = j * len / n, s1 = (j + 1) * len / n;
      faces.forEach(([a, b], f) => { add(corner(s0, a), corner(s0, b), lacR); add((j + f) % 2 ? corner(s0, a) : corner(s0, b), (j + f) % 2 ? corner(s1, b) : corner(s1, a), lacR); });
    }
    const g = BGU.mergeGeometries(geos.map((x) => x.toNonIndexed()));
    return g;
  }

  /** esteira com sapatas instanciadas que correm pelo laço. Local: comprimento em x (frente +x), lados em ±gauge/2 (z). */
  function tracks(o) {
    const { len, gauge, R, shoeW, mat, rollerMat, frameMat } = o;
    const g = new THREE.Group(), XC = len / 2 - R, loopLen = 4 * XC + 2 * PI * R;
    const fr = new THREE.Group();
    [-gauge / 2, gauge / 2].forEach((z) => {
      fr.add(L.rbox(2 * XC, R * 1.2, shoeW * 0.55, 0.06, frameMat, 0, R, z));
      [-XC, XC].forEach((x) => { fr.add(L.cyl(R * 0.92, R * 0.92, shoeW * 0.8, rollerMat, x, R, z, 18).rotateX(PI / 2)); fr.add(L.cyl(R * 0.45, R * 0.45, shoeW * 0.86, frameMat, x, R, z, 10).rotateX(PI / 2)); });
      const nr = Math.max(4, Math.round(2 * XC / 0.7));
      for (let i = 1; i < nr; i++) fr.add(L.cyl(R * 0.32, R * 0.32, shoeW * 0.7, rollerMat, -XC + (2 * XC * i) / nr, R * 0.36, z, 10).rotateX(PI / 2));
      [-XC * 0.4, XC * 0.4].forEach((x) => fr.add(L.cyl(R * 0.2, R * 0.2, shoeW * 0.5, rollerMat, x, 2 * R - R * 0.18, z, 8).rotateX(PI / 2)));
    });
    g.add(bake(fr));
    const NS = Math.round(loopLen / (o.pitch ?? 0.26));
    const sg = new THREE.BoxGeometry(loopLen / NS * 0.9, 0.07, shoeW); sg.translate(0, 0.035, 0);
    const gr = new THREE.BoxGeometry(0.05, 0.06, shoeW); gr.translate(0, 0.09, 0);
    const shoes = new THREE.InstancedMesh(BGU.mergeGeometries([sg.toNonIndexed(), gr.toNonIndexed()]), mat, NS * 2);
    shoes.castShadow = true; shoes.receiveShadow = true; shoes.frustumCulled = false; g.add(shoes);
    const _o = new THREE.Object3D();
    const loopPt = (s) => {
      s = ((s % loopLen) + loopLen) % loopLen;
      if (s < 2 * XC) return [-XC + s, 0, -PI / 2];
      s -= 2 * XC; if (s < PI * R) { const a = -PI / 2 + s / R; return [XC + Math.cos(a) * R, R + Math.sin(a) * R, a]; }
      s -= PI * R; if (s < 2 * XC) return [XC - s, 2 * R, PI / 2];
      s -= 2 * XC; const a = PI / 2 + s / R; return [-XC + Math.cos(a) * R, R + Math.sin(a) * R, a];
    };
    let last = null;
    function set(travelL, travelR = travelL) {
      const key = travelL.toFixed(4) + travelR.toFixed(4); if (key === last) return; last = key;
      for (let k = 0; k < 2; k++) for (let i = 0; i < NS; i++) {
        const [x, y, a] = loopPt(i * (loopLen / NS) - (k ? travelR : travelL));
        _o.position.set(x, y, k ? gauge / 2 : -gauge / 2); _o.rotation.set(0, 0, a - PI / 2); _o.updateMatrix(); shoes.setMatrixAt(k * NS + i, _o.matrix);
      }
      shoes.instanceMatrix.needsUpdate = true;
    }
    set(0);
    return { group: g, set, height: 2 * R + 0.1 };
  }

  /** hélice (espiral da gaiola) como tubo; y de 0 a h, raio rc */
  function helixGeo(rc, h, pitch, r, radial = 4, perTurn = 12) {
    const turns = h / pitch, n = Math.max(8, Math.round(turns * perTurn));
    const pts = []; for (let i = 0; i <= n; i++) { const u = i / n, a = u * turns * 2 * PI; pts.push(new THREE.Vector3(Math.cos(a) * rc, u * h, Math.sin(a) * rc)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, radial, false);
  }

  /** gaiola de armadura completa (y de 0 a h; eixo em x=z=0), geometria mesclada:
      barras longitudinais, espiral, anéis enrijecedores, roletes espaçadores, alças de içamento */
  function cageGeo(o) {
    const { h, rc, bars, barR, pitch } = o, geos = [];
    for (let i = 0; i < bars; i++) { const a = (i / bars) * 2 * PI, g = new THREE.CylinderGeometry(barR, barR, h, 5, 1); g.translate(Math.cos(a) * rc, h / 2, Math.sin(a) * rc); geos.push(g); }
    geos.push(helixGeo(rc + barR * 1.4, h - 0.4, pitch, barR * 0.62, 3, o.perTurn ?? 10).translate(0, 0.2, 0));
    for (let y = 1.2; y < h - 0.5; y += 3) { const g = new THREE.TorusGeometry(rc - barR * 1.3, barR * 0.9, 4, 18); g.rotateX(PI / 2); g.translate(0, y, 0); geos.push(g); }
    if (o.spacers) for (let y = 2; y < h - 1.5; y += 4) for (let k = 0; k < 4; k++) {
      const a = (k / 4) * 2 * PI + (y % 8 ? 0 : PI / 4), g = new THREE.CylinderGeometry(0.075, 0.075, 0.05, 10); g.rotateX(PI / 2); g.rotateY(-a + PI / 2);
      g.translate(Math.cos(a) * (rc + barR + 0.04), y, Math.sin(a) * (rc + barR + 0.04)); geos.push(g);
    }
    if (o.loops) for (let k = 0; k < 2; k++) { const g = new THREE.TorusGeometry(0.22, barR, 4, 12, PI); g.rotateY(k * PI / 2); g.translate(0, h, 0); geos.push(g); }
    return BGU.mergeGeometries(geos.map((g) => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n; }));
  }

  /** seção da estaca na face (unitária: y 0..1, raio r, corpo em z ≤ 0). recess: face de corte recuada em z = -recess */
  function halfSectionGeo(r, recess = 0, seg = 20) {
    const geos = [];
    const lat = new THREE.LatheGeometry([new THREE.Vector2(r, 0), new THREE.Vector2(r, 1)], seg, PI / 2, PI); geos.push(lat);
    const w = recess > 0 ? Math.sqrt(r * r - recess * recess) : r;
    const cap = new THREE.PlaneGeometry(2 * w, 1); cap.translate(0, 0.5, -recess); geos.push(cap);
    if (recess > 0) { // faces laterais do recorte (de -recess até 0) entre w e r
      [-1, 1].forEach((s) => { const p = new THREE.PlaneGeometry(recess, 1); p.rotateY(-s * PI / 2); p.translate(s * w, 0.5, -recess / 2); geos.push(p); });
    }
    const top = new THREE.CircleGeometry(r, seg, 0, PI); top.rotateX(-PI / 2); top.translate(0, 1, 0); geos.push(top);
    return BGU.mergeGeometries(geos.map((g) => g.toNonIndexed()));
  }

  return { bake, rod, placeRod, lattice, tracks, helixGeo, cageGeo, halfSectionGeo, UNIT };
}
