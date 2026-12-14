// MATERIAIS REALISTAS COMPARTILHADOS (vindos do Ep. 04, com acréscimos do Ep. 05 no fim do arquivo). Tudo procedural.
// solo granular em camadas, vidro que reflete a cidade e o céu, poeira. Tudo procedural (sem baixar texturas).
//
// grain(m, o): textura TRIPLANAR em coordenadas do mundo (não depende de UV, funciona em geometria mesclada):
//   varia a cor (manchas, poros), a rugosidade e perturba a normal (relevo) — 3 leituras de uma textura 256² por pixel.
// Use SEMPRE os construtores daqui para concreto, aço, solo, asfalto, madeira etc. (padroniza o visual do episódio).
import * as THREE from 'three';

/* ---------- textura de ruído tileável (gerada uma vez) ---------- */
function makeNoiseTex(size = 256, seed = 7) {
  // value-noise fBm tileável em 4 canais: R = manchas grandes, G = grão médio, B = poros finos, A = riscos/estrias
  let s = seed >>> 0; const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const grid = (n) => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = rnd(); return g; };
  const sample = (g, n, x, y) => { // bilinear suave tileável
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = g[((yi % n + n) % n) * n + ((xi % n + n) % n)], b = g[((yi % n + n) % n) * n + (((xi + 1) % n + n) % n)];
    const c = g[(((yi + 1) % n + n) % n) * n + ((xi % n + n) % n)], d = g[(((yi + 1) % n + n) % n) * n + (((xi + 1) % n + n) % n)];
    return (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
  };
  const oct = [4, 8, 16, 32, 64, 128].map((n) => ({ n, g: grid(n) }));
  const fbm = (u, v, from, to) => { let t = 0, w = 0, amp = 1; for (let i = from; i < to; i++) { const o = oct[i]; t += amp * sample(o.g, o.n, u * o.n, v * o.n); w += amp; amp *= 0.55; } return t / w; };
  const data = new Uint8Array(size * size * 4);
  const streak = grid(64);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, i = (y * size + x) * 4;
    data[i] = 255 * fbm(u, v, 0, 3);                                  // 4–16 células: manchas
    data[i + 1] = 255 * fbm(u, v, 1, 4);                              // 8–32: grão
    data[i + 2] = 255 * Math.pow(fbm(u, v, 3, 5), 1.6);               // 32–64: poros
    data[i + 3] = 255 * sample(streak, 64, u * 64, v * 4);            // estrias verticais (escorridos, fôrma)
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true; tex.needsUpdate = true;
  return tex;
}
export const NOISE = makeNoiseTex();

/**
 * Injeta textura triplanar em coordenadas do mundo num MeshStandard/Physical.
 * o: { scale (m por repetição, def 2.4), color (0..1 variação de cor), rough (0..1 variação de rugosidade),
 *      bump (0..1 relevo), pores (0..1 poros escuros), streak (0..1 escorridos verticais), tint2 (cor das manchas) }
 */
