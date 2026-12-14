// STUB (dono: agente orbita). Nave de carga genérica.
export function makeCargo(L, o = {}) {
  const { THREE } = L; const root = new THREE.Group(); const m = L.mat('#cfcfc8');
  const body = L.cyl(1.5, 1.5, 6, m); root.add(body); const hold = new THREE.Object3D(); root.add(hold);
  return { root, hold, cutaway() {}, burn() {}, breakup() {} };
}
