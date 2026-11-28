// torre — o ANDAR EM OBRA: escoramentos metálicos sob as lajes mais novas, fôrma de madeira (vigas + compensado),
// armadura da laje, concreto fresco avançando, gaiolas e fôrmas metálicas dos pilares, guarda-corpos, telas de proteção,
// bandejas e operários. Sub-fases derivadas de S.build.floors / S.build.cols (fração do pavimento em obra).
import { Merge, rectCells, netTexture, T } from './kit.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const lin = (a, b, x) => clamp01((x - a) / (b - a));

export function buildWorkFloor(ctx, root, M, st) {
  const { THREE, Lo, L, shared } = ctx, TW = Lo.TOWER, LY = Lo.levelY, SL = TW.slabT;
  const D = new THREE.Object3D(), inCore = (x, z, m = 0.5) => Math.abs(x) < 6 + m && Math.abs(z) < 6 + m;
  const nearCol = (x, z, k) => st.colPts.some(([cx, cz]) => { const [a, b] = st.colAt(cx, cz, TW.colSize(k)); return Math.abs(a - x) < 1.0 && Math.abs(b - z) < 1.0; });

  /* ---------- escoras (pontaletes metálicos com placa de base e forcado) ---------- */
  const shorePts = [];
  for (let x = -14.25; x <= 14.3; x += 1.5) for (let z = -14.25; z <= 14.3; z += 1.5) if (!inCore(x, z, 0.8) && !nearCol(x, z, 10)) shorePts.push([x, z]);
  const sg = new Merge(); sg.cyl(0.045, 0.045, 0.62, 0, 0.31, 0, 6); sg.cyl(0.032, 0.032, 0.4, 0, 0.8, 0, 6);
  sg.box(0.16, 0.012, 0.16, 0, 0.006, 0); sg.box(0.14, 0.03, 0.22, 0, 0.985, 0);
  const shores = new THREE.InstancedMesh(sg.geometry(), M.shore, shorePts.length * 3); shores.frustumCulled = false; root.add(shores);
  shores.castShadow = false; shores.receiveShadow = true;
  // torres de escoramento (contraventamento) em X entre algumas escoras: dá leitura de "andaime"
  /* ---------- vigas de madeira (primárias em x sobre as escoras, secundárias em z) ---------- */
  const beamList = [];
  for (let z = -14.25; z <= 14.3; z += 1.5) { const segs = Math.abs(z) < 6.8 ? [[-14.9, -6.4], [6.4, 14.9]] : [[-14.9, 14.9]]; segs.forEach(([a, b]) => beamList.push([0, a, b, z, 0.16])); }
  for (let x = -14.6; x <= 14.7; x += 0.75) { const segs = Math.abs(x) < 6.5 ? [[-14.9, -6.4], [6.4, 14.9]] : [[-14.9, 14.9]]; segs.forEach(([a, b]) => beamList.push([1, a, b, x, 0.2])); }
  const beams = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), M.timber, beamList.length * 3); beams.frustumCulled = false; root.add(beams);
  beams.castShadow = true; beams.receiveShadow = true;
  /* ---------- compensado do assoalho (só no pavimento em obra), ordem em x ---------- */
  const panels = [];
  for (let x = -15 + 1.25; x < 15; x += 2.5) for (let z = -15 + 0.625; z < 15; z += 1.25) if (!inCore(x, z, 0.4)) panels.push([x, z]);
  const deck = new THREE.InstancedMesh(new THREE.BoxGeometry(2.47, 0.025, 1.22), M.ply, panels.length); deck.frustumCulled = false; root.add(deck);
  deck.receiveShadow = true; deck.castShadow = true;
  panels.forEach(([x, z], i) => { D.position.set(x, 0, z); D.rotation.set(0, 0, 0); D.scale.set(1, 1, 1); D.updateMatrix(); deck.setMatrixAt(i, D.matrix); });
  /* ---------- armadura da laje (malha inferior x, z; superior x, z) ---------- */
  const rb = [];
  for (const [layer, yy] of [[0, 0.06], [1, 0.2]]) for (const dir of [0, 1]) for (let v = -14.8; v <= 14.85; v += 0.4) {
    const segs = Math.abs(v) < 6.1 ? [[-14.9, -6.05], [6.05, 14.9]] : [[-14.9, 14.9]];
    segs.forEach(([a, b]) => rb.push([dir, a, b, v, yy + dir * 0.035, layer]));
  }
  const rebar = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 5), M.rebar, rb.length); rebar.frustumCulled = false; root.add(rebar);
  rebar.castShadow = false;
  rb.forEach(([dir, a, b, v, yy], i) => {
    D.position.set(dir ? v : (a + b) / 2, yy, dir ? (a + b) / 2 : v); D.rotation.set(dir ? Math.PI / 2 : 0, 0, dir ? 0 : Math.PI / 2); D.scale.set(0.045, b - a, 0.045);
    D.updateMatrix(); rebar.setMatrixAt(i, D.matrix);
  });
  /* ---------- concreto fresco: faixas de 1 m em x (frente de concretagem) ---------- */
  const mw = new Merge();
  for (let x = -15; x < 15; x += 1) { for (const r of rectCells(x, x + 1, -15, 15, [[-6, 6, -6, 6]])) mw.bounds(r[0], r[1], -SL - 0.002, 0.012, r[2], r[3]); mw.mark(); }
  const wg = mw.geometry();
  const wet = L.mesh(wg, M.wet); root.add(wet); wet.castShadow = false;
  const wet2 = L.mesh(wg.clone(), M.wet); root.add(wet2); wet2.castShadow = false;
  wet2.geometry.userData.marks = wg.userData.marks;
  /* ---------- pilares: gaiolas (barras + estribos) e fôrmas metálicas ---------- */
  const cg = new Merge();
  for (const a of [-0.38, 0, 0.38]) for (const b of [-0.38, 0.38]) { cg.bar([a, 0, b], [a, 1.25, b], 0.03, true); cg.bar([b, 0, a], [b, 1.25, a], 0.03, true); }
  for (let y = 0.04; y < 1.0; y += 1 / 14) { cg.box(0.8, 0.012, 0.012, 0, y, 0.4); cg.box(0.8, 0.012, 0.012, 0, y, -0.4); cg.box(0.012, 0.012, 0.8, 0.4, y, 0); cg.box(0.012, 0.012, 0.8, -0.4, y, 0); }
  const cages = new THREE.InstancedMesh(cg.geometry(), M.rebar, st.colPts.length); cages.frustumCulled = false; root.add(cages); cages.castShadow = true;
  const fg = new Merge(); fg.box(1, 1, 1, 0, 0.5, 0);
  for (const s of [-1, 1]) { fg.box(1.06, 0.06, 0.08, 0, 0.2, s * 0.52); fg.box(1.06, 0.06, 0.08, 0, 0.55, s * 0.52); fg.box(1.06, 0.06, 0.08, 0, 0.88, s * 0.52); fg.box(0.08, 0.06, 1.06, s * 0.52, 0.38, 0); fg.box(0.08, 0.06, 1.06, s * 0.52, 0.72, 0); }
  const forms = new THREE.InstancedMesh(fg.geometry(), M.colForm, st.colPts.length * 2); forms.frustumCulled = false; root.add(forms); forms.castShadow = true;
  // escoras inclinadas (aprumadores) das fôrmas dos pilares: 1 por pilar
  const pg = new Merge(); pg.bar([0, 0, 0], [0, 1, 1], 0.06, true);
  const props = new THREE.InstancedMesh(pg.geometry(), M.shore, st.colPts.length); props.frustumCulled = false; root.add(props);

  /* ---------- guarda-corpo do perímetro + tela de proteção (anel) ---------- */
  const gr = new Merge(), E = 14.92;
  for (let v = -15; v <= 15.01; v += 2) for (const [x, z] of [[v, E], [v, -E], [E, v], [-E, v]]) gr.box(0.06, 1.15, 0.06, x, 0.575, z);
  for (const y of [0.55, 1.1]) for (const s of [-1, 1]) { gr.box(30, 0.05, 0.05, 0, y, s * E); gr.box(0.05, 0.05, 30, s * E, y, 0); }
  for (const s of [-1, 1]) { gr.box(30, 0.15, 0.025, 0, 0.075, s * E); gr.box(0.025, 0.15, 30, s * E, 0.075, 0); }
  const rail = L.mesh(gr.geometry(), M.rail); root.add(rail); rail.castShadow = false;
  const rail2 = new THREE.Mesh(rail.geometry, M.rail); root.add(rail2);
  const netG = new Merge(), NE = 15.08;
  netG.add(new THREE.PlaneGeometry(30.2, 1), T(0, 0.5, NE)); netG.add(new THREE.PlaneGeometry(30.2, 1), T(0, 0.5, -NE, 0, Math.PI));
  netG.add(new THREE.PlaneGeometry(30.2, 1), T(NE, 0.5, 0, 0, Math.PI / 2)); netG.add(new THREE.PlaneGeometry(30.2, 1), T(-NE, 0.5, 0, 0, -Math.PI / 2));
  const ng = netG.geometry();
  { // uv do mundo para a textura da tela (x/z ao longo, y para cima)
    const p = ng.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const along = Math.abs(p.getZ(i)) > 15 ? p.getX(i) : p.getZ(i); uv[i * 2] = along / 0.9; uv[i * 2 + 1] = p.getY(i); }
    ng.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }
  const netTex = netTexture('#1c2a22', 10, 1); netTex.repeat.set(1, 1);
  const netMat = new THREE.MeshStandardMaterial({ color: '#2c4a36', map: netTex, alphaMap: null, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.9 });
  netMat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = vec2(uv.x, (modelMatrix * vec4(position,1.0)).y / 0.9);\n#endif'); };
  const net = new THREE.Mesh(ng, netMat); root.add(net); net.castShadow = false;
  /* ---------- bandejas de proteção (anel inclinado com mãos-francesas) ---------- */
  const bj = new Merge(), bjS = new Merge();
  for (const r of [0, 1, 2, 3]) {
    const g = new THREE.BoxGeometry(31.5, 0.04, 1.9); const m4 = new THREE.Matrix4().makeRotationY(r * Math.PI / 2).multiply(T(0, 0.45, 15.9, 0.42, 0, 0));
    bj.add(g, m4);
    for (let v = -14; v <= 14.01; v += 3.5) { bjS.add(new THREE.BoxGeometry(0.08, 0.08, 2.0), new THREE.Matrix4().makeRotationY(r * Math.PI / 2).multiply(T(v, 0.5, 16.05, 0.42, 0, 0))); bjS.add(new THREE.BoxGeometry(0.06, 1.3, 0.06), new THREE.Matrix4().makeRotationY(r * Math.PI / 2).multiply(T(v, -0.1, 15.5, -0.75, 0, 0))); }
  }
  const bjg = bj.geometry(), bjsg = bjS.geometry();
  const band = [0, 1].map(() => { const g = new THREE.Group(); g.add(L.mesh(bjg, M.timber), L.mesh(bjsg, M.shore)); root.add(g); return g; });

  /* ---------- operários ---------- */
  const mkW = shared.makeWorker || localWorker(ctx, M);
  const poses = ['apontando', 'em pé', 'agachado', 'prancheta', 'em pé'];
  const workers = poses.map((pose, i) => { const w = mkW({ pose, seed: 40 + i, vest: i % 2 ? 'orange' : 'yellow' }); root.add(w); return w; });
  const wSpots = [[-9, 10.5, 0.8], [4.5, 12.8, 3.4], [11, -9, -1.2], [-11.5, -8.5, 2.2], [8.5, 8.5, -2.4]];

  const setI = (im, i, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => { D.position.set(x, y, z); D.rotation.set(rx, ry, rz); D.scale.set(sx, sy, sz); D.updateMatrix(); im.setMatrixAt(i, D.matrix); };

  return {
    update(t, S) {
      const F = S.build.floors, kS = Math.floor(F + 1e-6), fr = F - kS, kW = kS + 1;
      const C = S.build.cols, kC = Math.floor(C + 1e-6), fc = C - kC;
      const active = kS < 40 && S.build.floors > 0 && S.build.core > 0;
      const all = [shores, beams, deck, rebar, wet, wet2, cages, forms, props, rail, rail2, net, ...band, ...workers];
      if (!active && !(kS === 40 && S.build.crown < 1)) { for (const o of all) o.visible = false; return; }
      for (const o of all) o.visible = true;
      // fases do pavimento em obra: 0–.18 escoras+vigas, .1–.32 compensado, .32–.6 armadura, .6–.97 concretagem
      const pShore = lin(0, 0.18, fr), pDeck = lin(0.1, 0.32, fr), pBar = lin(0.32, 0.6, fr), pPour = lin(0.6, 0.97, fr);
      const work = kW <= 40;
      /* escoras: 3 níveis (em obra kW, e as duas lajes mais novas, ainda escoradas) */
      let n = 0;
      for (const [lv, frac] of [[kW, pShore], [kS, 1], [kS - 1, 1]]) {
        if (lv < 1 || lv > 40 || (lv === kW && !work)) continue;
        const y0 = LY(lv - 1), h = LY(lv) - SL - 0.03 - 0.2 - 0.16 - y0, m = Math.floor(shorePts.length * frac);
        for (let i = 0; i < m; i++) { const [x, z] = shorePts[i]; setI(shores, n++, x, y0, z, 1, h, 1); }
      }
      shores.count = n;
      /* vigas de madeira: primárias e secundárias em cada nível escorado */
      n = 0;
      for (const [lv, frac] of [[kW, lin(0.08, 0.22, fr)], [kS, 1], [kS - 1, 1]]) {
        if (lv < 1 || lv > 40 || (lv === kW && !work)) continue;
        const yd = LY(lv) - SL - 0.03, m = Math.floor(beamList.length * frac);
        for (let i = 0; i < m; i++) { const [dir, a, b, v, hh] = beamList[i]; const y = dir ? yd - 0.1 : yd - 0.2 - 0.08; dir ? setI(beams, n++, v, y, (a + b) / 2, 0.08, hh, b - a) : setI(beams, n++, (a + b) / 2, y, v, b - a, hh, 0.12); }
      }
      beams.count = n;
      /* compensado */
      deck.visible = work && pDeck > 0 && pPour < 1; deck.position.y = work ? LY(kW) - SL - 0.016 : 0; deck.count = Math.floor(panels.length * pDeck);
      /* armadura */
      rebar.visible = work && pBar > 0 && pPour < 0.999; rebar.position.y = work ? LY(kW) - SL : 0; rebar.count = Math.floor(rb.length * pBar);
      /* concreto fresco: frente avançando em x; e o brilho úmido da laje que acabou de ser concretada */
      const mk = wg.userData.marks;
      wet.visible = work && pPour > 0; if (wet.visible) { wet.position.y = LY(kW); wet.geometry.setDrawRange(0, mk[Math.min(mk.length - 1, Math.ceil(pPour * (mk.length - 1)))]); }
      wet2.visible = kS >= 1 && fr < 0.3; wet2.position.y = LY(Math.max(1, kS)) + 0.004; wet2.geometry.setDrawRange(0, Infinity);
      /* pilares do nível kC+1 (sobre a laje kC): gaiola (0–.4), fôrma (.4–1); fôrma do nível kC sendo retirada (fc < .2) */
      const lvC = kC + 1, cOK = lvC >= 1 && lvC <= 40;
      const sC = cOK ? TW.colSize(lvC) : 1, y0C = cOK ? LY(lvC - 1) : 0, hC = cOK ? LY(lvC) - SL - y0C : 1;
      const pCage = lin(0, 0.4, fc), pForm = lin(0.4, 0.62, fc);
      cages.visible = cOK && pCage > 0 && fc < 0.75;
      if (cages.visible) st.colPts.forEach(([x, z], i) => { const [cx, cz] = st.colAt(x, z, sC); setI(cages, i, cx, y0C, cz, sC, hC * pCage, sC); });
      n = 0;
      if (cOK && pForm > 0) { const m = Math.floor(st.colPts.length * pForm); for (let i = 0; i < m; i++) { const [x, z] = st.colPts[i]; const [cx, cz] = st.colAt(x, z, sC); setI(forms, n++, cx, y0C, cz, sC + 0.12, hC, sC + 0.12); } }
      if (kC >= 1 && kC <= 40 && fc < 0.2) { const s = TW.colSize(kC), y0 = LY(kC - 1), h = LY(kC) - SL - y0, m = Math.floor(st.colPts.length * (1 - fc / 0.2)); for (let i = 0; i < m; i++) { const [x, z] = st.colPts[i]; const [cx, cz] = st.colAt(x, z, s); setI(forms, n++, cx, y0, cz, s + 0.12, h, s + 0.12); } }
      forms.count = n; forms.visible = n > 0;
      props.visible = cOK && pForm > 0 && fc < 0.98;
      if (props.visible) { st.colPts.forEach(([x, z], i) => { const [cx, cz] = st.colAt(x, z, sC); const ang = Math.atan2(-cx, -cz); setI(props, i, cx - Math.sin(ang) * 2.2, y0C, cz - Math.cos(ang) * 2.2, 1, hC * 0.62, 2.0, 0, ang, 0); }); props.count = Math.floor(st.colPts.length * pForm); }
      /* guarda-corpo no nível caminhável mais alto e na laje abaixo; tela nos 2 pavimentos de cima */
      const yTop = work && pDeck > 0.5 ? LY(kW) : LY(Math.max(1, kS));
      rail.position.y = yTop + (work && pDeck > 0.5 && pPour < 1 ? 0 : 0); rail2.position.y = LY(Math.max(1, kS - 1)); rail2.visible = kS >= 2;
      net.position.y = yTop + 0.02; net.scale.y = 1.15;
      /* bandejas: primária no 1º pavimento (até a fachada chegar), secundária 3 pavimentos abaixo do topo */
      const fac = S.build.facade;
      band[0].position.y = LY(1); band[0].visible = kS >= 2 && fac < 1;
      const lb = Math.max(2, kS - 3); band[1].position.y = LY(lb); band[1].visible = kS >= 5 && fac < lb - 0.5;
      /* operários no pavimento em obra (pequeno movimento de trabalho) */
      workers.forEach((w, i) => {
        const [x, z, r] = wSpots[i]; w.visible = work || kS < 40;
        const yy = work && pDeck > 0.6 ? LY(kW) + (pPour > 0 ? 0.012 : 0.025) : LY(Math.max(1, kS));
        w.position.set(x + 0.35 * Math.sin(t * 0.5 + i * 2), yy, z + 0.3 * Math.cos(t * 0.37 + i));
        w.rotation.y = r + 0.4 * Math.sin(t * 0.6 + i * 1.7);
      });
    }
  };
}

