// sondagem/truck.js — caminhão de carroceria (toco) da equipe de sondagem: cabine com vidro, para-choque, faróis,
// tanque, escapamento, 2 eixos (traseiro com rodado duplo), carroceria de madeira com guardas, e a carga fixa:
// feixe de hastes no rack, tanque de água (IBC com gaiola) para a lavagem, caixa de ferramentas, tambores de lona.
// Local: frente para +x, chão em y = 0, centro do chassi na origem. set(dist) gira as rodas.
export function makeTruck(ctx, K, M) {
  const { L, THREE } = ctx, PI = Math.PI;
  const root = new THREE.Group();
  const s = new THREE.Group();
  // chassi
  [-0.45, 0.45].forEach((z) => s.add(L.box(7.0, 0.22, 0.14, M.dark, -0.1, 0.78, z)));
  for (let i = 0; i < 6; i++) s.add(L.box(0.1, 0.16, 0.9, M.dark, -3.2 + i * 1.2, 0.78, 0));
  // cabine (branca com faixa laranja)
  s.add(L.rbox(1.9, 1.75, 2.35, 0.16, M.cab, 2.55, 2.0, 0));
  s.add(L.rbox(0.85, 0.75, 2.3, 0.12, M.cab, 3.55, 1.33, 0));                       // capô curto
  s.add(L.box(1.92, 0.16, 2.37, M.orange, 2.55, 1.55, 0));                             // faixa da empresa
  s.add(L.box(0.05, 0.78, 2.05, M.glass, 3.5, 2.38, 0));                               // para-brisa
  [-1.18, 1.18].forEach((z) => s.add(L.box(1.0, 0.66, 0.04, M.glass, 2.75, 2.42, z))); // janelas
  [-1.18, 1.18].forEach((z) => s.add(L.box(0.04, 1.1, 0.03, M.dark, 2.15, 1.85, z)));  // vão da porta
  s.add(L.box(0.08, 0.42, 1.9, M.dark, 3.98, 1.3, 0));                                 // grade
  s.add(L.rbox(0.3, 0.32, 2.45, 0.05, M.dark, 4.05, 0.82, 0));                         // para-choque
  [-0.92, 0.92].forEach((z) => s.add(L.box(0.05, 0.17, 0.36, M.lamp, 4.0, 1.12, z))); // faróis
  [-1.23, 1.23].forEach((z) => { const m = L.box(0.06, 0.34, 0.2, M.dark, 3.35, 2.5, z * 1.07); s.add(m); }); // retrovisores
  s.add(L.rbox(1.3, 0.2, 2.2, 0.06, M.cab, 2.45, 3.0, 0));                              // teto
  s.add(L.box(0.5, 0.12, 1.4, M.orange, 2.4, 3.15, 0));                                 // giroflex
  s.add(L.cyl(0.07, 0.07, 1.55, M.galv, 1.45, 2.2, 1.05, 10));                          // escapamento
  s.add(L.rbox(0.9, 0.5, 0.5, 0.1, M.galv, 1.1, 0.92, -0.95));                          // tanque
  s.add(L.box(0.6, 0.45, 0.4, M.dark, 1.1, 0.92, 0.98));                                // bateria / caixa
  // para-lamas
  [-1.1, 1.1].forEach((z) => { s.add(L.box(1.25, 0.08, 0.5, M.dark, 3.0, 1.18, z)); s.add(L.box(1.8, 0.08, 0.6, M.dark, -2.6, 1.2, z)); });
  // carroceria de madeira
  const BX0 = -4.0, BX1 = 1.45, BW = 2.4, BY = 1.22;
  s.add(L.box(BX1 - BX0, 0.1, BW, M.wood, (BX0 + BX1) / 2, BY, 0));
  [-BW / 2, BW / 2].forEach((z) => { s.add(L.box(BX1 - BX0, 0.42, 0.06, M.wood, (BX0 + BX1) / 2, BY + 0.26, z)); for (let i = 0; i <= 5; i++) s.add(L.box(0.08, 0.5, 0.08, M.dark, BX0 + 0.05 + i * (BX1 - BX0 - 0.1) / 5, BY + 0.27, z)); });
  s.add(L.box(0.06, 0.42, BW, M.wood, BX0, BY + 0.26, 0));
  s.add(L.box(0.08, 1.4, BW, M.dark, BX1, BY + 0.75, 0));                               // grade de proteção da cabine
  for (let i = 0; i < 5; i++) s.add(L.box(0.06, 0.05, BW, M.dark, BX1 + 0.02, BY + 0.2 + i * 0.3, 0));
  // carga fixa: rack com hastes (feixe), tanque IBC, caixa de ferramentas, tambor
  const rodsG = new THREE.Group();
  for (let i = 0; i < 14; i++) { const r = L.cyl(0.035, 0.035, 3.2, M.galv, 0, 0, 0, 8); r.rotation.z = PI / 2; r.position.set(-2.0, BY + 0.14 + 0.07 * Math.floor(i / 7), 0.55 + 0.07 * (i % 7)); rodsG.add(r); }
  [-3.3, -0.7].forEach((x) => rodsG.add(L.box(0.08, 0.3, 0.7, M.dark, x, BY + 0.15, 0.75)));
  s.add(rodsG);
  // IBC de 1000 L
  s.add(L.rbox(1.0, 0.95, 1.0, 0.08, M.ibc, -3.3, BY + 0.6, -0.55));
  { const cg = new THREE.Group(); for (let i = 0; i < 4; i++) { cg.add(L.box(1.04, 0.025, 0.025, M.galv, 0, BY + 0.18 + i * 0.3, -0.03)); cg.add(L.box(1.04, 0.025, 0.025, M.galv, 0, BY + 0.18 + i * 0.3, -1.07)); cg.add(L.box(0.025, 0.025, 1.04, M.galv, -0.52, BY + 0.18 + i * 0.3, -0.55)); cg.add(L.box(0.025, 0.025, 1.04, M.galv, 0.52, BY + 0.18 + i * 0.3, -0.55)); }
    cg.position.x = -3.3; s.add(cg); }
  s.add(L.box(1.1, 0.12, 1.1, M.dark, -3.3, BY + 0.1, -0.55));
  s.add(L.rbox(0.9, 0.5, 0.45, 0.04, M.red, -1.6, BY + 0.3, -0.75));                       // caixa de ferramentas
  s.add(L.cyl(0.29, 0.29, 0.85, M.blue, -0.6, BY + 0.48, -0.65, 18));                      // tambor (bentonita/água)
  root.add(K.bake(s));
  // rodas
  const tyre = new THREE.CylinderGeometry(0.5, 0.5, 0.34, 22); tyre.rotateX(PI / 2);
  const hub = new THREE.CylinderGeometry(0.25, 0.25, 0.36, 12); hub.rotateX(PI / 2);
  const nut = new THREE.CylinderGeometry(0.1, 0.1, 0.38, 6); nut.rotateX(PI / 2);
  // rodas: 3 InstancedMesh (pneus — 6 com o rodado duplo —, cubos, porcas) em vez de 14 malhas
  const WP = [[3.0, 1.03], [3.0, -1.03], [-2.6, 1.03], [-2.6, -1.03]];
  const iTy = new THREE.InstancedMesh(tyre, M.rubber, 6), iHub = new THREE.InstancedMesh(hub, M.rim, 4), iNut = new THREE.InstancedMesh(nut, M.dark, 4);
  [iTy, iHub, iNut].forEach((m) => { m.castShadow = m.receiveShadow = true; root.add(m); });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), P = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  function setWheels(a) {
    q.setFromAxisAngle(Z, a); let t = 0;
    WP.forEach(([x, z], i) => {
      m4.compose(P.set(x, 0.5, z), q, one); iTy.setMatrixAt(t++, m4);
      if (x < 0) { m4.compose(P.set(x, 0.5, z - Math.sign(z) * 0.36), q, one); iTy.setMatrixAt(t++, m4); }
      m4.compose(P.set(x, 0.5, z + Math.sign(z) * 0.01), q, one); iHub.setMatrixAt(i, m4);
      m4.compose(P.set(x, 0.5, z + Math.sign(z) * 0.02), q, one); iNut.setMatrixAt(i, m4);
    });
    [iTy, iHub, iNut].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
  }
  setWheels(0);
  L.shadows(root);
  const R = 0.5;
  return {
    root, BED: { x0: BX0, x1: BX1, y: BY + 0.05, w: BW },
    /** carga removível: pontos (locais) onde ficam os feixes do tripé e o cabrestante antes de descarregar */
    slots: { tripod1: new THREE.Vector3(-1.6, BY + 0.25, 0.15), tripod2: new THREE.Vector3(-1.6, BY + 0.55, 0.15), winch: new THREE.Vector3(0.6, BY + 0.05, 0.6), boxes: new THREE.Vector3(-2.6, BY + 0.05, 0.3) },
    set(dist) { setWheels(-dist / R); }
  };
}
