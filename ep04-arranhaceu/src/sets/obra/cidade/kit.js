// Kit do módulo cidade: matrizes, geometrias base e o "Merge" (junta geometria estática por material com cor por vértice).
export function makeKit(ctx) {
  const { L, THREE, Mt, Lo } = ctx;
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  /** matriz de transformação: posição, rotação (XYZ), escala */
  const TM = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
    new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
  const G = {
    box: (w, h, d) => new THREE.BoxGeometry(w, h, d),
    cyl: (rt, rb, h, n = 12, open = false) => new THREE.CylinderGeometry(rt, rb, h, n, 1, open),
    sph: (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b),
    ico: (r, d = 1) => new THREE.IcosahedronGeometry(r, d),
    plane: (w, h) => new THREE.PlaneGeometry(w, h),
    extrude: (pts, depth) => new THREE.ExtrudeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1]))), { depth, bevelEnabled: false }),
    rbox: (w, h, d, r) => new L.RoundedBoxGeometry(w, h, d, 2, r)
  };
  const _c = new THREE.Color();
  /** Junta geometrias (cada uma com cor e matriz) numa só malha por material. */
  class Merge {
    constructor() { this.g = []; this.tris = 0; }
    add(geo, color, m) {
      let g = geo.index ? geo.toNonIndexed() : geo.clone();
      for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
      if (m) g.applyMatrix4(m);
      _c.set(color); const n = g.attributes.position.count, col = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      this.g.push(g); this.tris += n / 3;
      return this;
    }
    geometry() { return this.g.length ? L.BGU.mergeGeometries(this.g, false) : null; }
    mesh(material, o = {}) {
      const geo = this.geometry(); if (!geo) return null;
      const m = new THREE.Mesh(geo, material); m.castShadow = o.cast !== false; m.receiveShadow = o.receive !== false;
      return m;
    }
  }
  /** cor mais escura/clara */
  const shade = (c, k) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  const mix = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
  // materiais com cor por vértice (sempre os construtores realistas de materials.js)
  const M = {
    wall: Mt.concrete('#ffffff', { m: { vertexColors: true }, scale: 4, color: 0.3, streak: 0.3 }),
    walk: Mt.concrete('#ffffff', { m: { vertexColors: true }, scale: 2.2, color: 0.35, pores: 0.4, streak: 0 }),
    metal: Mt.steel('#ffffff', { m: { vertexColors: true, roughness: 0.5 } }),
    paint: Mt.paint('#ffffff', { m: { vertexColors: true } }),
    asphalt: Mt.asphalt('#3a3d41'),
    mark: Mt.concrete('#ffffff', { m: { vertexColors: true, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }, scale: 1.5, color: 0.25, bump: 0.2, pores: 0.6, streak: 0 }),
    dark: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 }),
    glass: Mt.facadeGlass(ctx.shared, '#5b7484', { roughness: 0.08 })
  };
  M.glassWin = Mt.facadeGlass(ctx.shared, '#3d5363', { roughness: 0.1, envMapIntensity: 1.1 });
  /** planos de recorte da maquete (veículos e pedestres atravessam as bordas do diorama) */
  const B = Lo.BLOCK;
  const clip = [new THREE.Plane(new THREE.Vector3(1, 0, 0), -B.x0), new THREE.Plane(new THREE.Vector3(-1, 0, 0), B.x1),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -B.z0), new THREE.Plane(new THREE.Vector3(0, 0, -1), B.z1)];
  return { TM, G, Merge, M, shade, mix, clip };
}