export function grain(m, o = {}) {
  const U = { uNoise: { value: NOISE }, uGS: { value: 1 / (o.scale ?? 2.4) }, uGC: { value: o.color ?? 0.35 }, uGR: { value: o.rough ?? 0.3 },
    uGB: { value: o.bump ?? 0.5 }, uGP: { value: o.pores ?? 0.3 }, uGK: { value: o.streak ?? 0 }, uGT: { value: new THREE.Color(o.tint2 ?? '#5a5248') } };
  m.userData.grain = U;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGW; varying vec3 vGN;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvGW = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_INSTANCING\nvGW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#endif\nvGN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vGW; varying vec3 vGN;
uniform sampler2D uNoise; uniform float uGS, uGC, uGR, uGB, uGP, uGK; uniform vec3 uGT;
vec4 triN(vec3 p, vec3 n) {
  vec3 w = pow(abs(n), vec3(4.0)); w /= (w.x + w.y + w.z + 1e-4);
  return texture2D(uNoise, p.zy) * w.x + texture2D(uNoise, p.xz) * w.y + texture2D(uNoise, p.xy) * w.z;
}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec4 gN = triN(vGW * uGS, vGN);
float gBig = gN.r, gMid = gN.g, gPor = gN.b;
float gStk = gN.a * (1.0 - abs(normalize(vGN).y));
diffuseColor.rgb *= 1.0 + uGC * ((gMid - 0.5) * 0.45 + (gBig - 0.5) * 0.35);
diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uGT * 1.6, uGC * smoothstep(0.55, 0.85, gBig) * 0.6);
diffuseColor.rgb *= 1.0 - uGP * smoothstep(0.5, 0.8, gPor) * 0.35;
diffuseColor.rgb *= 1.0 - uGK * smoothstep(0.5, 0.95, gStk) * 0.35;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor = clamp(roughnessFactor + uGR * (gMid - 0.5) + uGR * 0.5 * (gBig - 0.5), 0.04, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float hgt = gBig * 0.45 + gMid * 0.45 + gPor * 0.1;
  vec2 dH = vec2(dFdx(hgt), dFdy(hgt)) * uGB * 0.35;
  vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
  vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
  vec3 grad = sign(det) * (dH.x * r1 + dH.y * r2);
  normal = normalize(abs(det) * normal - grad); }`);
  };
  m.customProgramCacheKey = () => 'grain' + (o.key || '');
  return m;
}

/* ---------- construtores ---------- */
const std = (color, o) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, metalness: 0, ...o });
/** concreto: fresco (escuro, úmido), curado (cinza claro), aparente com manchas e marcas de fôrma */
export const concrete = (color = '#b9b4aa', o = {}) => grain(std(color, { roughness: 0.86, ...o.m }), { scale: 5.5, color: 0.45, rough: 0.25, bump: 0.55, pores: 0.35, streak: 0.35, tint2: '#6a6156', ...o });
export const wetConcrete = (color = '#8d8a83', o = {}) => grain(std(color, { roughness: 0.35, ...o.m }), { scale: 3.5, color: 0.3, rough: 0.15, bump: 0.25, pores: 0.1, key: 'wet', ...o });
/** aço estrutural / perfis / camisa metálica / máquinas pintadas */
export const steel = (color = '#6d737b', o = {}) => grain(new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.85, ...o.m }), { scale: 3, color: 0.18, rough: 0.25, bump: 0.15, pores: 0.12, key: 'steel', ...o });
export const paint = (color = '#f0b323', o = {}) => grain(new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.25, ...o.m }), { scale: 2.5, color: 0.15, rough: 0.2, bump: 0.12, pores: 0.18, streak: 0.25, tint2: '#5a4a32', key: 'paint', ...o });
/** vergalhão CA-50: aço nervurado levemente oxidado */
export const rebar = (color = '#7a4a30', o = {}) => grain(new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.7, ...o.m }), { scale: 1.2, color: 0.4, rough: 0.3, bump: 0.3, pores: 0.25, tint2: '#3a2216', key: 'rebar', ...o });
/** solo granular (por camada: passe a cor da LAYERS) */
export const soil = (color, o = {}) => grain(std(color, { roughness: 0.96, ...o.m }), { scale: 6, color: 0.6, rough: 0.08, bump: 0.8, pores: 0.45, tint2: '#3b2e22', key: 'soil', ...o });
export const asphalt = (color = '#34373b', o = {}) => grain(std(color, { roughness: 0.9, ...o.m }), { scale: 4, color: 0.3, rough: 0.1, bump: 0.4, pores: 0.5, key: 'asph', ...o });
export const wood = (color = '#9a6b3f', o = {}) => grain(std(color, { roughness: 0.75, ...o.m }), { scale: 1.6, color: 0.4, rough: 0.2, bump: 0.3, streak: 0.6, key: 'wood', ...o });
export const rubber = (color = '#202224', o = {}) => grain(std(color, { roughness: 0.92, ...o.m }), { scale: 0.5, color: 0.2, bump: 0.4, key: 'rub', ...o });
export const grass = (color = '#5d7a3a', o = {}) => grain(std(color, { roughness: 0.95, ...o.m }), { scale: 4, color: 0.7, rough: 0.05, bump: 0.6, pores: 0.4, tint2: '#a08c4a', key: 'grass', ...o });
/** fluido estabilizante (lama bentonítica/polímero): opaco, levemente brilhante */
export const slurry = (color = '#8c7a5c', o = {}) => grain(std(color, { roughness: 0.28, metalness: 0.05, ...o.m }), { scale: 3, color: 0.25, rough: 0.12, bump: 0.08, pores: 0, key: 'slurry', ...o });

/** VIDRO de fachada: reflexivo (env map da cidade e do céu), levemente azulado, com variação de painel para painel.
    Registra-se em shared.envMats para receber o mapa de reflexo capturado pelo integrador. */
export function facadeGlass(shared, color = '#5f7f93', o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, metalness: 0.9, roughness: 0.06, envMapIntensity: 1.35, clearcoat: 1, clearcoatRoughness: 0.04, ...o });
  if (shared) (shared.envMats ||= []).push(m);
  return m;
}
/** metal polido/cromado que também deve refletir a cidade (montantes de alumínio, cobertura) */
export function brightMetal(shared, color = '#c9ced4', o = {}) {
  const m = grain(new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.22, envMapIntensity: 1.1, ...o }), { scale: 1, color: 0.08, rough: 0.15, bump: 0.05, key: 'bm' });
  if (shared) (shared.envMats ||= []).push(m);
  return m;
}

/* ---------- poeira (billboards instanciados, determinísticos) ----------
   const d = dust(scene, { n: 120, color: '#c8b08a', size: 2.5 });  no update: d.update(t, emitters, amount)
   emitters: [{ x, y, z, r }] — pontos de onde a poeira sai (caçamba, escavadeira, caminhão); amount 0..1 */
export function dust(parent, o = {}) {
  const n = o.n ?? 120, size = o.size ?? 2.4;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 2, 32, 32, 31); grd.addColorStop(0, 'rgba(255,255,255,0.55)'); grd.addColorStop(0.5, 'rgba(255,255,255,0.22)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: o.color ?? '#c8b08a', transparent: true, opacity: o.opacity ?? 0.55, depthWrite: false, fog: true });
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n);
  mesh.frustumCulled = false; mesh.renderOrder = 8; mesh.castShadow = false; mesh.receiveShadow = false;
  parent.add(mesh);
  const seeds = Array.from({ length: n }, (_, i) => { let s = (i * 2654435761) >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); return [r(), r(), r(), r(), r()]; });
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), Sc = new THREE.Vector3();
  return {
    mesh,
    update(t, cam, emitters, amount = 1) {
      mesh.visible = amount > 0.01 && emitters.length > 0;
      if (!mesh.visible) return;
      Q.copy(cam.quaternion);
      for (let i = 0; i < n; i++) {
        const [a, b, cc, d, e] = seeds[i], em = emitters[i % emitters.length];
        const life = 2.2 + 1.6 * a, age = ((t * (0.8 + 0.4 * b) + d * life) % life) / life;   // 0..1 ciclo de vida
        const r = (em.r ?? 2) * (0.3 + age * 1.6);
        P.set(em.x + Math.cos(e * 6.283 + age * 1.3) * r + (o.wind ?? 1.2) * age * 3, em.y + age * (o.rise ?? 4) * (0.6 + cc), em.z + Math.sin(e * 6.283) * r);
        const s = size * (0.4 + age * 1.4) * amount * Math.sin(Math.PI * Math.min(1, age * 1.2));
        Sc.set(s, s, s); M.compose(P, Q, Sc); mesh.setMatrixAt(i, M);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  };
}

/** aplica o raio-x a um material opaco (solo, chão, laje): x 0..1. Troca transparent com needsUpdate. */
export function xray(m, x, min = 0.22) {
  const on = x > 0.01;
  if (m.transparent !== on) { m.transparent = on; m.depthWrite = !on; m.needsUpdate = true; }
  m.opacity = on ? 1 - (1 - min) * x : 1;
}

/* ---------- Ep. 05: espaço e estação espacial ---------- */
/** painel branco da estação (alumínio pintado / tecido Beta): fosco, levemente sujo; scale em metros */
export const panelWhite = (color = '#e4e6e3', o = {}) => grain(std(color, { roughness: 0.7, ...o.m }), { scale: 1.2, color: 0.18, rough: 0.12, bump: 0.12, pores: 0.15, tint2: '#a9aa9f', key: 'pw', ...o });
/** tecido (macacão, sacolas, bolsas de carga Nomex): trama fina */
export const fabric = (color = '#3b5c8a', o = {}) => grain(std(color, { roughness: 0.92, ...o.m }), { scale: 0.18, color: 0.25, rough: 0.05, bump: 0.35, pores: 0.4, key: 'fab', ...o });
/** manta térmica dourada/prateada (MLI) amassada: metálica, irregular */
export const foil = (color = '#d9a441', o = {}) => grain(new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.95, ...o.m }), { scale: 0.6, color: 0.25, rough: 0.35, bump: 0.6, pores: 0.1, key: 'foil', ...o });
/** plástico (saco de coleta, mangueira, peças de cabine): leve brilho */
export const plastic = (color = '#d8d4c8', o = {}) => grain(std(color, { roughness: 0.38, ...o.m }), { scale: 0.3, color: 0.08, rough: 0.12, bump: 0.05, pores: 0.05, key: 'pl', ...o });
