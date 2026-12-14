// STUB (dono: agente orbita). Terra com atmosfera.
export function makeEarth(L, { radius = 6371e3 } = {}) {
  const { THREE } = L; const root = new THREE.Group();
  root.add(new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), L.mat('#1d4f8f', { roughness: 0.6 })));
  return { root, update() {} };
}
