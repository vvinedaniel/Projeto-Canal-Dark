// CAMINHÃO BETONEIRA: cabine com vidros, chassi, 4 eixos (rodas duplas atrás), TAMBOR inclinado com faixas e aletas
// girando, funil de carga, bica (calha) basculante na traseira, tanque d'água, escada. Concreto escorrendo pela bica.
// Referencial local: chão y = 0, FRENTE = +z, traseira em z = REAR (negativo).
export function makeMixer(L, Mt, P) {
  const { THREE } = L, PI = Math.PI;
  const white = Mt.paint('#e9e6df'), orange = Mt.paint('#e2662a'), dark = Mt.paint('#25282c', { color: 0.1 }), steel = Mt.steel('#8a9098');
  const glass = new THREE.MeshStandardMaterial({ color: '#1a252e', metalness: 0.6, roughness: 0.12 });
  const rubber = Mt.rubber(), conc = Mt.wetConcrete('#8b877e');
  const root = new THREE.Group(); root.name = 'betoneira';
  const s = new THREE.Group();
  s.add(L.box(0.95, 0.3, 8.6, dark, 0, 0.95, -0.6));                      // longarinas
  s.add(L.rbox(2.45, 1.8, 1.9, 0.14, white, 0, 2.05, 2.7));                // cabine
  s.add(L.rbox(2.45, 0.8, 0.9, 0.1, white, 0, 1.3, 3.55));
  s.add(L.box(2.15, 0.8, 0.04, glass, 0, 2.4, 3.66)); [-1.235, 1.235].forEach((x) => s.add(L.box(0.03, 0.7, 1.0, glass, x, 2.45, 2.85)));
  s.add(L.box(1.9, 0.45, 0.06, dark, 0, 1.25, 4.02)); s.add(L.box(2.5, 0.3, 0.25, dark, 0, 0.75, 4.05));
  [-0.95, 0.95].forEach((x) => s.add(L.box(0.34, 0.16, 0.05, L.glow('#fff6d8', 1.0), x, 1.05, 4.04)));
  s.add(L.box(2.3, 0.08, 1.2, orange, 0, 3.0, 2.6));                          // faixa no teto
  s.add(L.cyl(0.35, 0.35, 1.4, steel, -0.9, 1.25, 0.9, 14).rotateX(PI / 2));  // tanque d'água
  s.add(L.box(2.5, 0.1, 6.0, dark, 0, 1.15, -2.0));                           // plataforma
  s.add(L.box(1.2, 1.6, 0.5, dark, 0, 1.9, 1.35));                            // pedestal dianteiro do tambor
  [-1, 1].forEach((x) => s.add(L.box(0.15, 2.3, 0.2, dark, x * 0.7, 2.3, -4.2)));  // pedestal traseiro
  // escada e plataforma traseira
  for (let i = 0; i < 6; i++) s.add(L.box(0.6, 0.04, 0.04, steel, 0.6, 1.0 + i * 0.38, -4.75));
  [0.3, 0.9].forEach((x) => s.add(L.box(0.04, 2.4, 0.04, steel, x, 2.1, -4.75)));
  // funil de carga e bica
  s.add(L.lathe([[0.15, 0], [0.55, 0.6]], Mt.steel('#9aa0a8', { m: { side: THREE.DoubleSide } }), 18).translateZ(-4.7).translateY(3.25));
  root.add(P.bake(s));
  // rodas (giram)
  const tyre = new THREE.CylinderGeometry(0.52, 0.52, 0.36, 20); tyre.rotateZ(PI / 2);
  const hub = new THREE.CylinderGeometry(0.25, 0.25, 0.38, 10); hub.rotateZ(PI / 2);
  const wheels = [];   // rodas instanciadas: 1 chamada para os pneus, 1 para os cubos
  [[3.0, 1], [1.7, 1], [-2.5, 2], [-3.8, 2]].forEach(([z, dual]) => [-1, 1].forEach((sx) => { wheels.push([sx * 1.02, z]); if (dual === 2) wheels.push([sx * (1.02 - 0.38), z]); }));
  const imTyre = new THREE.InstancedMesh(tyre, rubber, wheels.length), imHub = new THREE.InstancedMesh(hub, steel, wheels.length);
  [imTyre, imHub].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); });
  const _w = new THREE.Object3D();
  // tambor (gira em torno do próprio eixo inclinado)
  const drumPiv = new THREE.Group(); drumPiv.position.set(0, 2.55, -1.4); drumPiv.rotation.x = 0.2; root.add(drumPiv);
  const drum = new THREE.Group(); drumPiv.add(drum);
  { const dgp = new THREE.Group();
    const prof = [[0.35, -3.05], [0.9, -2.5], [1.22, -1.4], [1.25, 0.3], [1.05, 1.6], [0.55, 2.55], [0.3, 2.75]];
    const dg = L.lathe(prof, orange, 30); dg.rotation.x = -PI / 2; dgp.add(dg);
    for (let i = 0; i < 3; i++) dgp.add(L.torus(1.22 - (i === 2 ? 0.1 : 0), 0.035, white, 0, 0, -1.0 + i * 0.9));
    for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; const fin = L.box(0.08, 0.06, 2.4, white, Math.cos(a) * 1.22, Math.sin(a) * 1.22, -0.3); fin.rotation.z = a; dgp.add(fin); }
    dgp.add(L.torus(0.42, 0.06, dark, 0, 0, 2.5));
    drum.add(P.bake(dgp)); }
  // bica (calha) — gira para o lado
  const chute = new THREE.Group(); chute.position.set(0, 2.85, -4.95); root.add(chute);
  const cg = new THREE.Group();
  cg.add(L.lathe([[0.3, 0], [0.3, 2.6]], Mt.steel('#9aa0a8', { m: { side: THREE.DoubleSide } }), 12, -PI / 2, PI).rotateX(PI / 2));
  cg.add(L.box(0.05, 0.25, 2.6, steel, 0.3, 0.1, 1.3)); cg.add(L.box(0.05, 0.25, 2.6, steel, -0.3, 0.1, 1.3));
  chute.add(P.bake(cg)); const chuteIn = new THREE.Group(); chute.add(chuteIn);
  const chuteC = L.box(0.4, 0.06, 2.5, conc, 0, -0.18, 1.3); chuteIn.add(chuteC);
  // fio de concreto caindo da bica
  const stream = L.cyl(0.13, 0.17, 1, conc, 0, 0, 0, 10); stream.castShadow = false; root.add(stream);
  L.shadows(root); stream.castShadow = false;
  /** o: { x, y, z, yaw, pitch, dist (rodas), drum (rad), chuteYaw, chutePitch, flow (0..1), streamDrop (m) } */
  function set(o) {
    root.position.set(o.x, o.y, o.z); root.rotation.set(o.pitch ?? 0, o.yaw ?? 0, 0, 'YXZ');
    wheels.forEach(([x, z], i) => { _w.position.set(x, 0.52, z); _w.rotation.set((o.dist ?? 0) / 0.52, 0, 0); _w.updateMatrix(); imTyre.setMatrixAt(i, _w.matrix); _w.position.x += Math.sign(x) * 0.01; _w.updateMatrix(); imHub.setMatrixAt(i, _w.matrix); });
    imTyre.instanceMatrix.needsUpdate = imHub.instanceMatrix.needsUpdate = true;
    drum.rotation.z = o.drum ?? 0;
    chute.rotation.set(o.chutePitch ?? 0.45, PI + (o.chuteYaw ?? 0), 0, 'YXZ');
    const f = o.flow ?? 0; chuteC.visible = f > 0.02;
    root.updateMatrixWorld(true);
    // ponta da bica (local da raiz)
    const tip = new THREE.Vector3(0, -0.15, 2.6).applyEuler(chute.rotation).add(chute.position);
    const d = o.streamDrop ?? 1.2; stream.visible = f > 0.02;
    stream.position.set(tip.x, tip.y - d / 2, tip.z); stream.scale.set(f, d, f);
    return tip;
  }
  return { root, set };
}
