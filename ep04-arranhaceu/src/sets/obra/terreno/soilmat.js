// Materiais do solo do Ep. 04 (sobre Mt.soil = textura granular triplanar):
//  • depthMaterial: pinta a camada pela PROFUNDIDADE (contatos levemente ondulados, iguais em JS e GLSL), com grão,
//    pedregulhos, raízes no aterro, lentes de areia, laminações, fraturas na rocha, lençol d'água tracejado,
//    destaque de camada (brilho + contorno) e a MÁSCARA DA FACE (furos de shared.faceHoles, vão da cava, janela).
//  • topMaterial: topo do lote/cava: terra batida, mato (antes da limpeza), marcas de esteira, piso acabado.
//  • mask(m): só a máscara (furos/vão/janela) num material qualquer (brita, etc.).
import * as L from '../../../lib.js';
import { soilTextures } from './tex.js';
import { NOISE } from '../materials.js';
const { THREE } = L;

/* ---------- contatos entre camadas (k = 1..5; 0 = topo y 0, 6 = base) ---------- */
export function makeContacts(Lo) {
  const base = [0, ...Lo.LAYERS.slice(1).map((l) => l.top), Lo.BLOCK.bottom];
  const amp = [0, 0.32, 0.75, 1.0, 1.25, 1.6, 0];
  const wave = (k, x, z) => amp[k] * (0.6 * Math.sin(0.071 * x + 1.7 * k) + 0.3 * Math.sin(0.19 * x + 2.9 * k) + 0.5 * Math.sin(0.09 * z + 0.8 * k) + 0.25 * Math.sin(0.23 * z + 4.1 * k)) / 1.65;
  const contactY = (k, x, z) => base[k] + wave(k, x, z);
  const layerIndex = (x, y, z) => { let li = 0; for (let k = 1; k <= 5; k++) if (y < contactY(k, x, z)) li = k; return li; };
  return { base, amp, contactY, layerIndex };
}

const GLSL_CONTACT = `
float tCW(int k, vec2 xz) { float fk = float(k); return uTCA[k] * (0.6 * sin(0.071 * xz.x + 1.7 * fk) + 0.3 * sin(0.19 * xz.x + 2.9 * fk) + 0.5 * sin(0.09 * xz.y + 0.8 * fk) + 0.25 * sin(0.23 * xz.y + 4.1 * fk)) / 1.65; }
float tCY(int k, vec2 xz) { return uTCB[k] + tCW(k, xz); }
`;

/** uniforms compartilhados por todos os materiais do terreno (atualizados no update) */
export function makeUniforms(Lo, C) {
  const T = soilTextures();
  const col = (h) => new THREE.Color(h);
  const lc = Lo.LAYERS.map((l) => col(l.color));
  // segunda cor (mosqueado/manchas) por camada
  const lc2 = ['#4f4234', '#48544f', '#e0c08a', '#a8735a', '#c4824e', '#8a8d90'].map(col);
  const holes = Array.from({ length: 32 }, () => new THREE.Vector4(0, 0, 0, 0));
  // lentes de areia (u, y, meio-comprimento, meia-espessura): na argila mole e na argila rija
  const lens = [[-44, -6.2, 7, 0.55], [37, -4.6, 5.5, 0.4], [-8, -27.5, 9, 0.8], [50, -24.5, 6.5, 0.6], [-60, -30, 5, 0.5], [24, -31, 4.5, 0.45], [-30, -15.5, 4, 0.3], [62, -45, 6, 0.6]]
    .map((a) => new THREE.Vector4(...a));
  return {
    tSGrain: { value: T.grain }, tSPebA: { value: T.pebA }, tSPebB: { value: T.pebB }, tSRoot: { value: T.roots }, tSN: { value: NOISE },
    uTCB: { value: C.base.slice() }, uTCA: { value: C.amp.slice() },
    uTLC: { value: lc }, uTLC2: { value: lc2 },
    uTGlow: { value: [0, 0, 0, 0, 0, 0] }, uTFlash: { value: [0, 0, 0, 0, 0, 0] },
    uTHoles: { value: holes }, uTNH: { value: 0 },
    uTExcY: { value: 0 }, uTWinR: { value: 0 }, uTWinBot: { value: -52 },
    uTDim: { value: 0 }, uTX: { value: 0 }, uTXc: { value: col(Lo.COL.xray) },
    uTNA: { value: 0 }, uTNAy: { value: Lo.NA }, uTNAc: { value: col('#4fb4ff') },
    uTLens: { value: lens },
    // topo
    uTPatch: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) },
    uTClear: { value: 0 }, uTFinish: { value: 0 }, uTExc: { value: 0 }, uTPitCol: { value: col('#7b6a58') }
  };
}

