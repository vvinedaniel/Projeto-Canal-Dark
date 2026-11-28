// sondagem/kit.js — utilitários do módulo sondagem: fusão de geometria por material, peças reutilizáveis
// (meio cilindro para corte, haste entre dois pontos), operário de reserva (se shared.makeWorker não existir).
export function makeKit(ctx) {
  const { L, THREE, Mt } = ctx;
  const PI = Math.PI;

  /** Junta as malhas de um Group por material (posições já no espaço do grupo) → poucas draw calls */
  function bake(g, o = {}) {
    g.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
    const byMat = new Map();
    g.traverse((m) => {
      if (!m.isMesh) return;
      const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'color'].includes(k)) geo.deleteAttribute(k);
      if (!geo.attributes.normal) geo.computeVertexNormals();
      geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      if (!byMat.has(m.material)) byMat.set(m.material, []);
      byMat.get(m.material).push(geo);
    });
    const out = new THREE.Group();
    for (const [mtl, geos] of byMat) {
      const hasC = geos.some((q) => q.attributes.color);
      if (hasC) geos.forEach((q) => { if (!q.attributes.color) q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(1), 3)); });
      const mm = new THREE.Mesh(L.BGU.mergeGeometries(geos), mtl);
      mm.castShadow = o.cast ?? true; mm.receiveShadow = true;
      out.add(mm);
    }
    return out;
  }

  /** cilindro de raio r ligando a → b (Vector3) */
  const UP = new THREE.Vector3(0, 1, 0);
  function rodBetween(a, b, r, m, seg = 10) {
    const d = new THREE.Vector3().subVectors(b, a), len = d.length();
    const c = L.cyl(r, r, len, m, 0, 0, 0, seg);
    c.position.copy(a).addScaledVector(d, 0.5);
    c.quaternion.setFromUnitVectors(UP, d.normalize());
    return c;
  }
  /** posiciona um cilindro unitário (altura 1, eixo y) entre a e b (para cabos que mudam a cada quadro) */
  function setSpan(mesh, a, b) {
    const d = new THREE.Vector3().subVectors(b, a), len = Math.max(1e-4, d.length());
    mesh.position.copy(a).addScaledVector(d, 0.5);
    mesh.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
    mesh.scale.set(1, len, 1);
  }
  /** meia casca cilíndrica (lado de trás, z < 0) para peças cortadas pela face */
  function halfCyl(r, h, seg = 16, hSeg = 1, open = true) {
    return new THREE.CylinderGeometry(r, r, h, seg, hSeg, open, PI / 2, PI);
  }

  /* ---------- operário de reserva (capacete, colete com faixas, botas) — só se a cidade não fornecer ---------- */
  const WM = {
    skin: L.mat('#b07a55', { roughness: 0.7 }), vest: L.mat('#ff7a1a', { roughness: 0.6, emissive: '#3a1400', emissiveIntensity: 0.3 }),
    stripe: L.mat('#e8eef2', { roughness: 0.3, metalness: 0.3, emissive: '#555555', emissiveIntensity: 0.4 }), shirt: L.mat('#2f4f73', { roughness: 0.8 }),
    pants: L.mat('#2b3138', { roughness: 0.85 }), boot: L.mat('#2a1d14', { roughness: 0.7 }), helmet: L.mat('#f6f1e4', { roughness: 0.35 }),
    board: L.mat('#8a6a43', { roughness: 0.7 }), paper: L.mat('#f2efe6', { roughness: 0.9 })
  };
  const WVC = L.mat('#ffffff', { vertexColors: true, roughness: 0.65 });
  /** funde as malhas FILHAS DIRETAS de um grupo numa só (cor do material → cor de vértice): 1 draw call por segmento */
  function bakeOwn(g) {
    const ms = g.children.filter((c) => c.isMesh); if (!ms.length) return;
    const geos = ms.map((m) => { m.updateMatrix(); const q = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
      for (const k of Object.keys(q.attributes)) if (!['position', 'normal'].includes(k)) q.deleteAttribute(k);
      const c = m.material.color, e = m.material.emissiveIntensity > 0 ? 1.25 : 1, n = q.attributes.position.count, a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { a[i * 3] = c.r * e; a[i * 3 + 1] = c.g * e; a[i * 3 + 2] = c.b * e; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; });
    ms.forEach((m) => g.remove(m));
    const mm = new THREE.Mesh(L.BGU.mergeGeometries(geos), WVC); mm.castShadow = mm.receiveShadow = true; g.add(mm);
  }
  /* todos os operários desenhados por InstancedMesh por tipo de segmento (≈ 7 draw calls para a equipe inteira) */
  const crowd = {
    types: new Map(), meshes: null,
    add(k, m, color, root) { if (!this.types.has(k)) this.types.set(k, { geo: m.geometry, items: [] }); this.types.get(k).items.push({ m, color, root }); },
    flush(parent) {
      if (!this.meshes) {
        this.meshes = [];
        for (const [k, T] of this.types) { const im = new THREE.InstancedMesh(T.geo, WVC, T.items.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false;
          if (k === 'helm') T.items.forEach((it, i) => im.setColorAt(i, it.color));
          parent.add(im); this.meshes.push([im, T]); }
      }
      for (const [im, T] of this.meshes) {
        let n = 0;
        T.items.forEach((it, i) => { let v = true, o = it.root; while (o) { if (!o.visible) { v = false; break; } o = o.parent; } if (!v) return;
          im.setMatrixAt(n, it.m.matrixWorld); if (it.color) im.setColorAt(n, it.color); n++; });
        im.count = n; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      }
    }
  };
  function limb(len, r0, r1, m) { const g = new THREE.CylinderGeometry(r1, r0, len, 8); g.translate(0, -len / 2, 0); return new THREE.Mesh(g, m); }
  function fallbackWorker(o = {}) {
    const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
    const helmet = o.helmet ? L.mat(o.helmet, { roughness: 0.35 }) : WM.helmet;
    // tronco
    body.add(L.rbox(0.42, 0.56, 0.26, 0.08, WM.shirt, 0, 1.22, 0));
    body.add(L.rbox(0.45, 0.46, 0.29, 0.07, WM.vest, 0, 1.26, 0));
    [1.12, 1.32].forEach((y) => body.add(L.box(0.46, 0.04, 0.3, WM.stripe, 0, y, 0)));
    body.add(L.box(0.4, 0.16, 0.24, WM.pants, 0, 0.92, 0));
    // cabeça e capacete com aba
    body.add(L.cyl(0.06, 0.07, 0.1, WM.skin, 0, 1.55, 0, 10));
    const head = L.sph(0.12, WM.skin, 0, 1.68, 0); head.scale.set(0.9, 1.05, 0.95); body.add(head);
    const helG = new THREE.Group(); body.add(helG);
    const hel = L.sph(0.135, WM.helmet, 0, 1.73, 0); hel.scale.set(1, 0.72, 1.08); helG.add(hel);
    helG.add(L.cyl(0.165, 0.165, 0.018, WM.helmet, 0, 1.69, 0.03, 18));
    // pernas (pivô no quadril) e braços (pivô no ombro)
    const mkLeg = (x) => { const g = new THREE.Group(); g.position.set(x, 0.92, 0); const th = limb(0.44, 0.085, 0.07, WM.pants); g.add(th);
      const knee = new THREE.Group(); knee.position.y = -0.44; g.add(knee); knee.add(limb(0.4, 0.065, 0.055, WM.pants));
      const b = L.rbox(0.12, 0.1, 0.26, 0.03, WM.boot, 0, -0.43, 0.05); knee.add(b); body.add(g); return { g, knee }; };
    const mkArm = (x) => { const g = new THREE.Group(); g.position.set(x, 1.45, 0); g.add(limb(0.3, 0.055, 0.05, WM.shirt));
      const el = new THREE.Group(); el.position.y = -0.3; g.add(el); el.add(limb(0.27, 0.045, 0.04, WM.skin)); el.add(L.sph(0.045, WM.skin, 0, -0.29, 0));
      body.add(g); return { g, el }; };
    const legs = [mkLeg(-0.11), mkLeg(0.11)], arms = [mkArm(-0.27), mkArm(0.27)];
    let board = null;
    if (o.clipboard) { board = new THREE.Group(); board.add(L.box(0.24, 0.32, 0.015, WM.board, 0, 0, 0), L.box(0.2, 0.26, 0.004, WM.paper, 0, 0, 0.01)); arms[0].el.add(board); board.position.set(0.06, -0.26, 0.08); board.rotation.x = -0.9; }
    const api = {
      root, legs, arms, body,
      /** pose: 'stand' | 'pull' (puxando corda) | 'crouch' | 'clip' (prancheta) | 'carry' · walk = fase da passada (m) */
      pose(p, walk = null, k = 0) {
        legs.forEach((l) => { l.g.rotation.set(0, 0, 0); l.knee.rotation.set(0, 0, 0); }); arms.forEach((a) => { a.g.rotation.set(0, 0, 0.08 * Math.sign(a.g.position.x)); a.el.rotation.set(0, 0, 0); });
        body.position.y = 0; body.rotation.set(0, 0, 0);
        if (p === 'pull') { const s = Math.sin(k * PI * 2); arms.forEach((a, i) => { a.g.rotation.x = -1.1 + 0.35 * s + i * 0.1; a.el.rotation.x = -0.5 - 0.25 * s; }); body.rotation.x = 0.12 + 0.06 * s; legs[0].g.rotation.x = -0.25; legs[1].g.rotation.x = 0.2; }
        if (p === 'crouch') { body.position.y = -0.38; legs.forEach((l, i) => { l.g.rotation.x = -1.3 + i * 0.25; l.knee.rotation.x = 2.1 - i * 0.3; }); arms.forEach((a) => { a.g.rotation.x = -0.9; a.el.rotation.x = -0.4; }); body.rotation.x = 0.35; }
        if (p === 'clip') { arms[0].g.rotation.x = -0.5; arms[0].el.rotation.x = -1.1; arms[1].g.rotation.x = -0.6; arms[1].g.rotation.z = 0.3; arms[1].el.rotation.x = -1.2; }
        if (p === 'point') { arms[1].g.rotation.x = -1.4; arms[1].g.rotation.z = -0.2; }
        if (p === 'carry') { arms.forEach((a) => { a.g.rotation.x = -0.35; a.el.rotation.x = -1.2; }); }
        if (walk != null) { const s = Math.sin(walk * 3.2); legs[0].g.rotation.x += 0.45 * s; legs[1].g.rotation.x -= 0.45 * s; legs[0].knee.rotation.x = Math.max(0, -0.6 * s); legs[1].knee.rotation.x = Math.max(0, 0.6 * s); body.position.y += 0.03 * Math.abs(Math.cos(walk * 3.2)); }
      }
    };
    const segs = [['body', body], ['helm', helG], ['thigh', legs[0].g], ['thigh', legs[1].g], ['shin', legs[0].knee], ['shin', legs[1].knee],
      ['upper', arms[0].g], ['upper', arms[1].g], ['fore', arms[0].el], ['fore', arms[1].el], ...(board ? [['board', board]] : [])];
    segs.forEach(([k, g]) => { bakeOwn(g); const m = g.children.find((c) => c.isMesh); m.visible = false; crowd.add(k, m, k === 'helm' ? new THREE.Color(o.helmet || '#f6f1e4') : null, root); });
    return api;
  }
  /** operário: usa shared.makeWorker (cidade) para quem fica parado; o de reserva tem pernas/braços articulados */
  function worker(o = {}) {
    const sw = ctx.shared.makeWorker;
    if (sw && !o.animated) {
      try {
        const g = sw({ pose: o.poseName || 'stand', clipboard: !!o.clipboard });
        if (g && (g.isObject3D || g.root)) { const root = g.isObject3D ? g : g.root; return { root, pose() {}, external: true }; }
      } catch (e) { /* cai no modelo de reserva */ }
    }
    return fallbackWorker(o);
  }

  return { bake, rodBetween, setSpan, halfCyl, worker, crowd, PI };
}
