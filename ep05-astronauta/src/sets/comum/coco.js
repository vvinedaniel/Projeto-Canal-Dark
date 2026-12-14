// STUB (dono: agente banheiro). Cocô estilizado: espiral de 3 gomos, marrom, sem rosto. ~0,12 m de altura com size 1.
export function makePoop(L, { size = 1, seed = 1 } = {}) {
  const { THREE } = L; const g = new THREE.Group(); const m = L.mat('#6b4226', { roughness: 0.45 });
  [[0.05, 0], [0.038, 0.035], [0.024, 0.065]].forEach(([r, y]) => g.add(L.sph(r, m, 0, y - 0.03, 0)));
  g.scale.setScalar(size); return g;
}
