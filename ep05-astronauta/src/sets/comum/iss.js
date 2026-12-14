// STUB (dono: agente orbita). Estação espacial genérica, em metros (~100 m de envergadura).
export function makeStation(L, o = {}) {
  const { THREE } = L; const root = new THREE.Group(); const w = L.mat('#dcdcd6'), sol = L.mat('#2b3a6b', { metalness: 0.5, roughness: 0.3 });
  root.add(L.box(100, 2, 2, w)); for (const x of [-40, -30, 30, 40]) { root.add(L.box(8, 0.2, 34, sol, x, 0, 0)); }
  const mod = L.cyl(2.1, 2.1, 40, w, 0, -4, 0); mod.rotation.z = Math.PI / 2; root.add(mod);
  const cargo = new THREE.Object3D(); cargo.position.set(0, -8, 0); root.add(cargo);
  return { root, ports: { cargo } };
}
