// Astronauta articulado (dono: agente apollo). Corpo inteiro como SkinnedMesh rígido (cada vértice preso a um osso):
// 3 draw calls por astronauta (tecido/cabelo, pele, olhos), com dedos, pálpebras, sobrancelhas e boca animáveis.
//
//   const a = makeAstronaut(L, { outfit: 'apollo' | 'iss', seed });
//   scene.add(a.root);  a.root.position/rotation = posição do QUADRIL (origem = centro da pelve)
//   a.pose(POSES.float)  ou  a.pose(mixPose(POSES.sit, POSES.sitHold, k))  ou  a.pose({ ...POSES.float, face: { smile: -0.4 } })
//   a.joints.<nome> = ossos (THREE.Bone); a.anchors.gripL/gripR (centro da palma, para prender objetos),
//   a.anchors.head, eyes, mouth, chest, back, hip (atrás do quadril), feetL/R.
//
// Unidades em metros, y para cima, FRENTE = +z, lado ESQUERDO do boneco = +x. Altura ≈ 1,78 m; pés em y ≈ −0,945
// (com POSES.stand); topo da cabeça em y ≈ +0,84.
//
// NOMES DAS JUNTAS (chaves de pose). Valores [x, y, z] em radianos (ângulos de Euler somados à pose de repouso):
//   pelvis, waist, chest, neck, head : x > 0 inclina para a frente, y > 0 gira para a esquerda do boneco (+x), z > 0 tomba para a direita
//   shoulderL/R : x < 0 levanta o braço para a frente, z > 0 abre o braço para fora (abdução), y > 0 rotação externa
//   elbowL/R    : número, > 0 dobra o cotovelo (antebraço vai para a frente)
//   wristL/R    : [x, y, z] — y gira o antebraço/mão (pronação/supinação), x dobra o punho, z desvia de lado
//   hipL/R      : x < 0 levanta a coxa para a frente (flexão), z > 0 abre a perna para fora
//   kneeL/R     : número, > 0 dobra o joelho
//   ankleL/R    : número, > 0 aponta o pé para baixo (ponta)
//   gripL/R     : 0 (mão aberta) … 1 (punho fechado); ou [polegar, indicador, médio, anelar, mínimo]
//   spreadL/R   : 0..1 abre os dedos em leque
//   face: { brow (−1 franzida … +1 levantada), browTilt (+1 preocupada/sem graça, −1 brava), smile (−1 … +1),
//           open (0..1 boca aberta), blink (0..1), lid (0..1 pálpebra meio fechada: tédio/impaciência),
//           lookX, lookY (−1..1, olhar para a esquerda do boneco/+x e para cima), blush (0..1 bochecha corada) }
// Os lados direito/esquerdo usam a MESMA convenção (o lado direito é espelhado internamente).
import { NOISE } from './materials.js';

const SKIN = ['#e3b08f', '#c68e64', '#8d5a3b', '#f0c7a8', '#a8724e', '#5e3a26'];
const HAIR = ['#2a1d15', '#3b2a1e', '#15110e', '#6b4a2e', '#8a8580', '#b08850'];
const POLO = ['#24364f', '#2f4f7a', '#4a5560', '#6b2f3a', '#1f5a5a', '#3b3f6e'];
const CARGO = ['#5b5a4c', '#3a3f45', '#6e6450', '#2d3440'];
const ISS_BLUE = ['#4b7cc4', '#5182c8', '#5688cc', '#4f80c6'];   // um pouco acima de #3f6fb5–#4b7cc4: o ACES escurece/satura o azul   // macacão de voo azul-royal claro

/** Poses prontas. Combine com mixPose(a, b, k) e com { ...POSES.x, face: {...} }. */
export const POSES = {
  // em pé, relaxado
  stand: { shoulderL: [0.05, 0, 0.1], shoulderR: [0.05, 0, 0.1], elbowL: 0.15, elbowR: 0.15, gripL: 0.3, gripR: 0.3 },
  // postura neutra em microgravidade: braços boiando à frente, joelhos e quadril dobrados
  float: { waist: [0.08, 0, 0], chest: [0.05, 0, 0], neck: [-0.05, 0, 0], head: [-0.12, 0, 0],
    shoulderL: [-0.55, 0.1, 0.45], shoulderR: [-0.55, 0.1, 0.45], elbowL: 0.95, elbowR: 0.95, wristL: [0.2, 0, 0], wristR: [0.2, 0, 0],
    hipL: [-0.65, 0, 0.12], hipR: [-0.6, 0, 0.1], kneeL: 1.0, kneeR: 0.9, ankleL: 0.45, ankleR: 0.4, gripL: 0.35, gripR: 0.35 },
  // sentado (assento, vaso): coxas a 90°, mãos no colo
  sit: { waist: [0.05, 0, 0], shoulderL: [-0.3, 0, 0.12], shoulderR: [-0.3, 0, 0.12], elbowL: 1.0, elbowR: 1.0,
    hipL: [-1.5, 0, 0.1], hipR: [-1.5, 0, 0.1], kneeL: 1.45, kneeR: 1.45, ankleL: 0.1, ankleR: 0.1, gripL: 0.35, gripR: 0.35 },
  // sentado segurando algo com as duas mãos na frente da barriga (saco, bolsa)
  sitHold: { waist: [0.12, 0, 0], chest: [0.1, 0, 0], head: [0.25, 0, 0], shoulderL: [-0.55, 0.3, -0.05], shoulderR: [-0.55, 0.3, -0.05],
    elbowL: 1.35, elbowR: 1.35, wristL: [0, 0.5, 0], wristR: [0, 0.5, 0],
    hipL: [-1.5, 0, 0.12], hipR: [-1.5, 0, 0.12], kneeL: 1.45, kneeR: 1.45, ankleL: 0.1, ankleR: 0.1, gripL: 0.7, gripR: 0.7 },
  // estica o braço direito para pegar algo à frente
  reach: { waist: [0.1, 0.15, 0], chest: [0.08, 0.1, 0], head: [0.05, 0.1, 0],
    shoulderL: [-0.5, 0.1, 0.45], shoulderR: [-1.45, 0, 0.05], elbowL: 1.0, elbowR: 0.12, wristR: [0, -0.6, 0],
    hipL: [-0.6, 0, 0.12], hipR: [-0.5, 0, 0.1], kneeL: 0.9, kneeR: 0.7, ankleL: 0.4, ankleR: 0.35, gripL: 0.35, gripR: 0.08, spreadR: 0.6 },
  // amassa algo com as duas mãos na frente do peito
  squeeze: { waist: [0.15, 0, 0], chest: [0.12, 0, 0], head: [0.3, 0, 0], shoulderL: [-0.75, 0.45, -0.15], shoulderR: [-0.75, 0.45, -0.15],
    elbowL: 1.55, elbowR: 1.55, wristL: [0.1, 0.9, 0], wristR: [0.1, 0.9, 0], gripL: 0.85, gripR: 0.85 },
  // braços cruzados (impaciência / disfarce)
  armsCrossed: { shoulderL: [-0.45, 0.85, -0.05], shoulderR: [-0.35, 0.85, -0.05], elbowL: 1.95, elbowR: 1.85, wristL: [0, 0.3, 0], wristR: [0, 0.3, 0], gripL: 0.45, gripR: 0.45 },
  // esquiva: tronco e cabeça para trás e de lado, mãos levantadas
  duck: { waist: [-0.15, 0.2, 0.1], chest: [-0.12, 0.2, 0.05], neck: [-0.2, 0.35, 0.1], head: [-0.2, 0.3, 0.12],
    shoulderL: [-1.5, 0.2, 0.55], shoulderR: [-1.6, 0.2, 0.45], elbowL: 1.7, elbowR: 1.8, wristL: [-0.5, 0, 0], wristR: [-0.5, 0, 0], gripL: 0.1, gripR: 0.1, spreadL: 0.7, spreadR: 0.7 },
  // bebe pelo canudo (mão direita na boca)
  drink: { head: [0.1, 0, 0], shoulderR: [-0.95, 0.4, 0.05], elbowR: 2.25, wristR: [0, 0.6, 0], gripR: 0.75 },
  // olha pela janela, uma mão apoiada acima da cabeça
  lookOut: { neck: [-0.15, 0, 0], head: [-0.2, 0, 0], shoulderL: [-2.4, 0, 0.3], elbowL: 0.5, gripL: 0.15, shoulderR: [-0.3, 0, 0.1], elbowR: 0.8, gripR: 0.4 }
};

