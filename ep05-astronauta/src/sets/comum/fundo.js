// Fundo de espaço para os cenários internos (dono: integrador). Substitui o estúdio azul: céu preto com estrelas
// e Via Láctea, brilho do sol e uma Terra BARATA (textura equiretangular gerada uma vez na CPU + casca de atmosfera),
// sempre "no infinito" (acompanha a câmera, sem paralaxe). Mantém as luzes do L.studio (iluminação interna legível).
//   const rig = spaceBackdrop(L, scene, { studio:{...opções do L.studio}, earth:{ dir:[x,y,z], ang: 0.9 } })
//   a cada quadro: rig.focus(x,y,z,size) (como antes) e rig.update(t, camera) DEPOIS de posicionar a câmera.
//   earth.dir: direção (mundo) do centro da Terra vista da câmera; earth.ang: raio angular (rad). Padrão: embaixo/atrás.
import * as THREE from 'three';
import { glowTex } from './espaco.js';

let _earthTex = null;
function earthTexture(L) {
  if (_earthTex) return _earthTex;
  const W = 1024, H = 512, rd = L.rng(505), G = 64, grid = new Float32Array(G * G * 2);
  for (let i = 0; i < grid.length; i++) grid[i] = rd();
  const vn = (x, y, o) => { // ruído de valor periódico em x
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const g = (a, b) => grid[(((b % G) + G) % G * G + (((a % G) + G) % G)) * 2 + o];
    return (g(xi, yi) * (1 - sx) + g(xi + 1, yi) * sx) * (1 - sy) + (g(xi, yi + 1) * (1 - sx) + g(xi + 1, yi + 1) * sx) * sy;
  };
  const fbm = (x, y, o, n, per) => { let s = 0, a = 0.5, f = 1; for (let k = 0; k < n; k++) { s += a * vn(x * f % (per * f) + 0, y * f, o); a *= 0.5; f *= 2; } return s; };
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d'), im = cx.createImageData(W, H), d = im.data;
  for (let j = 0; j < H; j++) {
    const lat = (0.5 - j / H) * Math.PI, ice = Math.abs(lat) > 1.22;
    for (let i = 0; i < W; i++) {
      const u = i / W * 8, v = j / H * 4;
      const land = fbm(u + 3.1, v + 1.7, 0, 6, 8), cl = fbm(u * 1.6 + 9.0, v * 2.2 + 4.0, 1, 5, 12.8) * (0.8 + 0.3 * Math.cos(lat * 9));
      let r, g, b;
      if (ice) { r = 235; g = 240; b = 245; }
      else if (land > 0.54) { const k = Math.min(1, (land - 0.54) * 6), dry = fbm(u * 3, v * 3, 1, 3, 24); r = 70 + 90 * dry * k; g = 95 + 40 * dry; b = 45 + 20 * dry; }
      else { const k = Math.max(0, (0.54 - land) * 3); r = 14 + 20 * (1 - k); g = 52 + 50 * (1 - k); b = 110 + 50 * (1 - k); }
      const c = Math.max(0, Math.min(1, (cl - 0.56) * 2.6)) * 0.9;
      const o = (j * W + i) * 4; d[o] = r + (245 - r) * c; d[o + 1] = g + (248 - g) * c; d[o + 2] = b + (252 - b) * c; d[o + 3] = 255;
    }
  }
  cx.putImageData(im, 0, 0);
  _earthTex = new THREE.CanvasTexture(cv); _earthTex.colorSpace = THREE.SRGBColorSpace; _earthTex.anisotropy = 4;
  return _earthTex;
}