const MASK_HEAD = (Lo) => `
#define SRGB(c) pow(c, vec3(2.2))
#define T_ZF ${Lo.ZF.toFixed(3)}
#define T_BX0 ${Lo.BLOCK.x0.toFixed(3)}
#define T_BX1 ${Lo.BLOCK.x1.toFixed(3)}
#define T_BZ0 ${Lo.BLOCK.z0.toFixed(3)}
#define T_BY0 ${Lo.BLOCK.bottom.toFixed(3)}
#define T_PITX ${Lo.PIT.x1.toFixed(3)}
uniform vec4 uTHoles[32]; uniform int uTNH; uniform float uTExcY, uTWinR, uTWinBot;
varying vec3 vTW; varying vec3 vTN;
bool tMasked(vec3 p, vec3 n) {
#ifdef T_WINCUT
  if (uTWinR > 0.01 && p.y > uTWinBot && dot(p.xz, p.xz) < uTWinR * uTWinR - 0.05) return true;
#endif
#ifdef T_ZCLIP
  if (p.z > T_ZF + 0.002) return true;
#endif
  if (p.z > T_ZF - 0.05 && n.z > 0.5) {
#ifdef T_PITGAP
    if (abs(p.x) < T_PITX && p.y > uTExcY + 0.002) return true;
#endif
    for (int i = 0; i < 32; i++) {
      if (i >= uTNH) break;
      vec4 h = uTHoles[i];
      float hh = 0.5 * (h.z - h.y), rc = min(h.w * 0.35, hh);
      vec2 q = abs(p.xy - vec2(h.x, 0.5 * (h.y + h.z))) - vec2(h.w, hh) + rc;
      if (length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - rc < 0.0) return true;
    }
  }
  return false;
}
`;

function inject(m, U, Lo, { defines = [], head = '', color = '', emissive = '', key = '' } = {}) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vTW; varying vec3 vTN;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvTW = (modelMatrix * vec4(transformed, 1.0)).xyz; vTN = normalize(mat3(modelMatrix) * objectNormal);');
    sh.fragmentShader = defines.map((d) => `#define ${d}\n`).join('') + sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + MASK_HEAD(Lo) + head)
      .replace('#include <clipping_planes_fragment>', 'if (tMasked(vTW, normalize(vTN))) discard;\nvec3 tE = vec3(0.0);\n#include <clipping_planes_fragment>')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + color)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += tE;\n' + emissive);
  };
  const k0 = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.customProgramCacheKey = () => k0 + '|terr4-' + key + defines.join(',');
  return m;
}

/** só a máscara da face (furos, vão da cava, janela) */
export function mask(m, U, Lo, o = {}) { return inject(m, U, Lo, { defines: o.defines ?? ['T_PITGAP', 'T_WINCUT'], key: 'mask' + (o.key || '') }); }

