// Cenário `reentrada` (74,3 – 94,0 s, PH17–20): a nave de carga solta da estação, freia, entra na atmosfera,
// vira plasma e se desfaz sobre o oceano; depois, do nível do mar ao crepúsculo, os pedaços cruzam o céu como riscos
// de fogo e o maior mostra, por um instante, a silhueta brilhante de um cocô (piada, com selo).
// Dois palcos no mesmo cenário (trocados no meio de uma "nuvem" clara, sem escurecer):
//   órbita (t < TS): METROS, estação em escala 1 na origem, Terra de raio 400 em (0, −470, 0) (fora de escala, com selo) —
//                    o 1º quadro casa com o último do cenário lixo (mesma estação, Terra, sol e câmera)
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

const SUN_R = [0.6, 0.55, 0.45];             // mesmo sol do orbita e do lixo
const EARTH = { R: 400, cy: -470, lat: 10.5, lon: -81 }; // mesmo trecho de Terra do orbita (oceano + costa)
const PHI = 120 * Math.PI / 180;              // direção da trajetória: oceano aberto por ~25° (varredura do mapa procedural)
const TS = 85.15;                            // troca órbita → mar (no pico da nuvem)

export function create(L, { PH, def }) {
  const { THREE, V, sstep, pulse, ease, prog, lerp, clamp01 } = L;
  const scene = new THREE.Scene();
  const sp = makeSpace(L, scene, { sunDir: SUN_R, earthshine: 0.3, radius: 1300 });
  const orbit = new THREE.Group(); scene.add(orbit);
  const st = makeStation(L, {}); orbit.add(st.root);
  const E = makeEarth(L, { radius: EARTH.R, sunDir: SUN_R, atmoScale: 1.07 }); E.root.position.set(0, EARTH.cy, 0); orbit.add(E.root);
  faceEarth(THREE, E, EARTH.lat, EARTH.lon);
  const ECN = V(0, EARTH.cy, 0);

  /* ---------- nave de carga ---------- */
  const c = makeCargo(L, { seed: 31 });
  const cg = new THREE.Group(); cg.add(c.root); orbit.add(cg);
  st.ports.cargo.updateWorldMatrix(true, false);
  const P0 = st.ports.cargo.getWorldPosition(V());           // escotilha atracada (mundo)
  const CEN = 3.5;                                            // centro da nave: 3,5 m abaixo da escotilha (porão em −2,9)
  const C0 = P0.clone().add(V(0, -CEN, 0));
  // base local da trajetória: HD = para onde a nave vai (horizontal), UP, SD = lado
  const UP = V(0, 1, 0), HD = V(Math.cos(PHI), 0, Math.sin(PHI)), SD = V().crossVectors(HD, UP);
  const loc = (x, y, z) => V().addScaledVector(HD, x).addScaledVector(UP, y).addScaledVector(SD, z);
  // trajetória do CENTRO da nave (função pura de t): solta e se afasta para baixo, depois arco em volta da Terra
  const TR = 75.0, TD = 76.8;
  const Cr = (tau) => C0.clone().add(loc(0.5 * tau * tau, -(1.2 * tau + 2.5 * tau * tau), 0));
  const C1 = Cr(TD - TR), d1 = C1.clone().sub(ECN);
  const a1 = d1.dot(HD), b1 = d1.dot(UP), c1 = d1.dot(SD), r1 = Math.hypot(a1, b1), th1 = Math.atan2(a1, b1);
  const path = (t) => {
    if (t <= TR) return C0.clone();
    if (t <= TD) return Cr(t - TR);
    const u = t - TD, th = th1 + 0.004 * u + 0.0056 * u * u, r = r1 - 26 * (1 - Math.exp(-u / 1.2)) - 1.2 * u;
    return ECN.clone().add(loc(r * Math.sin(th), r * Math.cos(th), c1));
  };
  const vel = (t) => path(t + 0.02).sub(path(t - 0.02)).multiplyScalar(25);
  // atitude: pendurada (motor para −Y) → motor para a frente (queima retrógrada) → segue a direção do movimento
  const DOWN = V(0, -1, 0);
  const _q = new THREE.Quaternion();
  const place = (t) => {
    const C = path(t);
    const f = DOWN.clone().lerp(HD, sstep(75.6, 76.6, t)).normalize();
    f.lerp(vel(Math.max(t, TD + 0.3)).normalize(), sstep(77.4, 78.6, t)).normalize();
    f.addScaledVector(SD, Math.sin(t * 0.7) * 0.02 * sstep(75, 76, t)).normalize();
    _q.setFromUnitVectors(DOWN, f);
    const off = V(0, -CEN, 0).applyQuaternion(_q);
    cg.position.copy(C).sub(off); cg.quaternion.copy(_q);
    return { C, fwd: f };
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
        float a = (0.06 + 1.1 * pow(f, 3.0)) * (0.6 + 0.8 * n) * (0.4 + 0.8 * tip) * uK;
        vec3 c = mix(vec3(1.0, 0.32, 0.06), vec3(1.0, 0.85, 0.55), tip * 0.7 + n * 0.3);
        gl_FragColor = vec4(c * a, 1.0); }`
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
  const TA = 85.0, H0a = V(-112, 100, -390), HV = V(20.5, -8.0, -0.6);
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
  // órbita: deslocamentos relativos ao centro da nave, na base local (x = HD, y = cima, z = SD; o sol fica do lado −z).
  // A 1ª chave é a última câmera do lixo: O + (5,5, 10, 23,5) olhando O + (0, −4,2, 0), O = porão (0,6 m acima do centro)
  const W0 = V(5.5, 10.6, 23.5);
  const railO = L.camRail([
    { t: 74.3, p: [W0.dot(HD), W0.y, W0.dot(SD)], l: [0, -3.6, 0], fov: 36 },
    { t: 74.75, p: [W0.dot(HD) * 0.97, W0.y * 0.97, W0.dot(SD) * 0.97], l: [0, -3.7, 0], fov: 36 },
    { t: 75.4, p: [12, 2, -27], l: [-1, 0, 2], fov: 38 },
    { t: 76.5, p: [22, 5, -27], l: [2, -0.5, 0], fov: 40 },
    { t: 77.5, p: [-6, 20, -60], l: [12, -10, 0], fov: 42 },
    { t: 78.6, p: [-24, 9, -28], l: [3, -3, 1], fov: 42 },
    { t: 80.0, p: [-20, 7, -27], l: [1, -2.5, 0], fov: 40 },
    { t: 81.3, p: [-2, 8, -32], l: [-2, -2.5, 0], fov: 40 },
    { t: 82.6, p: [-25, 13, -42], l: [-8, -5, 0], fov: 42 },
    { t: 83.8, p: [-30, 20, -60], l: [5, -8, 0], fov: 44 },
    { t: 84.6, p: [-25, 12, -50], l: [10, -5, 0], fov: 46 },
    { t: 85.3, p: [10, -6, -10], l: [60, -45, 0], fov: 50 }
  ], { smooth: 0, drift: 0.003, tension: 0.5 });
  // mar: coordenadas absolutas (barco na origem)
  const railS = L.camRail([
    { t: 85.0, p: [-8, 46, 40], l: [-6, 40, -300], fov: 42 },
    { t: 85.9, p: [6, 13, 30], l: [-3, 3, -40], fov: 46 },
    // barco inteiro de lado (y ≈ 55–61% da tela), horizonte no meio, riscos atravessando o céu acima
    { t: 86.7, p: [3.2, 2.6, 15.5], l: [-3.3, -1.1, -25.8], fov: 46 },
    { t: 88.4, p: [2.6, 2.35, 13.0], l: [-3.0, -1.0, -27], fov: 46 },
    { t: 89.9, p: [2.2, 2.15, 11.0], l: [-2.8, -0.8, -28], fov: 46 },
    { t: 91.0, p: [2.0, 2.05, 10.2], l: [-2.7, -0.6, -28], fov: 46 },
    { t: 94.0, p: [1.9, 2.0, 9.8], l: [-2.7, -0.6, -28], fov: 46 }
  ], { smooth: 0, drift: 0.002, tension: 0.5 });

  const _v = V(), _w = V(), _u = V();
  const SUN_SEA = V(-0.55, 0.12, -0.83).normalize();
  const SUNV = V(...SUN_R).normalize();
  const hemiSky = new THREE.Color('#05070c'), hemiGnd = new THREE.Color('#4d7fb5');
  const seaSky = new THREE.Color('#3a4a80'), seaGnd = new THREE.Color('#0a1018');

  // Brilhos aditivos e transparências sem profundidade ficam fora do passe de normais do GTAO (lá eles escreviam
  // profundidade e o AO desenhava um quadrado escuro em volta do cocô brilhante e das cabeças dos riscos).
  const noAO = [];
  scene.traverse((o) => {
    const m = o.material; if (!m || Array.isArray(m)) return;
    if (m.blending === THREE.AdditiveBlending || (m.transparent && m.depthWrite === false)) noAO.push(o);
  });
  const hidAO = [];
  scene.onBeforeRender = () => {
    if (!scene.overrideMaterial) return;
    for (const o of noAO) if (o.visible) { o.visible = false; hidAO.push(o); }
  };
  scene.onAfterRender = () => { while (hidAO.length) hidAO.pop().visible = true; };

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
        sp.setSunDir(SUNV); sp.sun.intensity = 4.2; sp.sun.color.set('#fff1e0');
        sp.fill.color.copy(hemiSky); sp.fill.groundColor.copy(hemiGnd); sp.fill.intensity = 0.3;
        sp.stars.material.uniforms.uHz.value.set(-3, -2);
        sp.focus(C.x, C.y, C.z, t < 77.2 ? 30 : 16);
        sp.update(t, camera); E.update(t);
        scene.environmentIntensity = 0.06;
        st.root.visible = t < 80.5;

        // nave: raio-x herdado do cenário anterior some; jatinhos ao soltar; queima de saída de órbita
        c.cutaway(0.65 * (1 - sstep(74.35, 74.95, t)));
        c.rcs(pulse(t, 74.95, 75.9, 0.1, 0.3) + 0.8 * pulse(t, 75.7, 76.6, 0.1, 0.2), t);
        const burn = pulse(t, 76.45, 77.75, 0.15, 0.3); c.burn(burn * (0.85 + 0.15 * Math.sin(t * 40)));
        const plasma = sstep(78.5, 80.3, t) * (1 - sstep(84.3, 85.1, t));
        c.heat(sstep(79.0, 81.2, t));
        const kb = prog(t, 81.3, 84.3);
        c.breakup(kb, t);
        // espalha os pedaços para trás ao longo da trajetória (o arrasto freia uns mais que outros)
        c.pieces.forEach((p, i) => {
          const a = Math.max(0, kb - PI[i].start) / (1 - PI[i].start), e = a * a;
          if (e <= 0) return;
          const ex = new THREE.Matrix4().makeTranslation(PI[i].lat.x * 14 * e, PI[i].drag * 60 * e, PI[i].lat.z * 14 * e);
          p.obj.matrix.premultiply(ex);
        });
        cg.updateMatrixWorld(true);
        // câmera: segue a nave e, depois da quebra, o centro do enxame de pedaços
        const swarm = V(); c.pieces.forEach((p) => swarm.add(p.obj.localToWorld(_v.copy(p.center)))); swarm.multiplyScalar(1 / c.pieces.length);
        const RF = C.clone().lerp(swarm, sstep(82.4, 83.6, t));
        look = railO(t, camera);
        const cp = camera.position.clone(); camera.position.copy(RF).add(loc(cp.x, cp.y, cp.z));
        look = RF.clone().add(loc(look.x, look.y, look.z)); camera.lookAt(look);
        camera.near = 0.2; camera.far = 2000; camera.updateProjectionMatrix();

        // plasma na frente da nave e cauda de fogo
        const fwd = pl.fwd, front = C.clone().addScaledVector(fwd, 4.2);
        const whole = 1 - sstep(0.45, 0.62, kb);
        pU.uT.value = t; pU.uK.value = plasma * whole;
        shock.visible = plasma * whole > 0.01;
        if (shock.visible) { shock.position.copy(front); shock.quaternion.setFromUnitVectors(V(0, 1, 0), fwd); shock.scale.set(3, 2 + 0.8 * plasma, 3); }
        bloom.visible = plasma > 0.01; bloom.position.copy(front); bloom.scale.setScalar((9 + 5 * plasma) * (0.8 + 0.2 * whole)); bloom.material.opacity = plasma * (0.75 + 0.1 * Math.sin(t * 31));
        mainTrail.set(_w.copy(C).addScaledVector(fwd, -3.5), fwd, (12 + 55 * plasma) * plasma, 3.2 * plasma, camera, 0.8 * plasma * whole * (0.9 + 0.1 * Math.sin(t * 23)), 0);
        c.pieces.forEach((p, i) => {
          const a = Math.max(0, kb - PI[i].start) / (1 - PI[i].start), on = plasma * sstep(0, 0.12, a);
          p.obj.localToWorld(_v.copy(p.center)); // centro do pedaço (mundo)
          pieceTrails[i].set(_v, fwd, (14 + 75 * a) * PI[i].size, 3.4 * PI[i].size, camera, on * (0.85 + 0.15 * Math.sin(t * 19 + i)), 4.5 * PI[i].size);
        });
        fireLight.position.copy(front).addScaledVector(fwd, 6); fireLight.intensity = 1.6 * plasma;
        // linhas de ar passando (sensação de velocidade)
        const air = pulse(t, 78.6, 82.4, 0.5, 0.6);
        airTrails.forEach((s, i) => {
          const f = L.fract(t * 1.7 + i / 6), ang = i * 2.1 + 0.4;
          const pos = C.clone().addScaledVector(fwd, 22 - f * 44).addScaledVector(UP, Math.sin(ang) * 4.5).addScaledVector(SD, Math.cos(ang) * 5.5);
          s.set(pos, fwd, 14, 0.25, camera, air * Math.sin(f * Math.PI) * 0.6, 0.0);
        });
        // trajetória tracejada (onde a nave vai passar)
        const dA = pulse(t, 76.35, 78.4, 0.35, 0.35), grow = ease.out(prog(t, 76.35, 77.4));
        dashes.visible = dA > 0.01; dashMat.opacity = dA;
        if (dashes.visible) for (let i = 0; i < NDASH; i++) {
          const k = i / NDASH, ta = Math.max(t, TD) + 0.15 + k * 7.0 * grow, tb = ta + 0.08;
          const a = path(ta), b = path(tb), d = _w.subVectors(b, a), len = d.length();
          _m4.lookAt(a, b, V(0, 1, 0)); _m4.setPosition(_p.copy(a).addScaledVector(d, 0.5));
          const sc = 0.3 + 0.4 * k; _m4.scale(_s.set(sc, sc, len * 0.6));
          dashes.setMatrixAt(i, _m4);
        }
        dashes.instanceMatrix.needsUpdate = true;
        for (let i = 0; i < 4; i++) fires.push(null);

        // rótulos (no máximo 2 por vez)
        ui.label('nave', 'Nave de carga', C.clone().add(V(0, 1.2, 0)), pulse(t, 74.45, 75.85, 0.25, 0.25), { cls: 'plain', stem: 70, dx: 40 });
        ui.label('freio', 'Motor freia a nave', C.clone().addScaledVector(fwd, 7.5), pulse(t, 76.6, 77.95, 0.25, 0.25), { cls: 'accent', stem: 70, dy: -10 });
        const limb = C.clone().addScaledVector(HD, 60); limb.sub(ECN).normalize().multiplyScalar(EARTH.R * 1.05).add(ECN);
        ui.label('atm', 'Atmosfera', limb, pulse(t, 77.75, 79.5, 0.25, 0.25), { cls: 'good', stem: 70 });
        ui.label('aq', 'Aquecimento', front, pulse(t, 80.05, 81.95, 0.25, 0.25), { cls: 'warn', stem: 80, dx: -30 });
        const below = RF.clone().addScaledVector(HD, 25).addScaledVector(SD, 10).sub(ECN).normalize().multiplyScalar(EARTH.R).add(ECN);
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
          camera.fov = lerp(46, 8.5, z) + 0.5 * sstep(92.8, 94, t); look = _u;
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
        ui.label('risco', 'Lixo e cocô queimando', H.clone().addScaledVector(HVn, -14), pulse(t, 87.1, 89.75, 0.3, 0.3), { cls: 'warn', stem: 0, dy: 70, dx: 40 });
        ui.seal('Representação ilustrativa', pulse(t, 90.8, 94.5, 0.3, 0.3));
      }

      // nuvem clara na passagem órbita → mar
      const va = sstep(84.75, TS, t) * (1 - sstep(TS, 85.75, t));
      veil.visible = va > 0.003;
      if (veil.visible) {
        const d = Math.max(0.5, camera.near * 4); const h = 2 * d * Math.tan(camera.fov * Math.PI / 360) * 1.3;
        veil.position.copy(camera.position).addScaledVector(_v.set(0, 0, -1).applyQuaternion(camera.quaternion), d);
        veil.quaternion.copy(camera.quaternion); veil.scale.set(h * camera.aspect, h, 1);
        veilU.uA.value = va; veilU.uT.value = t; veilU.uC.value.set(inSea ? '#8a8aa8' : '#e0c6b6');
      }
    }
  };
}
