// GUINDASTE DE ESTEIRA (lança treliçada) que iça a gaiola: material rodante com sapatas, superestrutura giratória com
// cabine, casa de máquinas, contrapesos empilhados, cavalete (gantry) com tirantes, LANÇA TRELIÇADA (banzos e
// diagonais) com cabeça de roldanas, cabo de levantamento da lança, cabo de içamento e moitão com gancho.
// Referencial local: chão y = 0, centro de giro na origem, lança apontando para +z (local).
export function makeCrane(L, Mt, P, world) {
  const { THREE } = L, PI = Math.PI;
  const red = Mt.paint('#c9472b'), yel = Mt.paint('#f0b323'), dark = Mt.paint('#2a2c30', { color: 0.1 }), steel = Mt.steel('#7a8088');
  const glass = new THREE.MeshStandardMaterial({ color: '#1a252e', metalness: 0.6, roughness: 0.12 });
  const rope = new THREE.MeshStandardMaterial({ color: '#2a2b2d', metalness: 0.7, roughness: 0.45 });
  const shoeM = Mt.steel('#3a3d42', { m: { roughness: 0.6 } });
  const LB = 42, FOOT = [0, 2.6, 2.0];
  const root = new THREE.Group(); root.name = 'guindaste';
  const tr = P.tracks({ len: 7.2, gauge: 4.4, R: 0.55, shoeW: 0.95, mat: shoeM, rollerMat: steel, frameMat: dark });
  tr.group.rotation.y = -PI / 2; root.add(tr.group);
  const cb = new THREE.Group(); cb.add(L.rbox(2.8, 0.8, 4.2, 0.1, dark, 0, 1.15, 0)); cb.add(L.cyl(1.5, 1.5, 0.22, steel, 0, 1.65, 0, 32)); root.add(P.bake(cb));
  const upper = new THREE.Group(); upper.position.y = 1.76; root.add(upper);
  const us = new THREE.Group();
  us.add(L.rbox(3.6, 0.55, 7.4, 0.1, red, 0, 0.28, -0.9));
  for (let i = 0; i < 5; i++) us.add(L.rbox(3.8, 0.42, 1.5, 0.08, i % 2 ? dark : Mt.paint('#3b3e44'), 0, 0.8 + i * 0.44, -4.2));   // contrapesos
  us.add(L.rbox(2.2, 1.9, 3.6, 0.16, red, 0.6, 1.5, -1.3));
  for (let i = 0; i < 8; i++) us.add(L.box(0.04, 1.1, 0.1, dark, 1.71, 1.5, -2.7 + i * 0.36));
  const cab = new THREE.Group(); cab.position.set(-1.3, 0.55, 1.6);
  cab.add(L.rbox(1.1, 2.0, 1.8, 0.08, red, 0, 1.0, 0));
  cab.add(L.box(0.95, 1.2, 0.03, glass, 0, 1.25, 0.91), L.box(0.03, 1.1, 1.4, glass, -0.56, 1.25, 0), L.box(0.03, 1.1, 1.4, glass, 0.56, 1.25, 0));
  us.add(cab);
  // cavalete (gantry) e guinchos
  [-1.1, 1.1].forEach((x) => [[x, 0.55, -3.5], [x, 0.55, -0.3]].forEach((a, i) => { const r = P.rod(yel, i ? 0.12 : 0.15, 10); P.placeRod(r, new THREE.Vector3(...a), new THREE.Vector3(x * 0.6, 5.9, -1.65)); us.add(r); }));
  us.add(L.cyl(0.25, 0.25, 2.6, steel, 0, 5.9, -1.65, 12).rotateZ(PI / 2));
  [0.2, -0.5].forEach((z) => us.add(L.cyl(0.45, 0.45, 1.6, dark, 0, 1.25, z, 18).rotateZ(PI / 2)));
  [-1.0, 1.0].forEach((x) => us.add(L.box(0.3, 1.0, 0.8, red, x, 2.4, FOOT[2])));
  upper.add(P.bake(us));
  // lança treliçada
  const boom = new THREE.Group(); boom.position.set(...FOOT); upper.add(boom);
  const lat = new THREE.Mesh(P.lattice(LB, 1.5, 1.5, 18, 0.07, 0.035, 0.55), yel); lat.castShadow = true; lat.receiveShadow = true; boom.add(lat);
  const bh = new THREE.Group();
  bh.add(L.box(1.0, 1.3, 1.0, yel, 0, LB + 0.2, 0.25));
  [-0.25, 0.25].forEach((x) => bh.add(L.cyl(0.6, 0.6, 0.12, steel, x, LB + 0.5, 0.85, 22).rotateZ(PI / 2)));
  bh.add(L.cyl(0.07, 0.07, 0.7, dark, 0, LB + 0.5, 0.85, 8).rotateZ(PI / 2));
  bh.add(L.box(1.7, 0.4, 0.8, yel, 0, 0.0, 0)); // pé da lança
  boom.add(P.bake(bh));
  // moitão + gancho (no mundo)
  const hook = new THREE.Group(); world.add(hook);
  const hk = new THREE.Group();
  hk.add(L.rbox(0.9, 1.1, 0.45, 0.08, Mt.paint('#f0b323'), 0, 0, 0));
  [-0.18, 0.18].forEach((z) => hk.add(L.box(0.92, 0.12, 0.04, Mt.paint('#141414'), 0, -0.2, z * 1.3)));
  hk.add(L.cyl(0.08, 0.08, 0.5, steel, 0, -0.75, 0, 10));
  hk.add(L.torus(0.22, 0.07, steel, 0, -1.15, 0).rotateY(PI / 2));
  hook.add(P.bake(hk));
  L.shadows(root); L.shadows(hook);
  const ropes = [P.rod(rope, 0.035, 6), P.rod(rope, 0.035, 6)]; ropes.forEach((r) => world.add(r));
  const pend = [P.rod(steel, 0.04, 6), P.rod(steel, 0.04, 6)]; pend.forEach((r) => upper.add(r));
  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _t = new THREE.Vector3();

  /** posiciona o guindaste; o gancho fica sob a cabeça da lança, em hookY (mundo).
      o: { x, y, z, yaw?, travel, target: [x, z] (para onde a lança aponta), hookY } */
  function set(o) {
    root.position.set(o.x, o.y, o.z); root.rotation.set(o.pitch ?? 0, o.yaw ?? 0, 0, 'YXZ');
    tr.set(o.travel ?? 0, o.travelR ?? o.travel ?? 0);
    const dx = o.target[0] - o.x, dz = o.target[1] - o.z;
    upper.rotation.y = Math.atan2(dx, dz) - (o.yaw ?? 0);
    const rH = Math.max(4, Math.hypot(dx, dz) - FOOT[2] - 0.85), th = Math.acos(Math.min(0.97, rH / LB));
    boom.rotation.x = PI / 2 - th;
    root.updateMatrixWorld(true);
    _t.set(0, LB + 0.5, 0.85).applyMatrix4(boom.matrixWorld);                // roldana da ponta (mundo)
    const hy = Math.min(o.hookY, _t.y - 2.5);
    hook.position.set(_t.x, hy, _t.z); hook.rotation.y = upper.rotation.y + (o.yaw ?? 0);
    _a.set(_t.x - 0.12, _t.y, _t.z); _b.set(_t.x - 0.12, hy + 0.5, _t.z); P.placeRod(ropes[0], _b, _a);
    _a.set(_t.x + 0.12, _t.y, _t.z); _b.set(_t.x + 0.12, hy + 0.5, _t.z); P.placeRod(ropes[1], _b, _a);
    // tirantes do cavalete à ponta da lança
    [-0.6, 0.6].forEach((x, i) => { _a.set(x, 5.9, -1.65); _b.set(x * 0.5, LB, 0).applyEuler(boom.rotation).add(boom.position); P.placeRod(pend[i], _a, _b); });
    return { tip: _t.clone(), hook: hook.position };
  }
  function show(v) { root.visible = v; hook.visible = v; ropes.forEach((r) => (r.visible = v && r.visible)); }
  return { root, hook, set, show, LB };
}
