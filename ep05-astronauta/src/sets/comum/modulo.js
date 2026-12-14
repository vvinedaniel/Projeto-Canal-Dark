// STUB (dono: agente banheiro). Interior de módulo da estação em corte.
export function makeModule(L, { length = 4, cut = true, window = false, seed = 1 } = {}) {
  const { THREE } = L; const root = new THREE.Group();
  const m = L.mat('#e4e6e3', { side: THREE.DoubleSide });
  const shell = L.cyl(2.1, 2.1, length, m, 0, 0, 0, 32, { openEnded: true }); shell.rotation.z = Math.PI / 2; root.add(shell);
  return { root, anchors: {} };
}
