// Espaço (dono: agente orbita): céu de estrelas + Via Láctea, sol duro com sombra, brilho do sol, luz da Terra (earthshine).
//   const sp = makeSpace(L, scene, { sunDir:[x,y,z], radius: 450, shadowMap: 4096, sun: 4.2, earthshine: 0.35 })
//   a cada quadro: sp.update(t, camera) (estrelas e brilho do sol acompanham a câmera) e sp.focus(x,y,z,size) (sombra)
//   sp.sun (DirectionalLight), sp.fill (HemisphereLight: céu preto em cima, azul da Terra embaixo), sp.stars, sp.dir
// Também exporta utilitários de modelagem usados pelas peças comuns do espaço (estação, cargueiro):
//   Bake (junta geometrias por material → 1 draw call por material), TM (matriz por posição/rotação/escala), strut.
import * as THREE from 'three';

const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
/** matriz de transformação: posição, rotação (Euler XYZ) e escala */
export function TM(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
}
/** matriz que leva o eixo +Y de uma geometria para o segmento a→b (centro no meio). */
export function segM(a, b, sx = 1, sz = 1) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return { m: new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), _q, _s.set(sx, 1, sz)), len };
}

/** Junta geometrias por material. bake.add(geo, material, matrix?) … bake.build(parent) → [meshes] */
export class Bake {
  constructor() { this.b = new Map(); }
  add(geo, material, m) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    g.morphAttributes = {}; g.clearGroups();
    if (!this.b.has(material)) this.b.set(material, []);
    this.b.get(material).push(g);
    return this;
  }
  /** caixa fina entre dois pontos (treliças, mastros, corrimãos) */
  strut(a, b, w, material, h = w) { const { m, len } = segM(a, b); return this.add(new THREE.BoxGeometry(w, len, h), material, m); }
  /** cilindro entre dois pontos */
  rod(a, b, r, material, seg = 8) { const { m, len } = segM(a, b); return this.add(new THREE.CylinderGeometry(r, r, len, seg), material, m); }
  build(parent, o = {}) {
    const out = [];
    for (const [material, list] of this.b) {
      // mergeGeometries: todas não indexadas, mesmos atributos
      const n = list.reduce((s, g) => s + g.attributes.position.count, 0);
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
      let o3 = 0, o2 = 0;
      for (const g of list) { pos.set(g.attributes.position.array, o3); nor.set(g.attributes.normal.array, o3); uv.set(g.attributes.uv.array, o2); o3 += g.attributes.position.count * 3; o2 += g.attributes.position.count * 2; g.dispose(); }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, material);
      mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.receive !== false;
      if (parent) parent.add(mesh);
      out.push(mesh);
    }
    this.b.clear();
    return out;
  }
}