/* ---------- solo por profundidade ---------- */
export function depthMaterial(Mt, U, Lo, o = {}) {
  const m = Mt.soil('#ffffff', { key: 'tdepth', ...(o.grain || {}) });
  m.side = o.side ?? THREE.FrontSide;
  const head = `
uniform float uTCB[7]; uniform float uTCA[7]; uniform vec3 uTLC[6]; uniform vec3 uTLC2[6]; uniform float uTGlow[6]; uniform float uTFlash[6];
uniform float uTX, uTDim; uniform vec3 uTXc;
uniform sampler2D tSGrain, tSPebA, tSPebB, tSRoot, tSN; uniform float uTNA, uTNAy; uniform vec3 uTNAc; uniform vec4 uTLens[8];
${GLSL_CONTACT}
`;
  const color = `
{
  vec3 p = vTW, n = normalize(vTN);
  bool horiz = abs(n.y) > 0.6;
  float su = horiz ? p.x : (abs(n.x) > abs(n.z) ? p.z : p.x);
  float sv = horiz ? p.z : p.y;
  int li = 0;
  for (int k = 1; k <= 5; k++) if (p.y < tCY(k, p.xz)) li = k;
  float yTop = tCY(li, p.xz), yBot = tCY(li + 1, p.xz);
  vec3 c = uTLC[li], c2 = uTLC2[li];
  vec2 q2 = vec2(su, sv);
  float sgr = texture2D(tSGrain, q2 * 0.25).r;
  vec4 nB = texture2D(tSN, q2 * 0.011), nM = texture2D(tSN, q2 * 0.045 + 0.3), nS = texture2D(tSN, q2 * 0.19 + 0.7);
  float big = nM.r;
  float mott = smoothstep(0.42, 0.66, nM.r * 0.7 + nS.g * 0.5 - 0.1);
  float clod = nS.r * 0.6 + nS.g * 0.4;                       // torrões / grumos (escala de decímetros)
  float wA = 0.1, wB = 0.0, grainK = 0.42;
  if (li == 0) {          // aterro: entulho miúdo, terra escura e clara misturadas
    c = mix(c, c2, mott * 0.8); c *= 0.8 + 0.4 * clod; wA = 0.7; wB = 0.35; grainK = 0.5;
  } else if (li == 1) {   // argila mole: cinza-esverdeada, laminada, manchas orgânicas escuras
    c = mix(c, c2, mott * 0.55); c *= 0.94 + 0.06 * sin(p.y * 13.0 + 3.0 * nM.g);
    c = mix(c, c * 0.62, smoothstep(0.68, 0.8, nS.b * 0.5 + nM.g * 0.6) * 0.6);
    wA = 0.03; grainK = 0.2;
  } else if (li == 2) {   // areia compacta: grão forte, estratificação cruzada, seixos
    float bed = floor((p.y + 20.0) / 2.2), yl = p.y + 20.0 - bed * 2.2;
    float lam = abs(fract((su * (0.25 + 0.2 * fract(bed * 0.37)) * (mod(bed, 2.0) < 1.0 ? 1.0 : -1.0) + yl) / 0.32) - 0.5);
    c *= 1.0 - 0.1 * (1.0 - smoothstep(0.03, 0.12, lam));
    c *= 1.0 - 0.14 * (1.0 - smoothstep(0.0, 0.05, abs(yl - 0.02)));
    c = mix(c, c2, 0.35 * mott); c *= 0.88 + 0.24 * clod; wA = 0.4; grainK = 0.8;
  } else if (li == 3) {   // argila rija: mosqueada (vermelho / cinza), fissuras finas
    c = mix(c, c2, mott * 0.6); c = mix(c, SRGB(vec3(0.46, 0.43, 0.40)), 0.35 * smoothstep(0.62, 0.75, nM.b + 0.2 * nS.r));
    float fis = 1.0 - smoothstep(0.0, 0.03, abs(fract(su * 0.11 + p.y * 0.07 + 0.6 * nM.g) - 0.5) - 0.47);
    c *= 1.0 - 0.3 * fis; c *= 0.9 + 0.2 * clod; wA = 0.06; grainK = 0.3;
  } else if (li == 4) {   // solo residual: estrutura reliquiar (xistosidade) irregular, veios claros, concreções
    float rel = sin((su * 0.32 - p.y * 0.55) * 2.0 + 5.0 * nM.g + 2.0 * nB.r);
    c = mix(c, c2, 0.3 * smoothstep(0.3, 1.0, rel) + 0.3 * mott);
    c = mix(c, SRGB(vec3(0.80, 0.70, 0.58)), 0.18 * smoothstep(0.97, 0.995, rel) * smoothstep(0.5, 0.7, nM.r));
    c *= 0.85 + 0.3 * clod; wA = 0.2; wB = 0.45; grainK = 0.45;
  } else {                // rocha: fraturas, blocos
    float fr = 1.0 - smoothstep(0.0, 0.05, abs(fract(su * 0.16 + p.y * 0.11 + 0.4 * nM.g) - 0.5) - 0.44);
    float fr2 = 1.0 - smoothstep(0.0, 0.04, abs(fract(p.y * 0.21 + 0.3 * nM.r) - 0.5) - 0.46);
    c = mix(c, c2, mott * 0.5); c *= 1.0 - 0.5 * max(fr, fr2 * 0.8); c *= 0.85 + 0.3 * clod; wA = 0.0; wB = 0.1; grainK = 0.3;
  }
  c *= 0.86 + 0.28 * nB.r;                                     // manchas grandes (umidade, cor)
  // lentes de areia nas argilas
  if (li == 1 || li == 3) for (int i = 0; i < 8; i++) {
    vec4 ln = uTLens[i]; float du = (su - ln.x) / ln.z;
    if (abs(du) < 1.0) { float th = ln.w * (1.0 - du * du) * (0.85 + 0.15 * sin(su * 2.3)); float kL = 1.0 - smoothstep(th - 0.06, th, abs(p.y - ln.y));
      c = mix(c, uTLC[2] * (0.9 + 0.2 * sgr), kL); grainK = mix(grainK, 0.75, kL); }
  }
  c *= 1.0 - grainK * 0.5 + grainK * sgr;
  // umidade abaixo do lençol (sutil) e escurecimento junto dos contatos (bordas limpas)
  if (!horiz) c *= mix(1.0, 0.92, smoothstep(uTNAy + 0.4, uTNAy - 0.6, p.y) * (1.0 - smoothstep(-50.0, -56.0, p.y)));
  float dC = min(li > 0 ? abs(p.y - yTop) : 99.0, li < 5 ? abs(p.y - yBot) : 99.0);
  c *= 0.82 + 0.18 * smoothstep(0.02, 0.14, dC);
  // raízes no aterro
  float sd = -p.y;
  if (!horiz && sd < 1.9 && li == 0) { vec4 rt = texture2D(tSRoot, vec2(su / 6.0, 1.0 - sd / 1.9)); c = mix(c, rt.rgb, rt.a * (1.0 - smoothstep(1.3, 1.9, sd))); }
  vec4 pa = texture2D(tSPebA, q2 * 0.12), pb = texture2D(tSPebB, (q2 + vec2(3.7, 1.3)) / 22.0);
  c = mix(c, pa.rgb * (0.85 + 0.3 * sgr), pa.a * wA);
  c = mix(c, pb.rgb * 0.9, pb.a * wB);
  // destaque de camada (brilho + contorno quente)
  float g = uTGlow[li], f = uTFlash[li];
  if (!horiz) c *= 1.0 - uTDim * (1.0 - clamp(g * 2.2 + f, 0.0, 1.0));     // camadas ainda apagadas ficam um pouco mais escuras
  if (g + f > 0.001 && !horiz) {
    float line = 1.0 - smoothstep(0.08, 0.26, dC);
    tE += uTLC[li] * (0.18 * g + 0.75 * f) + vec3(1.0, 0.9, 0.65) * line * (0.6 * g + 1.4 * f);
    c *= 1.0 + 0.2 * f;
  }
  // lençol d'água: linha tracejada azul + símbolo (triângulo invertido) na face
  if (uTNA > 0.001 && !horiz) {
    float d = abs(p.y - uTNAy), dash = step(fract(su / 1.6), 0.62);
    float ln = (1.0 - smoothstep(0.05, 0.1, d)) * dash;
    float tri = 0.0;
    if (n.z > 0.5) { float x0 = -64.5; float h = p.y - uTNAy - 0.12; if (h > 0.0 && h < 0.9 && abs(p.x - x0) < h * 0.62) tri = 1.0;
      float yy = uTNAy - p.y; if ((abs(yy - 0.3) < 0.05 && abs(p.x - x0) < 0.45) || (abs(yy - 0.55) < 0.05 && abs(p.x - x0) < 0.25)) tri = 1.0; }
    float a = max(ln, tri) * uTNA;
    c = mix(c, uTNAc, a); tE += uTNAc * a * 0.55;
  }
  // raio-x: contatos e arestas do bloco em linhas ciano (a leitura das camadas continua no solo translúcido)
  if (uTX > 0.001) {
    float dx = min(abs(p.x - T_BX0), abs(p.x - T_BX1)), dz = min(abs(p.z - T_BZ0), abs(p.z - T_ZF)), dy = min(abs(p.y), abs(p.y - T_BY0));
    float dE = abs(n.z) > 0.5 ? min(dx, dy) : (abs(n.x) > 0.5 ? min(dz, dy) : min(dx, dz));
    float lE = 1.0 - smoothstep(0.12, 0.3, dE), lC = horiz ? 0.0 : 1.0 - smoothstep(0.05, 0.16, dC);
    tE += uTXc * (1.4 * lE + 0.7 * lC) * uTX;
    c = mix(c, c * vec3(0.8, 0.95, 1.1), 0.4 * uTX);
  }
  diffuseColor.rgb = c;
}
`;
  return inject(m, U, Lo, { defines: o.defines ?? ['T_PITGAP', 'T_WINCUT'], head, color, key: 'depth' + (o.key || '') });
}