export function spaceBackdrop(L, scene, o = {}) {
  const rig = L.studio(scene, { ...(o.studio || {}), backdrop: false, fog: false, bg: '#010205' });
  scene.fog = null; scene.background = new THREE.Color('#010205');
  // estrelas (mesmo visual do makeSpace, sem as luzes dele)
  const rd = L.rng(o.seed ?? 77), Rst = 420, pos = [], col = [], v = new THREE.Vector3();
  const tints = ['#ffffff', '#dfe8ff', '#fff1dc', '#cfdcff', '#ffe2c0'];
  const add = (m, tint) => { pos.push(v.x * Rst, v.y * Rst, v.z * Rst); const c = new THREE.Color(tint); col.push(c.r * m, c.g * m, c.b * m); };
  for (let i = 0; i < 3600; i++) { v.set(rd() * 2 - 1, rd() * 2 - 1, rd() * 2 - 1); if (v.lengthSq() > 1 || v.lengthSq() < 0.01) { i--; continue; } v.normalize(); add(0.3 + Math.pow(rd(), 5.5) * 2.4, tints[Math.floor(rd() * 5)]); }
  const ax = new THREE.Vector3(0.35, 0.8, -0.48).normalize(), uu = new THREE.Vector3(1, 0, 0).cross(ax).normalize(), ww = ax.clone().cross(uu);
  for (let i = 0; i < 5200; i++) { const a = rd() * Math.PI * 2, g = (rd() + rd() + rd() - 1.5) * 0.16; v.copy(uu).multiplyScalar(Math.cos(a)).addScaledVector(ww, Math.sin(a)).addScaledVector(ax, g).normalize(); add(0.12 + Math.pow(rd(), 4) * 0.9, rd() < 0.5 ? '#e8ddff' : '#fff0dd'); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.4 * (L.W / 1080), sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  stars.frustumCulled = false; stars.renderOrder = -20; scene.add(stars);
  // sol
  const sunDir = rig.dir.clone();
  const glare = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(256, [[0, 'rgba(255,255,255,1)'], [0.06, 'rgba(255,250,235,1)'], [0.14, 'rgba(255,235,200,0.45)'], [0.4, 'rgba(255,210,160,0.10)'], [1, 'rgba(255,200,150,0)']]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  glare.scale.setScalar(120); glare.renderOrder = -15; glare.frustumCulled = false; scene.add(glare);
  // Terra barata
  const eo = o.earth === false ? null : (o.earth || {});
  let earth = null, eDir = null, eAng = 0;
  if (eo) {
    eDir = new THREE.Vector3(...(eo.dir ?? [0, -0.93, -0.36])).normalize(); eAng = eo.ang ?? 0.95;
    earth = new THREE.Group(); earth.renderOrder = -12;
    const lightDir = sunDir.clone();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.ShaderMaterial({
      uniforms: { map: { value: earthTexture(L) }, uSun: { value: lightDir } },
      vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ vec3 c = texture2D(map, vUv).rgb; c = pow(c, vec3(2.2)); float l = dot(vN, normalize(uSun));
          float day = smoothstep(-0.12, 0.25, l); float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.5);
          vec3 col = c * (0.04 + 1.0 * max(l, 0.0)) * day + vec3(0.25, 0.5, 1.0) * f * 0.9 * smoothstep(-0.3, 0.3, l);
          vec3 h = normalize(normalize(uSun) + vV); float spec = pow(max(dot(vN, h), 0.0), 60.0) * (1.0 - step(0.3, c.g - c.b + 0.25)) * day;
          col += vec3(1.0, 0.95, 0.85) * spec * 0.6; gl_FragColor = vec4(col, 1.0); }`,
      fog: false, depthWrite: false
    }));
    ball.renderOrder = -12; ball.rotation.z = 0.35; ball.rotation.y = eo.spin0 ?? 1.2; earth.add(ball); earth.userData.ball = ball;
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.025, 96, 64), new THREE.ShaderMaterial({
      uniforms: { uSun: { value: lightDir } },
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `uniform vec3 uSun; varying vec3 vN; varying vec3 vV; void main(){ float r = 1.0 - abs(dot(vN, vV)); float a = pow(r, 3.0) * smoothstep(-0.35, 0.3, dot(vN, normalize(uSun))); gl_FragColor = vec4(vec3(0.35, 0.62, 1.0) * a * 1.6, a); }`,
      transparent: true, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false, fog: false
    }));
    atmo.renderOrder = -11; earth.add(atmo);
    earth.traverse((m) => { m.frustumCulled = false; m.castShadow = m.receiveShadow = false; });
    scene.add(earth);
  }
  const D = 380;
  return {
    ...rig, stars, glare, earth,
    setEarth(dir, ang) { if (dir) eDir.set(...dir).normalize(); if (ang) eAng = ang; },
    update(t, cam) {
      stars.position.copy(cam.position);
      glare.position.copy(cam.position).addScaledVector(sunDir, D);
      if (earth) {
        const R = D * Math.sin(eAng);
        earth.position.copy(cam.position).addScaledVector(eDir, D); earth.scale.setScalar(R);
        earth.userData.ball.rotation.y = (eo.spin0 ?? 1.2) + t * 0.004;
      }
    }
  };
}

/** Casco de módulo cilíndrico em CORTE (eixo x), aberto na frente (+z), para cenários internos parecerem DENTRO da estação.
 *  hullShell(L, Mt, { x0, x1, cy, cz, r, cutZ, thick, ends:true }) → THREE.Group (4 draw calls).
 *  A abertura é onde z > cutZ, ou o.open = [θa, θb] graus (θ a partir de +z, 90 = topo, 270 = baixo), ex. [-60, 100] abre frente e teto; parede interna branca com nervuras, manta branca por fora, face de corte bege. */
export function hullShell(L, Mt, o = {}) {
  const x0 = o.x0 ?? -3, x1 = o.x1 ?? 3, cy = o.cy ?? 1.5, cz = o.cz ?? 0, r = o.r ?? 2.4, th = o.thick ?? 0.16;
  const cosC = Math.max(-0.95, Math.min(0.95, ((o.cutZ ?? 1.0) - cz) / r)), a = Math.acos(cosC);
  const A0 = o.open ? o.open[1] * Math.PI / 180 : a, A1 = o.open ? (o.open[0] + 360) * Math.PI / 180 : Math.PI * 2 - a, NS = 120; // open: [θini, θfim] em graus (abertura), 90 = topo // θ a partir de +z: z = cz + R cosθ, y = cy + R sinθ
  const P = (R, th_, x) => [x, cy + R * Math.sin(th_), cz + R * Math.cos(th_)];
  // grade (u ao longo de θ, v ao longo de x) → geometria indexada
  function sheet(fn, nu, nv) {
    const pos = [], idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) pos.push(...fn(i / nu, j / nv));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; idx.push(k, k + 1, k + nu + 1, k + 1, k + nu + 2, k + nu + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
  }
  const merge = (list) => { const out = []; let off = 0; const pos = [], idx = []; list.forEach((gg) => { const pa = gg.attributes.position.array; pos.push(...pa); gg.index.array.forEach((q) => idx.push(q + off)); off += pa.length / 3; }); const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return geo; };
  const g = new THREE.Group(); g.name = 'casco';
  const inner = Mt.panelWhite('#8f9aa2', { key: 'hullIn', m: { side: THREE.DoubleSide } }), outer = Mt.fabric('#ecece7', { key: 'hullOut', m: { side: THREE.DoubleSide } });
  const sec = Mt.panelWhite('#d6cdb9', { key: 'hullSec', m: { side: THREE.DoubleSide } }), ribM = Mt.panelWhite('#6f7a82', { key: 'hullRib' });
  const lerp = (p, q, k) => p + (q - p) * k;
  g.add(new THREE.Mesh(sheet((u, v) => P(r, lerp(A0, A1, u), lerp(x0, x1, v)), NS, 1), inner));
  g.add(new THREE.Mesh(sheet((u, v) => P(r + th, lerp(A0, A1, u), lerp(x0, x1, v)), NS, 1), outer));
  // nervuras: faixas salientes por dentro a cada 1,2 m
  const ribs = []; for (let x = x0 + 0.4; x < x1 - 0.1; x += 1.2) {
    ribs.push(sheet((u, v) => P(r - 0.06, lerp(A0, A1, u), x + (v - 0.5) * 0.08), NS, 1));
    ribs.push(sheet((u, v) => P(lerp(r, r - 0.06, v), lerp(A0, A1, u), x - 0.04), NS, 1));
    ribs.push(sheet((u, v) => P(lerp(r, r - 0.06, v), lerp(A0, A1, u), x + 0.04), NS, 1));
  }
  if (ribs.length) g.add(new THREE.Mesh(merge(ribs), ribM));
  // faces de corte (bordas da abertura) e anéis das pontas
  const secs = [A0, A1].map((A) => sheet((u, v) => P(lerp(r, r + th, u), A, lerp(x0, x1, v)), 1, 1));
  if (o.ends !== false) for (const x of [x0, x1]) secs.push(sheet((u, v) => P(lerp(r, r + th, v), lerp(A0, A1, u), x), NS, 1));
  g.add(new THREE.Mesh(merge(secs), sec));
  g.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = true; } });
  return g;
}