/** textura de brilho radial (sol, plasma, faíscas) */
export function glowTex(size = 128, stops = [[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([k, col]) => gr.addColorStop(k, col)); g.fillStyle = gr; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const PREVIEW = (() => { try { return parseFloat(new URLSearchParams(location.search).get('scale') || '1'); } catch (e) { return 1; } })();

/** Céu de estrelas como pontos redondos com brilho por estrela (sem atenuação por distância). */
function starField(L, o) {
  const rd = L.rng(o.seed ?? 77), R = o.radius ?? 450, pos = [], col = [], siz = [];
  const add = (v, mag, tint) => { pos.push(v.x * R, v.y * R, v.z * R); const c = new THREE.Color(tint); col.push(c.r * mag, c.g * mag, c.b * mag); siz.push(mag); };
  const tints = ['#ffffff', '#dfe8ff', '#fff1dc', '#cfdcff', '#ffe2c0'];
  const v = new THREE.Vector3();
  for (let i = 0; i < (o.n ?? 3600); i++) {
    v.set(rd() * 2 - 1, rd() * 2 - 1, rd() * 2 - 1); if (v.lengthSq() > 1 || v.lengthSq() < 0.01) { i--; continue; } v.normalize();
    const m = Math.pow(rd(), 5.5); add(v, 0.25 + m * 2.4, tints[Math.floor(rd() * tints.length)]);
  }
  // Via Láctea: faixa de estrelas fracas em torno de um grande círculo inclinado
  const ax = new THREE.Vector3(0.35, 0.8, -0.48).normalize(), u = new THREE.Vector3(1, 0, 0).cross(ax).normalize(), w = ax.clone().cross(u);
  for (let i = 0; i < (o.nMilky ?? 5200); i++) {
    const a = rd() * Math.PI * 2, g = (rd() + rd() + rd() - 1.5) * 0.16 * (0.6 + 0.6 * Math.sin(a * 2 + 1) ** 2);
    v.copy(u).multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)).addScaledVector(ax, g).normalize();
    add(v, 0.12 + Math.pow(rd(), 4) * 0.9, rd() < 0.5 ? '#e8ddff' : '#fff0dd');
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.setAttribute('mag', new THREE.Float32BufferAttribute(siz, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uPx: { value: (o.px ?? 2.6) * PREVIEW }, uFade: { value: 1 }, uHz: { value: new THREE.Vector2(-3, -2) } }, // uHz: some abaixo do horizonte (y da direção)
    vertexShader: `attribute float mag; varying vec3 vC; uniform float uPx; uniform float uFade; uniform vec2 uHz;
      void main(){ vC = color * uFade * smoothstep(uHz.x, uHz.y, normalize(position).y); vec4 mv = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * (0.7 + mag * 0.9); }`,
    fragmentShader: `varying vec3 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d); float a = smoothstep(0.5, 0.0, r); a *= a; gl_FragColor = vec4(vC * a, 1.0); }`,
    vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
  });
  const pts = new THREE.Points(geo, m); pts.frustumCulled = false; pts.renderOrder = -20;
  return pts;
}

export function makeSpace(L, scene, o = {}) {
  scene.background = new THREE.Color(o.bg ?? '#010205');
  const dir = new THREE.Vector3(...(o.sunDir ?? [0.55, 0.62, 0.56])).normalize();
  const sun = new THREE.DirectionalLight(o.sunColor ?? '#fff4e6', o.sun ?? 4.2);
  sun.castShadow = true; const sm = o.shadowMap ?? 4096; sun.shadow.mapSize.set(sm, sm); sun.shadow.bias = -0.0004; sun.shadow.radius = 1.2;
  // earthshine: preenchimento azul vindo de baixo (a Terra iluminada), céu preto em cima
  const fill = new THREE.HemisphereLight(o.skyFill ?? '#05070c', o.earthFill ?? '#4d7fb5', o.earthshine ?? 0.35);
  scene.add(sun, sun.target, fill);
  const stars = starField(L, o); scene.add(stars);
  // disco e brilho do sol (no infinito, na direção da luz)
  const R = (o.radius ?? 450) * 0.9;
  const glare = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(256, [[0, 'rgba(255,255,255,1)'], [0.06, 'rgba(255,250,235,1)'], [0.14, 'rgba(255,235,200,0.45)'], [0.4, 'rgba(255,210,160,0.10)'], [1, 'rgba(255,200,150,0)']]), color: '#fff6ea', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  glare.scale.setScalar(R * (o.glareSize ?? 0.32)); glare.renderOrder = -15; glare.frustumCulled = false; scene.add(glare);
  function focus(x, y, z, size = 10) {
    const D = size * 4;
    sun.target.position.set(x, y, z); sun.position.set(x + dir.x * D, y + dir.y * D, z + dir.z * D);
    const c = sun.shadow.camera; c.left = c.bottom = -size; c.right = c.top = size; c.near = 0.01 * size; c.far = D * 2 + size; c.updateProjectionMatrix();
    sun.shadow.normalBias = size * 0.0025;
  }
  focus(0, 0, 0, o.size ?? 10);
  return {
    sun, fill, stars, glare, dir, focus,
    setSunDir(v) { dir.copy(v).normalize(); },
    update(t, cam) {
      stars.position.copy(cam.position);
      glare.position.copy(cam.position).addScaledVector(dir, R);
    }
  };
}