/* ---------- topo: terra batida / mato / esteira / piso acabado ---------- */
export function topMaterial(Mt, U, Lo, o = {}) {
  const m = Mt.soil('#ffffff', { key: 'ttop', scale: 5, bump: 0.6 });
  const head = `
uniform vec4 uTPatch[4];
uniform sampler2D tSGrain, tSPebA; uniform float uTClear, uTFinish, uTExc; uniform vec3 uTPitCol;
float tSeg(vec2 p, vec2 a, vec2 b, out float along) { vec2 ab = b - a; float h = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0); along = h * length(ab); return length(p - a - ab * h); }
float tTrack(vec2 p, vec2 a, vec2 b) {   // par de esteiras (bitola 3,4 m, sapatas 0,8 m, garras a cada 0,3 m)
  float al; float d = tSeg(p, a, b, al); float L = length(b - a);
  if (al < 0.01 || al > L - 0.01) return 0.0;
  float band = (1.0 - smoothstep(0.3, 0.42, abs(d - 1.7 + 0.25 * sin(al * 0.21)))) * smoothstep(0.0, 3.0, al) * smoothstep(0.0, 3.0, L - al);
  float cleat = smoothstep(0.35, 0.6, abs(fract(al / 0.3) - 0.5) * 2.0);
  return band * (0.55 + 0.45 * cleat);
}
`;
  const color = `
{
  vec3 p = vTW;
  float sgr = texture2D(tSGrain, p.xz * 0.25).r, big = texture2D(tSGrain, p.xz * 0.023 + 0.61).r;
  vec3 dirt = mix(SRGB(vec3(0.50, 0.42, 0.33)), SRGB(vec3(0.60, 0.50, 0.39)), smoothstep(0.35, 0.7, big));
#ifdef T_PIT
  dirt = mix(dirt, uTPitCol * (0.85 + 0.3 * big), smoothstep(0.0, 0.25, uTExc));
#endif
  vec3 c = dirt * (0.78 + 0.44 * sgr);
  vec4 pa = texture2D(tSPebA, p.xz * 0.2); c = mix(c, pa.rgb, pa.a * 0.35);
  // limpeza: frente varrendo de -x para +x
  float nz = big;
  float cleared = smoothstep(-0.04, 0.04, uTClear * 1.35 - 0.2 - (p.x + 30.0) / 60.0 - 0.15 * nz);
  // mato rasteiro / capim seco (antes da limpeza)
  float gm = smoothstep(0.42, 0.62, big * 0.8 + texture2D(tSGrain, p.xz * 0.09 + 0.2).r * 0.45 + 0.12 * sgr - 0.12);
  vec3 grass = mix(SRGB(vec3(0.33, 0.35, 0.17)), SRGB(vec3(0.55, 0.48, 0.27)), smoothstep(0.4, 0.8, texture2D(tSGrain, p.xz * 0.07).r));
  grass *= 0.75 + 0.5 * sgr;
  float trod = 0.0;   // capim pisado nas áreas de trabalho: mais seco e ralo
  for (int i = 0; i < 4; i++) { vec4 g = uTPatch[i]; if (g.w > 0.0) trod = max(trod, g.w * smoothstep(g.z + 0.8, g.z - 1.2, length(p.xz - g.xy))); }
  grass = mix(grass, SRGB(vec3(0.56, 0.49, 0.32)) * (0.8 + 0.4 * sgr), 0.7 * trod);
  c = mix(c, grass, gm * 0.92 * (1.0 - cleared) * (1.0 - 0.45 * trod));
  // marcas de esteira depois da limpeza
  float tr = 0.0;
#ifdef T_PIT
  tr = max(tr, tTrack(p.xz, vec2(12.0, -16.0), vec2(12.0, 10.0)));
  tr = max(tr, tTrack(p.xz, vec2(-14.0, -13.0), vec2(9.0, -13.0)));
  tr = max(tr, tTrack(p.xz, vec2(-9.0, 12.0), vec2(-9.0, -10.0)));
  tr = max(tr, tTrack(p.xz, vec2(-15.0, 4.0), vec2(4.0, 2.0)));
#else
  tr = max(tr, tTrack(p.xz, vec2(0.0, -31.0), vec2(0.0, -24.5)));
  tr = max(tr, tTrack(p.xz, vec2(-25.0, -24.5), vec2(25.0, -24.5)));
  tr = max(tr, tTrack(p.xz, vec2(-24.5, -24.5), vec2(-24.5, 14.0)));
  tr = max(tr, tTrack(p.xz, vec2(24.5, -24.5), vec2(24.5, 14.0)));
  tr = max(tr, tTrack(p.xz, vec2(-20.0, -27.0), vec2(4.0, -20.0)));
#endif
  c *= 1.0 - 0.28 * tr * cleared;
  // terra batida mais lisa/clara entre as marcas
  c = mix(c, c * 1.06, cleared * 0.5);
#ifndef T_PIT
  // piso acabado (fim da obra): placas de concreto com juntas
  float fin = smoothstep(-0.03, 0.03, uTFinish * 1.3 - 0.15 - (p.z + 30.0) / 46.0 - 0.1 * nz);
  vec2 cell = abs(fract(p.xz / 1.5) - 0.5);
  float joint = 1.0 - smoothstep(0.44, 0.47, max(cell.x, cell.y));
  vec3 pav = SRGB(vec3(0.55, 0.53, 0.5)) * (0.9 + 0.15 * sgr) * (0.75 + 0.25 * joint);
  c = mix(c, pav, fin);
#endif
  diffuseColor.rgb = c;
}
`;
  return inject(m, U, Lo, { defines: o.defines ?? ['T_WINCUT'], head, color, key: 'top' + (o.key || '') });
}
