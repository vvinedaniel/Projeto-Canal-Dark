// FACHADA UNITIZADA — ~3.200 módulos de vidro (1,53 × 3,5 m) instanciados, com montantes/travessas de alumínio,
// faixa de peitoril opaca na altura da laje, variação sutil de tom e de ângulo entre painéis (reflexos quebrados),
// janelas acendendo (determinístico), instalação módulo a módulo de baixo para cima (S.build.facade) com minigruas
// no andar de cima, coroamento com aletas. Tudo acompanha a oscilação (St.swayDx / St.swayRot por pavimento).
import * as THREE from 'three';
import { BGU, rng, RoundedBoxGeometry } from '../../../lib.js';

/** caixa com só algumas faces (0 px, 1 nx, 2 py, 3 ny, 4 pz, 5 nz) — economiza triângulos nos perfis */
export function boxFaces(w, h, d, x, y, z, keep) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(); g.translate(x, y, z);
  const P = g.attributes.position.array, N = g.attributes.normal.array, pos = [], nor = [];
  for (const f of keep) for (let i = f * 6; i < f * 6 + 6; i++) { pos.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); nor.push(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]); }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return o;
}
const merge = (list) => BGU.mergeGeometries(list, false);
/** junta as malhas estáticas de um grupo por material (menos draw calls); 'keep' = objetos animados que ficam soltos */
export function mergeStatic(group, keep = []) {
  const skip = new Set(); keep.forEach((k) => k.traverse((o) => skip.add(o)));
  group.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), by = new Map(), dead = [];
  group.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || skip.has(o) || Array.isArray(o.material)) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(g); dead.push(o);
  });
  for (const o of dead) o.parent.remove(o);
  for (const [m, gs] of by) { const k = new THREE.Mesh(BGU.mergeGeometries(gs, false), m); k.castShadow = true; k.receiveShadow = true; group.add(k); }
}

