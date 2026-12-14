// STUB (dono: agente orbita). Fundo de estrelas + sol.
export function makeSpace(L, scene, o = {}) {
  const { THREE } = L; scene.background = new THREE.Color('#02040a');
  const sun = new THREE.DirectionalLight('#fff6e8', 3); sun.position.set(50, 30, 40); scene.add(sun);
  scene.add(new THREE.AmbientLight('#203040', 0.15));
  return { sun, update() {} };
}
