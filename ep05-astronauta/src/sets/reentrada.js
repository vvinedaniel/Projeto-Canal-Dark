// Cenário `reentrada` (74,3 – 94,0 s, PH17–20): a nave de carga solta da estação, freia, entra na atmosfera,
// vira plasma e se desfaz sobre o oceano; depois, do nível do mar ao crepúsculo, os pedaços cruzam o céu como riscos
// de fogo e o maior mostra, por um instante, a silhueta brilhante de um cocô (piada, com selo).
// Dois palcos no mesmo cenário (trocados no meio de uma "nuvem" clara, sem escurecer):
//   órbita (t < TS): unidades de 10 m, estação × 0,1 na origem, Terra de raio 400 (fora de escala, com selo)
//   mar    (t ≥ TS): unidades de 1 m, barco na origem
import { makeStation } from './comum/iss.js';
import { makeEarth } from './comum/terra.js';
import { makeSpace, glowTex } from './comum/espaco.js';
import { makeCargo } from './comum/cargueiro.js';
import { makePoop } from './comum/coco.js';
import { NOISE } from './comum/materials.js';
import { faceEarth } from './orbita.js';
import { Streak } from './reentrada/streak.js';
import { makeSea } from './reentrada/mar.js';
import { POSES, mixPose } from './comum/astronauta.js';

const SUN_R = [-0.78, 0.26, 0.32];          // sol baixo, atrás: a reentrada acontece perto do terminador (anoitecer)
const EARTH = { R: 400, cy: -430, lat: -20, lon: 85 }; // ponto de oceano aberto do mapa procedural embaixo da estação
const TS = 85.15;                            // troca órbita → mar (no pico da nuvem)

