// Cenário `agua` (47,7–59,8 s · PH12–13): reciclagem da água na estação, como maquete em CORTE de um rack de máquinas.
// O xixi chega do vaso pela mangueira (gotas amarelas) → tanque → destilador (tambor girando, vapor condensando)
// → filtros → reator (brilho) → sensor ✔ → água de beber (o astronauta abocanha uma bolha d'água). PH13: "98%".
//   tempo → tela
//   47,7  mangueira vinda do vaso com gotas amarelas entra no rack (continuidade com `banheiro`)
//   48,0  "Tanque de urina" — câmera recua e revela o rack em corte (destilador, condensador, salmoura)
//   50,1  "suor" → ar da cabine entra pelo condensador (partículas azuis), gotas pingam: "Suor e umidade do ar"
//   51,2  "destila" → tambor acelera, vapor sobe e condensa na serpentina, destilado turvo desce: "Destilador"
//   52,1  "filtra" → câmera desce: a água avança cartucho a cartucho, de turva a azul: "Filtros"
//   52,7  "purifica" → núcleo do reator acende: "Reator"; sensor ✔ verde: "Água pura"
//   53,9  "água de beber" → bolsa enche no dispensador; o astronauta solta uma bolha e a abocanha
//   56,1  PH13: plano geral do rack + painel "98%" com barra enchendo e fonte "NASA, 2023"; tanque potável enche
//   59,3  câmera avança para o vaso (recipiente) → corte para `lixo`
import * as Mt from './comum/materials.js';
import { spaceBackdrop, hullShell } from './comum/fundo.js';
import { makeToilet } from './comum/vaso.js';
import { makeAstronaut } from './comum/astronauta.js';
import { makeKit } from './agua/kit.js';
import { buildPlant } from './agua/machines.js';
import { buildDrink } from './agua/drink.js';
import { buildCounter } from './agua/counter.js';
import { WORDS } from '../words.js';

