// Mar ao crepúsculo (cenário reentrada, dono: agente orbita). Unidades em METROS, barco na origem, proa para +X.
//   const M = makeSea(L, { sunDir })
//   M.group (céu + mar + barco + marinheiro), M.boat (Group que balança), M.sailor (makeAstronaut 'iss' como pescador)
//   M.lamp (PointLight do lampião), M.lampPos (mundo), M.waveH(x, z, t) (altura da onda, igual à do shader)
//   M.update(t, camera, fires)   fires = [{ p: Vector3 mundo, i: intensidade }] (até 4) → brilho refletido no mar
import * as THREE from 'three';
import * as Mt from '../comum/materials.js';
import { NOISE } from '../comum/materials.js';
import { Bake, TM, glowTex } from '../comum/espaco.js';
import { makeAstronaut, POSES } from '../comum/astronauta.js';

// ondas: [dirX, dirZ, comprimento, amplitude, fase]
const WAVES = [[0.8, 0.6, 11, 0.2, 0.0], [-0.3, 0.95, 6.5, 0.11, 1.7], [0.95, -0.3, 3.7, 0.05, 4.1], [0.45, 0.89, 2.2, 0.02, 2.3]];
const WV = WAVES.map(([dx, dz, lam, A, ph]) => { const n = Math.hypot(dx, dz), k = 2 * Math.PI / lam; return { dx: dx / n, dz: dz / n, k, A, w: Math.sqrt(9.8 * k), ph }; });
export function waveH(x, z, t, nV = 3) {
  let h = 0; for (let i = 0; i < nV; i++) { const W = WV[i]; h += W.A * Math.sin(W.k * (W.dx * x + W.dz * z) - W.w * t + W.ph); }
  return h;
}

const GLSL_WAVES = `
const int NW = 4;
uniform vec4 uW[4]; uniform vec2 uWk[4]; // uW: dirX, dirZ, k, A   uWk: w, fase
float wH(vec2 p, float t, int n, out vec2 grad){ float h = 0.0; grad = vec2(0.0);
  for (int i = 0; i < NW; i++) { if (i >= n) break; vec4 W = uW[i]; float a = W.z * dot(W.xy, p) - uWk[i].x * t + uWk[i].y;
    h += W.w * sin(a); grad += W.w * W.z * cos(a) * W.xy; }
  return h; }`;

const GLSL_SKY = `
uniform vec3 uZen, uMid, uHor, uGlow, uGlow2, uSunD;
vec3 skyCol(vec3 d){
  float he = max(d.y, 0.0);
  vec3 c = mix(uHor, uMid, smoothstep(0.0, 0.22, he)); c = mix(c, uZen, smoothstep(0.18, 0.85, he));
  vec2 a = normalize(d.xz + vec2(1e-5)), s = normalize(uSunD.xz); float az = max(dot(a, s), 0.0);
  c += uGlow * pow(az, 3.0) * exp(-he * 6.0) + uGlow2 * pow(az, 14.0) * exp(-he * 26.0);
  return c; }`;

