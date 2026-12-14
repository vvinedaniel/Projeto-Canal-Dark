// Cenário `banheiro` (29,6–47,7 s · PH7–11): o vaso a vácuo da estação, num módulo em CORTE.
//   tempo → tela
//   29,6  (dissolve) plano aberto do módulo em corte; a baia do banheiro com a cortina meio fechada; astronauta sentado
//         de lado, preso pelas coxas, lendo um tablet, cabelo flutuando. Selo "Hoje · Estação Espacial".
//   31,9  "o banheiro…" câmera chega na baia: rótulo "Vaso a vácuo".
//   34,3  PH8 "Um ventilador…" raio-x da carenagem: rotor girando na caixa, rótulo "Ventilador";
//   35,1  "puxa o ar" setas e partículas azul-claras entram pela borda do assento e descem; o astronauta olha para baixo.
//   37,5  PH9 "o fluxo de ar leva tudo para baixo": o cocô é sugado do assento para o saquinho; "Fluxo de ar",
//         depois "Sem gravidade" (a gravidade não ajuda: quem empurra é o ar).
//   41,5  PH10 "O xixi vai por um funil com mangueira": close no funil e na mangueira translúcida com gotas amarelas e
//         setas correndo até a caixa; "Funil", "Mangueira".
//   44,2  PH11 "E aqui vem a parte estranha": a parede do fundo vira raio-x, o tubo segue por trás dela até o tanque;
//   46,0  "ele não é jogado fora": a câmera acompanha as gotas até a máquina de reciclagem ("Reciclagem"),
//   47,4  avança para a janela do destilador → dissolve para `agua`.
import * as Mt from './comum/materials.js';
import { spaceBackdrop } from './comum/fundo.js';
import { makeModule, makeKit } from './comum/modulo.js';
import { makeToilet } from './comum/vaso.js';
import { makePoop } from './comum/coco.js';
import { makeAstronaut, POSES, mixPose } from './comum/astronauta.js';
import { makeStall, makeRecycler, makeTank } from './banheiro/maquina.js';
import { WORDS } from '../words.js';

