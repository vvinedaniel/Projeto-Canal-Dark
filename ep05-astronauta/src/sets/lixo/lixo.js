// Lixo da estação: sacos de lixo enrolados com fita, bolsas de transferência de carga (tecido branco com alças),
// recipientes fechados. Dono: agente lixo. Cada peça é mesclada por material (2–3 draw calls).
import { makeClosedCanister } from './recipiente.js';

function bake(L, parts) { // [{ geo (já transformada), mat }] → Group com uma malha por material
  const { THREE, BGU } = L, byMat = new Map(), g = new THREE.Group();
  for (const p of parts) { if (!byMat.has(p.mat)) byMat.set(p.mat, []); byMat.get(p.mat).push(p.geo); }
  byMat.forEach((geos, m) => g.add(L.mesh(BGU.mergeGeometries(geos.map((x) => x.index ? x.toNonIndexed() : x)), m)));
  return g;
}
const tf = (L, geo, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
  const m = new L.THREE.Matrix4().compose(new L.THREE.Vector3(x, y, z), new L.THREE.Quaternion().setFromEuler(new L.THREE.Euler(rx, ry, rz)), new L.THREE.Vector3(sx, sy, sz));
  const g = geo.clone(); g.applyMatrix4(m); g.deleteAttribute('uv'); return g;
};

export function makeTrashKit(L, Mt) {
  const { THREE } = L;
  const M = {
    bag: Mt.plastic('#f1efe8', { scale: 0.25, bump: 0.18, color: 0.1 }),
    bagGrey: Mt.plastic('#d6d9d6', { scale: 0.25, bump: 0.18, color: 0.1 }),
    tape: Mt.plastic('#9aa0a4', { scale: 0.08, bump: 0.2, m: { roughness: 0.55 } }),
    cloth: Mt.fabric('#ecebe4', { scale: 0.06 }),
    strap: Mt.fabric('#8a9096', { scale: 0.04 }),
    tag: L.mat('#f3c43a', { roughness: 0.6 }),
    can: Mt.steel('#c3c9cf', { scale: 0.8, color: 0.08, bump: 0.03, pores: 0.03 })
  };
  /** saco de lixo amarrado e enrolado com fita cinza (bolha amassada) */
  function wrapped(seed, s = 1) {
    const q = L.rng(seed), g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position, k = [q() * 9, q() * 9, q() * 9];
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i)), w = 1 + 0.12 * Math.sin(v.x * 4 + k[0]) * Math.sin(v.y * 5 + k[1]) + 0.06 * Math.sin(v.z * 9 + k[2]);
      p.setXYZ(i, v.x * w, v.y * w, v.z * w);
    }
    g.computeVertexNormals();
    const sx = 0.2 * s * (0.9 + q() * 0.3), sy = 0.15 * s * (0.9 + q() * 0.3), sz = 0.17 * s;
    const parts = [{ geo: tf(L, g, 0, 0, 0, 0, 0, 0, sx, sy, sz), mat: q() < 0.6 ? M.bag : M.bagGrey }];
    const band = new THREE.TorusGeometry(1, 0.06, 6, 28);
    parts.push({ geo: tf(L, band, 0, 0, 0, Math.PI / 2, 0, 0, sx * 1.03, sz * 1.03, 0.4), mat: M.tape });
    parts.push({ geo: tf(L, band, 0, 0, 0, 0, 0.3, 0, sx * 1.03, sy * 1.05, 0.4), mat: M.tape });
    // "orelha" do nó
    parts.push({ geo: tf(L, new THREE.ConeGeometry(0.035 * s, 0.08 * s, 8), 0, sy * 1.05, 0, 0.3, 0, 0.2), mat: M.bag });
    return bake(L, parts);
  }
  /** bolsa de transferência de carga: tecido branco com cintas cinza, alças e etiqueta amarela */
  function ctb(seed, s = 1) {
    const q = L.rng(seed), w = 0.5 * s, h = 0.3 * s, d = 0.38 * s;
    const body = new L.RoundedBoxGeometry(w, h, d, 3, 0.05 * s), p = body.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setY(i, y * (1 + 0.06 * Math.sin(x * 20 + z * 13 + seed))); p.setZ(i, z * (1 + 0.04 * Math.sin(x * 17 + y * 9))); }
    body.computeVertexNormals();
    const parts = [{ geo: tf(L, body), mat: M.cloth }];
    for (const x of [-w * 0.28, w * 0.28]) parts.push({ geo: tf(L, new THREE.BoxGeometry(0.04 * s, h + 0.012, d + 0.012), x, 0, 0), mat: M.strap });
    parts.push({ geo: tf(L, new THREE.TorusGeometry(0.06 * s, 0.01 * s, 6, 16, Math.PI), 0, h / 2, 0, 0, 0, 0), mat: M.strap });
    parts.push({ geo: tf(L, new THREE.BoxGeometry(0.12 * s, 0.07 * s, 0.004), w * 0.05, 0, d / 2 + 0.004), mat: M.tag });
    if (q() < 0.5) parts.push({ geo: tf(L, new THREE.TorusGeometry(0.05 * s, 0.009 * s, 6, 16, Math.PI), -w / 2, 0, 0, 0, Math.PI / 2, Math.PI / 2), mat: M.strap });
    return bake(L, parts);
  }
  function canister(seed) { return makeClosedCanister(L, Mt, { mat: M.can }); }
  return { wrapped, ctb, canister, M };
}
