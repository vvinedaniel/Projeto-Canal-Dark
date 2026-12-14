// STUB (dono: agente apollo). Astronauta articulado.
export function makeAstronaut(L, { outfit = 'iss', seed = 1 } = {}) {
  const { THREE } = L; const root = new THREE.Group(); const m = L.mat(outfit === 'apollo' ? '#e8e2d2' : '#2f4f7a'), skin = L.mat('#d8a882');
  root.add(L.box(0.38, 0.6, 0.22, m, 0, 1.25, 0)); root.add(L.sph(0.12, skin, 0, 1.68, 0));
  root.add(L.box(0.3, 0.8, 0.2, m, 0, 0.5, 0));
  return { root, joints: {}, pose() {} };
}