export function create(L, { PH, def }) {
  const { THREE } = L, { sstep, pulse, prog, lerp, clamp01, ease } = L;
  const scene = new THREE.Scene();
  const rig = spaceBackdrop(L, scene, { studio: { size: 3, sunDir: [0.32, 0.34, 1], sun: 2.1, hemi: 0.7 }, earth: { dir: [0.05, -0.85, -0.52], ang: 0.5 } });
  const w = (p, s, d) => { const x = WORDS.find((q) => q.p === p && q.w.toLowerCase().startsWith(s)); return x ? x.a : d; };
  const T = {
    in: def.t0, out: def.t1,
    hoje: PH[7].a, banheiro: w(7, 'banheiro', 31.86), aspir: w(7, 'aspirador', 33.12),
    a8: PH[8].a, vent: w(8, 'ventilador', 34.41), puxa: w(8, 'puxa', 35.1), vaso8: w(8, 'vaso', 36.69),
    a9: PH[9].a, fluxo: w(9, 'fluxo', 37.71), leva: w(9, 'leva', 38.52), baixo: w(9, 'baixo', 39.45), grav: w(9, 'gravidade', 40.53),
    a10: PH[10].a, funil: w(10, 'funil', 42.51), mang: w(10, 'mangueira', 43.17),
    a11: PH[11].a, estr: w(11, 'estranha', 45.12), ele: w(11, 'ele', 46.05), fora: w(11, 'fora', 47.13)
  };

  /* ---------- módulo em corte ---------- */
  const xT = -0.9, yF = -0.965, zT = -0.5; // vaso: origem no piso sob o assento
  const mod = makeModule(L, {
    length: 6.6, seed: 5, window: -2.55, clutter: 1,
    xray: { x0: -1.72, x1: 1.98 },
    keep: [{ face: 'floor', x0: -1.85, x1: 0.1 }, { face: 'back', x0: -1.75, x1: 0.05 }, { face: 'back', x0: 1.9, x1: 3.05 }]
  });
  scene.add(mod.root);
  const lamp = new THREE.PointLight('#fff3e0', 1.4, 7, 1.4); lamp.position.set(-0.4, 0.75, 0.1); scene.add(lamp);

  /* ---------- baia + vaso + astronauta ---------- */
  const bay = new THREE.Group(); bay.position.set(xT, yF, zT); scene.add(bay);
  bay.add(makeStall(L, { xa: -0.8, xb: 0.88, z0: -0.5, z1: 0.45, h: 1.93 }));
  const toilet = makeToilet(L, { curtain: { z: 0.47, x0: -0.78, x1: 0.86, top: 1.88 } });
  bay.add(toilet.root);
  const P = toilet.parts;

  const astro = makeAstronaut(L, { outfit: 'iss', seed: 7 });
  astro.root.position.set(-0.03, 0.6, 0); astro.root.rotation.y = Math.PI / 2; bay.add(astro.root);
  // tablet (na frente do peito, preso nas mãos)
  const tab = new THREE.Group(); astro.root.add(tab);
  tab.add(L.rbox(0.2, 0.27, 0.012, 0.012, Mt.plastic('#22262b', { key: 'btab' })));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.175, 0.24), L.mat('#203a55', { emissive: '#6fb2e8', emissiveIntensity: 0.7, roughness: 0.3 }));
  scr.position.z = -0.0065; scr.rotation.y = Math.PI; tab.add(scr);
  // cabelo flutuando: mechas presas na cabeça que ondulam (microgravidade)
  const hair = new THREE.Group(); astro.anchors.head.add(hair);
  {
    const hm = new THREE.MeshStandardMaterial({ color: astro.colors.hair, roughness: 0.7 }), r = L.rng(41);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + r() * 0.4, rr = 0.045 + r() * 0.02, len = 0.11 + r() * 0.06;
      const pts = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 0.01, len * 0.4, Math.sin(a) * 0.01), new THREE.Vector3(Math.cos(a) * 0.03, len * 0.8, Math.sin(a) * 0.03), new THREE.Vector3(Math.cos(a) * 0.05, len, Math.sin(a) * 0.05)];
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, 0.011, 5); const pa = g.attributes.position;
      for (let k = 0; k < pa.count; k++) { const y = pa.getY(k), f = 1 - 0.75 * y / len; pa.setX(k, pa.getX(k) * f + 0); pa.setZ(k, pa.getZ(k) * f); }
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, hm); m.castShadow = true;
      const piv = new THREE.Group(); piv.position.set(Math.cos(a) * rr, -0.02, Math.sin(a) * rr - 0.01); piv.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); piv.add(m);
      piv.userData = { ph: r() * 6, a }; hair.add(piv);
    }
  }

  /* ---------- poço do xixi: tubo atrás da parede, tanque, máquina ---------- */
  const rec = makeRecycler(L, { x: 2.47 }); scene.add(rec.root);
  const tank = makeTank(L, { x: 0.85, y: -0.45, z: -1.42 }); scene.add(tank.root);
  const toW = (v) => bay.localToWorld(v.clone());
  bay.updateMatrixWorld(true); scene.updateMatrixWorld(true);
  const outW = P.outCurve.points.map(toW);
  const inletW = rec.inlet.getWorldPosition(new THREE.Vector3());
  const wz = -1.36, yo = outW[outW.length - 1].y;
  const wallPts = [...outW, new THREE.Vector3(outW[3].x, yo, wz), new THREE.Vector3(outW[3].x + 0.2, yo, wz), new THREE.Vector3(0.1, yo, wz), new THREE.Vector3(0.38, -0.47, -1.42), new THREE.Vector3(0.85, -0.47, -1.42), new THREE.Vector3(1.32, -0.47, -1.42), new THREE.Vector3(1.6, inletW.y, wz), new THREE.Vector3(inletW.x - 0.15, inletW.y, wz), new THREE.Vector3(inletW.x, inletW.y, wz + 0.15), new THREE.Vector3(inletW.x, inletW.y, inletW.z)];
  const wallCurve = new THREE.CatmullRomCurve3(wallPts, false, 'catmullrom', 0.25);
  const pipeM = new THREE.MeshStandardMaterial({ color: '#c9d2d8', roughness: 0.25, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
  const pipeCurve = new THREE.CatmullRomCurve3(wallPts.slice(3), false, 'catmullrom', 0.25);
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 160, 0.03, 12), pipeM); pipe.renderOrder = 6; scene.add(pipe);
  const pipeRings = new THREE.Group(); scene.add(pipeRings);
  for (let i = 1; i < 9; i++) { const u = i / 9, p = pipeCurve.getPointAt(u), tg = pipeCurve.getTangentAt(u); const r = L.torus(0.034, 0.008, Mt.steel('#9ba3ab', { key: 'bpr' }), p.x, p.y, p.z); r.lookAt(p.clone().add(tg)); pipeRings.add(r); }
  { const k = makeKit(L); pipeRings.children.forEach((c) => { c.updateMatrix(); k.add(c.material, c.geometry, c.matrix); }); pipeRings.clear(); k.build(pipeRings); }

  /* ---------- partículas: ar, gotas, setas ---------- */
  const airMat = L.mat('#bfefff', { emissive: '#7fd8ff', emissiveIntensity: 1.3, roughness: 0.3 });
  const airCurves = [
    [[0.16, 0.86, 0.3], [0.1, 0.66, 0.2], [0.03, 0.52, 0.06], [0, 0.44, 0], [0, 0.3, 0], [0, 0.14, 0]],
    [[-0.12, 0.88, 0.32], [-0.1, 0.68, 0.22], [-0.04, 0.53, 0.07], [0, 0.44, 0], [0.01, 0.28, 0.01], [0.0, 0.13, 0]],
    [[0.32, 0.8, 0.26], [0.2, 0.62, 0.18], [0.06, 0.51, 0.05], [0, 0.44, 0], [-0.01, 0.3, -0.01], [0, 0.15, 0]]
  ].map((pts) => L.curve(pts));
  const airOut = L.curve([[0, 0.24, 0], [-0.08, 0.24, 0.02], [-0.2, 0.26, 0.06], [-0.32, 0.26, 0.08], [-0.4, 0.28, 0.08], [-0.44, 0.2, 0.0], [-0.46, 0.17, -0.2], [-0.46, 0.17, -0.47]]);
  const airG = new THREE.Group(); bay.add(airG);
  const airFlows = airCurves.map((c, i) => { const f = new L.Flow(c, { n: 26, size: 0.011, material: airMat, color: '#ffffff', seed: 30 + i, jitter: [0.012, 0.012, 0.012] }); airG.add(f.mesh); return f; });
  const airOutF = new L.Flow(airOut, { n: 30, size: 0.009, material: airMat, color: '#ffffff', seed: 39, jitter: [0.01, 0.01, 0.01] }); airG.add(airOutF.mesh);
  const airChev = airCurves.map((c) => { const ch = new L.Chevrons(c, { n: 4, size: 0.03, color: '#4fd2ff', normal: [0, 0, 1] }); airG.add(ch.mesh); return ch; });
  const dropMat = L.mat('#ffd23f', { emissive: '#f2b01e', emissiveIntensity: 0.9, roughness: 0.2 });
  const hoseDrops = new L.Flow(P.hoseCurve, { n: 18, size: 0.011, material: dropMat, color: '#ffffff', seed: 50, sizeVar: 0.3 }); bay.add(hoseDrops.mesh);
  const hoseChev = new L.Chevrons(P.hoseCurve, { n: 5, size: 0.035, color: '#ffd23f', normal: [0, 0, 1], offset: [0, 0, 0.04] }); bay.add(hoseChev.mesh);
  const wallDrops = new L.Flow(wallCurve, { n: 60, size: 0.028, material: dropMat, color: '#ffffff', seed: 51, sizeVar: 0.3 }); scene.add(wallDrops.mesh);
  const wallChev = new L.Chevrons(wallCurve, { n: 12, size: 0.085, color: '#ffd23f', normal: [0, 0, 1], offset: [0, 0, 0.07] }); scene.add(wallChev.mesh);
  const leadDrop = L.sph(0.045, dropMat, 0, 0, 0); scene.add(leadDrop);

  /* ---------- o cocô ---------- */
  const poop = makePoop(L, { seed: 3, size: 1 }); bay.add(poop);
  { const m = poop.userData.mesh, mc = m.material.clone(); mc.emissive = new THREE.Color('#5a2a0c'); mc.emissiveIntensity = 0.55; m.material = mc; m.renderOrder = 4; } // lê melhor dentro do recipiente em raio-x

  /* ---------- câmera ---------- */
  const W = (x, y, z) => [xT + x, yF + y, zT + z]; // coordenadas da baia → mundo
  const cam = L.camRail([
    { t: T.in, p: [1.9, 1.7, 8.6], l: [-0.35, -0.95, -0.6], fov: 40 },
    { t: 31.0, p: [0.9, 0.9, 6.0], l: [-0.65, -0.85, -0.6], fov: 40 },
    { t: 32.7, p: [xT + 0.6, 0.25, 3.7], l: [xT - 0.05, -0.68, -0.5], fov: 38 },
    { t: 34.5, p: [xT + 0.5, 0.0, 2.3], l: [xT - 0.2, -0.95, -0.5], fov: 37 },
    { t: 36.7, p: [xT + 0.42, -0.08, 1.95], l: [xT - 0.18, -0.95, -0.5], fov: 36 },
    { t: 38.7, p: [xT + 0.22, -0.42, 1.05], l: [xT - 0.02, -0.84, -0.5], fov: 35 },
    { t: 40.9, p: [xT + 0.1, -0.36, 1.15], l: [xT - 0.1, -0.82, -0.5], fov: 35 },
    { t: 42.5, p: [xT - 0.14, 0.02, 1.1], l: [xT - 0.42, -0.36, -0.5], fov: 36 },
    { t: 44.2, p: [xT - 0.05, 0.4, 2.6], l: [xT - 0.38, -0.33, -0.6], fov: 40 },
    { t: 45.3, p: [-1.15, 0.15, 3.0], l: [-1.2, -0.8, -1.1], fov: 40 },
    { t: 46.5, p: [0.75, 0.05, 2.7], l: [0.8, -0.9, -1.2], fov: 40 },
    { t: 47.3, p: [2.15, 0.05, 1.45], l: [2.25, -0.38, -1.0], fov: 38 },
    { t: T.out, p: [2.29, 0.0, 0.5], l: [2.29, -0.1, -1.0], fov: 36 }
  ], { tension: 0.35, smooth: 0.5, drift: 0.01 });

  /* ---------- poses ---------- */
  const READ = mixPose(POSES.sit, { waist: [0.12, 0, 0], chest: [0.06, 0, 0], neck: [0.12, 0, 0], head: [0.28, 0, 0],
    shoulderL: [-0.95, 0.15, 0.22], shoulderR: [-0.95, 0.15, 0.22], elbowL: 1.55, elbowR: 1.55, wristL: [0.2, 0.9, 0], wristR: [0.2, 0.9, 0],
    hipL: [-1.45, 0, 0.12], hipR: [-1.45, 0, 0.12], kneeL: 1.4, kneeR: 1.4, ankleL: 0.15, ankleR: 0.15, gripL: 0.55, gripR: 0.55 }, 1);
  const _v = new THREE.Vector3();

  return {
    scene, ao: { radius: 0.12, intensity: 0.9 }, exposure: 0.95,
    update(t, camera, ui) {
      const look = cam(t, camera);
      rig.focus(look.x, look.y, look.z, 2.2);
      rig.update(t, camera);

      /* estado do vaso */
      const xr = sstep(T.a8 - 0.1, T.vent + 0.5, t) * (1 - sstep(T.a11 + 0.6, T.a11 + 1.4, t) * 0.55);
      const fanOn = sstep(T.vent, T.vent + 0.8, t);
      // ângulo integrado (rampa suave): ∫ fanOn dt
      const ta = T.vent, tb = T.vent + 0.8, fanAng = 38 * (t <= ta ? 0 : t < tb ? Math.pow(t - ta, 2) / (2 * (tb - ta)) : (tb - ta) / 2 + (t - tb));
      toilet.setXray(xr);
      toilet.update(t, { fanAngle: fanAng, lid: 1, piston: 0, layers: 3, bag: 1, curtain: 0.18 + 0.02 * Math.sin(t * 0.9), thigh: 1 });
      mod.setXray(sstep(T.a11 + 0.25, T.a11 + 1.1, t));
      rec.drum.rotation.z = -t * 1.6;
      tank.liq.scale.y = 1; tank.liq.scale.z = 1;

      /* astronauta: lê o tablet; olha para baixo quando o ventilador liga; alívio quando o fluxo leva */
      const surprise = pulse(t, T.puxa, T.vaso8 + 0.4, 0.25, 0.4), relief = pulse(t, T.baixo, T.a10 + 0.3, 0.3, 0.5);
      const swipe = pulse(t, T.funil, T.mang + 0.4, 0.2, 0.3) * Math.sin((t - T.funil) * 9);
      const breath = Math.sin(t * 1.3) * 0.02;
      const glance = pulse(t, T.a11 + 0.1, T.estr + 0.75, 0.35, 0.45); // "a parte estranha": olha para a câmera
      astro.pose({ ...READ, head: [0.28 - 0.1 * surprise + 0.25 * surprise - 0.3 * glance, 0.08 * Math.sin(t * 0.5) - 0.85 * glance, 0], waist: [0.12 + breath, 0, 0],
        shoulderR: [-0.95 - 0.1 * swipe, 0.15 + 0.12 * swipe, 0.22], elbowR: 1.55 - 0.15 * swipe,
        face: { lid: 0.25 * (1 - surprise) * (1 - glance), lookY: lerp(-0.45, -1, surprise) * (1 - glance), lookX: -0.6 * glance, brow: 0.9 * surprise - 0.1 * relief + 0.8 * glance, browTilt: 0.5 * surprise - 0.3 * glance, smile: lerp(0.15, 0.55, relief) - 0.2 * surprise, open: 0.35 * surprise, blink: pulse(t, 31.2, 31.38, 0.05, 0.05) + pulse(t, 39.8, 40.15, 0.08, 0.1) + pulse(t, 44.9, 45.05, 0.05, 0.05) } });
      // tablet na frente do peito (no referencial do quadril: frente = +z)
      tab.position.set(0, 0.36, 0.33); tab.rotation.set(-0.95 + 0.05 * Math.sin(t * 0.7), 0, 0);
      hair.children.forEach((h) => { const u = h.userData; h.rotation.x = Math.sin(u.a) * 0.5 + 0.18 * Math.sin(t * 1.4 + u.ph); h.rotation.z = -Math.cos(u.a) * 0.5 + 0.18 * Math.cos(t * 1.1 + u.ph); });

      /* ar */
      const airA = sstep(T.puxa - 0.2, T.puxa + 0.4, t) * (1 - sstep(T.a10 + 0.6, T.a10 + 1.3, t));
      airFlows.forEach((f, i) => f.update(t + i * 0.37, { speed: 0.55, amount: airA, head: 1, tail: 0 }));
      airOutF.update(t, { speed: 0.45, amount: airA * sstep(T.puxa + 0.3, T.puxa + 0.9, t) });
      airChev.forEach((ch, i) => ch.update(t + i * 0.21, { speed: 0.5, amount: airA * 0.95 }));

      /* cocô: aparece embaixo do assento e é sugado para o saquinho */
      const pk = clamp01((t - T.fluxo) / (T.baixo + 0.25 - T.fluxo)), pe = ease.io(pk);
      poop.visible = t > T.fluxo - 0.05 && t < T.a11 + 0.8;
      poop.position.set(0.012 * Math.sin(pk * 7), lerp(0.47, 0.14, pe) + (t > T.baixo + 0.25 ? 0.006 * Math.exp(-(t - T.baixo - 0.25) * 3) * Math.sin((t - T.baixo) * 14) : 0), 0);
      poop.rotation.set(0.25 * Math.sin(pk * 5), pe * 2.6, 0.15 * Math.sin(pk * 3));
      poop.scale.setScalar(1.0 * sstep(T.fluxo - 0.05, T.fluxo + 0.2, t));

      /* xixi: gotas pela mangueira, depois por trás da parede até a máquina */
      const hoseA = sstep(T.a10 + 0.05, T.a10 + 0.5, t) * (1 - sstep(T.out - 0.6, T.out, t) * 0) ;
      hoseDrops.update(t, { speed: 0.42, amount: hoseA });
      hoseChev.update(t, { speed: 0.42, amount: hoseA * (1 - sstep(T.a11 + 0.5, T.a11 + 1.2, t)) });
      const wallA = sstep(T.mang, T.mang + 0.6, t);
      const fk = prog(t, T.a11 + 0.2, T.out - 0.05); // gota-guia percorre todo o caminho na PH11
      wallDrops.update(t, { speed: 0.16, amount: wallA, head: clamp01(0.05 + fk * 1.0), tail: 0 });
      wallChev.update(t, { speed: 0.16, amount: sstep(T.a11 + 0.6, T.a11 + 1.2, t), head: clamp01(fk * 1.02), tail: 0 });
      wallCurve.getPointAt(clamp01(fk), _v); leadDrop.position.copy(_v); leadDrop.visible = fk > 0.001 && fk < 0.999;
      leadDrop.scale.setScalar(1 + 0.15 * Math.sin(t * 12));
      pipe.material.opacity = lerp(0.12, 0.42, sstep(T.a11 + 0.2, T.a11 + 1, t));
      pipe.visible = pipeRings.visible = t > T.a11 + 0.15;
      tank.root.visible = t > T.a11 + 0.15;

      /* selos e rótulos (no máximo 2 por vez, em sequência) */
      ui.badge('Hoje · Estação Espacial', pulse(t, T.hoje - 0.15, T.a8 - 0.3, 0.35, 0.4));
      const seatW = P.seat.getWorldPosition(_v).clone();
      ui.label('vaso', 'Vaso a vácuo', seatW.clone().add(new THREE.Vector3(0.05, 0.05, 0.25)), pulse(t, T.banheiro, T.a8 + 0.2, 0.25, 0.3), { cls: 'accent', stem: 70, dx: 120 });
      ui.label('vent', 'Ventilador', P.fanBox.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.06, 0.12)), pulse(t, T.vent + 0.2, T.a9 - 0.05, 0.25, 0.3), { cls: 'accent', stem: 110, dx: 0 });
      ui.label('fluxo', 'Fluxo de ar', bay.localToWorld(new THREE.Vector3(0.1, 0.72, 0.22)), pulse(t, T.fluxo - 0.05, T.grav - 0.15, 0.25, 0.3), { cls: 'plain', stem: 0, dx: 150, dy: -30 });
      ui.label('grav', 'Sem gravidade', bay.localToWorld(new THREE.Vector3(0.1, 0.2, 0.12)), pulse(t, T.grav - 0.1, T.a10 + 0.2, 0.25, 0.3), { cls: 'warn', stem: 50, dx: 60 });
      ui.label('funil', 'Funil', P.funnel.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.1, 0.05)), pulse(t, T.funil - 0.1, T.mang - 0.05, 0.2, 0.25), { cls: 'accent', stem: 60 });
      ui.label('mang', 'Mangueira', bay.localToWorld(P.hoseCurve.getPointAt(0.62).clone()), pulse(t, T.mang, T.a11 + 0.4, 0.2, 0.3), { cls: 'accent', stem: 70, dx: -120 });
      ui.label('rec', 'Reciclagem', rec.window.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -0.12, 0.2)), pulse(t, T.ele, T.out + 0.5, 0.3, 0.2), { cls: 'good', stem: 40, dx: 150 });
    }
  };
}