/** operário simples (só se o módulo cidade não publicar shared.makeWorker): corpo, colete, capacete, botas — 3 malhas */
function localWorker(ctx, M) {
  const { THREE, L } = ctx;
  const body = new Merge(), vest = new Merge(), hat = new Merge();
  body.cyl(0.12, 0.13, 0.42, 0, 1.5, 0, 10); body.add(new THREE.SphereGeometry(0.11, 12, 10), T(0, 1.72, 0));
  for (const s of [-1, 1]) { body.cyl(0.075, 0.065, 0.85, s * 0.1, 0.45, 0, 8); body.cyl(0.05, 0.045, 0.6, s * 0.24, 1.33, 0.02, 8, 0, 0, s * 0.18); body.box(0.12, 0.1, 0.26, s * 0.1, 0.05, 0.04); }
  vest.cyl(0.165, 0.17, 0.52, 0, 1.33, 0, 12);
  hat.add(new THREE.SphereGeometry(0.135, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), T(0, 1.76, 0)); hat.cyl(0.16, 0.16, 0.02, 0, 1.765, 0.02, 14);
  const gB = body.geometry(), gV = vest.geometry(), gH = hat.geometry();
  const mB = new THREE.MeshStandardMaterial({ color: '#2f3b4c', roughness: 0.85 }), mV = new THREE.MeshStandardMaterial({ color: '#ff7a1a', roughness: 0.6, emissive: '#3a1400' }), mH = new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: 0.4 });
  return () => { const g = new THREE.Group(); g.add(L.mesh(gB, mB), L.mesh(gV, mV), L.mesh(gH, mH)); g.scale.setScalar(1.15); L.shadows(g); return g; };
}
