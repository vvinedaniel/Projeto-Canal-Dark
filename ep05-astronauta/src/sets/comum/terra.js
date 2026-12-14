// Terra vista da órbita (dono: agente orbita). Tudo procedural, num shader próprio: oceano com brilho especular do sol,
// continentes genéricos (fBm triplanar sobre a esfera), gelo polar, nuvens numa casca própria (com sombra no chão),
// névoa azul na borda, linha fina de atmosfera (casca aditiva), terminador dia/noite com luzes de cidades.
//   const E = makeEarth(L, { radius, sunDir:[x,y,z], clouds: true, atmo: true, spin: 0.0025 })
//   E.root (THREE.Group, centro da Terra na origem local) · E.update(t) (gira devagar: o chão "corre" sob a estação)
//   E.setSun(vec3 mundo) · E.landAt(dirLocal: Vector3 unitário) → 0..1 (quanto há de terra; >0.5 = continente)
//   E.uniforms (uSun, uSpin...) · E.surface (malha) · E.cloudMesh · E.atmoMesh
// Unidades livres: o shader trabalha na esfera unitária, então funciona em qualquer raio (o cenário escolhe a escala).
import * as THREE from 'three';
import { NOISE } from './materials.js';

const GLSL_NOISE = `
uniform sampler2D uNoise;
// Custo por pixel (render por software): gradientes analíticos (sem dFdx por amostra), projeção triplanar só onde o
// peso passa de ~5%, oitavas que ficam menores que o pixel viram a média (0,5) e não são amostradas.
vec3 gX, gY; float gFw; float gLod = 1.0; float gDet = 0.0; // gLod: canais com células largas (>= 8 texels) podem descer mais            // derivadas de P na tela (esfera unitária) e tamanho do pixel; definidas no main
vec4 tS(vec2 uv, vec2 dx, vec2 dy) { // filtragem quíntica (sem degraus da bilinear)
  uv = uv * 256.0 + 0.5; vec2 i = floor(uv), f = uv - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return textureGrad(uNoise, (i + f - 0.5) / 256.0, dx, dy);
}
vec3 triW(vec3 n) { vec3 w = pow(abs(n), vec3(4.0)); w /= (w.x + w.y + w.z + 1e-4); w = max(w - 0.02, 0.0); return w / (w.x + w.y + w.z + 1e-4); }
// amostra triplanar de p = P*k + off (k = frequência, para as derivadas)
vec4 triK(vec3 P, float k, float off, vec3 w) {
  float lod = 1.0 - smoothstep(1.0, 2.6, 256.0 * k * gFw * gLod);
  if (lod <= 0.0) return vec4(0.5);
  vec3 p = P * k + off, dx = gX * k, dy = gY * k; vec4 r = vec4(0.0);
  if (w.x > 0.0) r += tS(p.zy, dx.zy, dy.zy) * w.x;
  if (w.y > 0.0) r += tS(p.xz, dx.xz, dy.xz) * w.y;
  if (w.z > 0.0) r += tS(p.xy, dx.xy, dy.xy) * w.z;
  return mix(vec4(0.5), r, lod);
}
// só a projeção dominante (detalhes finos: costura invisível)
vec4 tri1(vec3 P, float k, float off, vec3 n) {
  float lod = 1.0 - smoothstep(1.0, 2.6, 256.0 * k * gFw * gLod);
  if (lod <= 0.0) return vec4(0.5);
  vec3 p = P * k + off, dx = gX * k, dy = gY * k, a = abs(n); vec4 r;
  if (a.x > a.y && a.x > a.z) r = tS(p.zy, dx.zy, dy.zy); else if (a.y > a.z) r = tS(p.xz, dx.xz, dy.xz); else r = tS(p.xy, dx.xy, dy.xy);
  return mix(vec4(0.5), r, lod);
}
void gInit(vec3 P) { gX = dFdx(P); gY = dFdy(P); gFw = sqrt(length(gX) * length(gY)); }
const mat3 LROT = mat3(0.7364, 0.5524, -0.3906, -0.4560, 0.8298, 0.3218, 0.5000, -0.0796, 0.8624);
float landField(vec3 P0) {
  vec3 P = LROT * P0; vec3 sx = gX, sy = gY; gX = LROT * gX; gY = LROT * gY; vec3 w = triW(P);
  float c = triK(P, 0.33, 0.31, w).r * 0.44 + triK(P, 0.9, 1.1, w).g * 0.24 + triK(P, 2.3, 1.7, w).r * 0.15 + triK(P, 5.9, 0.0, w).g * 0.09 + triK(P, 15.0, 0.0, w).r * 0.05 + triK(P, 41.0, 0.0, w).b * 0.03;
  gX = sx; gY = sy;
  return c;
}
float cloudField(vec3 P, float t) {
  // massas largas e redemoinhos (distorção larga) + fiapos só na borda: a cobertura vem da base (3 oitavas, ~55%),
  // o detalhe fino (2 oitavas altas) só desfia o contorno — sem limiar estreito sobre ruído (que dava blocos)
  vec3 w = triW(P); gLod = 0.2;
  vec3 q = P + 0.06 * vec3(triK(P, 3.4, 4.0, w).r - 0.5, triK(P, 3.4, 9.0, w).g - 0.5, triK(P, 3.4, 2.0, w).r - 0.5);
  q.x += t * 0.0004;
  float base = triK(q, 2.4, 7.3, w).r * 0.12 + triK(q, 6.5, 1.0, w).g * 0.4 + triK(q, 17.0, 0.0, w).g * 0.3 + triK(q, 38.0, 0.0, w).r * 0.18;
  float e = smoothstep(0.43, 0.47, base) * (1.0 - smoothstep(0.52, 0.56, base));            // faixa da borda
  float det = triK(q, 95.0, 0.5, w).g - 0.5;
  gDet = det; gLod = 1.0;
  return base + det * (0.02 + 0.07 * e);
}
// versão barata só para a sombra das nuvens no chão (sem a distorção e sem as oitavas finas)
float cloudShadow(vec3 P, float t) {
  vec3 w = triW(P);
  return triK(P, 2.4, 7.3, w).r * 0.12 + triK(P, 6.5, 1.0, w).g * 0.4 + 0.24;
}
`;

