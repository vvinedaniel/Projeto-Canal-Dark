// VENTO (S.wind): linhas de escoamento (fitas brancas translúcidas com traços que correm) contornando a torre —
// escoamento potencial em volta de um cilindro equivalente, em planos horizontais, e algumas linhas passando por cima
// da cobertura; mais largas, mais claras e mais rápidas no alto. Setas amarelas de carga lateral na face a barlavento
// (face x−, o vento sopra para +x), maiores no alto. Tudo segue a oscilação (St.swayDx) — no shader e nas setas.
import * as THREE from 'three';
import { BGU, rng } from '../../../lib.js';

/** z da linha de corrente que vem de z0 (longe), em x, no escoamento em volta de um cilindro de raio R */
function flowZ(x, z0, R) {
  const s = Math.sign(z0) || 1, a0 = Math.abs(z0);
  let lo = Math.sqrt(Math.max(0, R * R - x * x)) + 1e-4, hi = a0 + R + 60;
  const f = (z) => z * (1 - (R * R) / (x * x + z * z)) - a0;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; }
  return s * (lo + hi) / 2;
}

export function buildWind(ctx, root) {
  const { Lo, St } = ctx;
  const H = Lo.TOWER.crown, rd = rng(77), geos = [];
  const addLine = (pts, y) => {
    const h = Math.max(0, Math.min(1, y / H));
    const c = new THREE.CatmullRomCurve3(pts);
    const g = new THREE.TubeGeometry(c, 150, 0.16 + 0.34 * h, 5, false);
    const n = g.attributes.position.count, a = new Float32Array(n * 3), sp = 1.0 + 1.6 * h + rd() * 0.3, ph = rd();
    for (let i = 0; i < n; i++) { a[i * 3] = sp; a[i * 3 + 1] = ph; a[i * 3 + 2] = h; }
    g.setAttribute('aLine', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('normal');
    geos.push(g);
  };
  const R = 25;
  // linhas horizontais contornando a torre (z0 < 0 passam por trás, z0 > 0 pela frente, em frente à câmera)
  for (const y of [26, 62, 98, 128]) for (const z0 of [-17, -6, 6, 17]) {
    const pts = [], yy = y + (rd() - 0.5) * 5;
    for (let x = -120; x <= 120; x += 3) {
      const wake = x > 18 ? Math.sin(x * 0.09 + z0) * Math.min(1, (x - 18) / 50) * 1.4 : 0;   // esteira turbulenta
      pts.push(new THREE.Vector3(x, yy + wake * 0.4, flowZ(x, z0, R) + wake));
    }
    addLine(pts, yy);
  }
  // linhas por cima da cobertura (plano xy, centro no topo)
  for (const [y0, z] of [[157, -5], [163, 6]]) {
    const pts = [];
    for (let x = -120; x <= 120; x += 3) pts.push(new THREE.Vector3(x, H - 6 + flowZ(x, y0 - (H - 6), 16), z));
    addLine(pts, y0);
  }
  const geo = BGU.mergeGeometries(geos, false);
  const U = { uT: { value: 0 }, uA: { value: 0 }, uGust: { value: 0 }, uSway: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, toneMapped: false,
    vertexShader: `attribute vec3 aLine; varying float vU; varying vec3 vL; uniform float uSway;
      float swayDx(float y) { float u = clamp((y + 10.0) / 160.0, 0.0, 1.0); return uSway * (1.5 * u * u - 0.5 * u * u * u); }
      void main() { vU = uv.x; vL = aLine; vec3 p = position;
        float w = exp(-(p.x * p.x + p.z * p.z) / (2.0 * 40.0 * 40.0)); p.x += swayDx(p.y) * w;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: `uniform float uT, uA, uGust; varying float vU; varying vec3 vL;
      void main() { float s = vU * 240.0 / (9.0 + 9.0 * vL.z) - uT * vL.x - vL.y * 7.0; float d = fract(s);
        float dash = smoothstep(0.0, 0.12, d) * (1.0 - smoothstep(0.5, 0.78, d));
        float edge = smoothstep(0.0, 0.1, vU) * (1.0 - smoothstep(0.86, 1.0, vU));
        float a = uA * edge * (0.18 + 0.82 * dash) * (0.4 + 0.35 * vL.z + 0.25 * uGust);
        gl_FragColor = vec4(vec3(0.93, 0.97, 1.0), a * 0.85); }`
  });
  const lines = new THREE.Mesh(geo, mat);
  // fora da passada de normais do GTAO (senão a oclusão escurece as fitas translúcidas)
  lines.onBeforeRender = (r, s, c, g, m) => g.setDrawRange(0, m.isMeshNormalMaterial ? 0 : Infinity); lines.frustumCulled = false; lines.renderOrder = 20; lines.castShadow = false; root.add(lines);

  /* ---------- setas de carga lateral (barlavento), 3D (haste + ponta), maiores no alto, com o perfil ligando as caudas ---------- */
  const rows = [10, 26, 42, 58, 74, 90, 106, 122, 138], ZA = 4, NA = rows.length;
  const shaftG = new THREE.CylinderGeometry(1, 1, 1, 10).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
  const headG = new THREE.ConeGeometry(1, 1, 14).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
  const am = new THREE.MeshStandardMaterial({ color: Lo.COL.load, emissive: Lo.COL.load, emissiveIntensity: 0.55, roughness: 0.5, transparent: true });
  const shaft = new THREE.InstancedMesh(shaftG, am, NA), head = new THREE.InstancedMesh(headG, am, NA), prof = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 6).translate(0, 0.5, 0), am, NA + 1);
  for (const m of [shaft, head, prof]) { m.frustumCulled = false; m.castShadow = false; m.renderOrder = 21; root.add(m); }
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), Sc = new THREE.Vector3(), Yv = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3();
  const face = -(Lo.TOWER.x1 + Lo.TOWER.facadeOff) - 0.35, tails = rows.map(() => new THREE.Vector3());
  return {
    update(t, S) {
      const a = S.wind.a, gust = S.wind.gust;
      lines.visible = a > 0.005; shaft.visible = head.visible = prof.visible = a > 0.005;
      if (!lines.visible) return;
      U.uT.value = t; U.uA.value = a; U.uGust.value = gust; U.uSway.value = S.sway.top;
      am.opacity = Math.min(1, a * 1.4);
      rows.forEach((y, i) => {
        const h = y / Lo.TOWER.crown, grow = Math.min(1, Math.max(0, a * 1.6 - h * 0.35));   // crescem de baixo para cima
        const L = Math.max(0.01, (4 + 15 * Math.pow(h, 0.7)) * (0.82 + 0.18 * gust + 0.05 * Math.sin(t * 3.1 + y * 0.3)) * grow);
        const r = 0.5 + 0.3 * h, hl = Math.min(L * 0.5, 2.6 + 1.2 * h), tip = face + St.swayDx(S, y);
        Q.identity();
        M.compose(P.set(tip - L, y, ZA), Q, Sc.set(Math.max(0.001, L - hl), r, r)); shaft.setMatrixAt(i, M);
        M.compose(P.set(tip - hl, y, ZA), Q, Sc.set(Math.max(0.001, hl), r * 2.3, r * 2.3)); head.setMatrixAt(i, M);
        tails[i].set(tip - L, y, ZA);
      });
      // perfil: linha fina ligando as caudas (da base da fachada até o topo)
      const pts = [new THREE.Vector3(face + St.swayDx(S, 0), 0, ZA), ...tails, new THREE.Vector3(tails[NA - 1].x, Lo.TOWER.roof, ZA)];
      for (let i = 0; i < NA + 1; i++) {
        D.subVectors(pts[i + 1], pts[i]); const len = D.length();
        Q.setFromUnitVectors(Yv, D.normalize()); M.compose(pts[i], Q, Sc.set(0.16, len, 0.16)); prof.setMatrixAt(i, M);
      }
      prof.instanceMatrix.needsUpdate = true;
      shaft.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
    }
  };
}