/** vidro com janelas acesas: atributo por instância aLit = (limiar, fria?) e uniforme uLights (0..1) */
export function litPatch(m, U, key) {
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uLights = U.uLights; sh.uniforms.uLitI = U.uLitI;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aLit; varying vec2 vLit; varying float vLY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLit = aLit; vLY = position.y;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uLights, uLitI; varying vec2 vLit; varying float vLY;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{ float on = smoothstep(vLit.x, vLit.x + 0.04, uLights);
  vec3 lc = mix(vec3(1.0, 0.62, 0.28), vec3(0.7, 0.85, 1.0), vLit.y);
  float g = 0.22 + 0.5 * smoothstep(-0.6, 1.0, vLY) + 0.5 * smoothstep(1.02, 1.2, vLY);   // forro iluminado no alto
  totalEmissiveRadiance += lc * on * g * uLitI; }`);
  };
  m.customProgramCacheKey = () => 'facadeLit' + key;
  return m;
}

export function buildPanels(ctx, root) {
  const { Lo, Mt, shared, St } = ctx;
  const T = Lo.TOWER, E = T.x1 + T.facadeOff;            // plano da fachada: 15,3 m do eixo
  const NS = 20, MW = (2 * E) / NS, MH = T.story;        // 20 módulos por face, 1,53 × 3,5 m
  const DROP = 0.35, SPAN = 0.72;                        // o módulo começa 0,35 m abaixo da laje; peitoril opaco 0,95 m
  const GH = MH - SPAN, GW = MW - 0.09, NF = 40, PER = NS * 4, N = NF * PER;

  /* ---------- materiais ---------- */
  const U = { uLights: { value: 0 }, uLitI: { value: 0.9 } };
  const glassM = litPatch(Mt.facadeGlass(shared, '#b3cde0', { side: THREE.DoubleSide, envMapIntensity: 2.1 }), U, 'g');
  const spandM = Mt.facadeGlass(shared, '#6f8597', { roughness: 0.1, metalness: 0.85, clearcoat: 0.8, envMapIntensity: 1.5, side: THREE.DoubleSide });
  const frameM = Mt.brightMetal(shared, '#b4bcc4', { roughness: 0.28 });

  /* ---------- geometrias do módulo (origem: base do módulo, no plano da fachada; +z = para fora) ---------- */
  const glassG = new THREE.PlaneGeometry(GW, GH);
  const spandG = new THREE.PlaneGeometry(GW, SPAN); spandG.translate(0, SPAN / 2, -0.015);
  const fw = 0.045, fd = 0.14;
  const frameG = merge([
    boxFaces(fw, MH, fd, -MW / 2 + fw / 2, MH / 2, fd / 2, [0, 1, 4]),            // montantes (meio perfil de cada lado)
    boxFaces(fw, MH, fd, MW / 2 - fw / 2, MH / 2, fd / 2, [0, 1, 4]),
    boxFaces(MW, fw, fd, 0, fw / 2, fd / 2, [2, 3, 4]),                            // travessa de base
    boxFaces(MW, 0.06, fd * 0.8, 0, SPAN, fd * 0.4, [2, 3, 4]),                    // travessa do peitoril
    boxFaces(MW, fw, fd, 0, MH - fw / 2, fd / 2, [2, 3, 4])                        // travessa de topo
  ]);

  /* ---------- instâncias: índice = (andar−1)·80 + posição no perímetro (frente, direita, fundos, esquerda) ---------- */
  const glass = new THREE.InstancedMesh(glassG, glassM, N), spand = new THREE.InstancedMesh(spandG, spandM, N), frame = new THREE.InstancedMesh(frameG, frameM, N);
  const meshes = [glass, spand, frame];
  for (const m of meshes) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); }
  const aLit = new Float32Array(N * 2);
  const Bg = [], Bs = [], Bf = [], floorOf = new Int16Array(N);
  const rd = rng(404), M = new THREE.Matrix4(), R = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
  const faceRot = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const slotXZ = (f, a) => (f === 0 ? [a, E] : f === 1 ? [E, -a] : f === 2 ? [-a, -E] : [-E, a]);
  for (let k = 1; k <= NF; k++) {
    const y0 = Lo.levelY(k) - DROP;
    for (let f = 0; f < 4; f++) for (let j = 0; j < NS; j++) {
      const i = (k - 1) * PER + f * NS + j, a = -E + MW * (j + 0.5), [x, z] = slotXZ(f, a);
      floorOf[i] = k;
      Q.setFromEuler(Eu.set(0, faceRot[f], 0)); M.compose(P.set(x, y0, z), Q, S1);
      Bf.push(M.clone()); Bs.push(M.clone());
      // vidro: leve desvio de ângulo (±0,35°) e de tom → reflexos quebrados como numa cortina real
      R.makeRotationFromEuler(Eu.set((rd() - 0.5) * 0.02, (rd() - 0.5) * 0.02, 0)); R.setPosition(0, SPAN + GH / 2, 0);
      Bg.push(M.clone().multiply(R));
      const tone = 0.8 + rd() * 0.32, hue = (rd() - 0.5) * 0.06;
      glass.setColorAt(i, C.setRGB(tone * (1 - hue), tone, tone * (1 + hue)));
      spand.setColorAt(i, C.setScalar(0.92 + rd() * 0.14));
      // janelas acesas: ~45% acendem em instantes aleatórios; 1 em 4 com luz fria; nunca no coroamento
      const lit = k < NF && rd() < 0.2;
      aLit[i * 2] = lit ? 0.04 + rd() * 0.9 : 9; aLit[i * 2 + 1] = rd() < 0.25 ? 1 : 0;
    }
  }
  glassG.setAttribute('aLit', new THREE.InstancedBufferAttribute(aLit, 2));
  const setBase = () => { for (let i = 0; i < N; i++) { glass.setMatrixAt(i, Bg[i]); spand.setMatrixAt(i, Bs[i]); frame.setMatrixAt(i, Bf[i]); } for (const m of meshes) m.instanceMatrix.needsUpdate = true; };
  setBase();

  /* ---------- cantos: cantoneira de alumínio por pavimento ---------- */
  const cornerG = boxFaces(0.26, MH, 0.26, 0, MH / 2, 0, [0, 1, 4, 5]);
  const corner = new THREE.InstancedMesh(cornerG, frameM, NF * 4); corner.castShadow = true; corner.receiveShadow = true; corner.frustumCulled = false; root.add(corner);
  const Bc = [];
  for (let k = 1; k <= NF; k++) for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { M.makeTranslation(sx * (E + 0.06), Lo.levelY(k) - DROP, sz * (E + 0.06)); Bc.push(M.clone()); corner.setMatrixAt(Bc.length - 1, M); }

  /* ---------- coroamento: aletas verticais acima da cobertura + anel de topo ---------- */
  const yc = Lo.levelY(NF) - DROP + MH, crownH = 4.6, fins = [];
  for (let f = 0; f < 4; f++) for (let j = 0; j <= NS; j++) {
    const a = -E + MW * j, [x, z] = slotXZ(f, a), g = boxFaces(0.14, crownH, 0.7, 0, crownH / 2, 0.2, [0, 1, 4, 2]);
    g.rotateY(faceRot[f]); g.translate(x, 0, z); fins.push(g);
  }
  for (let f = 0; f < 4; f++) { const g = boxFaces(2 * E + 0.6, 0.35, 0.8, 0, crownH, 0.25, [2, 3, 4]); g.rotateY(faceRot[f]); const [x, z] = slotXZ(f, 0); g.translate(x, 0, z); fins.push(g); }
  const crown = new THREE.Mesh(merge(fins), frameM); crown.castShadow = true; crown.receiveShadow = true;
  const crownG = new THREE.Group(); crownG.position.y = yc; crownG.add(crown); root.add(crownG);

  /* ---------- minigruas de instalação (frente e lateral direita) + rack de módulos no andar de cima ---------- */
  const yel = Mt.paint('#f0b323'), dark = Mt.steel('#3b4046'), cableM = Mt.steel('#2a2d31', { m: { roughness: 0.5 } });
  const modG = new THREE.PlaneGeometry(GW, GH).translate(0, SPAN + GH / 2, 0.005);
  const filmM = new THREE.MeshStandardMaterial({ color: '#6fc2c4', roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide });   // película protetora azul-esverdeada do módulo novo
  const plainGlass = () => filmM;
  function miniCrane() {
    const g = new THREE.Group();
    const add = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; g.add(o); return o; };
    add(new RoundedBoxGeometry(1.4, 0.35, 1.1, 2, 0.05), yel, 0, 0.18, -1.0);                 // chassi sobre a laje
    add(new THREE.BoxGeometry(0.9, 0.55, 0.7), Mt.concrete('#8f8a82'), 0, 0.62, -1.45);       // contrapeso
    add(new THREE.CylinderGeometry(0.09, 0.11, 2.6, 10), yel, 0, 1.6, -0.7);                    // mastro
    const jib = add(new THREE.BoxGeometry(0.16, 0.2, 3.0), yel, 0, 2.85, 0.4);                 // lança projetando para fora
    add(new THREE.BoxGeometry(0.05, 0.05, 2.2), yel, 0, 2.55, 0.2).rotation.x = -0.32;          // escora diagonal
    add(new THREE.CylinderGeometry(0.16, 0.16, 0.4, 12).rotateZ(Math.PI / 2), dark, 0, 0.62, -0.75); // guincho
    const trolley = add(new THREE.BoxGeometry(0.22, 0.18, 0.26), dark, 0, 2.68, 1.75);         // carro com roldana
    void jib;
    const cable = add(new THREE.CylinderGeometry(0.018, 0.018, 1, 5).translate(0, -0.5, 0), cableM, 0, 2.6, 1.75); cable.castShadow = false;
    const spreader = add(new THREE.BoxGeometry(1.5, 0.08, 0.1), dark, 0, 0, 0);                // balancim
    const mod = new THREE.Group(); g.add(mod);
    const mg = new THREE.Mesh(modG, plainGlass());
    mod.add(mg, new THREE.Mesh(spandG, spandM), new THREE.Mesh(frameG, frameM)); mod.traverse((o) => { o.castShadow = true; });
    // rack em "A" com três módulos à espera, no andar de cima
    const rack = new THREE.Group(); g.add(rack); rack.position.set(2.6, 0, -2.2);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.0, 1.6), dark); r1.position.set(-0.85, 1.0, 0); r1.rotation.z = 0.12;
    const r2 = r1.clone(); r2.position.x = 0.85; r2.rotation.z = -0.12;
    rack.add(r1, r2, new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 1.8), dark));
    for (let s = 0; s < 3; s++) { const m = new THREE.Mesh(new THREE.BoxGeometry(MW - 0.1, MH * 0.98, 0.16), s % 2 ? spandM : plainGlass()); m.position.set(0, MH * 0.49 + 0.05, -0.5 + s * 0.3); m.rotation.x = 0.08; rack.add(m); }
    rack.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    mergeStatic(g, [cable, spreader, trolley, mod]);
    return { g, cable, spreader, mod, trolley };
  }
  const cranes = [{ face: 0, a: -1.53 * 3.5 }, { face: 1, a: 1.53 * 4.5 }].map((c) => ({ ...c, ...miniCrane() }));
  for (const c of cranes) root.add(c.g);

  /* ---------- atualização ---------- */
  let lastKey = '';
  const F = Array.from({ length: NF + 1 }, () => new THREE.Matrix4()), Tm = new THREE.Matrix4(), Rz = new THREE.Matrix4(), Tb = new THREE.Matrix4();
  function floorMat(S, k, out) {   // oscilação igual à da torre: x += swayDx(y), y += x·swayRot(y) (por pavimento)
    const y = Lo.levelY(k) - DROP + MH / 2, dx = St.swayDx(S, y), r = St.swayRot(S, y);
    return out.set(1, 0, 0, dx, r, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
  }
  return {
    glassM, spandM, frameM, U, E, MW, MH, DROP,
    update(t, S, cam) {
      const fac = Math.max(0, Math.min(NF, S.build.facade));
      const n = Math.min(N, Math.floor(fac * PER + 1e-6));
      for (const m of meshes) m.count = n;
      corner.count = Math.min(NF * 4, Math.floor(fac + 1e-6) * 4);
      // oscilação (só recalcula quando muda)
      const key = S.sway.top.toFixed(5);
      if (key !== lastKey) {
        if (Math.abs(S.sway.top) < 1e-6) { setBase(); for (let i = 0; i < Bc.length; i++) corner.setMatrixAt(i, Bc[i]); }
        else {
          for (let k = 1; k <= NF; k++) floorMat(S, k, F[k]);
          for (let i = 0; i < N; i++) { const Fk = F[floorOf[i]]; glass.setMatrixAt(i, Tm.multiplyMatrices(Fk, Bg[i])); spand.setMatrixAt(i, Tm.multiplyMatrices(Fk, Bs[i])); frame.setMatrixAt(i, Tm.multiplyMatrices(Fk, Bf[i])); }
          for (let i = 0; i < Bc.length; i++) corner.setMatrixAt(i, Tm.multiplyMatrices(F[1 + (i >> 2)], Bc[i]));
          for (const m of meshes) m.instanceMatrix.needsUpdate = true;
        }
        corner.instanceMatrix.needsUpdate = true; lastKey = key;
      }
      // coroamento sobe junto com o último pavimento
      const ck = Math.max(0, Math.min(1, (fac - 39.2) / 0.8));
      crownG.visible = ck > 0.001; crownG.scale.y = Math.max(0.001, ck);
      crownG.position.x = St.swayDx(S, yc + 2); crownG.rotation.z = St.swayRot(S, yc + 2);
      // luzes: S.build.lights (presente = acesas, discretas no entardecer)
      U.uLights.value = S.build.lights; U.uLitI.value = 0.7;
      // minigruas: no andar acima da frente de instalação, içando um módulo em ciclo contínuo
      const installing = fac > 0.02 && fac < NF - 0.02 && S.t > 12.4;
      const kc = Math.min(NF, Math.floor(fac) + 1), yTop = Lo.levelY(Math.min(NF, kc + 1)), ySlot = Lo.levelY(kc) - DROP;
      for (const c of cranes) {
        c.g.visible = installing && kc < NF;
        if (!c.g.visible) continue;
        const [x, z] = slotXZ(c.face, c.a), yb = yTop + 0.05;
        c.g.position.set(x + St.swayDx(S, yb), yb, z); c.g.rotation.set(0, faceRot[c.face], St.swayRot(S, yb));
        // ciclo: sai do andar (empurrado no trilho), desce 3,5 m, encosta e trava no slot
        const u = ((t * 0.62 + c.face * 0.37) % 1 + 1) % 1, out = Math.min(1, u / 0.3), down = Math.max(0, Math.min(1, (u - 0.3) / 0.45)), inn = Math.max(0, Math.min(1, (u - 0.78) / 0.22));
        const sm = (k) => k * k * (3 - 2 * k);
        const mz = -1.2 + 2.95 * sm(out) - 1.75 * sm(inn), my = (ySlot - yb) * sm(down) + 0.1 * (1 - sm(down)), sw = Math.sin(t * 2.3 + c.face) * 0.04 * (1 - inn);
        c.mod.position.set(sw, my, mz); c.mod.rotation.z = sw * 0.5;
        const topY = my + MH + 0.4;
        c.spreader.position.set(sw, topY, mz);
        const tz = Math.max(-0.9, Math.min(1.8, mz));                       // o carro corre na lança acima do módulo
        c.trolley.position.z = tz; c.cable.position.set(sw, 2.6, tz); c.cable.scale.y = Math.max(0.05, 2.6 - topY);
      }
    }
  };
}
