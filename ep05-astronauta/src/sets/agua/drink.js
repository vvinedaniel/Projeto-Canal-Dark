// "Água de beber": a bolsa enche no dispensador; o astronauta (roupa de bordo, peça comum do agente apollo) estica o
// braço, pega a bolsa, aperta — uma bolha d'água sai pelo canudo e flutua, tremendo; ele abre a boca, avança a cabeça e
// a ABOCANHA (gulp), depois sorri satisfeito. Pose por astro.pose() com POSES/mixPose; âncoras gripR e mouth.
import { POSES, mixPose } from '../comum/astronauta.js';

export function buildDrink(L, K, Mt, root, astro, P, T) {
  const { THREE } = L, PI = Math.PI, { sstep, prog, clamp01, lerp, ease } = L;
  const A = astro.root; root.add(A);
  const BASE = new THREE.Vector3(1.68, 1.02, 0.36), YAW = -0.62; // origem = pelve
  const AN = astro.anchors || {};

  /* ---------- bolsa de bebida (laminado transparente, água dentro, canudo com presilha) ---------- */
  const bag = new THREE.Group(); root.add(bag);
  const film = L.glass('#eef6fa', 0.3, { side: THREE.DoubleSide, roughness: 0.15 });
  const shell = L.rbox(0.11, 0.16, 0.04, 0.018, film, 0, 0, 0); shell.renderOrder = 7; bag.add(shell);
  const wM = L.water('#39b6ec', 0.85);
  const wat = L.rbox(0.094, 0.14, 0.026, 0.012, wM, 0, 0, 0); bag.add(wat);
  bag.add(L.box(0.112, 0.016, 0.042, K.M('#e9e6dc', { roughness: 0.6 }), 0, 0.085, 0)); // solda superior
  const lab = K.sticker(0.06, 0.035, 21); lab.position.set(0, -0.025, 0.021); bag.add(lab);
  bag.add(L.cyl(0.0055, 0.0055, 0.1, L.glass('#ffffff', 0.55), 0, 0.14, 0, 10)); // canudo
  bag.add(L.box(0.028, 0.013, 0.016, K.M('#2f6fbf', { roughness: 0.4 }), 0, 0.12, 0)); // presilha
  const TIP = new THREE.Vector3(0, 0.19, 0);
  // bolha d'água flutuante (com reflexo)
  const bub = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), L.water('#5cc8f2', 0.72, { roughness: 0.04 })); bub.renderOrder = 8; root.add(bub);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), L.mat('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1.4 })); hl.position.set(-0.4, 0.42, 0.7); bub.add(hl);

  // tempos
  const tFill0 = T.puri + 0.85, tFill1 = T.volta + 0.1, tReach = T.volta - 0.15, tTake0 = T.volta + 0.2, tTake1 = T.volta + 0.6;
  const tSq = T.volta + 0.7, tB0 = T.volta + 0.8, tGulp = T.beber + 0.1, tEnd = T.b13;
  const nozzle = new THREE.Vector3(P.DP.x, 0.97, P.DP.z + 0.05);
  const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _m = new THREE.Vector3(), _d = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0);

  // poses: boiando → estica o braço → segura na frente do peito (bolsa perto da boca) → abocanha → satisfeito
  const HOLD = { ...POSES.float, waist: [0.1, 0.1, 0], chest: [0.06, 0.08, 0], shoulderR: [-0.95, 0.5, -0.05], elbowR: 1.95, wristR: [0.15, 0.6, 0], gripR: 0.6,
    shoulderL: [-0.6, 0.1, 0.5], elbowL: 1.0, gripL: 0.35 };
  const REACH = { ...POSES.reach, shoulderR: [-1.25, 0.15, -0.25], elbowR: 0.2 };
  function poseAt(t) {
    const kR = sstep(tReach, tTake0, t), kH = sstep(tTake0 + 0.05, tTake1 + 0.05, t);
    let p = mixPose(POSES.float, REACH, kR * (1 - kH)); p = mixPose(p, HOLD, kH);
    const sq = L.pulse(t, tSq, tB0 + 0.25, 0.1, 0.15); p.gripR = 0.6 + 0.35 * sq;
    // abocanhar: abre a boca enquanto a bolha chega, avança a cabeça, fecha
    const op = sstep(tB0 + 0.1, tGulp - 0.1, t) * (1 - sstep(tGulp - 0.02, tGulp + 0.06, t));
    const lunge = Math.max(0, Math.sin(PI * clamp01((t - (tGulp - 0.22)) / 0.5)));
    p.neck = [(p.neck?.[0] ?? 0) + 0.25 * lunge, 0, 0]; p.head = [(p.head?.[0] ?? 0) + 0.2 * lunge - 0.08 * op, 0.05, 0];
    const happy = sstep(tGulp + 0.1, tGulp + 0.35, t), cheek = L.pulse(t, tGulp, tGulp + 0.5, 0.05, 0.3);
    p.face = { open: op * 0.9, brow: 0.6 * op + 0.5 * happy, smile: 0.1 + 0.85 * happy - 0.2 * op, lookY: -0.25 * kH * (1 - happy), lookX: 0,
      blink: L.pulse(t, tGulp + 0.02, tGulp + 0.16, 0.04, 0.05), blush: 0.4 * cheek };
    return { p, lunge };
  }

  return {
    update(t, ui) {
      const { p, lunge } = poseAt(t);
      A.position.set(BASE.x - 0.05 * lunge, BASE.y + 0.03 * Math.sin(t * 1.3), BASE.z + 0.05 * lunge);
      A.rotation.set(0.05 * lunge + 0.02 * Math.sin(t * 0.9), YAW + 0.04 * Math.sin(t * 0.7), 0.015 * Math.sin(t * 1.1));
      if (astro.pose) astro.pose(p);
      A.updateMatrixWorld(true);
      // bolsa: presa no bico → enche → vai para a mão
      const sq = L.pulse(t, tSq, tB0 + 0.25, 0.1, 0.15);
      const fill = 0.08 + 0.88 * sstep(tFill0, tFill1, t) - 0.15 * sstep(tSq, tB0 + 0.3, t);
      wat.scale.set(1 - 0.06 * sq, Math.max(0.05, fill), 1 - 0.3 * sq); wat.position.y = -0.07 * (1 - fill);
      shell.scale.set(1 - 0.05 * sq, 1, 0.7 + 0.3 * fill - 0.25 * sq);
      _p.copy(nozzle); _p.y -= 0.2;
      const k = ease.io(prog(t, tTake0, tTake1));
      if (AN.gripR) AN.gripR.getWorldPosition(_q); else _q.set(BASE.x - 0.2, BASE.y + 0.35, BASE.z + 0.2);
      _m.lerpVectors(_p, _q, k);
      bag.position.copy(_m);
      // orientação: canudo para cima no bico; na mão, canudo apontando para a boca
      if (AN.mouth) AN.mouth.getWorldPosition(_d.position); else _d.position.set(BASE.x - 0.1, BASE.y + 0.68, BASE.z + 0.1);
      const toMouth = _d.position.clone().sub(_q).normalize();
      const dir = up.clone().lerp(toMouth.lerp(up, 0.45), k).normalize();
      bag.quaternion.setFromUnitVectors(up, dir); bag.rotateY(lerp(0, YAW + 0.5, k));
      bag.updateMatrixWorld(true);
      // bolha: sai do canudo, cresce, flutua tremendo até a boca e some (abocanhada)
      const born = sstep(tB0, tB0 + 0.22, t), gone = sstep(tGulp - 0.03, tGulp + 0.05, t);
      const r = 0.042 * born * (1 - gone);
      bub.visible = r > 0.001;
      const tip = TIP.clone().applyMatrix4(bag.matrixWorld), mouth = _d.position.clone();
      if (bub.visible) {
        const u = ease.io(prog(t, tB0 + 0.12, tGulp));
        bub.position.lerpVectors(tip, mouth, u); bub.position.y += Math.sin(PI * u) * 0.03 + 0.02 * born * (1 - u);
        const wob = 0.16 * Math.sin(t * 19) + 0.06 * Math.sin(t * 31);
        bub.scale.set(r * (1 + wob), r * (1 - wob * 0.8), r * (1 + wob * 0.3));
      }
      ui.label('beber', 'Água de beber', [bag.position.x, bag.position.y + 0.08, bag.position.z], L.pulse(t, T.volta + 0.05, T.b12 + 0.1, 0.25, 0.25), { stem: 50, cls: 'good', dx: -90 });
    }
  };
}