const isArr = Array.isArray;
/** Mistura duas poses (valores ausentes valem 0/padrão). k = 0 → a, 1 → b. */
export function mixPose(a = {}, b = {}, k = 0) {
  const out = {}, keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    const x = a[key], y = b[key];
    if (key === 'face') { out.face = mixPose(x || {}, y || {}, k); continue; }
    const z = (v) => (isArr(v) ? v.map(() => 0) : 0), xa = x ?? (key.startsWith('grip') ? (isArr(y) ? y.map(() => 0.3) : 0.3) : z(y)), ya = y ?? (key.startsWith('grip') ? (isArr(x) ? x.map(() => 0.3) : 0.3) : z(x));
    if (isArr(xa) || isArr(ya)) { const A = isArr(xa) ? xa : [xa, xa, xa, xa, xa], B = isArr(ya) ? ya : [ya, ya, ya, ya, ya]; out[key] = A.map((v, i) => v + ((B[i] ?? 0) - v) * k); }
    else out[key] = xa + (ya - xa) * k;
  }
  return out;
}

/** textura triplanar presa ao CORPO (coordenadas de repouso do esqueleto): o tecido não "escorrega" quando o boneco se mexe */
function bodyGrain(THREE, m, o) {
  const U = { uNoise: { value: NOISE }, uGS: { value: 1 / o.scale }, uGC: { value: o.color }, uGB: { value: o.bump }, uGP: { value: o.pores ?? 0.2 } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBP; varying vec3 vBN;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBP = position; vBN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBP; varying vec3 vBN; uniform sampler2D uNoise; uniform float uGS, uGC, uGB, uGP;
vec4 triB(vec3 p, vec3 n) { vec3 w = pow(abs(n), vec3(4.0)); w /= (w.x + w.y + w.z + 1e-4);
  return texture2D(uNoise, p.zy) * w.x + texture2D(uNoise, p.xz) * w.y + texture2D(uNoise, p.xy) * w.z; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec4 gN = triB(vBP * uGS, normalize(vBN));
diffuseColor.rgb *= 1.0 + uGC * ((gN.g - 0.5) * 0.5 + (gN.r - 0.5) * 0.3);
diffuseColor.rgb *= 1.0 - uGP * smoothstep(0.5, 0.8, gN.b) * 0.3;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float hgt = gN.r * 0.4 + gN.g * 0.6;
  vec2 dH = vec2(dFdx(hgt), dFdy(hgt)) * uGB * 0.35;
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dH.x * r1 + dH.y * r2);
  normal = normalize(abs(det) * normal - grad); }`);
  };
  m.customProgramCacheKey = () => 'astroGrain' + o.key;
  return m;
}

let SHARED = null; // materiais compartilhados entre todos os astronautas (programas compilados uma vez)
function materials(THREE) {
  if (SHARED) return SHARED;
  const cloth = bodyGrain(THREE, new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.86, metalness: 0 }), { scale: 0.7, color: 0.06, bump: 0.05, pores: 0.08, key: 'c' });
  const skin = new THREE.MeshPhysicalMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#ffb196'), sheenRoughness: 0.5, clearcoat: 0.05, clearcoatRoughness: 0.6 });
  const eyes = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.12, metalness: 0 });
  const metal = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.3, metalness: 0.85 });
  SHARED = { cloth, skin, eyes, metal };
  return SHARED;
}

export function makeAstronaut(L, { outfit = 'iss', seed = 1, skin: skinOpt, hair: hairOpt, shirt: shirtOpt, pants: pantsOpt } = {}) {
  const { THREE } = L, rd = L.rng(seed * 7919 + 13), pick = (a) => a[Math.floor(rd() * a.length)];
  const M = materials(THREE);
  const apollo = outfit === 'apollo';
  const cSkin = skinOpt ?? pick(SKIN), darkSkin = ['#8d5a3b', '#a8724e', '#5e3a26'].includes(cSkin), cHair = hairOpt ?? (darkSkin ? pick(HAIR.slice(0, 3)) : pick(HAIR)), hairStyle = Math.floor(rd() * 3);
  const cSuit = apollo ? '#e7e2d4' : (shirtOpt ?? pick(ISS_BLUE)), cPants = apollo ? cSuit : (pantsOpt ?? cSuit); // macacão inteiriço
  const sneakers = !apollo && rd() < 0.6;   // tênis brancos ou meias grossas cinza
  const cSock = apollo ? '#f0eee8' : (sneakers ? '#f3f3f0' : '#8e949a');
  const jaw = 0.95 + rd() * 0.12, noseK = 0.9 + rd() * 0.25;
  const root = new THREE.Group(); root.name = 'astronaut';

  /* ---------- esqueleto ---------- */
  const J = {}, REST = {}, list = [];
  const bone = (name, parent, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const b = new THREE.Bone(); b.name = name; b.position.set(x, y, z); b.rotation.set(rx, ry, rz);
    REST[name] = [rx, ry, rz]; J[name] = b; list.push(b); if (parent) J[parent].add(b); return b;
  };
  bone('pelvis', null, 0, 0, 0);
  bone('waist', 'pelvis', 0, 0.08, 0);
  bone('chest', 'waist', 0, 0.2, 0);
  bone('neck', 'chest', 0, 0.24, -0.008);
  bone('head', 'neck', 0, 0.062, 0.016);
  const EY = 0.125, EX = 0.031, EZ = 0.08;
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    bone('brow' + s, 'head', EX * sx, 0.152, 0.088);
    bone('lid' + s, 'head', EX * sx, EY, EZ, -0.25);
    bone('pupil' + s, 'head', EX * sx, EY, EZ);
    bone('blush' + s, 'head', 0.05 * sx, 0.082, 0.07);
  }
  bone('mouth', 'head', 0, 0.057, 0.0);
  bone('mouthOpen', 'head', 0, 0.056, 0.0);
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    bone('shoulder' + s, 'chest', 0.172 * sx, 0.198, -0.012);
    bone('elbow' + s, 'shoulder' + s, 0, -0.28, 0);
    bone('wrist' + s, 'elbow' + s, 0, -0.25, 0);
    bone('palm' + s, 'wrist' + s, 0, -0.005, 0, 0, -Math.PI / 2 * sx, 0);
    const FX = [0.027, 0.008, -0.011, -0.029], FY = [-0.098, -0.101, -0.099, -0.093];
    const FL = [[0.04, 0.025, 0.02], [0.044, 0.027, 0.021], [0.041, 0.026, 0.02], [0.032, 0.02, 0.017]];
    for (let f = 0; f < 4; f++) {
      bone(`f${s}${f + 1}_0`, 'palm' + s, FX[f] * sx, FY[f], 0.002, 0, 0, (f - 1.2) * -0.05 * sx);
      bone(`f${s}${f + 1}_1`, `f${s}${f + 1}_0`, 0, -FL[f][0], 0);
      bone(`f${s}${f + 1}_2`, `f${s}${f + 1}_1`, 0, -FL[f][1], 0);
    }
    bone(`thumb${s}_0`, 'palm' + s, 0.032 * sx, -0.03, 0.012, -0.6, 0.25 * sx, 0.45 * sx);
    bone(`thumb${s}_1`, `thumb${s}_0`, 0, -0.038, 0);
    bone(`thumb${s}_2`, `thumb${s}_1`, 0, -0.03, 0);
    bone('hip' + s, 'pelvis', 0.095 * sx, -0.05, 0);
    bone('knee' + s, 'hip' + s, 0, -0.42, 0);
    bone('ankle' + s, 'knee' + s, 0, -0.4, 0);
  }
  J.head.scale.setScalar(1.06);
  const rootBone = J.pelvis; root.add(rootBone); rootBone.updateMatrixWorld(true);
  const BI = {}; list.forEach((b, i) => { BI[b.name] = i; });

  /* ---------- geometria (em coordenadas locais de cada osso, montada na pose de repouso) ---------- */
  const parts = { cloth: [], skin: [], eyes: [], metal: [] };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _col = new THREE.Color();
  const TM = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz));
  function add(kind, geo, color, boneName, local) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    ['uv', 'uv1', 'uv2'].forEach((k) => g.deleteAttribute(k));
    if (!g.attributes.normal) g.computeVertexNormals();
    _m.copy(J[boneName].matrixWorld); if (local) _m.multiply(local);
    g.applyMatrix4(_m);
    const n = g.attributes.position.count, cols = new Float32Array(n * 3), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    _col.set(color).convertSRGBToLinear();
    for (let i = 0; i < n; i++) { cols[i * 3] = _col.r; cols[i * 3 + 1] = _col.g; cols[i * 3 + 2] = _col.b; si[i * 4] = BI[boneName]; sw[i * 4] = 1; }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    parts[kind].push(g);
  }
  // perfis de revolução: pts [[raio, y]], escala de profundidade sz (seção elíptica)
  const V2 = (a) => a.map((p) => new THREE.Vector2(Math.max(0.0001, p[0]), p[1]));
  const lath = (pts, sz = 1, seg = 22, sx = 1) => { const g = new THREE.LatheGeometry(V2(pts), seg); g.scale(sx, 1, sz); return g; };
  /** membro afunilado ao longo de −y, com pontas arredondadas e dobras leves de tecido (fold) */
  function limb(r0, r1, len, o = {}) {
    const pts = [], n = 6;
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push([r0 * Math.sin(a), r0 * Math.cos(a) * (o.cap0 ?? 1)]); }
    const mid = o.mid ?? 0, steps = 10;
    for (let i = 1; i < steps; i++) { const k = i / steps, bulge = Math.sin(k * Math.PI) * mid; pts.push([L.lerp(r0, r1, k) + bulge, -len * k]); }
    for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push([r1 * Math.cos(a), -len - r1 * Math.sin(a) * (o.cap1 ?? 1)]); }
    pts.reverse();
    const g = lath(pts, o.sz ?? 1, o.seg ?? 18);
    if (o.fold) { // dobras de tecido: ondulação irregular determinística
      const p = g.attributes.position, ph = rd() * 10;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = -y / len;
        if (k < 0.05 || k > 0.95) continue;
        const w = o.fold * Math.sin(k * Math.PI) * (Math.sin(y * 70 + Math.sin(a * 2 + ph) * 2.2 + ph) * 0.6 + Math.sin(y * 31 - a * 3 + ph * 1.7) * 0.4);
        p.setXYZ(i, x * (1 + w), y, z * (1 + w));
      }
      g.computeVertexNormals();
    }
    return g;
  }
  const sphere = (r, ws = 18, hs = 12, ...rest) => new THREE.SphereGeometry(r, ws, hs, ...rest);
  const rb = (w, h, d, r) => new L.RoundedBoxGeometry(w, h, d, 2, r);
  const cylG = (rt, rbm, h, seg = 14, open = false) => new THREE.CylinderGeometry(rt, rbm, h, seg, 1, open);
  const darker = (c, k = 0.78) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
  const seam = darker(cSuit, 0.72), pSeam = darker(cPants, 0.7);

  /* tronco */
  const torsoTop = apollo ? cSuit : cSuit;
  add('cloth', lath([[0.001, -0.16], [0.1, -0.15], [0.15, -0.1], [0.168, -0.03], [0.165, 0.05], [0.15, 0.11], [0.001, 0.13]], 0.66), cPants, 'pelvis');
  add('cloth', lath([[0.001, -0.08], [0.15, -0.07], [0.148, 0.03], [0.153, 0.14], [0.001, 0.16]], 0.64), apollo ? cSuit : cSuit, 'waist');
  add('cloth', lath([[0.001, -0.08], [0.15, -0.06], [0.168, 0.06], [0.18, 0.14], [0.172, 0.19], [0.13, 0.235], [0.06, 0.255], [0.001, 0.258]], 0.65, 26), torsoTop, 'chest', TM(0, 0, -0.008));
  // peitoral/escápulas suaves (volume)
  add('cloth', sphere(0.1, 16, 10), torsoTop, 'chest', TM(0, 0.13, -0.035, 0, 0, 0, 1.5, 0.85, 0.75));
  // macacão de voo (os dois trajes): zíper central do pescoço à virilha, gola, cós
  add('metal', rb(0.012, 0.27, 0.01, 0.003), '#b9bec4', 'chest', TM(0, 0.11, 0.112));
  add('metal', rb(0.012, 0.22, 0.01, 0.003), '#b9bec4', 'waist', TM(0, 0.04, 0.1));
  add('metal', rb(0.012, 0.13, 0.01, 0.003), '#b9bec4', 'pelvis', TM(0, 0.02, 0.112, 0.25, 0, 0));
  add('cloth', rb(0.022, 0.29, 0.012, 0.004), seam, 'chest', TM(0, 0.11, 0.108));
  add('cloth', lath([[0.07, 0.0], [0.076, 0.022], [0.088, 0.036], [0.072, 0.044]], 0.9, 20), darker(cSuit, 0.9), 'chest', TM(0, 0.232, -0.004));
  add('cloth', lath([[0.152, 0], [0.152, 0.035]], 0.65, 24), darker(cSuit, 0.88), 'waist', TM(0, -0.03, 0));
  const chestT = (x, y, z, sxd) => TM(x, y, z, -0.18, 0.25 * sxd, 0);
  if (apollo) {
    // bolsos no peito com canetas, faixa de nome lisa
    for (const sx of [1, -1]) {
      add('cloth', rb(0.085, 0.1, 0.02, 0.008), darker(cSuit, 0.93), 'chest', TM(0.075 * sx, 0.1, 0.1, -0.15, 0.25 * sx, 0));
      add('cloth', rb(0.088, 0.035, 0.024, 0.008), darker(cSuit, 0.86), 'chest', TM(0.075 * sx, 0.145, 0.106, -0.15, 0.25 * sx, 0));
    }
    [['#e8792a', 0.06], ['#22252a', 0.08], ['#c7c9cc', 0.094]].forEach(([c, x]) => add('metal', cylG(0.0045, 0.0045, 0.06, 8), c, 'chest', TM(x, 0.16, 0.1, -0.15, 0, 0)));
    add('metal', cylG(0.008, 0.008, 0.05, 10), '#3a3f45', 'chest', TM(-0.07, 0.165, 0.1, -0.15, 0, 0));
    add('cloth', rb(0.07, 0.016, 0.01, 0.003), '#f6f4ee', 'chest', TM(-0.075, 0.2, 0.096, -0.2, -0.25, 0));
  } else {
    // patch de missão genérico (peito esquerdo = +x): disco azul-marinho, borda amarela, órbita branca e estrelas
    const pz = 0.104, py = 0.165, px = 0.072, rot = (g) => { g.rotateX(Math.PI / 2); return g; };
    add('cloth', rot(cylG(0.033, 0.033, 0.006, 24)), '#e0b23c', 'chest', chestT(px, py, pz, 1));
    add('cloth', rot(cylG(0.0285, 0.0285, 0.007, 24)), '#14254a', 'chest', chestT(px, py, pz + 0.0006, 1));
    { const g = new THREE.TorusGeometry(0.019, 0.0016, 5, 28); g.scale(1, 0.42, 1); g.rotateZ(0.35); add('eyes', g, '#f4f4f0', 'chest', chestT(px, py - 0.002, pz + 0.0045, 1)); }
    add('eyes', sphere(0.0075, 12, 8), '#3d8fe0', 'chest', chestT(px, py - 0.002, pz + 0.003, 1));                       // planeta
    [[-0.016, 0.014], [0.012, 0.017], [0.019, -0.012], [-0.011, -0.016]].forEach(([dx, dy]) => add('eyes', sphere(0.0022, 6, 4), '#ffffff', 'chest', chestT(px + dx, py + dy, pz + 0.004, 1)));
    // tarja de nome em branco (peito direito = −x) com velcro embaixo
    add('cloth', rb(0.078, 0.024, 0.006, 0.003), '#f4f3ee', 'chest', chestT(-0.074, 0.185, 0.102, -1));
    add('cloth', rb(0.078, 0.004, 0.0065, 0.001), darker(cSuit, 0.6), 'chest', chestT(-0.074, 0.198, 0.1025, -1));
    add('cloth', rb(0.07, 0.03, 0.005, 0.003), darker(cSuit, 0.72), 'chest', chestT(-0.074, 0.145, 0.104, -1));   // velcro
    // bolso de caneta na manga ficaria no braço; aqui: duas canetas na gola do bolso direito
    [['#e8792a', -0.058], ['#22252a', -0.045]].forEach(([c, x]) => add('metal', cylG(0.004, 0.004, 0.05, 8), c, 'chest', TM(x, 0.13, 0.108, -0.18, 0, 0)));
  }

  /* pescoço e cabeça */
  add('skin', limb(0.054, 0.062, 0.1, { sz: 0.92 }), cSkin, 'neck', TM(0, 0.085, 0.004));
  const H = (g, c, x, y, z, rx, ry, rz, sx, sy, sz, kind = 'skin', b = 'head') => add(kind, g, c, b, TM(x, y, z, rx, ry, rz, sx, sy, sz));
  // cabeça: UMA esfera deformada (crânio, maçãs do rosto, mandíbula afinando até o queixo, nuca)
  const headGeo = new THREE.SphereGeometry(1, 36, 28), surf = [];
  { const P = headGeo.attributes.position, pw = (u, tab) => { for (let i = 1; i < tab.length; i++) if (u >= tab[i][0]) { const [a, va] = tab[i], [b, vb] = tab[i - 1]; return va + (vb - va) * (u - a) / (b - a); } return tab[tab.length - 1][1]; };
    const FW = [[1, 0.86], [0.5, 0.99], [0.1, 1.0], [-0.2, 0.98], [-0.55, 0.92 * jaw], [-0.8, 0.8 * jaw], [-0.95, 0.58 * jaw], [-1, 0.3]];
    const FF = [[1, 1], [-0.3, 1.0], [-0.7, 0.94], [-1, 0.8]], FB = [[1, 1], [0, 1.0], [-0.5, 0.8], [-1, 0.5]];
    for (let i = 0; i < P.count; i++) {
      const ux = P.getX(i), uy = P.getY(i), uz = P.getZ(i);
      let X = ux * 0.077 * pw(uy, FW), Y = uy * 0.116, Z = uz * (uz > 0 ? 0.095 * pw(uy, FF) : 0.1 * pw(uy, FB));
      if (uy < 0) { const th = -0.62 * Math.pow(-uy, 1.3), c = Math.cos(th), s = Math.sin(th); const y2 = Y * c + Z * -s, z2 = -Y * -s + Z * c; Y = y2; Z = z2; }
      Z += 0.006 * Math.max(0, uz) * Math.exp(-((uy + 0.05) ** 2) * 8) * (1 - Math.abs(ux)); // plano do rosto levemente à frente
      P.setXYZ(i, X, Y + 0.118, Z - 0.004);
      if (Math.abs(ux) < 0.03 && uz > 0) surf.push([Y + 0.118, Z - 0.004]);
    }
    headGeo.computeVertexNormals(); }
  const faceZ = (y) => { let best = surf[0]; for (const q of surf) if (Math.abs(q[0] - y) < Math.abs(best[0] - y)) best = q; return best[1]; };
  add('skin', headGeo, cSkin, 'head');
  H(sphere(1, 14, 10), darker(cSkin, 0.96), 0, 0.097, faceZ(0.097) - 0.004, -0.3, 0, 0, 0.0105 * noseK, 0.019 * noseK, 0.014 * noseK); // nariz
  for (const sx of [1, -1]) H(sphere(1, 10, 8), darker(cSkin, 0.96), 0.009 * sx * noseK, 0.086, faceZ(0.086) - 0.002, 0, 0, 0, 0.007, 0.006, 0.007); // asas do nariz
  for (const sx of [1, -1]) {
    H(sphere(1, 12, 10), darker(cSkin, 0.92), 0.079 * sx, 0.112, -0.005, 0, 0.3 * sx, 0, 0.012, 0.026, 0.017);       // orelhas
    H(sphere(1, 12, 8), cSkin, 0.031 * sx, 0.143, faceZ(0.143) - 0.016, 0, 0, 0, 0.03, 0.011, 0.02);              // arcada supraorbital
    H(sphere(0.0135, 16, 12), '#f4f1ec', EX * sx, EY, EZ, 0, 0, 0, 1, 1, 0.9, 'eyes');                  // olho (branco)
    add('eyes', sphere(0.0068, 12, 8), '#2b1f18', 'pupil' + (sx > 0 ? 'L' : 'R'), TM(0, 0, 0.0108, 0, 0, 0, 1, 1, 0.55)); // íris escura
    add('eyes', sphere(0.0019, 6, 4), '#ffffff', 'pupil' + (sx > 0 ? 'L' : 'R'), TM(0.0022, 0.0025, 0.0142));           // brilho
    add('skin', sphere(0.0148, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), cSkin, 'lid' + (sx > 0 ? 'L' : 'R'));        // pálpebra
    add('cloth', rb(0.034, 0.0075, 0.009, 0.0035), darker(cHair, 0.9), 'brow' + (sx > 0 ? 'L' : 'R'), TM(0, 0, 0, 0, 0, 0.08 * sx)); // sobrancelha
    add('skin', sphere(1, 12, 8), '#e98f80', 'blush' + (sx > 0 ? 'L' : 'R'), TM(0, 0, 0, 0, 0.5 * sx, 0, 0.016, 0.01, 0.006));       // rubor
  }
  // boca: arco (sorriso quando a escala y é positiva) + interior escuro para "boca aberta"
  { const arc = Math.PI * 0.68, g = new THREE.TorusGeometry(0.02, 0.0042, 6, 16, arc); g.rotateZ(-Math.PI / 2 - arc / 2); g.translate(0, 0.008, 0);
    add('skin', g, '#6e2a26', 'mouth', TM(0, 0, faceZ(0.06) + 0.0005));
    add('eyes', sphere(1, 14, 8), '#3a1714', 'mouthOpen', TM(0, -0.006, faceZ(0.052) - 0.004, 0, 0, 0, 0.016, 0.012, 0.008)); }
  // cabelo curto (3 estilos)
  { // casca de cabelo colada ao crânio: triângulos da própria cabeça acima da linha do cabelo, afastados 3–7 mm (nada de "gorro")
    const src = headGeo.toNonIndexed(), P = src.attributes.position, Nn = src.attributes.normal, keep = [], kn = [];
    const front = [0.6, 0.66, 0.56][hairStyle], vol = [0.05, 0.035, 0.065][hairStyle];
    for (let i = 0; i < P.count; i += 3) {
      let cy = 0, cz = 0; for (let k = 0; k < 3; k++) { cy += P.getY(i + k) / 3; cz += P.getZ(i + k) / 3; }
      const hy = (cy - 0.118) / 0.116, th = cz > 0.025 ? front : (cz < -0.03 ? -0.28 : 0.22);
      if (hy < th) continue;
      for (let k = 0; k < 3; k++) {
        const x = P.getX(i + k), y = P.getY(i + k), z = P.getZ(i + k), h = (y - 0.118) / 0.116, f = 1.03 + vol * Math.max(0, h) ** 1.5;
        keep.push(x * f, 0.118 + (y - 0.118) * f, -0.004 + (z + 0.004) * f); kn.push(Nn.getX(i + k), Nn.getY(i + k), Nn.getZ(i + k));
      }
    }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)); hg.setAttribute('normal', new THREE.Float32BufferAttribute(kn, 3));
    add('cloth', hg, cHair, 'head');
    if (hairStyle === 2) H(sphere(1, 18, 10), cHair, 0.01, 0.205, 0.04, -0.4, 0, 0.12, 0.055, 0.02, 0.05, 'cloth');   // topete curto
    for (const sx of [1, -1]) H(rb(0.01, 0.03, 0.02, 0.004), cHair, 0.077 * sx, 0.125, 0.025, 0, 0, 0, 1, 1, 1, 'cloth'); // costeletas
  }

  // headset leve com microfone (traje ISS)
  if (!apollo) {
    const hs = '#2b2e33';
    { const g = new THREE.TorusGeometry(0.087, 0.0042, 6, 28, Math.PI); g.scale(1.1, 1.2, 1); add('eyes', g, hs, 'head', TM(0, 0.118, -0.008, -0.12, 0, 0)); }
    for (const sx of [1, -1]) {
      add('eyes', cylG(0.025, 0.025, 0.014, 18), hs, 'head', TM(0.096 * sx, 0.112, -0.006, 0, 0, Math.PI / 2));
      add('cloth', cylG(0.02, 0.02, 0.006, 18), '#5c6168', 'head', TM(0.104 * sx, 0.112, -0.006, 0, 0, Math.PI / 2));
    }
    const mz = faceZ(0.056);
    const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0.1, 0.104, 0.0), new THREE.Vector3(0.092, 0.075, 0.045), new THREE.Vector3(0.055, 0.058, mz + 0.002), new THREE.Vector3(0.026, 0.055, mz + 0.014)]);
    add('eyes', new THREE.TubeGeometry(c, 16, 0.0028, 6, false), hs, 'head');
    add('eyes', sphere(0.0065, 10, 8), '#16181b', 'head', TM(0.024, 0.055, mz + 0.015, 0, 0, 0, 1.3, 1, 1));
  }

  /* braços */
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const sh = 'shoulder' + s, el = 'elbow' + s, wr = 'wrist' + s, pm = 'palm' + s;
    add('cloth', sphere(0.056, 16, 12), cSuit, sh, TM(-0.004 * sx, -0.012, 0, 0, 0, 0, 1, 1.05, 0.95));                  // deltoide
    {
      add('cloth', limb(0.055, 0.044, 0.28, { fold: 0.03, sz: 0.95 }), cSuit, sh);
      add('cloth', limb(0.045, 0.036, 0.25, { fold: 0.035, sz: 0.92 }), cSuit, el);
      add('cloth', lath([[0.039, 0], [0.04, 0.03], [0.038, 0.034]], 0.92, 16), seam, el, TM(0, -0.245, 0));   // punho
      if (apollo) {
        add('cloth', cylG(0.027, 0.027, 0.004, 18), '#c4cbd3', sh, TM(0.054 * sx, -0.07, 0.002, 0, 0, Math.PI / 2));   // emblema genérico
        add('cloth', cylG(0.02, 0.02, 0.005, 18), '#2f5f9e', sh, TM(0.055 * sx, -0.07, 0.002, 0, 0, Math.PI / 2));
      } else if (s === 'L') { // bandeira genérica listrada (sem país): moldura, 3 faixas e um disco
        const fx = 0.0565, FT = (y, z, w) => TM(fx, y, z, 0, 0, 0, 1, 1, 1);
        add('cloth', rb(0.006, 0.05, 0.068, 0.004), '#e9e7df', sh, FT(-0.075, 0.004));
        [['#1f7f86', -0.06], ['#f3f1ea', -0.075], ['#1f7f86', -0.09]].forEach(([c, y]) => add('cloth', rb(0.007, 0.0145, 0.06, 0.002), c, sh, FT(y, 0.004)));
        add('eyes', cylG(0.0075, 0.0075, 0.008, 14), '#e88a2a', sh, TM(fx + 0.001, -0.075, 0.004, 0, 0, Math.PI / 2));
      } else { // ombro direito: patch redondo genérico + velcro
        add('cloth', cylG(0.025, 0.025, 0.005, 18), '#e0b23c', sh, TM(-0.055, -0.075, 0.002, 0, 0, Math.PI / 2));
        add('cloth', cylG(0.021, 0.021, 0.006, 18), '#14254a', sh, TM(-0.0555, -0.075, 0.002, 0, 0, Math.PI / 2));
      }
      if (s === 'L') add('cloth', rb(0.03, 0.09, 0.016, 0.006), darker(cSuit, 0.92), sh, TM(0.035, -0.16, 0.035, 0, 0.6, 0)); // bolso de lápis na manga
    }
    // mão: palma, eminência tenar, dedos com 3 falanges e unha, punho
    add('skin', limb(0.03, 0.028, 0.035, { sz: 0.7 }), cSkin, wr, TM(0, 0.01, 0));
    add('skin', rb(0.08, 0.092, 0.03, 0.013), cSkin, pm, TM(0.002 * sx, -0.052, 0));
    add('skin', sphere(1, 14, 10), cSkin, pm, TM(0.022 * sx, -0.045, 0.012, 0, 0, 0, 0.02, 0.03, 0.012));
    const R = [[0.0095, 0.0088, 0.0081, 0.0074], [0.0098, 0.009, 0.0083, 0.0075], [0.0093, 0.0086, 0.0079, 0.0072], [0.0083, 0.0077, 0.0071, 0.0064]];
    const FL = [[0.04, 0.025, 0.02], [0.044, 0.027, 0.021], [0.041, 0.026, 0.02], [0.032, 0.02, 0.017]];
    for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) {
      const b = `f${s}${f + 1}_${k}`;
      add('skin', limb(R[f][k], R[f][k + 1], FL[f][k], { seg: 10 }), cSkin, b);
      if (k === 2) add('skin', sphere(1, 10, 6), '#efc9b8', b, TM(0, -FL[f][2] + R[f][3] * 1.3, R[f][3] * 0.55, 0, 0, 0, R[f][3] * 0.9, R[f][3] * 1.4, R[f][3] * 0.4));
    }
    const TL = [0.038, 0.03, 0.024], TR = [0.0125, 0.011, 0.0098, 0.0088];
    for (let k = 0; k < 3; k++) add('skin', limb(TR[k], TR[k + 1], TL[k], { seg: 10 }), cSkin, `thumb${s}_${k}`);
    add('skin', sphere(1, 10, 6), '#efc9b8', `thumb${s}_2`, TM(0, -TL[2] + TR[3] * 1.3, TR[3] * 0.55, 0, 0, 0, TR[3] * 0.9, TR[3] * 1.4, TR[3] * 0.4));
  }

  /* pernas */
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const hp = 'hip' + s, kn = 'knee' + s, an = 'ankle' + s;
    add('cloth', limb(0.08, 0.058, 0.42, { fold: 0.025, sz: 0.95, mid: 0.006 }), cPants, hp);
    add('cloth', limb(0.058, 0.045, 0.39, { fold: 0.03, sz: 0.95, mid: 0.004 }), cPants, kn);
    add('cloth', lath([[0.001, 0.02], [0.085, 0.022], [0.086, 0.06], [0.07, 0.11], [0.001, 0.12]], 0.9, 20), cPants, hp, TM(0, -0.08, 0)); // glúteo/coxa alta
    add('cloth', rb(0.09, 0.12, 0.022, 0.01), darker(cSuit, 0.93), hp, TM(0.01 * sx, -0.26, 0.055, 0.05, 0, 0));     // bolso da coxa
    add('cloth', rb(0.094, 0.035, 0.026, 0.01), darker(cSuit, 0.86), hp, TM(0.01 * sx, -0.205, 0.058, 0.05, 0, 0));
    add('cloth', lath([[0.048, 0], [0.05, 0.035], [0.048, 0.04]], 0.95, 16), seam, kn, TM(0, -0.39, 0));
    if (apollo) {
      // bota macia de voo
      add('cloth', limb(0.05, 0.052, 0.08, { sz: 1 }), cSock, an, TM(0, 0.06, 0));
      add('cloth', rb(0.095, 0.075, 0.25, 0.03), cSock, an, TM(0, -0.035, 0.05));
      add('cloth', rb(0.1, 0.018, 0.26, 0.008), '#9ea3a6', an, TM(0, -0.07, 0.05));
      add('cloth', rb(0.03, 0.01, 0.12, 0.004), '#c9cbc7', an, TM(0, 0.0, 0.11, 0.3, 0, 0));
    } else {
      // bolso lateral da coxa com velcro, bolso da canela com lapela, costura lateral
      add('cloth', rb(0.03, 0.13, 0.11, 0.012), darker(cPants, 0.94), hp, TM(0.07 * sx, -0.27, 0.0));
      add('cloth', rb(0.034, 0.03, 0.115, 0.01), darker(cPants, 0.84), hp, TM(0.072 * sx, -0.205, 0.0));
      add('cloth', rb(0.036, 0.008, 0.06, 0.002), darker(cPants, 0.62), hp, TM(0.073 * sx, -0.205, 0.0));
      add('cloth', rb(0.075, 0.1, 0.02, 0.008), darker(cPants, 0.93), kn, TM(0.012 * sx, -0.17, 0.045, 0.06, 0, 0));
      add('cloth', rb(0.079, 0.03, 0.024, 0.008), darker(cPants, 0.84), kn, TM(0.012 * sx, -0.12, 0.048, 0.06, 0, 0));
      add('cloth', rb(0.004, 0.36, 0.006, 0.002), pSeam, kn, TM(0.056 * sx, -0.2, 0));
      if (sneakers) { // tênis brancos: cano, cabedal, solado cinza, cadarço
        add('cloth', limb(0.047, 0.048, 0.06, { sz: 1 }), '#d9dadc', an, TM(0, 0.07, 0));
        add('cloth', rb(0.088, 0.07, 0.23, 0.032), cSock, an, TM(0, -0.03, 0.045));
        add('cloth', rb(0.094, 0.022, 0.245, 0.01), '#a9adb1', an, TM(0, -0.066, 0.045));
        add('cloth', rb(0.04, 0.008, 0.1, 0.003), '#c9ccd0', an, TM(0, 0.008, 0.095, 0.32, 0, 0));
        add('cloth', rb(0.006, 0.02, 0.06, 0.002), '#3f6fb5', an, TM(0.045 * sx, -0.03, 0.05));
      } else { // meias grossas cinza
        add('cloth', limb(0.05, 0.049, 0.1, { sz: 1, fold: 0.04 }), cSock, an, TM(0, 0.075, 0));
        add('cloth', limb(0.048, 0.04, 0.2, { sz: 0.75, seg: 16 }), cSock, an, TM(0, -0.02, -0.03, Math.PI / 2 + 0.05, 0, 0));
        add('cloth', sphere(1, 14, 10), cSock, an, TM(0, -0.035, -0.02, 0, 0, 0, 0.046, 0.043, 0.054));
        add('cloth', lath([[0.051, 0], [0.052, 0.012]], 1, 16), darker(cSock, 0.8), an, TM(0, 0.16, 0));
      }
    }
  }

  /* ---------- malhas com esqueleto ---------- */
  const skeleton = new THREE.Skeleton(list);
  const meshes = {};
  for (const k of ['cloth', 'skin', 'eyes', 'metal']) {
    if (!parts[k].length) continue;
    const geo = L.BGU.mergeGeometries(parts[k], false);
    const sm = new THREE.SkinnedMesh(geo, M[k]);
    sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false;
    root.add(sm); sm.bind(skeleton, new THREE.Matrix4()); meshes[k] = sm;
  }
  parts.cloth = parts.skin = parts.eyes = parts.metal = null;

  /* âncoras para prender objetos */
  const anchor = (name, b, x, y, z) => { const o = new THREE.Object3D(); o.name = name; o.position.set(x, y, z); J[b].add(o); return o; };
  const anchors = {
    gripL: anchor('gripL', 'palmL', 0.004, -0.085, 0.045), gripR: anchor('gripR', 'palmR', -0.004, -0.085, 0.045),
    head: anchor('head', 'head', 0, 0.12, 0), eyes: anchor('eyes', 'head', 0, EY, 0.1), mouth: anchor('mouthA', 'head', 0, 0.055, 0.1),
    chest: anchor('chestA', 'chest', 0, 0.12, 0.12), back: anchor('back', 'chest', 0, 0.1, -0.13),
    hip: anchor('hipA', 'pelvis', 0, -0.06, -0.14), feetL: anchor('feetL', 'ankleL', 0, -0.075, 0.05), feetR: anchor('feetR', 'ankleR', 0, -0.075, 0.05)
  };

  /* ---------- pose ---------- */
  const FINGER_K = [[1.0, 1.15, 0.85], [1.05, 1.2, 0.85], [1.1, 1.2, 0.85], [1.15, 1.25, 0.85]];
  const setRot = (name, x, y, z) => { const r = REST[name]; J[name].rotation.set(r[0] + x, r[1] + y, r[2] + z); };
  function hand(s, sx, grip, spread) {
    const g = isArr(grip) ? grip : [grip, grip, grip, grip, grip];
    for (let f = 0; f < 4; f++) {
      const c = L.clamp01(g[f + 1] ?? g[0]) * 1.45 + 0.08;
      for (let k = 0; k < 3; k++) setRot(`f${s}${f + 1}_${k}`, -c * FINGER_K[f][k], 0, k === 0 ? (f - 1.5) * -0.09 * spread * sx : 0);
    }
    const tc = L.clamp01(g[0]);
    setRot(`thumb${s}_0`, -0.35 * tc, 0.2 * tc * sx, -0.6 * tc * sx);
    setRot(`thumb${s}_1`, -0.3 * tc - 0.05, 0, -0.6 * tc * sx);
    setRot(`thumb${s}_2`, -0.25 * tc - 0.05, 0, -0.55 * tc * sx);
  }
  const A3 = (v) => (isArr(v) ? v : [0, 0, 0]);
  function pose(p = {}) {
    for (const k of ['pelvis', 'waist', 'chest', 'neck', 'head']) { const v = A3(p[k]); setRot(k, v[0], v[1], v[2]); }
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      const sh = A3(p['shoulder' + s] ?? [0.05, 0, 0.1]); setRot('shoulder' + s, sh[0], sh[1] * sx, sh[2] * sx);
      setRot('elbow' + s, -(p['elbow' + s] ?? 0.15), 0, 0);
      const w = A3(p['wrist' + s]); setRot('wrist' + s, w[0], w[1] * sx, w[2] * sx);
      const h = A3(p['hip' + s]); setRot('hip' + s, h[0], h[1] * sx, h[2] * sx);
      setRot('knee' + s, p['knee' + s] ?? 0, 0, 0);
      setRot('ankle' + s, p['ankle' + s] ?? 0, 0, 0);
      hand(s, sx, p['grip' + s] ?? 0.3, p['spread' + s] ?? 0);
    }
    const f = p.face || {};
    const blink = Math.max(L.clamp01(f.blink ?? 0), L.clamp01(f.lid ?? 0) * 0.42);
    for (const [s, sx] of [['L', 1], ['R', -1]]) {
      setRot('lid' + s, L.lerp(0, 1.78, blink) - 0.08 * (f.brow ?? 0), 0, 0);
      setRot('pupil' + s, -(f.lookY ?? 0) * 0.42, (f.lookX ?? 0) * 0.5, 0);
      const br = J['brow' + s]; br.position.y = 0.152 + 0.006 * (f.brow ?? 0) + 0.0025 * Math.abs(f.browTilt ?? 0);
      setRot('brow' + s, 0, 0, -(f.browTilt ?? 0) * 0.35 * sx);
      const bl = Math.max(0.001, L.clamp01(f.blush ?? 0)); J['blush' + s].scale.setScalar(bl);
    }
    const sm = f.smile ?? 0.15, op = L.clamp01(f.open ?? 0);
    J.mouth.scale.set(1 - 0.25 * op + 0.08 * Math.max(0, sm), Math.sign(sm || 1) * Math.max(0.14, Math.abs(sm)), 1);
    J.mouth.position.y = 0.057 - 0.004 * op;
    J.mouthOpen.scale.set(0.6 + 0.4 * op, Math.max(0.001, op), op > 0.01 ? 1 : 0.001);
  }
  pose(POSES.stand);

  return { root, joints: J, anchors, skeleton, meshes, pose, outfit, colors: { skin: cSkin, hair: cHair, suit: cSuit, pants: cPants } };
}