export function makeSea(L, o = {}) {
  const group = new THREE.Group(); group.name = 'mar';
  const sunD = new THREE.Vector3(...(o.sunDir ?? [-0.72, -0.05, -0.69])).normalize();
  const C = (h) => new THREE.Color(h);
  const SU = {
    uZen: { value: C('#060c1f') }, uMid: { value: C('#16224a') }, uHor: { value: C('#4a4a78') },
    uGlow: { value: C('#d0643a').multiplyScalar(0.9) }, uGlow2: { value: C('#ffb070').multiplyScalar(1.1) }, uSunD: { value: sunD },
    uNoise: { value: NOISE }, uT: { value: 0 }
  };

  /* ---------- céu (cúpula que acompanha a câmera; não grava profundidade) ---------- */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(520, 48, 24), new THREE.ShaderMaterial({
    uniforms: SU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `${GLSL_SKY}
      uniform sampler2D uNoise; uniform float uT; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); vec3 c = skyCol(d);
        // faixas de nuvens finas (silhuetas escuras com a borda acesa pelo poente)
        float e = d.y; vec2 p = d.xz / (e + 0.07) * 0.045 + vec2(uT * 0.002, 0.0);
        float n = texture2D(uNoise, p).g * 0.6 + texture2D(uNoise, p * 2.7 + 0.3).r * 0.4;
        float cl = smoothstep(0.5, 0.72, n) * smoothstep(0.015, 0.08, e) * (1.0 - smoothstep(0.32, 0.6, e));
        vec2 a = normalize(d.xz + vec2(1e-5)); float az = max(dot(a, normalize(uSunD.xz)), 0.0);
        vec3 cc = mix(vec3(0.012, 0.014, 0.03), uGlow * 0.55 + uGlow2 * 0.25, pow(az, 4.0) * (1.0 - smoothstep(0.0, 0.25, e)));
        c = mix(c, cc, cl * 0.8);
        gl_FragColor = vec4(c, 1.0); }`
  }));
  dome.renderOrder = -30; dome.frustumCulled = false; group.add(dome);

  /* ---------- mar: grade polar em volta do barco (densa perto, larga longe) ---------- */
  const NR = 190, NA = 224, RMAX = 900, pos = [], idx = [];
  for (let i = 0; i < NR; i++) {
    const r = RMAX * Math.pow(i / (NR - 1), 2.3);
    for (let j = 0; j < NA; j++) { const a = j / NA * Math.PI * 2; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); }
  }
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NA; j++) {
    const a = i * NA + j, b = i * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, b, c, b, d, c);   // anti-horário visto de cima (normal para +y)
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setIndex(idx);
  const W4 = WV.map((W) => new THREE.Vector4(W.dx, W.dz, W.k, W.A)), Wk = WV.map((W) => new THREE.Vector2(W.w, W.ph));
  const OU = {
    ...SU, uW: { value: W4 }, uWk: { value: Wk },
    uFire: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 100, -400, 0)) }, uFireCol: { value: C('#ffae5c') },
    uLamp: { value: new THREE.Vector3(0, 3, 0) }, uLampCol: { value: C('#ffb35c').multiplyScalar(1.2) },
    uDeep: { value: C('#03101c') }, uAmb: { value: 0.9 }
  };
  const ocean = new THREE.Mesh(sg, new THREE.ShaderMaterial({
    uniforms: OU, fog: false,
    vertexShader: `${GLSL_WAVES}
      uniform float uT; varying vec3 vW;
      void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vec2 g;
        float r = length(position.xz); float h = wH(w.xz, uT, 3, g) * (1.0 - smoothstep(40.0, 120.0, r));
        w.y += h; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `${GLSL_WAVES}
      ${GLSL_SKY}
      uniform float uT, uAmb; uniform sampler2D uNoise; uniform vec4 uFire[4]; uniform vec3 uFireCol, uLamp, uLampCol, uDeep; varying vec3 vW;
      void main(){
        float dist = length(vW.xz - cameraPosition.xz);
        vec2 g; wH(vW.xz, uT, 4, g); g *= 1.0 - smoothstep(60.0, 260.0, dist) * 0.7;
        // marolas finas (ruído rolando), mais fracas longe para não serrilhar
        float fa = 1.0 - smoothstep(8.0, 120.0, dist);
        vec2 q = vW.xz * 0.11; vec4 n1 = texture2D(uNoise, q + vec2(uT * 0.013, uT * 0.008)), n2 = texture2D(uNoise, q * 2.3 - vec2(uT * 0.017, -uT * 0.011));
        g += ((n1.rg - 0.5) * 0.16 + (n2.gb - 0.5) * 0.10) * fa;
        vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
        vec3 V = normalize(cameraPosition - vW);
        float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
        vec3 R = reflect(-V, N); R.y = abs(R.y);
        vec3 col = uDeep * uAmb * (0.4 + 0.6 * N.y) + skyCol(R) * F * vec3(0.5, 0.52, 0.62);  // água mais escura que o céu (lia como céu)
        // caminho de brilho do poente
        vec3 sd = normalize(vec3(uSunD.x, 0.035, uSunD.z));
        col += uGlow2 * pow(max(dot(R, sd), 0.0), 500.0) * 1.3 + uGlow * pow(max(dot(R, sd), 0.0), 30.0) * 0.06;
        // reflexo dos riscos de fogo
        for (int i = 0; i < 4; i++) { vec4 f = uFire[i]; if (f.w <= 0.0) continue; vec3 Ld = normalize(f.xyz - vW);
          float c = max(dot(R, Ld), 0.0); col += uFireCol * f.w * (pow(c, 400.0) * 0.6); }
        // lampião do barco
        vec3 Lp = uLamp - vW; float dl = length(Lp); float cl = max(dot(R, Lp / dl), 0.0);
        col += uLampCol * (pow(cl, 80.0) * 1.5) * 3.0 / (1.0 + dl * dl * 0.12);
        // longe: funde com o horizonte do céu
        vec3 hd = normalize(vec3(-V.x, 0.0, -V.z));
        col = mix(col, skyCol(hd), smoothstep(220.0, 620.0, dist));
        gl_FragColor = vec4(col, 1.0); }`
  }));
  ocean.frustumCulled = false; ocean.renderOrder = -5; group.add(ocean);

  /* ---------- barco de pesca (~6,2 m) ---------- */
  const boat = new THREE.Group(); boat.name = 'barco'; group.add(boat);
  const hullMat = Mt.paint('#ffffff', { key: 'boatHull', m: { vertexColors: true, roughness: 0.55, metalness: 0.05 }, scale: 1.4, streak: 0.5 });
  hullMat.side = THREE.DoubleSide;
  const wood = Mt.wood('#8a5a34', { key: 'boatWood' }), woodDk = Mt.wood('#5b3a22', { key: 'boatWoodDk' });
  const white = Mt.paint('#e9e5da', { key: 'boatWhite', scale: 1.2 }), teal = Mt.paint('#2f6f78', { key: 'boatTeal' });
  const dark = Mt.steel('#2c3034', { key: 'boatDark', m: { roughness: 0.5 } }), orange = Mt.plastic('#e8612c', { key: 'boatBuoy' });
  const glassD = new THREE.MeshStandardMaterial({ color: '#1a2430', roughness: 0.1, metalness: 0.6 });
  const rope = Mt.fabric('#b9a27a', { key: 'boatRope', scale: 0.05 });
  const net = Mt.fabric('#3f5a44', { key: 'boatNet', scale: 0.08, bump: 0.8 });
  const X0 = -3.1, LEN = 6.2;
  const bW = (u) => 1.12 * Math.pow(Math.max(0, Math.sin(Math.PI * (0.18 + 0.82 * u))), 0.75);
  const kD = (u) => 0.82 - 0.55 * L.sstep(0.68, 1, u);
  const sh = (u) => 0.5 + 0.5 * Math.pow(L.sstep(0.5, 1, u), 1.4) + 0.05 * (1 - u);
  {
    const NU = 40, NV = 26, P = [], Cc = [], I = [];
    const cRed = C('#6e2a22'), cBlk = C('#16181a'), cWh = C('#e8e3d8'), cTe = C('#2f6f78'), cc = new THREE.Color();
    const ring = (u) => {
      const b = Math.max(bW(u), 0.002), d = kD(u), s = sh(u), pts = [];
      for (let j = 0; j <= NV; j++) {
        const v = j / NV * 2 - 1; // −1 bombordo (topo) … 1 boreste (topo)
        let y, z; const av = Math.abs(v);
        if (av > 0.72) { const k = (av - 0.72) / 0.28; y = s * k; z = Math.sign(v) * b * (1 + 0.06 * k); }
        else { const th = v / 0.72 * Math.PI / 2; z = b * Math.sin(th); y = -d * Math.pow(Math.cos(th), 0.75); }
        pts.push([z, y]);
      }
      return pts;
    };
    for (let i = 0; i <= NU; i++) {
      const u = i / NU, x = X0 + u * LEN;
      ring(u).forEach(([z, y]) => {
        P.push(x, y, z);
        const s = sh(u);
        cc.copy(y < -0.2 ? cRed : y < -0.12 ? cBlk : y > s - 0.13 ? cTe : cWh); Cc.push(cc.r, cc.g, cc.b);
      });
    }
    const n = NV + 1;
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; I.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setIndex(I); g.computeVertexNormals();
    const hull = new THREE.Mesh(g, hullMat); hull.castShadow = hull.receiveShadow = true; boat.add(hull);
    // espelho de popa
    const r0 = ring(0), shp = new THREE.Shape(r0.map(([z, y]) => new THREE.Vector2(-z, y)));
    const tg = new THREE.ShapeGeometry(shp); tg.rotateY(Math.PI / 2); tg.translate(X0, 0, 0);
    const cs = []; const tp = tg.attributes.position; for (let k = 0; k < tp.count; k++) { const y = tp.getY(k); cc.copy(y < -0.2 ? cRed : y > sh(0) - 0.13 ? cTe : cWh); cs.push(cc.r, cc.g, cc.b); }
    tg.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
    const tr = new THREE.Mesh(tg, hullMat); tr.castShadow = true; boat.add(tr);
  }
  const B = new Bake();
  // amuradas (madeira) ao longo da borda
  for (const sgn of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push(new THREE.Vector3(X0 + u * LEN, sh(u) + 0.02, sgn * Math.max(bW(u), 0.01) * 1.06)); }
    B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 6), woodDk);
  }
  // convés (tábuas)
  const DY = -0.4;
  for (let k = -3; k <= 3; k++) {
    const zz = k * 0.13; const us = []; for (let i = 0; i <= 24; i++) { const u = i / 24; if (bW(u) * 0.82 > Math.abs(zz) + 0.06 && kD(u) > 0.42) us.push(u); }
    if (us.length < 2) continue; const u0 = us[0], u1 = us[us.length - 1];
    B.add(new THREE.BoxGeometry((u1 - u0) * LEN, 0.04, 0.12), k % 2 ? wood : woodDk, TM(X0 + (u0 + u1) / 2 * LEN, DY, zz));
  }
  // bancos
  for (const u of [0.18, 0.62]) B.add(new THREE.BoxGeometry(0.28, 0.05, bW(u) * 2.0), wood, TM(X0 + u * LEN, sh(u) - 0.18, 0));
  // casaria (cabine do leme)
  const cx = X0 + 0.42 * LEN;
  B.add(new THREE.BoxGeometry(1.25, 1.25, 1.35), white, TM(cx, DY + 0.64, 0));
  B.add(new THREE.BoxGeometry(1.45, 0.08, 1.55), teal, TM(cx, DY + 1.3, 0));
  B.add(new THREE.BoxGeometry(0.03, 0.42, 1.0), glassD, TM(cx + 0.63, DY + 0.95, 0));
  for (const sgn of [-1, 1]) B.add(new THREE.BoxGeometry(0.75, 0.38, 0.03), glassD, TM(cx + 0.1, DY + 0.95, sgn * 0.68));
  B.add(new THREE.BoxGeometry(0.03, 0.8, 0.55), woodDk, TM(cx - 0.63, DY + 0.45, 0.25));
  // mastro, verga e estais
  const mx = cx - 0.2, mTop = 3.0;
  B.add(new THREE.CylinderGeometry(0.035, 0.05, mTop - DY - 1.3, 10), wood, TM(mx, (mTop + DY + 1.3) / 2, 0));
  B.add(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), wood, TM(mx, mTop - 0.55, 0, Math.PI / 2));
  B.rod(new THREE.Vector3(mx, mTop, 0), new THREE.Vector3(X0 + LEN - 0.05, sh(1) + 0.05, 0), 0.008, dark);
  B.rod(new THREE.Vector3(mx, mTop, 0), new THREE.Vector3(X0 + 0.1, sh(0) + 0.05, 0), 0.008, dark);
  for (const sgn of [-1, 1]) B.rod(new THREE.Vector3(mx, mTop - 0.55, sgn * 0.7), new THREE.Vector3(mx - 0.2, sh(0.4) + 0.02, sgn * bW(0.4)), 0.006, dark);
  // lampião
  B.add(new THREE.CylinderGeometry(0.09, 0.07, 0.05, 12), dark, TM(mx, mTop + 0.04, 0));
  B.add(new THREE.ConeGeometry(0.11, 0.1, 12), dark, TM(mx, mTop + 0.33, 0));
  for (let k = 0; k < 4; k++) { const a = k / 4 * Math.PI * 2 + 0.4; B.add(new THREE.BoxGeometry(0.012, 0.24, 0.012), dark, TM(mx + Math.cos(a) * 0.075, mTop + 0.17, Math.sin(a) * 0.075)); }
  // motor de popa
  B.add(new THREE.BoxGeometry(0.42, 0.5, 0.34), dark, TM(X0 - 0.18, sh(0) + 0.12, 0));
  B.add(new THREE.BoxGeometry(0.12, 0.8, 0.1), dark, TM(X0 - 0.22, sh(0) - 0.45, 0));
  B.add(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), dark, TM(X0 + 0.2, sh(0) + 0.15, 0, 0, 0, 1.3));
  // boias penduradas na borda e rolo de corda, rede amontoada na proa
  for (const [u, sgn] of [[0.3, 1], [0.55, 1], [0.75, 1], [0.35, -1], [0.62, -1]]) {
    const z = sgn * bW(u) * 1.1; B.add(new THREE.SphereGeometry(0.14, 14, 10), orange, TM(X0 + u * LEN, sh(u) - 0.3, z + sgn * 0.08));
    B.rod(new THREE.Vector3(X0 + u * LEN, sh(u) + 0.02, z), new THREE.Vector3(X0 + u * LEN, sh(u) - 0.17, z + sgn * 0.08), 0.008, rope);
  }
  B.add(new THREE.TorusGeometry(0.2, 0.05, 8, 20), rope, TM(X0 + 0.12 * LEN, DY + 0.06, 0.35, Math.PI / 2));
  B.add(new THREE.TorusGeometry(0.15, 0.045, 8, 18), rope, TM(X0 + 0.12 * LEN, DY + 0.13, 0.35, Math.PI / 2));
  const rdN = L.rng(9);
  for (let k = 0; k < 9; k++) B.add(new THREE.SphereGeometry(0.2 + rdN() * 0.12, 10, 8), net, TM(X0 + (0.13 + rdN() * 0.12) * LEN, DY + 0.12 + rdN() * 0.1, (rdN() - 0.5) * 0.9, 0, 0, 0, 1.3, 0.55, 1));
  // caixas de peixe
  B.add(new THREE.BoxGeometry(0.5, 0.25, 0.4), Mt.plastic('#3d6fa8', { key: 'boatBox' }), TM(X0 + 0.28 * LEN, DY + 0.14, -0.45, 0, 0.2));
  B.add(new THREE.BoxGeometry(0.5, 0.25, 0.4), Mt.plastic('#3d6fa8', { key: 'boatBox' }), TM(X0 + 0.28 * LEN, DY + 0.39, -0.42, 0, -0.1));
  B.build(boat, { cast: true, receive: true });
  // vidro do lampião (brilha) + halo
  const lampGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.22, 12), L.glow('#ffc36e', 3.5, { toneMapped: false }));
  lampGlass.position.set(mx, mTop + 0.17, 0); boat.add(lampGlass);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(64), color: '#ffb35c', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.position.copy(lampGlass.position); halo.scale.setScalar(1.3); boat.add(halo);
  const lamp = new THREE.PointLight('#ffb35c', 0, 0, 2); lamp.position.copy(lampGlass.position); boat.add(lamp);

  /* ---------- pescador (boneco articulado do agente apollo, roupa comum) ---------- */
  const sailor = makeAstronaut(L, { outfit: 'iss', seed: 4, shirt: '#b8542f', pants: '#2d3440', skin: '#a8724e', hair: '#2a1d15' });
  sailor.root.position.set(X0 + 0.74 * LEN, DY + 0.965, -0.1); sailor.root.rotation.y = Math.PI * 0.92;
  sailor.root.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  boat.add(sailor.root);
  // boné
  const capB = new Bake();
  capB.add(new THREE.SphereGeometry(0.105, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), Mt.fabric('#2b4a6b', { key: 'boatCap' }), TM(0, 0, 0, 0, 0, 0, 1, 0.75, 1.08));
  capB.add(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 16, 1, false, -Math.PI / 2, Math.PI), Mt.fabric('#2b4a6b', { key: 'boatCap' }), TM(0, 0.004, 0.05, 0, 0, 0, 0.75, 1, 1.15));
  const cap = new THREE.Group(); capB.build(cap, { cast: true });
  cap.position.set(0, 0.13, 0.0); cap.rotation.x = -0.12;
  (sailor.anchors.head ?? sailor.joints.head).add(cap);

  const _v = new THREE.Vector3();
  return {
    group, boat, sailor, lamp, ocean, dome, uniforms: OU, waveH, sunDir: sunD,
    lampPos: () => lampGlass.getWorldPosition(_v).clone(),
    update(t, cam, fires = []) {
      SU.uT.value = t; dome.position.copy(cam.position);
      // barco balança com as ondas (mesma função do shader)
      const h = waveH(0, 0, t), hx = (waveH(1.6, 0, t) - waveH(-1.6, 0, t)) / 3.2, hz = (waveH(0, 0.8, t) - waveH(0, -0.8, t)) / 1.6;
      boat.position.y = 0.08 + h * 0.8; boat.rotation.z = Math.atan(hx) * 0.7; boat.rotation.x = -Math.atan(hz) * 0.7;
      boat.updateMatrixWorld(true);
      OU.uLamp.value.copy(lampGlass.getWorldPosition(_v));
      for (let i = 0; i < 4; i++) { const f = fires[i]; const u = OU.uFire.value[i]; if (f) u.set(f.p.x, f.p.y, f.p.z, f.i); else u.w = 0; }
    }
  };
}
