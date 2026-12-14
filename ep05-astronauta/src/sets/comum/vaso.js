// STUB (dono: agente banheiro). Vaso a vácuo da estação.
export function makeToilet(L, o = {}) {
  const { THREE } = L; const root = new THREE.Group(); const m = L.mat('#c9ccd0');
  const seat = L.cyl(0.18, 0.2, 0.25, m, 0, 0.45, 0); root.add(seat);
  const canister = L.cyl(0.15, 0.15, 0.4, m, 0, 0.15, 0); root.add(canister);
  const funnel = L.cyl(0.05, 0.02, 0.12, L.mat('#f0b323'), 0.35, 0.6, 0); root.add(funnel);
  const parts = { fan: new THREE.Object3D(), funnel, hose: new THREE.Object3D(), seat, lid: new THREE.Object3D(), canister, bagSpot: new THREE.Object3D() };
  return { root, parts, setXray() {}, update() {} };
}