export function makeEarth(L, o = {}) {
  const R = o.radius ?? 6371e3, root = new THREE.Group(); root.name = 'terra';
  const spin = new THREE.Group(); root.add(spin); // a rotação lenta mexe só a superfície e as nuvens
  const U = {
    uNoise: { value: NOISE }, uSun: { value: new THREE.Vector3(...(o.sunDir ?? [0.5, 0.6, 0.6])).normalize() },
    uLand: { value: o.landLevel ?? 0.557 }, uT: { value: 0 }, uCityGlow: { value: o.cityGlow ?? 1 }, uRadius: { value: R },
    uHaze: { value: o.haze ?? 1 }, uCloudAmt: { value: o.cloudAmt ?? 1 }, uExposure: { value: o.exposure ?? 1 }
  };
  const surfMat = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `varying vec3 vObj; varying vec3 vWN; varying vec3 vWP;
      void main(){ vObj = normalize(position); vWN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: GLSL_NOISE + `
      uniform vec3 uSun; uniform float uLand, uT, uCityGlow, uHaze, uCloudAmt, uExposure;
      varying vec3 vObj; varying vec3 vWN; varying vec3 vWP;
      void main(){
        vec3 P = normalize(vObj), N = normalize(vWN), V = normalize(cameraPosition - vWP), Ls = normalize(uSun);
        gInit(P);
        float c = landField(P);
        float land = smoothstep(uLand - 0.003, uLand + 0.003, c);
        float shelf = smoothstep(uLand - 0.009, uLand - 0.0005, c) * (1.0 - land);
        vec4 nz = tri1(P, 21.0, 0.0, P), nf = tri1(P, 67.0, 3.0, P);
        // terra: floresta, savana, deserto, montanhas; gelo nos polos
        float dry = smoothstep(0.42, 0.68, tri1(P, 2.6, 5.0, P).g + (0.25 - abs(P.y - 0.25)) * 0.35);
        vec4 nm = tri1(P, 7.0, 2.0, P);
        vec3 forest = mix(mix(vec3(0.06, 0.15, 0.05), vec3(0.20, 0.24, 0.08), nz.g), vec3(0.30, 0.22, 0.12), smoothstep(0.45, 0.7, nm.r) * 0.7);
        vec3 desert = mix(mix(vec3(0.46, 0.33, 0.18), vec3(0.66, 0.52, 0.30), nf.r), vec3(0.42, 0.26, 0.15), smoothstep(0.5, 0.75, nm.g) * 0.6);
        vec3 lc = mix(forest, desert, dry);
        float hi = smoothstep(uLand + 0.05, uLand + 0.14, c + (nz.r - 0.5) * 0.05);
        lc = mix(lc, vec3(0.34, 0.30, 0.26) * (0.8 + nf.g * 0.4), hi * 0.7);
        lc *= 0.72 + 0.45 * nf.b + 0.25 * (nz.r - 0.5);
        vec3 oc = mix(vec3(0.010, 0.045, 0.12), vec3(0.03, 0.13, 0.22), shelf);
        oc = mix(oc, vec3(0.05, 0.24, 0.40), shelf * shelf * 0.35);
        float ice = smoothstep(0.92, 0.95, abs(P.y) + (nz.r - 0.5) * 0.08);
        vec3 alb = mix(oc, lc, land);
        alb = mix(alb, vec3(0.85, 0.88, 0.92), ice);
        // iluminação
        float nl = dot(N, Ls);
        float day = smoothstep(-0.08, 0.22, nl);
        float dif = max(nl, 0.0);
        // sombra das nuvens (amostra a nuvem um pouco na direção do sol)
        float cs = smoothstep(0.47, 0.52, cloudShadow(normalize(P + Ls * 0.004), uT)) * uCloudAmt;
        dif *= 1.0 - cs * 0.55;
        vec3 sunC = mix(vec3(1.0, 0.55, 0.30), vec3(1.0, 0.97, 0.92), smoothstep(0.0, 0.35, nl));
        vec3 col = alb * sunC * dif * 1.5;
        // brilho do sol no oceano (especular + brilho largo), com ondulação fina
        vec3 Np = normalize(N + (vec3(nf.r, nf.g, nf.b) - 0.5) * 0.06 * (1.0 - land));
        vec3 H = normalize(Ls + V);
        float sp = pow(max(dot(Np, H), 0.0), 260.0) * 4.0 + pow(max(dot(N, H), 0.0), 40.0) * 0.12;
        col += (1.0 - land) * (1.0 - ice) * sunC * sp * day * (1.0 - cs);
        // luzes das cidades no lado noturno
        float city = smoothstep(0.70, 0.86, tri1(P, 48.0, 11.0, P).b * 0.6 + tri1(P, 9.0, 0.0, P).g * 0.55) * land * (1.0 - ice) * (1.0 - hi);
        col += vec3(1.0, 0.62, 0.25) * city * (1.0 - smoothstep(-0.12, 0.05, nl)) * 0.9 * uCityGlow;
        // névoa atmosférica (mais forte na borda e no lado iluminado)
        float fr = pow(1.0 - max(dot(N, V), 0.0), 2.4);
        vec3 haze = mix(vec3(0.20, 0.42, 0.85), vec3(0.9, 0.5, 0.3), 1.0 - smoothstep(0.0, 0.3, nl));
        col = mix(col, haze * (0.05 + 0.75 * day), clamp(fr * 0.55 * uHaze + 0.03 * uHaze, 0.0, 1.0) * smoothstep(-0.2, 0.1, nl));
        gl_FragColor = vec4(col * uExposure, 1.0);
      }`
  });
  const seg = o.segments ?? 192;
  const surface = new THREE.Mesh(new THREE.SphereGeometry(R, seg, Math.round(seg * 0.66)), surfMat);
  surface.castShadow = false; surface.receiveShadow = false; spin.add(surface);

  let cloudMesh = null;
  if (o.clouds !== false) {
    const cm = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false,
      vertexShader: `varying vec3 vObj; varying vec3 vWN; varying vec3 vWP;
        void main(){ vObj = normalize(position); vWN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.0); vWP = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: GLSL_NOISE + `
        uniform vec3 uSun; uniform float uT, uCloudAmt, uExposure; varying vec3 vObj; varying vec3 vWN; varying vec3 vWP;
        void main(){
          vec3 P = normalize(vObj), N = normalize(vWN), V = normalize(cameraPosition - vWP), Ls = normalize(uSun);
          gInit(P);
          float d = cloudField(P, uT);
          // borda curta (1–3 px) com antisserrilhado pela derivada; volume: topos claros, vales cinza-azulados e
          // relevo iluminado pelo sol a partir do gradiente do campo na tela
          const float TH = 0.512;
          float fw = max(fwidth(d) * 2.2, 0.003);
          float a = smoothstep(TH - fw, TH + fw, d) * uCloudAmt;
          float thick = smoothstep(0.52, 0.6, d);
          float bright = smoothstep(TH, TH + 0.07, d);
          vec3 Lv = normalize((viewMatrix * vec4(Ls, 0.0)).xyz);
          vec3 Nb = normalize(vec3(-dFdx(d) * 30.0 / max(fw, 0.006) * 0.003, -dFdy(d) * 30.0 / max(fw, 0.006) * 0.003, 1.0));
          float shade = clamp(0.8 + 0.45 * dot(Nb.xy, Lv.xy), 0.55, 1.15);
          float nl = dot(N, Ls), lit = smoothstep(-0.10, 0.25, nl);
          vec3 sunC = mix(vec3(1.0, 0.5, 0.28), vec3(1.0, 0.98, 0.95), smoothstep(0.0, 0.3, nl));
          vec3 col = sunC * (0.45 + 0.5 * max(nl, 0.0)) * 0.98 * lit * shade * mix(vec3(0.62, 0.68, 0.8), vec3(1.0), bright) * (0.92 + 0.5 * gDet) + vec3(0.01, 0.015, 0.03);
          float edge = pow(1.0 - max(dot(N, V), 0.0), 3.0);
          a *= 1.0 - edge * 0.5;
          gl_FragColor = vec4(col * uExposure, a * 0.92);
        }`
    });
    cloudMesh = new THREE.Mesh(new THREE.SphereGeometry(R * (o.cloudLift ?? 1.006), seg, Math.round(seg * 0.66)), cm);
    cloudMesh.renderOrder = 2; cloudMesh.castShadow = false; cloudMesh.receiveShadow = false; spin.add(cloudMesh);
  }

  let atmoMesh = null;
  if (o.atmo !== false) {
    const Ra = R * (o.atmoScale ?? 1.028);
    const am = new THREE.ShaderMaterial({
      uniforms: { ...U, uRa: { value: Ra }, uR: { value: R }, uAtmo: { value: o.atmoStrength ?? 1 } },
      transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vWP; varying vec3 vC; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vWP = wp.xyz; vC = (modelMatrix * vec4(0.0,0.0,0.0,1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform vec3 uSun; uniform float uRa, uR, uAtmo, uExposure; varying vec3 vWP; varying vec3 vC;
        void main(){
          vec3 C = vC;
          vec3 ro = cameraPosition, rd = normalize(vWP - ro);
          float tc = dot(C - ro, rd); vec3 pc = ro + rd * tc; float d = length(pc - C);
          float h = (d - uR) / (uRa - uR);                // 0 na superfície, 1 no topo da casca
          if (tc < 0.0) discard;
          float g = exp(-max(h, 0.0) * 4.2) * smoothstep(1.0, 0.75, h);
          g *= smoothstep(-0.25, 0.02, h);                // some por trás do disco
          vec3 nrm = normalize(pc - C); float nl = dot(nrm, normalize(uSun));
          float lit = smoothstep(-0.25, 0.25, nl);
          vec3 col = mix(vec3(1.0, 0.42, 0.16), vec3(0.32, 0.60, 1.0), smoothstep(-0.05, 0.35, nl));
          gl_FragColor = vec4(col * g * lit * 1.6 * uAtmo * uExposure, 1.0);
        }`
    });
    atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(Ra, 128, 80), am);
    atmoMesh.renderOrder = 3; atmoMesh.castShadow = false; atmoMesh.receiveShadow = false; root.add(atmoMesh);
  }

  // ---- cópia em JS do campo de continentes (para escolher onde fica oceano / costa) ----
  const D = NOISE.image.data, S = NOISE.image.width;
  const tex = (u, v, ch) => {
    const x = u * S - 0.5, y = v * S - 0.5, xi = Math.floor(x), yi = Math.floor(y), q5 = (f) => f * f * f * (f * (f * 6 - 15) + 10), fx = q5(x - xi), fy = q5(y - yi);
    const at = (i, j) => D[((((j % S) + S) % S) * S + (((i % S) + S) % S)) * 4 + ch] / 255;
    return (at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx) * (1 - fy) + (at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx) * fy;
  };
  const triN = (p, n, ch) => {
    let wx = Math.abs(n.x) ** 4, wy = Math.abs(n.y) ** 4, wz = Math.abs(n.z) ** 4; const s = wx + wy + wz + 1e-4; wx /= s; wy /= s; wz /= s;
    return tex(p.z, p.y, ch) * wx + tex(p.x, p.z, ch) * wy + tex(p.x, p.y, ch) * wz;
  };
  const _a = new THREE.Vector3();
  const sc = (P, k, off = 0) => _a.set(P.x * k + off, P.y * k + off, P.z * k + off);
  // GLSL mat3(a,b,c...) é por colunas: LROT * P = col0*Px + col1*Py + col2*Pz
  const LR = [0.7364, 0.5524, -0.3906, -0.4560, 0.8298, 0.3218, 0.5000, -0.0796, 0.8624];
  const _r = new THREE.Vector3();
  function landField(P0) {
    const P = _r.set(LR[0] * P0.x + LR[3] * P0.y + LR[6] * P0.z, LR[1] * P0.x + LR[4] * P0.y + LR[7] * P0.z, LR[2] * P0.x + LR[5] * P0.y + LR[8] * P0.z).clone();
    return triN(sc(P, 0.33, 0.31), P, 0) * 0.44 + triN(sc(P, 0.9, 1.1), P, 1) * 0.24 + triN(sc(P, 2.3, 1.7), P, 0) * 0.15 + triN(sc(P, 5.9), P, 1) * 0.09 + triN(sc(P, 15), P, 0) * 0.05 + triN(sc(P, 41), P, 2) * 0.03;
  }
  const rate = o.spin ?? 0.0025;
  return {
    root, spin, surface, cloudMesh, atmoMesh, uniforms: U, radius: R,
    landAt: (P) => landField(P.clone().normalize()),
    landLevel: U.uLand.value,
    setSun(v) { U.uSun.value.copy(v).normalize(); },
    update(t) { U.uT.value = t; spin.rotation.x = t * rate; if (cloudMesh) cloudMesh.rotation.x = t * rate * 0.15; }
  };
}
