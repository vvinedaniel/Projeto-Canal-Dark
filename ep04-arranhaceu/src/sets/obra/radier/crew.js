// radier/crew — operários instanciados (todas as pessoas do módulo em 7 draw calls): capacete, colete laranja com
// faixa refletiva, camisa, calça, botas. Poses: 'stand', 'bend' (amarrando barra), 'crouch', 'vibr' (vibrador),
// 'pull' (puxando manta), 'guide' (guiando o mangote). Tudo função de (lista de pedidos, t).
export function makeCrew(L, Mt, parent, N = 10) {
  const { THREE } = L;
  const mats = {
    pants: Mt.rubber('#2c3a52', { scale: 0.6 }), boots: Mt.rubber('#2a2018'), vest: Mt.paint('#ff7a1c', { m: { metalness: 0.05, roughness: 0.7 } }),
    stripe: Mt.paint('#e9eef2', { m: { metalness: 0.4, roughness: 0.3 } }), shirt: Mt.rubber('#4a6d8c', { scale: 0.6 }),
    skin: Mt.rubber('#b07a58'), helmet: Mt.paint('#f4f4ee', { m: { metalness: 0.05, roughness: 0.35 } })
  };
  const G = (g, x, y, z) => { g.translate(x, y, z); return g; };
  const merge = (a) => L.BGU.mergeGeometries(a.map((g) => (g.index ? g.toNonIndexed() : g)));
  // geometrias no referencial de cada articulação (y para cima, +z para a frente)
  const legs = merge([G(new THREE.BoxGeometry(0.16, 0.82, 0.19), -0.1, -0.41, 0), G(new THREE.BoxGeometry(0.16, 0.82, 0.19), 0.1, -0.41, 0), G(new THREE.BoxGeometry(0.4, 0.16, 0.22), 0, -0.02, 0)]);
  const boots = merge([G(new THREE.BoxGeometry(0.17, 0.12, 0.3), -0.1, -0.87, 0.04), G(new THREE.BoxGeometry(0.17, 0.12, 0.3), 0.1, -0.87, 0.04)]);
  const vest = merge([G(new THREE.BoxGeometry(0.44, 0.56, 0.27), 0, 0.3, 0)]);
  const stripe = merge([G(new THREE.BoxGeometry(0.45, 0.05, 0.28), 0, 0.2, 0), G(new THREE.BoxGeometry(0.45, 0.05, 0.28), 0, 0.38, 0)]);
  const arm = merge([G(new THREE.BoxGeometry(0.11, 0.56, 0.12), 0, -0.28, 0), G(new THREE.BoxGeometry(0.09, 0.1, 0.1), 0, -0.6, 0)]);
  const head = merge([G(new THREE.SphereGeometry(0.115, 10, 8), 0, 0.14, 0), G(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 6), 0, 0.03, 0)]);
  const helmet = merge([G(new THREE.SphereGeometry(0.14, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), 0, 0.17, 0), G(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 12), 0, 0.17, 0.02)]);
  const mk = (geo, m, n) => { const im = new THREE.InstancedMesh(geo, m, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; parent.add(im); return im; };
  const P = { legs: mk(legs, mats.pants, N), boots: mk(boots, mats.boots, N), vest: mk(vest, mats.vest, N), stripe: mk(stripe, mats.stripe, N),
    arms: mk(arm, mats.shirt, 2 * N), head: mk(head, mats.skin, N), helmet: mk(helmet, mats.helmet, N) };
  // esqueleto (sem malhas) reaproveitado para calcular as matrizes
  const root = new THREE.Object3D(), hips = new THREE.Object3D(), torso = new THREE.Object3D(), neck = new THREE.Object3D(), aL = new THREE.Object3D(), aR = new THREE.Object3D();
  root.add(hips); hips.add(torso); torso.add(neck, aL, aR); neck.position.y = 0.6; aL.position.set(-0.28, 0.54, 0); aR.position.set(0.28, 0.54, 0);
  const Z = new THREE.Matrix4().makeScale(0, 0, 0);
  const POSE = {
    stand: { leg: 1, lean: 0.02, arm: 0.12 }, bend: { leg: 0.92, lean: 1.15, arm: -0.95 }, crouch: { leg: 0.56, lean: 0.45, arm: 0.7 },
    vibr: { leg: 0.94, lean: 0.4, arm: 0.75 }, pull: { leg: 0.9, lean: -0.25, arm: 1.25 }, guide: { leg: 1, lean: 0.1, arm: 1.9 }
  };
  /** list: [{ x, y, z, h (rumo, rad: 0 = olha para +z), pose, ph }] */
  function update(list, t) {
    for (let i = 0; i < N; i++) {
      const w = list[i];
      if (!w) { for (const k in P) { P[k].setMatrixAt(i, Z); if (k === 'arms') P[k].setMatrixAt(N + i, Z); } continue; }
      const q = POSE[w.pose] || POSE.stand, ph = (w.ph ?? i * 1.7) + t * (w.pose === 'vibr' ? 9 : 2.2);
      const wob = Math.sin(ph) * (w.pose === 'stand' ? 0.04 : 0.12);
      root.position.set(w.x, w.y, w.z); root.rotation.set(0, w.h ?? 0, 0);
      hips.position.y = 0.92 * q.leg; hips.scale.set(1, 1, 1);
      torso.rotation.x = q.lean + wob * 0.5;
      aL.rotation.x = -(q.arm + wob); aR.rotation.x = -(q.arm - wob); if (q.arm < 0) { aL.rotation.x = -q.lean * 0.95 - 0.3 + wob; aR.rotation.x = -q.lean * 0.95 - 0.3 - wob; }
      aL.rotation.z = 0.08; aR.rotation.z = -0.08;
      root.updateMatrixWorld(true);
      // pernas: escala vertical pela flexão (agachado)
      const lm = hips.matrixWorld.clone().multiply(new THREE.Matrix4().makeScale(1, q.leg, 1));
      P.legs.setMatrixAt(i, lm); P.boots.setMatrixAt(i, lm);
      P.vest.setMatrixAt(i, torso.matrixWorld); P.stripe.setMatrixAt(i, torso.matrixWorld);
      P.arms.setMatrixAt(i, aL.matrixWorld); P.arms.setMatrixAt(N + i, aR.matrixWorld);
      P.head.setMatrixAt(i, neck.matrixWorld); P.helmet.setMatrixAt(i, neck.matrixWorld);
    }
    for (const k in P) P[k].instanceMatrix.needsUpdate = true;
  }
  update([], 0);
  return { update, meshes: Object.values(P), set visible(v) { for (const k in P) P[k].visible = v; } };
}