export function create(L, { PH, def }) {
  const { THREE, V, sstep, pulse, ease, prog, lerp, clamp01 } = L;
  const scene = new THREE.Scene();
  const S = 0.1;
  const sp = makeSpace(L, scene, { sunDir: SUN_R, earthshine: 0.22 });
  const orbit = new THREE.Group(); scene.add(orbit);
  const st = makeStation(L, {}); st.root.scale.setScalar(S); orbit.add(st.root);
  const E = makeEarth(L, { radius: EARTH.R, sunDir: SUN_R, atmoScale: 1.05 }); E.root.position.set(0, EARTH.cy, 0); orbit.add(E.root);
  faceEarth(THREE, E, EARTH.lat, EARTH.lon);
  const ECN = V(0, EARTH.cy, 0);

  /* ---------- nave de carga ---------- */
  const c = makeCargo(L, { seed: 31 });
  const cg = new THREE.Group(); cg.scale.setScalar(S); cg.add(c.root); orbit.add(cg);
  scene.updateMatrixWorld(true);
  const P0 = st.ports.cargo.getWorldPosition(V());           // escotilha atracada (mundo)
  const CEN = 0.35;                                           // centro da nave: 3,5 m abaixo da escotilha
  const C0 = P0.clone().add(V(0, -CEN, 0));
  // trajetória do CENTRO da nave (função pura de t)
  const TR = 75.0, TD = 76.8;
  const Cr = (tau) => V(C0.x + 0.05 * tau * tau, C0.y - (0.12 * tau + 0.25 * tau * tau), C0.z);
  const C1 = Cr(TD - TR), v1 = V(0.1 * (TD - TR), -(0.12 + 0.5 * (TD - TR)), 0);
  const path = (t) => {
    if (t <= TR) return C0.clone();
    if (t <= TD) return Cr(t - TR);
    const u = t - TD;
    return V(C1.x + v1.x * u + 1.05 * u * u, C1.y + v1.y * u * 0.4 - 7.5 * (1 - Math.exp(-u / 1.5)) - 1.05 * u, C1.z - 0.02 * u * u);
  };
  const vel = (t) => path(t + 0.02).sub(path(t - 0.02)).multiplyScalar(25);
  // atitude: a nave pendurada (motor para −Y) gira até o motor apontar para a frente (+X: queima retrógrada) e depois
  // acompanha a direção do movimento
  const att = (t) => {
    const a0 = sstep(75.6, 76.6, t) * Math.PI / 2;
    const v = vel(Math.max(t, TD + 0.3)); const av = Math.atan2(v.x, -v.y);
    return lerp(a0, av, sstep(77.4, 78.6, t));
  };
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const place = (t) => {
    const C = path(t), a = att(t) + Math.sin(t * 0.7) * 0.02 * sstep(75, 76, t);
    _q.setFromEuler(_e.set(0, 0, a));
    const off = V(0, -CEN, 0).applyQuaternion(_q);
    cg.position.copy(C).sub(off); cg.quaternion.copy(_q);
    return { C, a, fwd: V(Math.sin(a), -Math.cos(a), 0) };
  };

  /* ---------- trajetória tracejada ---------- */
  const NDASH = 34;
  const dashMat = L.glow(L.PAL.accent, 2.0, { toneMapped: false, transparent: true, opacity: 1, depthWrite: false });
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), dashMat, NDASH); dashes.frustumCulled = false; orbit.add(dashes);
  const _m4 = new THREE.Matrix4(), _s = V(), _p = V();

  /* ---------- plasma: choque na frente + cauda + brilho ---------- */
  const pU = { uT: { value: 0 }, uK: { value: 0 }, uNoise: { value: NOISE } };
  const shock = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), new THREE.ShaderMaterial({
    uniforms: pU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uT, uK; uniform sampler2D uNoise; varying vec3 vN, vV, vP;
      void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float n = texture2D(uNoise, vP.xz * 0.35 + vec2(uT * 0.9, -uT * 1.3)).g;
        float tip = smoothstep(0.0, 1.0, vP.y);                 // mais quente na ponta
        float a = (0.35 + 1.6 * pow(f, 2.0)) * (0.65 + 0.7 * n) * (0.5 + 0.8 * tip) * uK;
        vec3 c = mix(vec3(1.0, 0.32, 0.06), vec3(1.0, 0.85, 0.55), tip * 0.7 + n * 0.3);
        gl_FragColor = vec4(c * a * 1.6, 1.0); }`
  }));
  shock.frustumCulled = false; shock.renderOrder = 22; orbit.add(shock);
  const fireTex = glowTex(128, [[0, 'rgba(255,255,255,1)'], [0.15, 'rgba(255,230,170,0.9)'], [0.4, 'rgba(255,140,50,0.35)'], [1, 'rgba(255,90,20,0)']]);
  const bloom = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: '#ffb070', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  bloom.renderOrder = 23; orbit.add(bloom);
  const mainTrail = new Streak(L, orbit, { color: '#ff6a1c', hot: '#fff0c0', gain: 1.5 });
  const NP = c.pieces.length;
  const pieceTrails = c.pieces.map(() => new Streak(L, orbit, { color: '#ff7a26', hot: '#fff3c4', gain: 1.4 }));
  const rdP = L.rng(71);
  const PI = c.pieces.map((p) => ({
    start: p.name.startsWith('fan') ? 0.2 + rdP() * 0.08 : p.name === 'nose' || p.name === 'service' ? 0.47 : 0.53 + rdP() * 0.08,
    drag: 0.5 + rdP() * 1.2, lat: V((rdP() - 0.5) * 2, 0, (rdP() - 0.5) * 2), size: p.name.startsWith('fan') ? 0.55 : p.name.startsWith('body') ? 1 : 0.8
  }));
  // linhas de ar (velocidade)
  const airTrails = [0, 1, 2, 3, 4, 5].map(() => new Streak(L, orbit, { color: '#9fc4ff', hot: '#ffffff', gain: 0.5 }));
  const fireLight = new THREE.PointLight('#ff8a3a', 0, 0, 0); scene.add(fireLight);

  /* ---------- nuvem da passagem (quad na frente da câmera) ---------- */
  const veilU = { uA: { value: 0 }, uT: { value: 0 }, uNoise: { value: NOISE }, uC: { value: new THREE.Color('#c9b9b2') } };
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: veilU, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float uA, uT; uniform sampler2D uNoise; uniform vec3 uC; varying vec2 vU;
      void main(){ float n = texture2D(uNoise, vU * vec2(0.6, 1.1) + vec2(0.0, uT * 0.4)).g;
        float a = clamp(uA * 1.25 - (1.0 - n) * 0.5 * (1.0 - uA), 0.0, 1.0);
        gl_FragColor = vec4(uC * (0.85 + 0.3 * n), a); }`
  }));
  veil.renderOrder = 999; veil.frustumCulled = false; scene.add(veil);

  /* ---------- palco do mar ---------- */
  const sea = makeSea(L, {}); scene.add(sea.group);
  // trem de pedaços queimando no céu (coordenadas do mar, metros)
  const TA = 85.0, H0a = V(-112, 200, -390), HV = V(20.5, -18.0, -0.6);
  const lead = new Streak(L, sea.group, { color: '#ff7020', hot: '#fff4d0', gain: 1.6 });
  const FR = [];
  const rdF = L.rng(44);
  for (let i = 0; i < 7; i++) FR.push({ s: new Streak(L, sea.group, { color: i % 2 ? '#ff8a30' : '#ff6418', hot: '#fff0c8', gain: 1.3 }),
    lag: 10 + i * 9 + rdF() * 6, side: (rdF() - 0.5) * 16, up: (rdF() - 0.5) * 10, w: 0.45 + rdF() * 0.5, die: 87.5 + rdF() * 6, born: 85 + rdF() * 0.6, ph: rdF() * 6 });
  const headAt = (t) => H0a.clone().addScaledVector(HV, t - TA);
  const HVn = HV.clone().normalize();
  const perpA = V(0, 0, 1).cross(HVn).normalize();
  // cocô brilhante (piada final)
  const poopG = makePoop(L, { size: 1, seed: 2 });
  const poopU = { uT: { value: 0 }, uA: { value: 0 }, uNoise: { value: NOISE } };
  const poopMesh = new THREE.Mesh(poopG.userData.mesh.geometry, new THREE.ShaderMaterial({
    uniforms: poopU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec3 vN, vV, vP; void main(){ vP = position; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uT, uA; uniform sampler2D uNoise; varying vec3 vN, vV, vP;
      void main(){ float f = 1.0 - max(dot(normalize(vN), normalize(vV)), 0.0);
        float n = texture2D(uNoise, vP.xy * 9.0 + vec2(uT * 0.7, -uT * 1.1)).g;
        vec3 core = vec3(1.0, 0.78, 0.42), rim = vec3(1.0, 0.95, 0.8);
        vec3 c = mix(core * (0.55 + 0.5 * n), rim * 1.6, pow(f, 1.6));
        gl_FragColor = vec4(c * uA * 1.35, 1.0); }`
  }));
  poopMesh.frustumCulled = false; poopMesh.renderOrder = 30;
  const poop = new THREE.Group(); poop.add(poopMesh); sea.group.add(poop);
  const poopHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, color: '#ff9a4a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  poopHalo.renderOrder = 29; sea.group.add(poopHalo);

  /* ---------- câmeras ---------- */
  // órbita: deslocamentos relativos ao centro da nave
  const railO = L.camRail([
    { t: 74.3, p: [2.9, 0.05, 3.2], l: [-0.35, 0.42, -0.45], fov: 40 },
    { t: 75.4, p: [2.6, -0.15, 2.9], l: [-0.25, 0.25, -0.35], fov: 40 },
    { t: 76.5, p: [3.1, 0.25, 3.3], l: [0.55, -0.15, -0.2], fov: 40 },
    { t: 77.5, p: [1.2, 2.6, 7.2], l: [3.2, -2.6, 0.0], fov: 42 },
    { t: 78.6, p: [-1.9, 0.75, 2.1], l: [1.6, -0.7, -0.2], fov: 42 },
    { t: 80.0, p: [-1.3, 0.45, 1.5], l: [1.0, -0.35, -0.1], fov: 40 },
    { t: 81.3, p: [0.4, 0.55, 1.85], l: [0.2, -0.15, 0.0], fov: 40 },
    { t: 82.6, p: [-1.2, 1.4, 3.6], l: [0.8, -0.6, 0.0], fov: 42 },
    { t: 83.8, p: [-3.2, 4.8, 6.5], l: [1.6, -3.0, 0.0], fov: 44 },
    { t: 84.6, p: [-1.0, 4.0, 3.2], l: [3.0, -9.0, 0.0], fov: 46 },
    { t: 85.3, p: [3.0, -3.5, 1.0], l: [6.0, -20.0, 0.0], fov: 50 }
  ], { smooth: 0, drift: 0.003, tension: 0.5 });
  // mar: coordenadas absolutas (barco na origem)
  const railS = L.camRail([
    { t: 85.0, p: [-8, 46, 40], l: [-6, 40, -300], fov: 42 },
    { t: 86.7, p: [5.5, 3.6, 12.5], l: [-3, 12, -60], fov: 40 },
    { t: 88.4, p: [6.0, 2.8, 9.4], l: [-2, 10, -60], fov: 40 },
    { t: 89.9, p: [4.4, 2.55, 5.6], l: [0.5, 6.5, -30], fov: 40 },
    { t: 91.0, p: [3.8, 2.45, 4.6], l: [1, 8, -30], fov: 40 },
    { t: 94.0, p: [3.6, 2.4, 4.3], l: [1, 8, -30], fov: 40 }
  ], { smooth: 0, drift: 0.002, tension: 0.5 });

  const _v = V(), _w = V(), _u = V();
  const SUN_SEA = V(-0.55, 0.12, -0.83).normalize();
  const SUNV = V(...SUN_R).normalize();
  const hemiSky = new THREE.Color('#05070c'), hemiGnd = new THREE.Color('#4d7fb5');
  const seaSky = new THREE.Color('#3a4a80'), seaGnd = new THREE.Color('#0a1018');

  return {
    scene, ao: { radius: 0.2, intensity: 0.7 }, envIntensity: 0.3,
    update(t, camera, ui) {
      const inSea = t >= TS;
      orbit.visible = !inSea; sea.group.visible = inSea;
      sp.glare.visible = !inSea;
      let look;
      const fires = [];
      if (!inSea) {
        /* ================= ÓRBITA ================= */
        const pl = place(t), C = pl.C;
        look = railO(t, camera);
        camera.position.add(C); look.add(C); camera.lookAt(look);
        camera.near = 0.02; camera.far = 700; camera.updateProjectionMatrix();
        sp.setSunDir(SUNV); sp.sun.intensity = 4.2; sp.sun.color.set('#fff1e0');
        sp.fill.color.copy(hemiSky); sp.fill.groundColor.copy(hemiGnd); sp.fill.intensity = 0.22;
        sp.stars.material.uniforms.uHz.value.set(-3, -2);
        sp.focus(C.x, C.y, C.z, t < 77.2 ? 3.2 : 1.6);
        sp.update(t, camera); E.update(t);
        scene.environmentIntensity = 0.06;
        st.root.visible = t < 80.5;

        // nave: raio-x herdado do cenário anterior some; jatinhos ao soltar; queima de saída de órbita
        c.cutaway(0.65 * (1 - sstep(74.35, 74.95, t)));
        c.rcs(pulse(t, 74.95, 75.9, 0.1, 0.3) + 0.8 * pulse(t, 75.7, 76.6, 0.1, 0.2), t);
        const burn = pulse(t, 76.45, 77.75, 0.15, 0.3); c.burn(burn * (0.85 + 0.15 * Math.sin(t * 40)));
        const plasma = sstep(78.5, 80.3, t) * (1 - sstep(84.3, 85.1, t));
        c.heat(sstep(79.0, 81.2, t));
        const kb = ease.in(prog(t, 81.3, 84.7));
        c.breakup(kb, t);
        // espalha os pedaços para trás ao longo da trajetória (o arrasto freia uns mais que outros)
        c.pieces.forEach((p, i) => {
          const a = Math.max(0, kb - PI[i].start) / (1 - PI[i].start), e = a * a;
          if (e <= 0) return;
          const ex = new THREE.Matrix4().makeTranslation(PI[i].lat.x * 6 * e, PI[i].drag * 34 * e, PI[i].lat.z * 6 * e);
          p.obj.matrix.premultiply(ex);
        });
        cg.updateMatrixWorld(true);

        // plasma na frente da nave e cauda de fogo
        const fwd = pl.fwd, front = C.clone().addScaledVector(fwd, 0.42);
        const whole = 1 - sstep(0.45, 0.62, kb);
        pU.uT.value = t; pU.uK.value = plasma * whole;
        shock.visible = plasma * whole > 0.01;
        if (shock.visible) { shock.position.copy(front); shock.quaternion.setFromUnitVectors(V(0, 1, 0), fwd); shock.scale.set(0.3, 0.2 + 0.08 * plasma, 0.3); }
        bloom.visible = plasma > 0.01; bloom.position.copy(front); bloom.scale.setScalar((0.9 + 0.5 * plasma) * (0.8 + 0.2 * whole)); bloom.material.opacity = plasma * (0.75 + 0.1 * Math.sin(t * 31));
        mainTrail.set(front, fwd, (1.2 + 5.5 * plasma) * plasma, 0.42 * plasma, camera, plasma * whole * (0.9 + 0.1 * Math.sin(t * 23)), 0.3);
        c.pieces.forEach((p, i) => {
          const a = Math.max(0, kb - PI[i].start) / (1 - PI[i].start), on = plasma * sstep(0, 0.12, a);
          p.obj.localToWorld(_v.copy(p.center)); // centro do pedaço (mundo)
          pieceTrails[i].set(_v, fwd, (1.0 + 3.5 * a) * PI[i].size, 0.22 * PI[i].size, camera, on * (0.85 + 0.15 * Math.sin(t * 19 + i)), 0.35 * PI[i].size);
        });
        fireLight.position.copy(front).addScaledVector(fwd, 0.6); fireLight.intensity = 1.6 * plasma;
        // linhas de ar passando (sensação de velocidade)
        const air = pulse(t, 78.6, 82.4, 0.5, 0.6);
        airTrails.forEach((s, i) => {
          const f = L.fract(t * 1.7 + i / 6), ang = i * 2.1 + 0.4;
          const pos = C.clone().addScaledVector(fwd, 2.2 - f * 4.4); pos.y += Math.sin(ang) * 0.45; pos.z += Math.cos(ang) * 0.55;
          s.set(pos, fwd, 1.4, 0.025, camera, air * Math.sin(f * Math.PI) * 0.6, 0.0);
        });
        // trajetória tracejada (onde a nave vai passar)
        const dA = pulse(t, 76.35, 78.4, 0.35, 0.35), grow = ease.out(prog(t, 76.35, 77.4));
        dashes.visible = dA > 0.01; dashMat.opacity = dA;
        if (dashes.visible) for (let i = 0; i < NDASH; i++) {
          const k = i / NDASH, ta = Math.max(t, TD) + 0.15 + k * 7.0 * grow, tb = ta + 0.08;
          const a = path(ta), b = path(tb), d = _w.subVectors(b, a), len = d.length();
          _m4.lookAt(a, b, V(0, 1, 0)); _m4.setPosition(_p.copy(a).addScaledVector(d, 0.5));
          const sc = 0.03 + 0.04 * k; _m4.scale(_s.set(sc, sc, len * 0.6));
          dashes.setMatrixAt(i, _m4);
        }
        dashes.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 4; i++) fires.push(null);

        // rótulos (no máximo 2 por vez)
        ui.label('nave', 'Nave de carga', C.clone().add(V(0, 0.12, 0)), pulse(t, 74.45, 75.85, 0.25, 0.25), { cls: 'plain', stem: 70, dx: 40 });
        ui.label('freio', 'Motor freia a nave', C.clone().addScaledVector(fwd, 0.75), pulse(t, 76.6, 77.95, 0.25, 0.25), { cls: 'accent', stem: 70, dy: -10 });
        const limb = C.clone().add(V(6, 0, 0)); limb.sub(ECN).normalize().multiplyScalar(EARTH.R * 1.035).add(ECN);
        ui.label('atm', 'Atmosfera', limb, pulse(t, 77.75, 79.5, 0.25, 0.25), { cls: 'good', stem: 70 });
        ui.label('aq', 'Aquecimento', front, pulse(t, 80.05, 81.95, 0.25, 0.25), { cls: 'warn', stem: 80, dx: -30 });
        const below = C.clone().add(V(3, 0, 1)).sub(ECN).normalize().multiplyScalar(EARTH.R).add(ECN);
        ui.label('oc', 'Oceano', below, pulse(t, 83.7, 84.8, 0.2, 0.25), { cls: 'plain', stem: 70 });
        ui.seal('Distâncias fora de escala', pulse(t, 74.6, 84.9, 0.3, 0.3));
      } else {
        /* ================= MAR ================= */
        look = railS(t, camera);
        // zoom no maior risco (o cocô)
        const H = headAt(t);
        const z = ease.io(prog(t, 90.55, 91.45));
        if (z > 0) {
          _u.copy(look).lerp(H, z); camera.lookAt(_u);
          camera.fov = lerp(40, 8.5, z) + 0.5 * sstep(92.8, 94, t); look = _u;
        }
        camera.near = 0.05; camera.far = 700; camera.updateProjectionMatrix();
        sp.setSunDir(SUN_SEA); sp.sun.intensity = 0.45; sp.sun.color.set('#ff9e6e');
        sp.fill.color.copy(seaSky); sp.fill.groundColor.copy(seaGnd); sp.fill.intensity = 0.55;
        sp.stars.material.uniforms.uHz.value.set(0.04, 0.22);
        sp.focus(0.5, 1.0, 0, 5.5); sp.update(t, camera);
        scene.environmentIntensity = 0.12;
        sea.lamp.intensity = 2.4;
        // trem de fogo
        lead.set(H, HV, 78, 2.4, camera, 1, 9.0 * (1 - 0.6 * z));
        fires.push({ p: H.clone(), i: 1.0 });
        FR.forEach((f, i) => {
          const a = sstep(f.born, f.born + 0.4, t) * (1 - sstep(f.die, f.die + 0.8, t)) * (0.8 + 0.2 * Math.sin(t * 13 + f.ph));
          const p = H.clone().addScaledVector(HVn, -f.lag).addScaledVector(perpA, f.side); p.z += f.up;
          f.s.set(p, HV, 30 + f.lag * 0.5, f.w * 1.6, camera, a, f.w * 6);
          if (i < 3) fires.push({ p, i: a * 0.6 });
        });
        fireLight.position.copy(H).sub(camera.position).setLength(40).add(V(0, 0, 0)); fireLight.intensity = 0.35;
        // cocô no lugar da cabeça do maior risco
        const pa = pulse(t, 90.75, 94.5, 0.45, 0.3);
        poop.visible = pa > 0.01; poopHalo.visible = poop.visible;
        if (poop.visible) {
          poop.position.copy(H); poop.scale.setScalar(70);
          poop.quaternion.copy(camera.quaternion); poop.rotateZ(-0.5 + Math.sin(t * 2.1) * 0.08); poop.rotateY(t * 1.2);
          poopU.uT.value = t; poopU.uA.value = pa;
          poopHalo.position.copy(H); poopHalo.scale.setScalar(16); poopHalo.material.opacity = 0.55 * pa;
        }
        // pescador: olha o céu e aponta
        const pt = ease.io(prog(t, 89.75, 90.45));
        const lookUp = { ...POSES.stand, neck: [-0.25, 0.1, 0], head: [-0.4, 0.15, 0], face: { brow: 0.5, open: 0.15, lookY: 0.6 } };
        const point = { ...lookUp, shoulderR: [-2.45, 0.15, 0.25], elbowR: 0.08, wristR: [0, 0, 0], gripR: [0.85, 0, 1, 1, 1], spreadR: 0,
          shoulderL: [0.05, 0, 0.12], elbowL: 0.25, face: { brow: 1, open: 0.55, smile: 0.25, lookY: 0.8 } };
        sea.sailor.pose(mixPose(lookUp, point, pt));
        sea.update(t, camera, fires);
        ui.label('risco', 'Lixo e cocô queimando', H.clone().addScaledVector(HVn, -14), pulse(t, 86.9, 89.75, 0.3, 0.3), { cls: 'warn', stem: 60 });
        ui.seal('Representação ilustrativa', pulse(t, 90.8, 94.5, 0.3, 0.3));
      }

      // nuvem clara na passagem órbita → mar
      const va = sstep(84.75, TS, t) * (1 - sstep(TS, 85.75, t));
      veil.visible = va > 0.003;
      if (veil.visible) {
        const d = 0.5; const h = 2 * d * Math.tan(camera.fov * Math.PI / 360) * 1.3;
        veil.position.copy(camera.position).addScaledVector(_v.set(0, 0, -1).applyQuaternion(camera.quaternion), Math.max(d, camera.near * 4));
        veil.quaternion.copy(camera.quaternion); veil.scale.set(h * camera.aspect, h, 1);
        veilU.uA.value = va; veilU.uT.value = t; veilU.uC.value.set(inSea ? '#8a8aa8' : '#e0c6b6');
      }
    }
  };
}
