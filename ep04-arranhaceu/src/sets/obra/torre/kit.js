// torre — utilitários de geometria (mescla com marcas para revelar por drawRange, barras orientadas, retângulos com furos)
import * as THREE from 'three';
import * as BGU from 'three/addons/utils/BufferGeometryUtils.js';

const _Y = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(1, 1, 1);

/** matriz de translação (+ rotação euler opcional) */
export function T(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), _s);
}

/** Mescla geometrias (sempre não indexadas, só position+normal) guardando "marcas" (nº de vértices) para drawRange. */
export class Merge {
  constructor() { this.parts = []; this.count = 0; this.marks = [0]; }
  add(geo, m4) {
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    if (m4) g.applyMatrix4(m4);
    this.parts.push(g); this.count += g.attributes.position.count;
    return this;
  }
  box(w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), T(x, y, z, rx, ry, rz)); }
  /** caixa por limites */
  bounds(x0, x1, y0, y1, z0, z1) { return this.box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); }
  cyl(rt, rb, h, x, y, z, seg = 8, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, seg), T(x, y, z, rx, ry, rz)); }
  /** barra de seção quadrada w entre os pontos a e b */
  bar(a, b, w = 0.1, round = false) {
    _d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const len = _d.length(); if (len < 1e-5) return this;
    const g = round ? new THREE.CylinderGeometry(w / 2, w / 2, len, 6) : new THREE.BoxGeometry(w, len, w);
    _q.setFromUnitVectors(_Y, _d.normalize());
    _m.compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q, _s);
    return this.add(g, _m);
  }
  mark() { this.marks.push(this.count); return this.marks.length - 1; }
  geometry() {
    const g = this.parts.length ? BGU.mergeGeometries(this.parts, false) : new THREE.BufferGeometry();
    this.parts.forEach((p) => p.dispose());
    if (this.marks[this.marks.length - 1] !== this.count) this.marks.push(this.count);
    g.userData.marks = this.marks;
    g.computeBoundingSphere();
    return g;
  }
}

/** retângulo [x0,x1]×[z0,z1] menos furos retangulares → lista de retângulos (grade de cortes) */
export function rectCells(x0, x1, z0, z1, holes = []) {
  const xs = [...new Set([x0, x1, ...holes.flatMap((h) => [h[0], h[1]]).filter((v) => v > x0 && v < x1)])].sort((a, b) => a - b);
  const zs = [...new Set([z0, z1, ...holes.flatMap((h) => [h[2], h[3]]).filter((v) => v > z0 && v < z1)])].sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < xs.length - 1; i++) {
    // junta células vizinhas em z (menos peças)
    let run = null;
    for (let j = 0; j < zs.length - 1; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cz = (zs[j] + zs[j + 1]) / 2;
      const inHole = holes.some((h) => cx > h[0] && cx < h[1] && cz > h[2] && cz < h[3]);
      if (!inHole) { if (run) run[3] = zs[j + 1]; else run = [xs[i], xs[i + 1], zs[j], zs[j + 1]]; }
      else if (run) { out.push(run); run = null; }
    }
    if (run) out.push(run);
  }
  return out;
}

/** textura de tela (rede) com transparência: para telas de proteção e grades */
export function netTexture(color = '#1f3b2a', cells = 8, line = 2) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.clearRect(0, 0, 64, 64); g.fillStyle = color;
  const s = 64 / cells; for (let i = 0; i < cells; i++) { g.fillRect(i * s, 0, line, 64); g.fillRect(0, i * s, 64, line); }
  const tex = new THREE.CanvasTexture(c); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Guarda as posições originais e aplica a flexão didática (oscilação) vértice a vértice: x += swayDx(y), y += x·swayRot(y).
    Função pura de S (restaura quando a oscilação é zero). */
export function bender(mesh, St) {
  const pa = mesh.geometry.attributes.position, orig = pa.array.slice();
  let bent = false;
  return (S) => {
    const top = S.sway.top;
    if (Math.abs(top) < 1e-4) { if (bent) { pa.array.set(orig); pa.needsUpdate = true; bent = false; } return; }
    const a = pa.array, n = Math.min(orig.length, (mesh.geometry.drawRange.count === Infinity ? orig.length : mesh.geometry.drawRange.count * 3));
    for (let i = 0; i < n; i += 3) { const x = orig[i], y = orig[i + 1]; a[i] = x + St.swayDx(S, y); a[i + 1] = y + x * St.swayRot(S, y); a[i + 2] = orig[i + 2]; }
    pa.needsUpdate = true; bent = true;
  };
}

/** revela as n primeiras peças (marcas) de uma malha mesclada; esconde se nada */
export function reveal(mesh, n) {
  const mk = mesh.geometry.userData.marks, k = Math.max(0, Math.min(mk.length - 1, Math.floor(n)));
  mesh.geometry.setDrawRange(0, mk[k]); mesh.visible = mk[k] > 0;
  return k;
}