export function create(L, { PH, def }) {
  const { THREE } = L, PI = Math.PI, { sstep, prog, pulse, clamp01, lerp, ease } = L;
  const scene = new THREE.Scene();
  const rig = spaceBackdrop(L, scene, { studio: { size: 4, sunDir: [0.45, 1, 0.8], sun: 2.6, hemi: 0.95 }, earth: { dir: [0.15, -0.6, -0.78], ang: 0.62 } });
  const K = makeKit(L, Mt);
  const root = new THREE.Group(); scene.add(root);

  /* ---------- tempos (ancorados nas palavras da narração) ---------- */
  const w = (p, s, d) => { const x = WORDS.find((q) => q.p === p && q.w.toLowerCase().startsWith(s)); return x ? x.a : d; };
  const T = {
    in: def.t0, a12: PH[12].a, b12: PH[12].b, a13: PH[13].a, b13: PH[13].b, out: def.t1,
    xixi: w(12, 'xixi', 49.68), suor: w(12, 'suor', 50.4), dest: w(12, 'destila', 51.21), filt: w(12, 'filtra', 52.14),
    puri: w(12, 'purifica', 52.74), volta: w(12, 'volta', 54.18), beber: w(12, 'beber', 55.29), n98: w(13, '98', 56.58)
  };

  /* ---------- deque do módulo (base da maquete) ---------- */
  const S = new THREE.Group();
  const deck = Mt.panelWhite('#cfd3d0', { key: 'deck' }), cutM = K.M('#d8d1c1', { roughness: 0.85 }), seam = K.M('#8d969c', { roughness: 0.6 });
  S.add(K.rbx([-2.9, -0.16, -1.15], [2.35, 0, 1.0], 0.02, deck));
  S.add(K.bx([-2.9, -0.16, 1.0], [2.35, -0.005, 1.004], cutM));
  for (let x = -2.6; x < 2.3; x += 0.6) S.add(K.bx([x - 0.006, 0, -1.15], [x + 0.006, 0.003, 1.0], seam));
  for (let z = -0.6; z < 1.0; z += 0.6) S.add(K.bx([-2.9, 0, z - 0.006], [2.35, 0.003, z + 0.006], seam));
  // alças de pé (presilhas) no piso
  [[-0.5, 0.55], [0.4, 0.55], [1.55, 0.6]].forEach(([x, z]) => { S.add(K.rod([x - 0.12, 0.002, z], [x - 0.12, 0.05, z], 0.012, seam), K.rod([x + 0.12, 0.002, z], [x + 0.12, 0.05, z], 0.012, seam), K.rod([x - 0.12, 0.05, z], [x + 0.12, 0.05, z], 0.012, seam)); });
  root.add(K.bake(S));
  root.add(hullShell(L, Mt, { x0: -3.3, x1: 2.75, cy: 1.55, cz: -0.15, r: 2.55, open: [-60, 105] }));

  /* ---------- rack com as máquinas ---------- */
  const plant = buildPlant(L, K, Mt, root), P = plant.P, D = plant.dyn;

  /* ---------- vaso (peça comum) + mangueira de xixi até o rack ---------- */
  const toilet = makeToilet(L, {});
  const tw = new THREE.Group(); tw.add(toilet.root); root.add(tw);
  toilet.root.rotation.y = -PI / 2;               // saída (−z local) apontando para o rack; quem senta olha para a câmera
  tw.position.set(-2.05, 0, -0.3); tw.updateMatrixWorld(true);
  const canister = new THREE.Vector3(); (toilet.parts.canister || toilet.root).getWorldPosition(canister);
  const hs = new THREE.Vector3(); (toilet.parts.outlet || toilet.root).getWorldPosition(hs);
  { const hoseM = L.glass('#f3e3b4', 0.4, { side: THREE.DoubleSide, roughness: 0.2 });
    const c = L.curve([[hs.x - 0.02, hs.y, hs.z], [hs.x + 0.12, hs.y, hs.z], [-1.32, hs.y + 0.25, -0.32], [-1.3, 1.6, -0.36], [-1.22, 2.42, P.ZC], [P.X0 - 0.02, 2.58, P.ZC]], false, 0.5);
    const hose = L.mesh(new THREE.TubeGeometry(c, 120, 0.024, 12, false), hoseM, 0, 0, 0, { cast: false }); hose.renderOrder = 4; root.add(hose);
    // anéis da mangueira corrugada
    const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.026, 0.004, 6, 16), K.M('#d9c98e', { roughness: 0.5 }), 40);
    { const d = new THREE.Object3D(), p = new THREE.Vector3(), tg = new THREE.Vector3(); for (let i = 0; i < 40; i++) { c.getPointAt((i + 0.5) / 40, p); c.getTangentAt((i + 0.5) / 40, tg); d.position.copy(p); d.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tg); d.updateMatrix(); rings.setMatrixAt(i, d.matrix); } }
    root.add(rings);
    const f = new L.Flow(c, { n: 30, size: 0.02, sizeVar: 0.2, color: '#ffffff', seed: 81, material: L.mat('#f1c62a', { emissive: '#f1c62a', emissiveIntensity: 0.45, roughness: 0.2 }) });
    root.add(f.mesh); plant.flows.push(f); D.hoseFlow = f;
    D.hoseChev = new L.Chevrons(c, { n: 7, size: 0.07, color: L.PAL.accent, normal: [0, 0, 1], offset: [0, 0.07, 0.02] }); root.add(D.hoseChev.mesh);
  }

  /* ---------- astronauta + bolsa de bebida + bolha ---------- */
  const astro = makeAstronaut(L, { outfit: 'iss', seed: 5 });
  const drink = buildDrink(L, K, Mt, root, astro, P, T);

  /* ---------- painel "98%" ---------- */
  const counter = buildCounter(L, K, root, T);

  /* ---------- câmera ---------- */
  const cam = L.camRail([
    { t: T.in, p: [-2.25, 2.5, 1.75], l: [-1.2, 2.25, -0.3], fov: 40 },
    { t: 48.7, p: [-0.95, 2.65, 4.7], l: [-0.4, 1.95, -0.4] },
    { t: 49.8, p: [-0.25, 2.55, 6.0], l: [-0.1, 1.75, -0.4] },
    { t: 50.8, p: [-0.95, 2.15, 5.0], l: [-0.6, 1.05, -0.4] },
    { t: 51.7, p: [0.35, 2.75, 4.5], l: [0.3, 1.95, -0.4] },
    { t: 52.45, p: [-0.3, 1.5, 4.6], l: [-0.25, 0.3, -0.3] },
    { t: 53.25, p: [0.45, 1.4, 4.0], l: [0.45, 0.3, -0.3] },
    { t: 54.2, p: [0.95, 1.9, 3.4], l: [1.3, 1.1, 0.0] },
    { t: 55.2, p: [1.02, 2.0, 2.75], l: [1.45, 1.38, 0.35] },
    { t: 55.85, p: [1.05, 1.98, 2.6], l: [1.47, 1.4, 0.35] },
    { t: 56.75, p: [0.45, 2.3, 8.6], l: [0.3, 1.75, 0] },
    { t: 57.6, p: [0.3, 2.3, 9.9], l: [0.25, 1.68, 0] },
    { t: 59.25, p: [0.1, 2.25, 9.3], l: [0.1, 1.68, 0] },
    { t: T.out, p: [canister.x + 0.45, canister.y + 0.6, canister.z + 1.6], l: [canister.x, canister.y, canister.z] }
  ], { fov: 40, tension: 0.35, smooth: 0.5 });

  const flowOn = (id, t, a, dur, speed = 0.35) => { const ln = plant.lines[id]; const k = prog(t, a, a + dur); ln.flow.update(t, { speed: speed / ln.len * 0.6, head: k, amount: k > 0 ? 1 : 0 }); };

  return {
    scene, ao: { radius: 0.12, intensity: 0.8 }, envIntensity: 0.6,
    update(t, camera, ui) {
      const look = cam(t, camera);
      rig.focus(look.x, look.y, look.z, t > 55.8 && t < 59.4 ? 3.6 : 2.4);
      rig.update(t, camera);

      /* xixi chegando e indo para o destilador */
      D.hoseFlow.update(t, { speed: 0.22 }); D.hoseChev.update(t, { speed: 0.3, amount: 1 - sstep(48.6, 49.2, t) });
      flowOn('uin', t, T.in - 1, 0.1, 0.3);
      flowOn('u2', t, 48.6, 0.8, 0.3);
      D.urineLiq.scale.y = 0.48 + 0.03 * Math.sin(t * 2.1) + 0.04 * sstep(T.in, 49.5, t);
      /* condensador do ar (suor e umidade) */
      D.fan.rotation.x = t * 22;
      const airK = sstep(T.suor - 0.45, T.suor + 0.1, t);
      D.air.forEach((f, i) => f.update(t + i * 0.37, { speed: 0.35, amount: airK * (1 - sstep(52.6, 53.0, t)) }));
      D.airChev.update(t, { speed: 0.6, amount: airK * (1 - sstep(53, 53.4, t)) });
      D.chxDrops.forEach((f, i) => f.update(t + i * 0.23, { speed: 0.5, amount: sstep(T.suor, T.suor + 0.3, t) }));
      flowOn('cond', t, T.suor + 0.3, 0.6, 0.25);
      /* destilador */
      const spin = (x) => 2.5 + 16 * sstep(T.dest - 0.3, T.dest + 0.2, x);
      D.drum.rotation.x = -(2.5 * (t - T.in) + K.integ((x) => spin(x) - 2.5, T.dest - 0.4, t));
      D.film.material.opacity = 0.82;
      const vapK = sstep(T.dest - 0.05, T.dest + 0.35, t);
      D.vapor.forEach((f, i) => f.update(t + i * 0.31, { speed: 0.6, amount: vapK }));
      D.cdrops.update(t, { speed: 0.4, amount: sstep(T.dest + 0.2, T.dest + 0.5, t) });
      flowOn('dist', t, T.dest + 0.35, 0.9, 0.35);
      flowOn('brine', t, T.dest + 0.2, 0.6, 0.2);
      D.wasteLiq.scale.y = 0.34 + 0.22 * sstep(T.suor + 0.6, T.filt, t) - 0.08 * sstep(T.filt, T.filt + 1.5, t);
      /* salmoura: ar quente e seco */
      const brK = sstep(T.dest + 0.3, T.dest + 0.8, t);
      D.heatM.emissiveIntensity = 0.2 + 1.6 * brK; D.bfan.rotation.x = t * 18;
      D.hotAir.update(t, { speed: 0.35, amount: brK });
      D.bladder.scale.set(1, 1 - 0.12 * brK + 0.02 * Math.sin(t * 3), 1);
      /* filtros: a água avança cartucho a cartucho */
      flowOn('w1', t, T.filt - 0.35, 0.35); flowOn('w2', t, T.filt - 0.05, 0.3); flowOn('w3', t, T.filt + 0.18, 0.3);
      flowOn('w4', t, T.filt + 0.38, 0.3); flowOn('w5', t, T.filt + 0.56, 0.25);
      D.mfChev.forEach((c, i) => c.update(t, { speed: 0.8, amount: sstep(T.filt + 0.05 + i * 0.2, T.filt + 0.25 + i * 0.2, t) * (1 - sstep(T.volta, T.volta + 0.4, t)) }));
      /* reator + sensor */
      const rK = sstep(T.puri - 0.1, T.puri + 0.35, t), flick = 1 + 0.08 * Math.sin(t * 23) * rK;
      D.core.material.emissiveIntensity = (0.15 + 2.6 * rK) * flick;
      D.coreFace.material.opacity = 0.55 * rK; D.coreFace.material.emissiveIntensity = 1.6 * rK;
      flowOn('w6', t, T.puri + 0.25, 0.35); flowOn('w7', t, T.puri + 0.55, 0.45);
      const ok = t >= T.puri + 0.45;
      D.screen.material = D.screenMat[ok ? 1 : 0]; D.led.material.emissiveIntensity = ok ? 2.2 : 0;
      /* tanque de água potável: enche no fim (até 98%) */
      const lvl = 0.18 + 0.2 * sstep(T.puri + 0.5, T.volta, t) + 0.6 * ease.out(prog(t, T.n98 - 0.1, T.n98 + 1.4));
      const pt = D.potable, hh = 2 * pt.ri * lvl; pt.body.scale.y = Math.max(0.001, hh); pt.body.position.y = -pt.ri + hh / 2;
      pt.body.scale.z = 1; // largura aproximada constante (vista frontal em corte)

      /* bebida + astronauta */
      drink.update(t, ui);
      /* painel 98% */
      counter.update(t);

      /* rótulos (no máximo 2 ao mesmo tempo) */
      ui.label('ut', 'Tanque de urina', [P.UT.x, P.UT.y1 + 0.04, P.ZC + 0.05], pulse(t, 48.0, 49.95, 0.3, 0.3), { stem: 54 });
      ui.label('suor', 'Suor e umidade do ar', [-1.1, 1.56, -0.3], pulse(t, T.suor - 0.3, T.dest + 0.05, 0.3, 0.3), { stem: 70, cls: 'accent' });
      ui.label('dest', 'Destilador', [P.DS.x1 + 0.12, P.DS.y + 0.14, P.ZC + 0.1], pulse(t, T.dest - 0.05, T.filt + 0.05, 0.25, 0.25), { stem: 60, cls: 'accent' });
      ui.label('filt', 'Filtros', [P.MF[1], 0.86, P.ZF + 0.05], pulse(t, T.filt, T.puri + 0.35, 0.25, 0.25), { stem: 50, cls: 'accent' });
      ui.label('reat', 'Reator', [(P.RC.x0 + P.RC.x1) / 2 - 0.08, P.RC.y + 0.12, P.ZF], pulse(t, T.puri + 0.05, T.volta - 0.25, 0.25, 0.25), { stem: 50, cls: 'accent', dx: -40 });
      ui.label('pura', '✔ Água pura', [(P.SN.x0 + P.SN.x1) / 2, P.SN.y1 + 0.02, P.SN.z], pulse(t, T.puri + 0.5, T.volta + 0.05, 0.25, 0.25), { stem: 40, cls: 'good', dx: 30 });
      ui.seal('Cores ilustrativas', pulse(t, 48.3, T.b12, 0.4, 0.4));
    }
  };
}
