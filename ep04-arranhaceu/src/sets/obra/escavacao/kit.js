// Peças comuns do módulo escavação: materiais (sempre de materials.js), fusão de malhas por material, haste entre
// dois pontos, esteira com sapatas instanciadas, rota de veículos (frente/ré) e utilidades determinísticas.
export function makeKit(L, Mt, shared) {
  const { THREE, BGU } = L;
  const PI = Math.PI;
  const glass = new THREE.MeshPhysicalMaterial({ color: '#1b2a33', metalness: 0.55, roughness: 0.07, clearcoat: 1, envMapIntensity: 1.2 });
  (shared.envMats ||= []).push(glass);
  const MAT = {
    yellow: Mt.paint('#e7a614'), yellow2: Mt.paint('#f0b72a'), orange: Mt.paint('#d9661f'), red: Mt.paint('#b8362a'),
    white: Mt.paint('#e4e2da'), blue: Mt.paint('#2d5b88'), grey: Mt.paint('#80868d'), green: Mt.paint('#4a7a4c'),
    dark: Mt.paint('#2b2e32', { streak: 0.1 }), black: Mt.paint('#1a1c1e', { streak: 0.05 }),
    steel: Mt.steel('#70767e'), iron: Mt.steel('#4a5058'), galv: Mt.steel('#a9b0b6', { m: { roughness: 0.38 } }),
    chrome: Mt.brightMetal(shared, '#d6dbe0'), rubber: Mt.rubber(), glass,
    conc: Mt.concrete('#bdb8ae'), concGuide: Mt.concrete('#a9a49a'), wet: Mt.wetConcrete('#7d7a74'), slurry: Mt.slurry('#86745a'),
    rebar: Mt.rebar(), cable: Mt.steel('#3a3d40', { m: { roughness: 0.5 } }), hose: Mt.rubber('#151719'), hoseOr: Mt.paint('#d0641e'),
    lamp: L.glow('#fff1c8', 1.1), tail: L.glow('#ff3b2a', 0.7), hazard: Mt.paint('#e8b416'), wood: Mt.wood()
  };
  const up = new THREE.Vector3(0, 1, 0);

  /** Funde as malhas de um grupo (sem pai) em uma malha por material (instâncias são mantidas). */
  function bake(src, o = {}) {
    src.updateMatrixWorld(true);
    const by = new Map(), out = new THREE.Group(), keep = [];
    src.traverse((m) => {
      if (m.isInstancedMesh) { keep.push(m); return; }
      if (!m.isMesh) return;
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      Object.keys(g.attributes).forEach((k) => { if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); });
      if (!g.attributes.normal) g.computeVertexNormals();
      g.applyMatrix4(m.matrixWorld);
      const cast = o.cast ?? m.castShadow;
      const key = m.material.uuid + (cast ? 1 : 0);
      if (!by.has(key)) by.set(key, { m, cast, list: [] });
      by.get(key).list.push(g);
    });
    by.forEach(({ m, cast, list }) => { const mm = new THREE.Mesh(BGU.mergeGeometries(list), m.material); mm.castShadow = cast; mm.receiveShadow = true; out.add(mm); });
    keep.forEach((m) => { const mw = m.matrixWorld.clone(); out.add(m); mw.decompose(m.position, m.quaternion, m.scale); });
    return out;
  }
  /** cilindro estático de a até b */
  function rod(a, b, r, m, seg = 8) {
    a = L.v3(a); b = L.v3(b);
    const d = b.clone().sub(a), c = L.cyl(r, r, d.length(), m, 0, 0, 0, seg);
    c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(up, d.clone().normalize());
    return c;
  }
  const _d = new THREE.Vector3();
  /** posiciona uma malha de altura 1 (eixo y) entre dois pontos, raio r */
  function placeRod(m, a, b, r) {
    const d = _d.copy(b).sub(a), len = d.length();
    m.position.copy(a).addScaledVector(d, 0.5);
    if (len > 1e-6) m.quaternion.setFromUnitVectors(up, d.multiplyScalar(1 / len));
    m.scale.set(r ?? m.scale.x, Math.max(1e-4, len), r ?? m.scale.z);
  }
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 8);

  /** Esteira: sapatas instanciadas correndo num laço (eixo x = avanço). XC = meia distância entre rodas, R = raio,
      zs = posições laterais das duas esteiras, w = largura da sapata. set(travelL, travelR) em metros. */
  function tracks(o) {
    const { XC, R, zs, w } = o, NS = o.n ?? Math.round((4 * XC + 2 * PI * R) / 0.24);
    const loopLen = 4 * XC + 2 * PI * R;
    const shoe = new THREE.BoxGeometry(loopLen / NS * 0.86, 0.07, w); shoe.translate(0, 0.035, 0);
    const gr = new THREE.BoxGeometry(0.05, 0.06, w); gr.translate(0, 0.095, 0);
    const geo = BGU.mergeGeometries([shoe.toNonIndexed(), gr.toNonIndexed()]);
    const im = new THREE.InstancedMesh(geo, o.mat ?? MAT.black, NS * zs.length);
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    const O = new THREE.Object3D();
    function loopPt(s) {
      s = ((s % loopLen) + loopLen) % loopLen;
      if (s < 2 * XC) return [-XC + s, 0, -PI / 2];
      s -= 2 * XC; if (s < PI * R) { const a = -PI / 2 + s / R; return [XC + Math.cos(a) * R, R + Math.sin(a) * R, a]; }
      s -= PI * R; if (s < 2 * XC) return [XC - s, 2 * R, PI / 2];
      s -= 2 * XC; const a = PI / 2 + s / R; return [-XC + Math.cos(a) * R, R + Math.sin(a) * R, a];
    }
    function set(tl, tr = tl) {
      zs.forEach((z, k) => {
        const tv = k === 0 ? tl : tr;
        for (let i = 0; i < NS; i++) {
          const [x, y, a] = loopPt(i * (loopLen / NS) - tv);
          O.position.set(x, y, z); O.rotation.set(0, 0, a - PI / 2); O.updateMatrix(); im.setMatrixAt(k * NS + i, O.matrix);
        }
      });
      im.instanceMatrix.needsUpdate = true;
    }
    set(0);
    return { mesh: im, set };
  }

  /** Rota de veículo: lista de trechos { pts: [[x,z],...], rev?: bool }. Devolve { len, at(s) → {x,z,head,rev} }.
      head = ângulo de rotação em y tal que o +x local (frente do veículo) aponta para a frente. Em ré, a frente
      aponta contra o movimento. */
  function route(segs) {
    const parts = []; let total = 0;
    for (const sg of segs) {
      const c = new THREE.CatmullRomCurve3(sg.pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
      const len = c.getLength(); parts.push({ c, len, s0: total, rev: !!sg.rev }); total += len;
    }
    const P = new THREE.Vector3(), T = new THREE.Vector3();
    function at(s) {
      s = Math.min(total - 1e-4, Math.max(0, s));
      const p = parts.find((q) => s <= q.s0 + q.len) || parts[parts.length - 1];
      const u = Math.min(1, Math.max(0, (s - p.s0) / p.len));
      p.c.getPointAt(u, P); p.c.getTangentAt(u, T);
      let dx = T.x, dz = T.z; if (p.rev) { dx = -dx; dz = -dz; }
      return { x: P.x, z: P.z, head: Math.atan2(-dz, dx), rev: p.rev };
    }
    return { len: total, at, parts };
  }
  /** hash determinístico 0..1 */
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  return { MAT, bake, rod, placeRod, unitCyl, tracks, route, hash, up };
}
