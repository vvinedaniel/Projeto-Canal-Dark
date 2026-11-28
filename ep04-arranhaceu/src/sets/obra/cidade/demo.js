// PRÉDIO DA SIMULAÇÃO HIPOTÉTICA (Lo.DEMO): genérico, 9 pavimentos, sobre SAPATAS RASAS na argila mole, cortado pela face.
// Fora da janela S.demo é um prédio comum, parado. Com S.demo.k (0..1) recalca de forma DESIGUAL e INCLINA (~5,5°,
// exagerado, sem desabar): sapatas descem (mais do lado esquerdo), bulbos de solo comprimido em vermelho sob as sapatas
// (na face), setas de recalque, fissuras na fachada. S.demo.a = contorno de destaque. Rebobina sozinho (S.demo volta a 0).
export function buildDemo(ctx, K) {
  const { L, THREE, Lo, Mt, shared } = ctx, { TM, G, Merge, M } = K;
  const D = Lo.DEMO, ZF = Lo.ZF, HW = 0.17, WARN = Lo.COL.warn;
  const x0 = D.x - D.w / 2, x1 = D.x + D.w / 2, z0 = D.z - D.d / 2, z1 = Math.min(ZF - 0.06, D.z + D.d / 2);
  const H = D.floors * D.floorH, cx = D.x, cz = (z0 + z1) / 2;
  const root = new THREE.Group(); root.name = 'demo';
  const XS = [x0 + 0.75, D.x, x1 - 0.75], ZS = [z0 + 0.75, cz, ZF - 0.25];
  const FS = D.footSize, FT = 0.7, FY = D.footY;                   // sapata: lado, espessura, centro em y
  // pivô da inclinação: canto inferior direito das sapatas (o lado esquerdo afunda mais)
  const PX = XS[2] + FS / 2, PY = FY - FT / 2;
  const pivot = new THREE.Group(); pivot.position.set(PX, PY, 0); root.add(pivot);
  const bld = new THREE.Group(); bld.position.set(-PX, -PY, 0); pivot.add(bld);
  const THETA = 5.5 * Math.PI / 180, SINK = 0.3;

  /* ---------- fundação rasa: sapatas, arranques, vigas baldrame ---------- */
  const conc = new Merge(), reb = new Merge();
  XS.forEach((x) => ZS.forEach((z, j) => {
    const front = j === 2, za = front ? ZF - FS * 0.62 : z - FS / 2, zb = front ? ZF - 0.005 : z + FS / 2;
    // sapata com topo em tronco de pirâmide (seção trapezoidal no corte)
    conc.add(G.box(FS, FT * 0.55, zb - za), '#b4ada2', TM(x, FY - FT / 2 + FT * 0.275, (za + zb) / 2));
    conc.add(G.extrude([[-FS / 2, 0], [FS / 2, 0], [0.35, FT * 0.45], [-0.35, FT * 0.45]], zb - za), '#b4ada2', TM(x, FY - FT / 2 + FT * 0.55, za));
    conc.add(G.box(0.5, -FY + HW + 0.6, 0.5), '#bdb6ab', TM(x, (FY + HW + 0.6) / 2, front ? ZF - 0.255 : z));
    if (front) { // armadura aparente no corte da sapata (barras cortadas + malha inferior)
      for (let k = 0; k < 7; k++) reb.add(G.cyl(0.025, 0.025, 0.02, 6), '#7a4a30', TM(x - FS / 2 + 0.2 + k * (FS - 0.4) / 6, FY - FT / 2 + 0.09, ZF - 0.003, Math.PI / 2, 0, 0));
      reb.add(G.box(FS - 0.3, 0.035, 0.035), '#7a4a30', TM(x, FY - FT / 2 + 0.12, ZF - 0.02));
      [-0.17, 0.17].forEach((dx) => reb.add(G.box(0.035, -FY + HW, 0.035), '#7a4a30', TM(x + dx, (FY + HW) / 2, ZF - 0.03)));
    }
    conc.add(G.box(FS + 0.2, 0.06, zb - za + 0.1), '#8d877c', TM(x, FY - FT / 2 - 0.03, (za + zb) / 2));   // lastro
  }));
  ZS.forEach((z, j) => conc.add(G.box(D.w - 1.0, 0.5, 0.3), '#b9b2a7', TM(cx, -0.1, j === 2 ? ZF - 0.6 : z)));   // baldrames (atrás da face)
  XS.forEach((x) => conc.add(G.box(0.3, 0.5, D.d - 1.2), '#b9b2a7', TM(x, -0.1, cz)));
  /* ---------- prédio genérico ---------- */
  const body = new Merge(), metal = new Merge(), wins = [], lits = [], col = '#ddd3c1', rd = L.rng(808);
  body.add(G.box(D.w, H, z1 - z0), col, TM(cx, HW + H / 2, cz));
  body.add(G.box(D.w + 0.05, 3.2, z1 - z0 + 0.04), '#a99f90', TM(cx, HW + 1.6, cz));
  for (let i = 1; i <= D.floors; i++) body.add(G.box(D.w + 0.16, 0.22, z1 - z0 + 0.1), '#ece7de', TM(cx, HW + i * D.floorH, cz - 0.03));
  const faceList = [[0, 1, D.w, cx, z1], [0, -1, D.w, cx, z0], [1, 0, z1 - z0, x1, cz], [-1, 0, z1 - z0, x0, cz]];
  faceList.forEach(([nx, nz, len, fx, fz]) => {
    const ry = Math.atan2(nx, nz), tx = nz ? 1 : 0, tz = nx ? 1 : 0, nb = 4;
    for (let f = 1; f < D.floors; f++) for (let j = 0; j < nb; j++) {
      const u = -len / 2 + (j + 0.5) * len / nb, x = fx + tx * u, z = fz + tz * u, y = HW + f * D.floorH + 1.55;
      const off = 0.03;    // na face da frente o vidro fica levemente recuado (não passa do plano de corte)
      wins.push(TM(x + nx * off, y, z + nz * off, 0, ry, 0, 1.7, 1.35, 1));
      if (rd() < 0.5) lits.push(TM(x + nx * (off + 0.012), y, z + nz * (off + 0.012), 0, ry, 0, 1.6, 1.25, 1));
    }
  });
  // térreo: portaria e loja na face; telhado com caixa-d'água e casa de máquinas
  body.add(G.box(5, 2.6, 0.05), '#5f7684', TM(cx - 2, HW + 1.4, z1 - 0.03));
  body.add(G.box(3.6, 3, 3.2), '#d0c8b8', TM(cx + 2.5, HW + H + 1.5, cz - 2)).add(G.box(4.2, 2, 3.8), '#c6bdac', TM(cx + 2.5, HW + H + 4, cz - 2));
  [[x0, z0, D.w, 0.2], [x0, z1 - 0.2, D.w, 0.2]].forEach(([x, z, w, d]) => body.add(G.box(w, 0.9, d), '#e2dbcd', TM(x + w / 2, HW + H + 0.45, z + d / 2)));
  body.add(G.box(0.2, 0.9, z1 - z0), '#e2dbcd', TM(x0 + 0.1, HW + H + 0.45, cz)).add(G.box(0.2, 0.9, z1 - z0), '#e2dbcd', TM(x1 - 0.1, HW + H + 0.45, cz));
  metal.add(G.cyl(0.04, 0.04, 4, 5), '#9aa0a6', TM(cx - 4, HW + H + 2, cz));
  const add = (mg, mat, o) => { const m = mg.mesh(mat, o); if (m) bld.add(m); return m; };
  add(conc, Mt.concrete('#ffffff', { m: { vertexColors: true } })); add(reb, M.metal, { cast: false });
  add(body, M.wall); add(metal, M.metal);
  const glassIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), M.glassWin, wins.length); wins.forEach((m, i) => glassIM.setMatrixAt(i, m)); bld.add(glassIM);
  const litIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd59a').multiplyScalar(1.5), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), lits.length);
  lits.forEach((m, i) => litIM.setMatrixAt(i, m)); litIM.renderOrder = 4; bld.add(litIM);

  /* ---------- fissuras (aparecem com o recalque diferencial) ---------- */
  const cr = new Merge(), crd = L.rng(5150);
  const cracks = [[x0 + 2.5, 3.6, 1], [x0 + 6, 7, 1], [x0 + 3, 12, -1], [cx + 0.5, 4.5, 1], [x0 + 1.4, 18, 1], [cx - 1, 15, -1]];
  cracks.forEach(([sx, sy, dir]) => {
    let x = sx, y = sy;
    for (let s = 0; s < 9; s++) {
      const nx = x + dir * (0.35 + crd() * 0.3), ny = y + 0.45 + crd() * 0.25, len = Math.hypot(nx - x, ny - y), w = 0.07 * (1 - s / 12);
      cr.add(G.box(len + 0.03, w, 0.02), '#2a2420', TM((x + nx) / 2, HW + (y + ny) / 2, z1 + 0.012, 0, 0, Math.atan2(ny - y, nx - x)));
      if (s === 4) { const bx = nx - dir * 0.5, by = ny + 0.4; cr.add(G.box(0.6, w * 0.7, 0.02), '#2a2420', TM((nx + bx) / 2, HW + (ny + by) / 2, z1 + 0.012, 0, 0, Math.atan2(by - ny, bx - nx))); }
      x = nx; y = ny;
    }
  });
  const crackGeo = cr.geometry(), crackN = crackGeo.attributes.position.count;
  const crackMesh = new THREE.Mesh(crackGeo, new THREE.MeshBasicMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3 }));
  bld.add(crackMesh);

  /* ---------- contorno de destaque (S.demo.a) ---------- */
  const glowM = new THREE.MeshBasicMaterial({ color: WARN, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const edge = new Merge(), e = 0.16, top = HW + H + 0.9;
  [[cx, HW, z1], [cx, top, z1], [cx, HW, z0], [cx, top, z0]].forEach(([x, y, z]) => edge.add(G.box(D.w + e, e, e), '#fff', TM(x, y, z)));
  [[x0, z1], [x1, z1], [x0, z0], [x1, z0]].forEach(([x, z]) => edge.add(G.box(e, top - HW, e), '#fff', TM(x, (top + HW) / 2, z)));
  [[x0, HW], [x1, HW], [x0, top], [x1, top]].forEach(([x, y]) => edge.add(G.box(e, e, z1 - z0), '#fff', TM(x, y, cz)));
  const outline = new THREE.Mesh(edge.geometry(), glowM); outline.renderOrder = 20; bld.add(outline);

  /* ---------- bulbos de solo comprimido na face + setas de recalque (não inclinam com o prédio) ---------- */
  const bulbTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const r = g.createRadialGradient(64, 6, 2, 64, 30, 70); r.addColorStop(0, 'rgba(255,90,78,.75)'); r.addColorStop(0.55, 'rgba(255,90,78,.35)'); r.addColorStop(1, 'rgba(255,90,78,0)');
    g.fillStyle = r; g.beginPath(); g.ellipse(64, 60, 46, 58, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,130,110,.95)'; g.lineWidth = 2.5; [[56, 0.55], [40, 0.75], [26, 0.95], [14, 1]].forEach(([rr, a]) => { g.globalAlpha = a; g.beginPath(); g.ellipse(64, 4 + rr, rr * 0.8, rr, 0, 0, Math.PI * 2); g.stroke(); });
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const bulbMat = new THREE.MeshBasicMaterial({ map: bulbTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const bulbs = XS.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bulbMat); m.renderOrder = 12; root.add(m); return m; });
  const arrowMat = new THREE.MeshBasicMaterial({ color: WARN, transparent: true, opacity: 0, depthWrite: false, toneMapped: false });
  const arrows = XS.map(() => { const a = L.arrow(1, { width: 0.32, headWidth: 0.85, headLen: 0.6, material: arrowMat }); a.rotation.z = -Math.PI / 2; a.renderOrder = 22; root.add(a); return a; });
  /** recalque (m, para baixo) de um ponto x da base, dado k */
  const settleAt = (x, k) => (PX - x) * Math.sin(THETA * k) + SINK * k;

  // furos na face do terreno: sapata e arranque acompanham o recalque
  XS.forEach((x) => {
    shared.faceHoles.push({ x, y0: FY - FT / 2 - 0.08, y1: FY + FT / 2 + 0.06, r: FS / 2 + 0.06, fn: (S) => { const d = settleAt(x, S.demo.k); return { y0: FY - FT / 2 - 0.08 - d, y1: FY + FT / 2 + 0.06 - d, r: FS / 2 + 0.06 + 0.12 * S.demo.k }; } });
    shared.faceHoles.push({ x, y0: FY, y1: 0.02, r: 0.3, fn: (S) => { const d = settleAt(x, S.demo.k); return { y0: FY + 0.2 - d, y1: 0.02, r: 0.3 + 0.25 * S.demo.k }; } });
  });
  // fundo de solo (argila mole) atrás dos furos: cobre frestas enquanto o prédio inclina
  const back = new THREE.Mesh(new THREE.BoxGeometry(D.w + 2, 4.6, 0.3), Mt.soil(Lo.layerAt(-4).color));
  back.position.set(cx, -2.3 - 0.1, ZF - FS * 0.62 - 0.2); back.receiveShadow = true; root.add(back);

  return {
    root,
    update(t, S) {
      const k = S.demo.k, a = S.demo.a;
      back.visible = k > 0.001 && S.xray < 0.05;
      pivot.rotation.z = THETA * k; pivot.position.y = PY - SINK * k;
      litIM.visible = S.build.lights > 0.01; litIM.material.opacity = 0.9 * S.build.lights;
      const kc = L.clamp01((k - 0.25) / 0.6); crackMesh.visible = kc > 0.01;
      crackGeo.setDrawRange(0, Math.floor(kc * crackN / 3) * 3);
      glowM.opacity = 0.85 * a; outline.visible = a > 0.01;
      bulbMat.opacity = Math.min(1, k * 1.4); arrowMat.opacity = Math.min(1, k * 1.6) * (0.75 + 0.25 * Math.sin(t * 6));
      XS.forEach((x, i) => {
        const d = settleAt(x, k), rel = d / settleAt(XS[0], 1);
        const b = bulbs[i]; b.visible = k > 0.01; const w = (2.6 + 2.6 * rel) * (0.5 + 0.5 * k), h = (2.4 + 3.4 * rel) * (0.5 + 0.5 * k);
        b.position.set(x, FY - FT / 2 - d - h * 0.5 + 0.05, ZF + 0.04); b.scale.set(w, h, 1);
        const ar = arrows[i]; ar.visible = k > 0.01; const len = 0.4 + 2.2 * rel * k; const ph = (t * 0.8 + i * 0.3) % 1;
        ar.scale.set(len, 1, 1); ar.position.set(x + (i === 1 ? 0 : 0), FY - FT / 2 - d - 0.3 - ph * 0.35, ZF + 0.12);
      });
    }
  };
}
