// Cenário apollo (9,0–29,6 s · PH3–6): a cápsula de comando Apollo em corte, três astronautas de macacão de voo.
// PH3 o saco plástico chega flutuando, A pega e cola atrás do quadril com fita (de costas, nunca explícito);
// PH4 close nas mãos amassando o saco: a cápsula azul de germicida se rompe e mistura;
// PH5 o tempo passa (lente no relógio de pulso de C, setor de 45 min; luz das janelas girando); B disfarça na janela;
// PH6 um pedacinho escapa do saco, passa raspando por B (que se esquiva), C tenta pegar com um guardanapo e erra;
//     a câmera acompanha até ele tapar a lente (dissolve).
// update(t) é função pura de t: todas as poses vêm de quadros-chave; objetos presos às mãos são lidos depois da pose.
import { makeAstronaut, POSES, mixPose } from './comum/astronauta.js';
import { makePoop } from './comum/coco.js';
import { makeCapsule } from './apollo/capsule.js';
import { spaceBackdrop } from './comum/fundo.js';
import * as P from './apollo/props.js';

export function create(L, { PH, def }) {
  const { THREE } = L, { sstep, clamp01, lerp, ease, pulse } = L;
  const scene = new THREE.Scene();
  const rig = spaceBackdrop(L, scene, { studio: { size: 3, sunDir: [0.35, 0.85, 0.9], sun: 2.1, hemi: 0.45, rim: 0.6 }, earth: { dir: [-0.232, -0.066, -0.971], ang: 0.05 } });
  const SUN0 = rig.dir.clone();
  const cap = makeCapsule(L); scene.add(cap.root);
  // capacete branco de traje preso na parede esquerda (leitura imediata de "astronauta"; só neste cenário)
  { const h = new THREE.Group(), white = new THREE.MeshPhysicalMaterial({ color: '#f1f0ea', roughness: 0.35, clearcoat: 0.8 });
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 20), white); shell.scale.set(1, 1.08, 1.05); h.add(shell);
    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.152, 28, 16, -0.95, 1.9, 0.95, 0.95), new THREE.MeshPhysicalMaterial({ color: '#c99a3a', metalness: 1, roughness: 0.12 }));
    visor.scale.set(1.02, 1.1, 1.07); h.add(visor);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 10, 28), new THREE.MeshStandardMaterial({ color: '#8f969d', metalness: 0.9, roughness: 0.3 })); ring.rotation.x = Math.PI / 2; ring.position.y = -0.15; h.add(ring);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.012), new THREE.MeshStandardMaterial({ color: '#3a3d40', roughness: 0.9 })); strap.position.z = -0.16; h.add(strap);
    h.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const m = cap.wall(-97 * Math.PI / 180, 1.18, 0.17); h.applyMatrix4(m); h.rotateY(0.5); scene.add(h); }
  const lamp = new THREE.PointLight('#ffeacc', 1.3, 4.5, 1.6); lamp.position.set(0, 2.35, -0.25); scene.add(lamp);
  const fill = new THREE.PointLight('#9cc8ff', 0.6, 4, 1.8); fill.position.set(-1.0, 1.6, -0.3); scene.add(fill);

  /* ---------- astronautas ---------- */
  const A = makeAstronaut(L, { outfit: 'apollo', seed: 4, hair: '#2e2018' });   // o protagonista (flutua no meio)
  const B = makeAstronaut(L, { outfit: 'apollo', seed: 11 });  // assento da esquerda (disfarça na janela, se esquiva)
  const C = makeAstronaut(L, { outfit: 'apollo', seed: 9, hair: '#5a3a22' });   // assento da direita (lista, relógio, guardanapo)
  [A, B, C].forEach((a) => scene.add(a.root));
  const A0 = new THREE.Vector3(0.02, 1.24, -0.22);
  B.root.position.set(-0.66, 1.12, -0.3); B.root.rotation.set(-0.08, 0.18, 0);
  C.root.position.set(0.66, 1.12, -0.3); C.root.rotation.set(-0.08, -0.18, 0);

  /* ---------- objetos ---------- */
  const bag = P.makeBag(L); scene.add(bag.root);
  const tape = P.makeTape(L); A.anchors.hip.add(tape); tape.position.set(0, -0.02, -0.005); tape.rotation.x = -0.2;
  const napkin = P.makeNapkin(L); C.anchors.gripR.add(napkin.mesh); napkin.mesh.position.set(0, -0.03, 0.06); napkin.mesh.rotation.set(0.3, 0, 0.4);
  const check = P.makeChecklist(L); scene.add(check);
  const watch = P.makeWristwatch(L); C.joints.wristL.add(watch); watch.position.set(0, -0.02, 0); watch.rotation.set(0, Math.PI / 2, 0);
  const pencil = P.makePencil(L); scene.add(pencil);
  const food = P.makeFoodBag(L); scene.add(food);
  const poop = makePoop(L, { size: 0.85, seed: 3 }); scene.add(poop); L.shadows(poop);
  const micro = P.makeWatchScene(L);
  const drops = L.scatter(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: 0.05, transmission: 0, transparent: true, opacity: 0.55, clearcoat: 1 }), 5, (i, r, d) => { d.scale.setScalar(0.008 + r() * 0.01); d.position.set(-0.9 + r() * 1.8, 1.5 + r() * 0.8, -0.8 + r() * 0.5); }, 21);
  drops.castShadow = false; scene.add(drops);

  /* ---------- poses por quadros-chave ---------- */
  const at = (keys, t) => { // keys: [[t, pose], ...] → mistura suave entre vizinhos
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) { const [ta, pa] = keys[i], [tb, pb] = keys[i + 1]; if (t < tb) return mixPose(pa, pb, ease.io(clamp01((t - ta) / (tb - ta)))); }
    return keys[keys.length - 1][1];
  };
  const F = (p, face) => ({ ...p, face: { ...(p.face || {}), ...face } });
  const W = (p, o) => ({ ...p, ...o });
  // A — protagonista
  const aFloat = F(POSES.float, { browTilt: 0.35, smile: -0.05 });
  const aReach = W(aFloat, { waist: [0.05, -0.25, 0], chest: [0, -0.2, 0], neck: [-0.05, -0.25, 0], head: [-0.1, -0.35, 0], shoulderR: [-1.35, 0, 0.7], elbowR: 0.3, wristR: [0, -0.6, 0], gripR: 0.1, spreadR: 0.6, face: { lookX: -0.7, lookY: 0.2, browTilt: 0.2, smile: 0.1 } });
  const aGrab = W(aReach, { gripR: 0.8, spreadR: 0, shoulderR: [-1.1, 0, 0.55], elbowR: 0.7, face: { lookX: -0.3, browTilt: 0.4, smile: -0.1 } });
  const aLook = W(aFloat, { shoulderR: [-0.9, 0.3, 0.2], elbowR: 1.4, gripR: 0.8, wristR: [0, 0.6, 0], face: { lookX: 0.3, lookY: -0.4, browTilt: 0.8, smile: -0.25 } });
  const aBehind = { waist: [0.12, -0.25, 0], chest: [0.1, -0.2, 0], neck: [0, -0.55, 0], head: [-0.05, -0.75, -0.1],
    shoulderR: [0.75, 0, 0.3], elbowR: 1.25, wristR: [0.2, 0.4, 0], gripR: 0.75, shoulderL: [0.65, 0, 0.35], elbowL: 1.3, wristL: [0.2, 0.4, 0], gripL: 0.6,
    hipL: [-0.55, 0, 0.12], hipR: [-0.7, 0, 0.1], kneeL: 0.9, kneeR: 1.0, ankleL: 0.4, ankleR: 0.4,
    face: { blush: 1, browTilt: 0.95, smile: -0.3, lookX: -0.7, lookY: 0.1 } };
  const aHold = { waist: [0.15, 0, 0], chest: [0.12, 0, 0], neck: [0.2, 0, 0], head: [0.3, 0, 0],
    shoulderL: [-0.75, -0.7, 0.15], shoulderR: [-0.75, -0.7, 0.15], elbowL: 1.75, elbowR: 1.75, wristL: [0, 0, 0], wristR: [0, 0, 0], gripL: 0.6, gripR: 0.6,
    hipL: [-0.6, 0, 0.12], hipR: [-0.55, 0, 0.1], kneeL: 0.95, kneeR: 0.85, ankleL: 0.45, ankleR: 0.4,
    face: { brow: -0.6, lid: 0.25, smile: -0.35, lookY: -0.7, browTilt: -0.2 } };
  const aBored = W(aHold, { neck: [-0.1, 0, 0], head: [-0.25, 0.1, 0.08], face: { lid: 0.75, smile: -0.45, lookY: 0.75, lookX: 0.2, browTilt: 0.3, brow: 0.2 } });
  const aRelief = W(aHold, { head: [0.1, 0, 0], face: { smile: 0.45, lid: 0.1, lookY: -0.3, brow: 0.2 } });
  const aShock = W(aHold, { waist: [-0.1, 0, 0], neck: [-0.2, -0.1, 0], head: [-0.25, -0.15, 0], shoulderL: [-0.75, -0.1, 0.35], shoulderR: [-0.75, -0.1, 0.35], elbowL: 1.2, elbowR: 1.2, gripL: 0.3, gripR: 0.35, spreadL: 0.8,
    face: { open: 0.95, brow: 1, browTilt: 0.2, smile: -0.2, lookY: 0.5, lookX: -0.3 } });
  const aShame = W(aShock, { face: { blush: 1, browTilt: 1, smile: -0.45, open: 0.15, lookX: -0.6, lookY: 0.3, brow: 0.3 } });
  const T3 = PH[3].a, T4 = PH[4].a, T5 = PH[5].a, T6 = PH[6].a;
  const AK = [[9.0, aFloat], [11.2, aFloat], [11.7, aReach], [12.15, aGrab], [12.75, aLook], [13.5, aBehind], [14.95, aBehind], [15.85, aHold], [20.3, aHold], [21.2, aBored], [24.5, aBored], [25.4, aRelief], [26.8, aRelief], [27.05, aShock], [27.6, aShame], [29.6, aShame]];
  // A gira de costas para colar o saco (raiz) e volta
  const aYaw = (t) => lerp(0, 2.7, ease.io(sstep(12.75, 13.6, t))) * (1 - ease.io(sstep(14.95, 15.8, t)));
  // B — esquerda
  const bSit = F(POSES.sit, { smile: 0.05 }), bWatch = W(bSit, { neck: [0, 0.25, 0], head: [0.05, 0.35, 0], face: { lookX: 0.6, browTilt: 0.3, smile: 0 } });
  const bAway = W(bSit, { neck: [-0.1, -0.45, 0], head: [-0.15, -0.75, 0.05], face: { lookX: -0.8, lookY: 0.3, lid: 0.35, smile: 0.25, browTilt: 0.5 } });
  const bWindow = W(bAway, { shoulderR: [-2.0, 0, 0.55], elbowR: 0.7, gripR: 0.2, wristR: [0.3, 0, 0], face: { lookX: -0.9, lookY: 0.4, open: 0.32, smile: -0.05, lid: 0.2, browTilt: 0.2 } });
  const bDuck = W(POSES.duck, { hipL: [-1.4, 0, 0.1], hipR: [-1.4, 0, 0.1], kneeL: 1.3, kneeR: 1.3, waist: [-0.15, -0.25, -0.15], chest: [-0.12, -0.25, -0.12], neck: [-0.15, -0.35, -0.15], head: [-0.2, -0.3, -0.12],
    face: { open: 0.85, brow: 1, browTilt: 0.5, lookX: 0.6, lookY: 0.2, smile: -0.3 } });
  const bAfter = W(bSit, { head: [0, 0.45, 0], neck: [0, 0.2, 0], face: { lookX: 0.7, lookY: 0.2, brow: -0.6, browTilt: -0.4, smile: -0.4 } });
  const BK = [[9.0, bSit], [10.8, bWatch], [13.2, bWatch], [13.55, bAway], [20.8, bAway], [21.6, bWindow], [26.9, bWindow], [27.2, W(bWindow, { face: { lookX: 0.5, open: 0.2, brow: 0.6 } })], [27.45, bDuck], [27.95, bDuck], [28.6, bAfter], [29.6, bAfter]];
  // C — direita
  const cRead = F(W(POSES.sit, { shoulderL: [-0.6, -0.7, 0.12], shoulderR: [-0.6, -0.7, 0.12], elbowL: 1.75, elbowR: 1.75, wristL: [0, 0, 0], wristR: [0, 0, 0], gripL: 0.6, gripR: 0.55, neck: [0.15, 0, 0], head: [0.25, 0, 0] }), { lookY: -0.6, smile: 0.05 });
  const cGlance = W(cRead, { head: [0.15, -0.35, 0], face: { lookX: -0.8, lookY: -0.2, brow: 0.4, smile: 0 } });
  const cHide = W(cRead, { shoulderL: [-1.35, -0.3, 0.05], shoulderR: [-1.35, -0.3, 0.05], elbowL: 1.95, elbowR: 1.95, head: [0.0, 0, 0], neck: [0, 0, 0], face: { lookY: 0, lid: 0.3, browTilt: 0.8, blush: 0.6 } });
  const cWatch = W(POSES.sit, { shoulderL: [-1.05, -0.5, 0.2], elbowL: 2.0, wristL: [0.1, -1.25, 0], gripL: 0.5, shoulderR: [-0.35, 0, 0.15], elbowR: 1.0, gripR: 0.4,
    neck: [0.15, 0.2, 0], head: [0.3, 0.3, 0.05], face: { lookX: 0.45, lookY: -0.55, lid: 0.45, brow: -0.4, smile: -0.35, browTilt: -0.3 } });
  const cSee = W(cWatch, { shoulderL: [-0.6, 0, 0.2], elbowL: 1.2, neck: [-0.1, -0.2, 0], head: [-0.1, -0.35, 0], face: { lookX: -0.8, lookY: 0.4, open: 0.6, brow: 1, lid: 0 } });
  const cSwipe = W(cSee, { waist: [0.15, -0.35, 0.1], chest: [0.1, -0.3, 0.12], shoulderR: [-1.2, 0, 1.05], elbowR: 0.3, wristR: [0, -0.4, 0.2], gripR: 0.55, head: [0, -0.4, 0.1], face: { lookX: -0.6, lookY: 0.3, open: 0.3, brow: 0.5, browTilt: -0.5, smile: -0.1 } });
  const cMiss = W(cSwipe, { shoulderR: [-1.4, 0, 0.75], elbowR: 0.6, face: { open: 0.7, brow: 1, browTilt: 0.6, lookX: -0.2, lookY: 0.6, smile: -0.4 } });
  const CK = [[9.0, cRead], [11.3, cRead], [11.8, cGlance], [13.3, cGlance], [13.65, cHide], [15.4, cHide], [16.2, cRead], [20.8, cRead], [21.6, cWatch], [26.8, cWatch], [27.2, cSee], [27.85, cSee], [28.15, cSwipe], [28.5, cMiss], [29.6, cMiss]];

  const POOP_T = 26.95;

  /* ---------- trilho de câmera ---------- */
  const rail = L.camRail([
    { t: 9.0, p: [3.4, 4.2, 8.6], l: [0.0, 1.5, -0.4], fov: 40 },
    { t: 10.7, p: [1.2, 2.35, 3.6], l: [-0.05, 1.55, -0.45], fov: 38 },
    { t: 11.7, p: [0.15, 2.0, 2.5], l: [-0.2, 1.6, -0.4], fov: 36 },
    { t: 12.9, p: [-0.9, 1.85, 2.0], l: [-0.22, 1.5, -0.3], fov: 36 },
    { t: 14.3, p: [-1.6, 1.8, 1.6], l: [0.05, 1.3, -0.3], fov: 36 },
    { t: 15.3, p: [-0.75, 1.95, 1.85], l: [0.03, 1.52, -0.2], fov: 36 },
    { t: 16.5, p: [0.35, 2.0, 1.75], l: [0.03, 1.5, -0.15], fov: 36 },
    { t: 20.3, p: [0.18, 1.95, 1.5], l: [0.03, 1.5, -0.15], fov: 36 },
    { t: 21.4, p: [1.25, 1.8, 2.4], l: [0.05, 1.5, -0.4], fov: 44 },
    { t: 24.6, p: [1.0, 1.8, 2.3], l: [0.1, 1.5, -0.4], fov: 42 },
    { t: 26.2, p: [0.25, 1.75, 1.9], l: [0.0, 1.5, -0.25], fov: 36 },
    { t: 27.6, p: [0.05, 1.9, 2.15], l: [-0.3, 1.7, -0.35], fov: 38 },
    { t: 28.6, p: [0.3, 1.85, 1.85], l: [0.1, 1.7, -0.1], fov: 38 },
    { t: 29.6, p: [0.3, 1.75, 1.6], l: [0.2, 1.7, 0.6], fov: 38 }
  ], { drift: 0.008 });
  // ponto final do cocô: na frente da lente no último quadro
  const tmpCam = new THREE.PerspectiveCamera(); rail(29.6, tmpCam);
  const E = tmpCam.position.clone(), D = new THREE.Vector3(-0.25, -0.12, -1).normalize();
  const P0 = new THREE.Vector3(0.03, 1.2, -0.02); // corrigido em tempo de execução pela posição do bocal
  const poopPath = (t, p0) => {
    const pts = [p0, new THREE.Vector3(-0.42, 1.92, -0.28), new THREE.Vector3(0.1, 1.8, 0.02), E.clone().addScaledVector(D, 0.2)];
    const ts = [POOP_T, 27.55, 28.3, 29.6];
    const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    let u = 0; for (let i = 0; i < 3; i++) if (t >= ts[i]) u = (i + clamp01((t - ts[i]) / (ts[i + 1] - ts[i]))) / 3;
    return c.getPoint(Math.min(1, u));
  };

  /* ---------- utilitários ---------- */
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _p = new THREE.Vector3(), _p2 = new THREE.Vector3(), _s = new THREE.Vector3();
  const wpos = (o, v = new THREE.Vector3()) => o.getWorldPosition(v);
  const wquat = (o, q = new THREE.Quaternion()) => o.getWorldQuaternion(q);
  const QX = (a) => new THREE.Quaternion().setFromEuler(new THREE.Euler(a, 0, 0));
  const bagFloat = (t) => { // chegando flutuando da bolsa da parede
    const k = ease.out(clamp01((t - 10.9) / 1.3));
    _p.set(lerp(-0.75, -0.45, k), lerp(1.55, 1.72, k), lerp(-0.85, -0.35, k));
    _p.y += 0.02 * Math.sin(t * 2.1); _q.setFromEuler(new THREE.Euler(0.4 + t * 0.35, t * 0.5, 0.3 + 0.2 * Math.sin(t)));
    return [_p.clone(), _q.clone()];
  };

  return {
    scene, ao: { radius: 0.12, intensity: 0.95 }, exposure: 0.82, envIntensity: 0.35, micro,
    update(t, cam, ui) {
      /* --- poses --- */
      A.pose(at(AK, t)); B.pose(at(BK, t)); C.pose(at(CK, t));
      // A: flutuação lenta + giro de costas
      const bob = (k) => Math.sin(t * 0.9 + k) * 0.025;
      A.root.position.set(A0.x + bob(0) * 0.6, A0.y + bob(1), A0.z);
      A.root.rotation.set(0.05 * Math.sin(t * 0.5), aYaw(t) + 0.06 * Math.sin(t * 0.4), 0.03 * Math.sin(t * 0.7));
      // amassando: mãos e dedos em ciclos durante PH4–PH5 (mais lento em PH5)
      const sq = sstep(16.0, 16.4, t) * (1 - sstep(24.6, 25.2, t)), sqRate = t < 20.4 ? 7.0 : 4.0;
      if (sq > 0) {
        const s = Math.sin(t * sqRate), g = 0.62 + 0.3 * s * sq;
        A.joints.fL1_0 && ['L', 'R'].forEach((sd) => { for (let f = 1; f <= 4; f++) for (let k = 0; k < 3; k++) A.joints[`f${sd}${f}_${k}`].rotation.x = -(g * 1.45 + 0.08) * [1, 1.15, 0.85][k]; });
        A.joints.shoulderL.rotation.z += 0.06 * s * sq; A.joints.shoulderR.rotation.z -= 0.06 * s * sq;
      }
      B.root.position.y = 1.12 + bob(2) * 0.4; C.root.position.y = 1.12 + bob(3) * 0.4;
      [A, B, C].forEach((a) => a.root.updateMatrixWorld(true));

      /* --- saco --- */
      const midHands = wpos(A.anchors.gripL, new THREE.Vector3()).add(wpos(A.anchors.gripR, new THREE.Vector3())).multiplyScalar(0.5);
      let bp, bq;
      if (t < 12.15) { [bp, bq] = bagFloat(t); const k = ease.io(sstep(11.75, 12.15, t)); if (k > 0) { const hp = wpos(A.anchors.gripR); bp.lerp(hp, k); bq.slerp(wquat(A.joints.palmR).multiply(QX(Math.PI / 2)), k); } }
      else if (t < 13.4) { bp = wpos(A.anchors.gripR); bq = wquat(A.joints.palmR).multiply(QX(Math.PI / 2)); bp.add(new THREE.Vector3(0, 0.06, 0).applyQuaternion(bq)); }
      else if (t < 15.0) { // preso atrás do quadril
        const hip = wpos(A.anchors.hip), hq = wquat(A.joints.pelvis).multiply(QX(Math.PI / 2 + 0.5));
        const hp = wpos(A.anchors.gripR), k = ease.io(sstep(13.0, 13.9, t));
        bp = hp.lerp(hip, k); bq = wquat(A.joints.palmR).multiply(QX(Math.PI / 2)).slerp(hq, k);
      } else { // nas mãos, na frente da barriga (fechado)
        const hip = wpos(A.anchors.hip), hq = wquat(A.joints.pelvis).multiply(QX(Math.PI / 2 + 0.5));
        const fq = wquat(A.joints.chest).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.35, 0, 0)));
        const fp = midHands.clone().add(new THREE.Vector3(0, 0.09, 0.06).applyQuaternion(fq));
        const k = ease.io(sstep(15.0, 15.85, t));
        bp = hip.lerp(fp, k); bq = hq.slerp(fq, k);
      }
      bag.root.position.copy(bp); bag.root.quaternion.copy(bq);
      const burst = sstep(18.15, 18.6, t), pop = pulse(t, 26.8, 27.45, 0.08, 0.3);
      bag.update({ t, closed: sstep(15.1, 15.7, t) * (1 - 0.75 * pop), fill: sstep(15.2, 15.9, t), germ: sstep(15.5, 15.9, t), burst, mix: sstep(18.6, 20.2, t),
        squeeze: sq * (t < 20.4 ? 1 : 0.55), frost: sstep(15.3, 16.0, t) * 0.6, backing: 1 - sstep(12.5, 13.2, t) });
      tape.visible = t > 13.7 && t < 15.2; tape.scale.setScalar(Math.max(0.01, sstep(13.7, 14.15, t) * (1 - sstep(14.95, 15.2, t))));

      /* --- outros objetos --- */
      // lista: nas mãos de C até 20,9; depois solta, flutuando perto do joelho
      const cg = wpos(C.anchors.gripL);
      const cqHand = wquat(C.joints.palmL).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + 0.3, 0, Math.PI / 2)));
      const kRel = ease.io(sstep(20.8, 21.6, t));
      const floatP = new THREE.Vector3(0.48 + 0.02 * Math.sin(t * 0.8), 1.2 + 0.03 * Math.sin(t * 0.6), -0.18), floatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.9 + 0.1 * Math.sin(t * 0.5), 0.3 + t * 0.08, 0.2));
      check.position.copy(cg.lerp(floatP, kRel)); check.quaternion.copy(cqHand.slerp(floatQ, kRel));
      napkin.mesh.visible = t > 26.6; napkin.mesh.scale.setScalar(Math.max(0.01, sstep(26.6, 27.0, t))); napkin.update(t, 1);
      pencil.position.set(0.55 + 0.05 * Math.sin(t * 0.4), 2.05 + 0.04 * Math.sin(t * 0.7), -0.45); pencil.rotation.set(t * 0.6, 0.4, t * 0.9);
      food.position.set(-0.32 + 0.04 * Math.sin(t * 0.5), 2.15 + 0.03 * Math.sin(t * 0.8), -0.6); food.rotation.set(0.3 + t * 0.15, t * 0.25, 0.2);
      drops.position.set(0.02 * Math.sin(t * 0.6), 0.03 * Math.sin(t * 0.45), 0);
      // cocô que escapa
      const flangeP = wpos(bag.flange);
      const pp = t < POOP_T ? flangeP : poopPath(t, flangeP.clone().lerp(P0, 0.0));
      poop.visible = t > POOP_T - 0.05; poop.position.copy(pp);
      const ps = sstep(POOP_T - 0.05, POOP_T + 0.25, t); poop.scale.setScalar(Math.max(0.01, ps));
      poop.rotation.set(0.5 + (t - POOP_T) * 1.1, (t - POOP_T) * 0.7, 0.3 + (t - POOP_T) * 0.45);

      /* --- luz: o tempo passa (PH5) --- */
      const spin = ease.io(sstep(21.2, 24.4, t)) * 2.4;
      rig.dir.copy(SUN0).applyAxisAngle(new THREE.Vector3(0, 1, 0), spin).normalize();
      micro.update(45 * ease.io(sstep(21.7, 24.0, t)), t, 5);

      /* --- câmera --- */
      let look = rail(t, cam);
      const follow = sstep(27.0, 27.6, t);
      if (follow > 0) { _p2.copy(look).lerp(pp, follow * (t > 29.2 ? 1 : 0.85)); cam.lookAt(_p2); look = _p2; }
      rig.update(t, cam);
      rig.focus(look.x, look.y, look.z, t > 15.8 && t < 20.5 ? 1.0 : lerp(3.6, 2.0, sstep(10.4, 11.4, t)));

      /* --- interface --- */
      ui.badge('Missões Apollo · 1969–1972', pulse(t, 9.1, 12.6, 0.3, 0.4));
      ui.badge('Cerca de 45 minutos', pulse(t, 22.9, 24.8, 0.25, 0.35));
      ui.label('cap', 'Cápsula de comando', [0.75, 2.75, 0.0], pulse(t, 9.3, 10.15, 0.25, 0.3), { cls: 'plain', stem: 50, dx: -40 });
      ui.label('bag', 'Saco plástico', wpos(bag.root).add(new THREE.Vector3(0, -0.08, 0)), pulse(t, 11.55, 13.15, 0.25, 0.3), { stem: 60, dx: 70 });
      ui.label('tape', 'Fita adesiva', wpos(tape), pulse(t, 13.95, 15.2, 0.25, 0.3), { cls: 'accent', stem: 70 });
      ui.label('germ', 'Germicida', wpos(bag.germ).add(new THREE.Vector3(0, 0.01, 0)), pulse(t, 18.45, 20.25, 0.2, 0.3), { cls: 'good', stem: 90, dx: -40 });
      const lensA = pulse(t, 21.55, 24.55, 0.35, 0.35);
      if (lensA > 0) ui.micro(lensA, { cx: 585, cy: 330, r: 150, from: wpos(watch), tag: 'Relógio de pulso' });
      ui.seal('Representação ilustrativa', pulse(t, 27.0, 29.5, 0.3, 0.3));
    }
  };
}
