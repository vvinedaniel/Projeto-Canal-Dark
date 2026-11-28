// Geometrias do terreno: pedras (bolha deformada), tufo de capim alto, entulho; matriz utilitária.
import * as L from '../../../lib.js';
const { THREE, BGU, TAU } = L;

export const TM = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

/** bolha orgânica (pedra, torrão): icosaedro deformado por ruído suave */
export function blob(r = 1, detail = 1, amp = 0.25, seed = 1, sy = 1) {
  let g = new THREE.IcosahedronGeometry(1, detail); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = BGU.mergeVertices(g, 1e-4);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const f = 1 + amp * (Math.sin(x * 2.9 + seed * 1.7) * Math.cos(y * 2.3 + seed) + Math.sin(z * 3.3 - seed * 2.1 + y * 1.7) + 0.6 * Math.sin((x + z) * 5.1 + seed * 3)) / 2.2;
    p.setXYZ(i, x * r * f, y * r * f * sy, z * r * f);
  }
  g.computeVertexNormals(); return g;
}

/** tufo de capim/mato alto: lâminas curvas (2 segmentos), cor por vértice (base escura → ponta clara/seca) */
export function tuftGeo(seed = 1, n = 9, h = 1.0) {
  const rd = L.rng(seed), pos = [], col = [];
  const c0 = new THREE.Color('#3d4d22'), c1 = new THREE.Color('#9a9450'), c2 = new THREE.Color('#c2b06a'), tmp = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const a = rd() * TAU, hh = h * (0.55 + rd() * 0.6), lean = 0.15 + rd() * 0.45, w = 0.05 + rd() * 0.04;
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, ox = (rd() - 0.5) * 0.25, oz = (rd() - 0.5) * 0.25;
    const tip = rd() < 0.35 ? c2 : c1;
    const P = (u) => [ox + dx * lean * hh * u * u, hh * u, oz + dz * lean * hh * u * u];
    const W = (u) => w * (1 - u * 0.92);
    const rows = [0, 0.5, 1].map((u) => { const q = P(u), ww = W(u); return [[q[0] - px * ww, q[1], q[2] - pz * ww], [q[0] + px * ww, q[1], q[2] + pz * ww], u]; });
    for (let r = 0; r < 2; r++) {
      const [a0, b0, u0] = rows[r], [a1, b1, u1] = rows[r + 1];
      const tri = [a0, b0, a1, b0, b1, a1], us = [u0, u0, u1, u0, u1, u1];
      tri.forEach((v, k) => { pos.push(...v); tmp.copy(c0).lerp(tip, us[k]); col.push(tmp.r, tmp.g, tmp.b); });
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals(); return g;
}
