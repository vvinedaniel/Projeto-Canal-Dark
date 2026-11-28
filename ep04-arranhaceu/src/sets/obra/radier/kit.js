// radier/kit — utilitários do módulo radier: mesclar grupos por material ("bake"), instanciar grupos mesclados,
// posicionar hastes (cilindros hidráulicos, barras) entre dois pontos, trajetos de veículos por segmentos.
export function makeKit(L) {
  const { THREE, BGU } = L;
  const _m = new THREE.Matrix4();
  function clean(g) {
    let h = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(h.attributes)) if (k !== 'position' && k !== 'normal') h.deleteAttribute(k);
    h.clearGroups(); h.morphAttributes = {};
    return h;
  }
  /** junta as malhas de obj por material, no referencial de obj → Map(material → BufferGeometry) */
  function bakeGeos(obj) {
    obj.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(obj.matrixWorld).invert(), by = new Map();
    obj.traverse((o) => {
      if (!o.isMesh) return;
      const g = clean(o.geometry); g.applyMatrix4(_m.multiplyMatrices(inv, o.matrixWorld));
      if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g);
    });
    const out = new Map(); for (const [m, a] of by) out.set(m, BGU.mergeGeometries(a)); return out;
  }
  /** grupo com UMA malha por material */
  function bake(obj, o = {}) {
    const g = new THREE.Group();
    for (const [m, geo] of bakeGeos(obj)) { const me = new THREE.Mesh(geo, m); me.castShadow = o.cast !== false; me.receiveShadow = true; g.add(me); }
    return g;
  }
  /** InstancedMesh por material de um grupo mesclado (n instâncias) */
  function instanced(obj, n, parent, o = {}) {
    const list = [];
    for (const [m, geo] of bakeGeos(obj)) {
      const im = new THREE.InstancedMesh(geo, m, n); im.castShadow = o.cast !== false; im.receiveShadow = true; im.frustumCulled = false;
      parent.add(im); list.push(im);
    }
    return {
      list,
      set(i, M) { for (const im of list) im.setMatrixAt(i, M); },
      done() { for (const im of list) im.instanceMatrix.needsUpdate = true; },
      set visible(v) { for (const im of list) im.visible = v; }
    };
  }
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
  /** malha com geometria de cilindro unitário (raio 1, altura 1, centrado) esticada de a até b (no referencial do pai) */
  function placeRod(mesh, a, b, r) {
    _a.set(a[0], a[1], a[2]); _b.set(b[0], b[1], b[2]);
    const len = _a.distanceTo(_b); mesh.position.copy(_a).add(_b).multiplyScalar(0.5);
    mesh.quaternion.setFromUnitVectors(_up, _b.sub(_a).normalize()); mesh.scale.set(r, len, r);
  }
  /** trajeto no plano (y = 0): curva Catmull-Rom 2D com comprimento */
  function path(pts) {
    const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal');
    return { c, len: c.getLength() };
  }
  const _p = new THREE.Vector3(), _t = new THREE.Vector3();
  /** posição/rumo de um veículo por segmentos [{ p: path, u0, u1, a, b, rev }] num relógio r.
      rev = true: anda de ré (o rumo é o oposto da tangente). Devolve { x, z, yaw, dist, on } */
  function drive(segs, r) {
    let seg = segs[0], k = 0;
    if (r <= segs[0].a) { seg = segs[0]; k = 0; }
    else { for (const s of segs) { if (r >= s.a) { seg = s; k = Math.min(1, (r - s.a) / (s.b - s.a)); } } }
    const e = k * k * (3 - 2 * k), u = seg.u0 + (seg.u1 - seg.u0) * e;
    seg.p.c.getPointAt(Math.min(1, Math.max(0, u)), _p); seg.p.c.getTangentAt(Math.min(1, Math.max(0, u)), _t);
    let dx = _t.x, dz = _t.z; if (seg.rev) { dx = -dx; dz = -dz; }
    // distância acumulada (giro das rodas): soma dos segmentos anteriores + atual
    let dist = 0; for (const s of segs) { if (s === seg) break; dist += Math.abs(s.u1 - s.u0) * s.p.len; }
    dist += Math.abs(u - seg.u0) * seg.p.len;
    return { x: _p.x, z: _p.z, yaw: Math.atan2(dx, dz), dist };
  }
  return { bakeGeos, bake, instanced, placeRod, path, drive };
}
