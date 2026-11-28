// torre — didática: SETAS DE PESO (amarelas) descendo pela estrutura até o radier (S.weight), e o "raio-x" da estrutura
// (linhas luminosas em núcleo e pilares): verde (Lo.COL.good) em 89–93 s ("núcleo e pilares resistem"), ciano no plano
// final (S.xray). As linhas acompanham a oscilação pavimento a pavimento.

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ss = (a, b, x) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const pulse = (t, a, b, fi, fo) => ss(a, a + fi, t) * (1 - ss(b - fo, b, t));

export function buildDidactic(ctx, root, st) {
  const { THREE, Lo, L, St } = ctx, TW = Lo.TOWER, LY = Lo.levelY, D = new THREE.Object3D();

  /* ---------- setas de peso: nas faces da frente (z+) e da direita (x+), sobre as linhas da estrutura ---------- */
  const ag = L.arrow(4.2, { width: 1.3, headWidth: 3.0, headLen: 2.0, thick: 0.18 }).geometry.clone();
  ag.rotateZ(-Math.PI / 2); ag.translate(0, 4.2, 0);    // aponta para -y, ponta em y = 0
  const aMat = new THREE.MeshBasicMaterial({ color: Lo.COL.load, transparent: true, opacity: 1, toneMapped: false, depthWrite: false });
  const lines = [];
  const OFF = 16.6;
  for (const v of [-7.5, 0, 7.5]) { lines.push({ x: v, z: OFF, ry: 0 }); lines.push({ x: OFF, z: v, ry: Math.PI / 2 }); }
  const SP = 11, TOPY = 150, BOT = Lo.RAFT.top + 0.2, PER = Math.ceil((TOPY - BOT) / SP) + 1;
  const arrows = new THREE.InstancedMesh(ag, aMat, lines.length * PER); arrows.frustumCulled = false; arrows.renderOrder = 9; root.add(arrows);
  arrows.castShadow = false; arrows.receiveShadow = false;

  /* ---------- linhas do raio-x da estrutura (segmentos por pavimento) ---------- */
  const segs = [];   // [x, z, y0, y1, w, kind]  kind 0 = pilar, 1 = núcleo (vertical), 2 = anel do núcleo, 3 = anel externo (laje)
  for (let k = 1; k <= 40; k++) {
    const s = TW.colSize(k), y0 = LY(k - 1), y1 = LY(k);
    for (const [x, z] of st.colPts) { const [cx, cz] = st.colAt(x, z, s); segs.push([cx, cz, y0, y1, 0.22, 0]); }
  }
  for (let k = 1; k <= 41; k++) { const y0 = st.coreY(k - 1), y1 = st.coreY(k); for (const [x, z] of [[-6, -6], [6, -6], [6, 6], [-6, 6], [0, 6], [0, -6], [6, 0], [-6, 0]]) segs.push([x, z, y0, y1, 0.3, 1]); }
  for (const k of [-2, -1]) { const y0 = k === -2 ? -10 : -5, y1 = k === -2 ? -5 : 0; for (const [x, z] of [[-6, -6], [6, -6], [6, 6], [-6, 6]]) segs.push([x, z, y0, y1, 0.3, 1]); for (const [x, z] of st.colPts) { const [cx, cz] = st.colAt(x, z, 1.3); segs.push([cx, cz, y0, y1, 0.22, 0]); } }
  const rings = [];
  for (let k = 1; k <= 40; k++) rings.push([LY(k), 15, 3]);
  for (let k = 0; k <= 41; k++) rings.push([st.coreY(k), 6, 2]);
  const NS = segs.length, NR = rings.length * 4;
  const xMat = new THREE.MeshBasicMaterial({ color: Lo.COL.xray, transparent: true, opacity: 0.8, toneMapped: false, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  const xl = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), xMat, NS + NR); xl.frustumCulled = false; xl.renderOrder = 9; root.add(xl);
  xl.castShadow = false; xl.receiveShadow = false;
  const cA = new THREE.Color(Lo.COL.xray), cG = new THREE.Color(Lo.COL.good);

  return {
    update(t, S) {
      /* setas de peso */
      const w = Math.min(1, S.weight);
      arrows.visible = w > 0.01;
      if (arrows.visible) {
        const t0 = t < 60 ? 0.6 : 113.4, front = TOPY + 6 - (t - t0) * 48;   // frente das setas descendo do topo
        let n = 0;
        for (const ln of lines) for (let i = 0; i < PER; i++) {
          const y = TOPY - ((((t - t0) * 9 + i * SP) % (PER * SP)));
          if (y < BOT || y > TOPY + 2 || y < front) continue;
          const k = ss(BOT, BOT + 5, y) * ss(front, front + 6, y);
          D.position.set(ln.x, y, ln.z); D.rotation.set(0, ln.ry, 0); D.scale.setScalar(0.25 + 0.75 * k); D.updateMatrix(); arrows.setMatrixAt(n++, D.matrix);
        }
        arrows.count = n; aMat.opacity = w; arrows.instanceMatrix.needsUpdate = true;
      }
      /* raio-x / destaque */
      const good = pulse(t, 88.9, 93.4, 0.6, 0.6), xr = t > 112 ? clamp01(S.xray / 0.9) : 0, a = Math.max(good, xr);
      xl.visible = a > 0.01 && S.build.floors > 39.9;
      if (!xl.visible) return;
      xMat.color.copy(good >= xr ? cG : cA); xMat.opacity = (good >= xr ? 0.75 : 0.5) * a;
      let n = 0;
      for (const [x, z, y0, y1, wd, kind] of segs) {
        const ym = (y0 + y1) / 2, h = y1 - y0, dx = St.swayDx(S, ym), rot = St.swayRot(S, ym);
        D.position.set(x + dx, ym + x * rot, z); D.rotation.set(0, 0, rot); D.scale.set(kind === 1 ? wd * 1.1 : wd, h, kind === 1 ? wd * 1.1 : wd); D.updateMatrix(); xl.setMatrixAt(n++, D.matrix);
      }
      for (const [y, e, kind] of rings) {
        const dx = St.swayDx(S, y), rot = St.swayRot(S, y), th = kind === 2 ? 0.2 : 0.08;
        for (const [px, pz, sx, sz] of [[0, e, 2 * e, th], [0, -e, 2 * e, th], [e, 0, th, 2 * e], [-e, 0, th, 2 * e]]) {
          D.position.set(px + dx, y + px * rot, pz); D.rotation.set(0, 0, rot); D.scale.set(sx, th, sz); D.updateMatrix(); xl.setMatrixAt(n++, D.matrix);
        }
      }
      xl.count = n; xl.instanceMatrix.needsUpdate = true;
    }
  };
}
