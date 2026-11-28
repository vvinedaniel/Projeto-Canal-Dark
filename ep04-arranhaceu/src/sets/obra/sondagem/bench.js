// sondagem/bench.js — bancada de campo com as CAIXAS DE AMOSTRAS de madeira (divisórias por metro, amostras com a cor
// da camada de onde saíram), o amostrador aberto (as duas metades com o solo dentro), a caixa de testemunhos da
// rocha (ensaio rotativo), e as marcações dos furos (estacas de madeira com fita) e as tampas dos furos prontos.
export function makeBench(ctx, K, M, o) {
  const { L, THREE, Lo } = ctx, PI = Math.PI;
  const root = new THREE.Group(); root.position.set(o.x, 0, o.z); root.rotation.y = o.ry ?? 0;
  const BW = 4.4, BD = 2.3, BH = 0.82;
  /* ---- bancada: cavaletes + tampo de tábuas ---- */
  {
    const g = new THREE.Group();
    for (let i = 0; i < 5; i++) g.add(L.box(BW, 0.05, BD / 5 - 0.02, M.wood, 0, BH, -BD / 2 + (i + 0.5) * BD / 5));
    [-BW / 2 + 0.35, BW / 2 - 0.35].forEach((x) => {
      [-1, 1].forEach((s) => { const lg = L.box(0.07, 0.9, 0.07, M.wood, x + s * 0.18, BH / 2 - 0.02, 0); lg.rotation.z = s * 0.2; g.add(lg); });
      g.add(L.box(0.5, 0.08, BD - 0.1, M.wood, x, BH - 0.06, 0));
    });
    root.add(K.bake(g));
  }
  /* ---- caixas de amostras: 2 fileiras × 3 caixas × 10 divisórias (uma por metro) ---- */
  const NB = 6, NS = 10, CW = 1.32, CD = 0.6, CH = 0.14, SL = (CW - 0.06) / NS;
  const boxPos = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) boxPos.push([-1.42 + c * 1.42, BH + 0.03, -0.72 + r * 0.68]);
  {
    const g = new THREE.Group();
    boxPos.forEach(([x, y, z]) => {
      g.add(L.box(CW, 0.025, CD, M.woodLight, x, y + 0.012, z));
      [-1, 1].forEach((s) => { g.add(L.box(CW, CH, 0.025, M.woodLight, x, y + CH / 2, z + s * (CD / 2 - 0.012))); g.add(L.box(0.025, CH, CD, M.woodLight, x + s * (CW / 2 - 0.012), y + CH / 2, z)); });
      for (let i = 1; i < NS; i++) g.add(L.box(0.012, CH * 0.85, CD - 0.03, M.woodLight, x - CW / 2 + 0.03 + i * SL, y + CH * 0.42, z));
      g.add(L.box(0.3, 0.004, 0.1, M.paper, x - CW / 2 + 0.2, y + CH + 0.002, z + CD / 2 - 0.08));   // etiqueta
    });
    root.add(K.bake(g));
  }
  // amostras (instâncias coloridas pela camada)
  const NSAMP = NB * NS;
  const samp = new THREE.InstancedMesh(new THREE.BoxGeometry(SL - 0.02, 0.12, CD - 0.08), M.sampleBox, NSAMP);
  samp.castShadow = false; samp.receiveShadow = true;
  const c = new THREE.Color(), m4 = new THREE.Matrix4();
  for (let i = 0; i < NSAMP; i++) {
    const b = Math.floor(i / NS), s = i % NS, [x, y, z] = boxPos[b];
    m4.makeTranslation(x - CW / 2 + 0.03 + (s + 0.5) * SL, y + 0.085, z);
    samp.setMatrixAt(i, m4);
    c.set(Lo.layerAt(-(i + 1) + 0.01).color).multiplyScalar(1.05); samp.setColorAt(i, c);
  }
  root.add(samp);

  /* ---- amostrador aberto sobre a bancada (as duas metades) com o solo ---- */
  const opened = new THREE.Group(); opened.position.set(-0.6, BH + 0.03, 0.72); root.add(opened);
  const sampSoil = M.sampleSoil2;
  {
    const g = new THREE.Group();
    [-0.17, 0.17].forEach((z, i) => {
      const half = L.lathe([[0.13, -0.6], [0.16, -0.6], [0.16, 0.6], [0.13, 0.6]], M.sampler, 12, i ? PI / 2 : -PI / 2, PI);
      half.rotation.z = PI / 2; half.rotation.x = i ? 0 : PI; half.position.set(0, 0.17, z); g.add(half);
    });
    g.add(L.box(1.3, 0.04, 0.7, M.wood, 0.0, 0.02, 0.0));
    g.children.forEach((m) => { if (m.material) m.material.side = THREE.DoubleSide; });
    opened.add(K.bake(g));
    const sg = new THREE.CylinderGeometry(0.12, 0.12, 1.12, 10); sg.rotateZ(PI / 2);
    const soil = new THREE.Mesh(sg, sampSoil); soil.position.set(0, 0.15, 0.17); soil.scale.set(1, 0.7, 1); opened.add(soil);
  }
  opened.rotation.y = 0.15;

  /* ---- caixa de testemunhos (rocha) no chão ao lado ---- */
  const coreBox = new THREE.Group(); coreBox.position.set(BW / 2 + 0.9, 0, 0.1); root.add(coreBox);
  {
    const g = new THREE.Group(), W = 1.3, D = 0.75;
    g.add(L.box(W, 0.03, D, M.woodLight, 0, 0.12, 0));
    [-1, 1].forEach((s) => { g.add(L.box(W, 0.14, 0.03, M.woodLight, 0, 0.19, s * (D / 2 - 0.015))); g.add(L.box(0.03, 0.14, D, M.woodLight, s * (W / 2 - 0.015), 0.19, 0)); });
    for (let i = 1; i < 5; i++) g.add(L.box(W - 0.04, 0.1, 0.015, M.woodLight, 0, 0.18, -D / 2 + i * D / 5));
    [-0.45, 0.45].forEach((x) => g.add(L.box(0.08, 0.12, D, M.wood, x, 0.06, 0)));
    coreBox.add(K.bake(g));
  }
  const NC = 5, cores = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.068, 0.068, 1.16, 10).rotateZ(PI / 2), M.rockCore, NC);
  coreBox.add(cores);

  /* ---- marcações dos furos (estacas com fita) e tampas ---- */
  const pts = o.marks;                      // [{x, z}] no mundo
  const stakeG = (() => { const a = new THREE.BoxGeometry(0.06, 1.0, 0.06); a.translate(0, 0.5, 0); return a; })();
  const tapeG = (() => { const a = new THREE.BoxGeometry(0.03, 0.3, 0.012); a.translate(0.0, -0.15, 0); a.rotateZ(0.5); a.translate(0.02, 1.0, 0.03);
    const b = new THREE.BoxGeometry(0.03, 0.26, 0.012); b.translate(0, -0.13, 0); b.rotateZ(-0.35); b.translate(-0.01, 0.98, -0.03); return L.BGU.mergeGeometries([a, b]); })();
  const stakes = new THREE.InstancedMesh(stakeG, M.wood, pts.length), tapes = new THREE.InstancedMesh(tapeG, M.tape, pts.length);
  const capG = (() => { const a = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16); a.translate(0, 0.05, 0); const b = new THREE.CylinderGeometry(0.12, 0.12, 0.08, 16); b.translate(0, 0.14, 0); return L.BGU.mergeGeometries([a, b]); })();
  const caps = new THREE.InstancedMesh(capG, M.cap, pts.length);
  [stakes, tapes, caps].forEach((m) => { m.castShadow = true; m.receiveShadow = true; ctx.scene.add(m); });

  L.shadows(root);
  samp.castShadow = false;
  const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  return {
    root,
    /** nSamples: amostras nas caixas (0..56) · lastColor: cor do amostrador aberto · cores 0..1 · marks[i] = {grow, cap, sink} */
    set(st) {
      root.visible = st.show;
      samp.count = Math.max(0, Math.min(NSAMP, Math.floor(st.nSamples)));
      opened.visible = st.show && st.openSoil != null;
      if (opened.visible) sampSoil.color.set(st.openSoil);
      let n = 0; const k = st.cores * NC;
      for (let i = 0; i < NC; i++) { const f = Math.min(1, k - i); if (f <= 0.02) continue; p.set(0, 0.235, -0.3 + i * 0.15); s.set(f, 1, 1); m4.compose(p.add(new THREE.Vector3(-(1 - f) * 0.58, 0, 0)), q.identity(), s); cores.setMatrixAt(n++, m4); }
      cores.count = n; cores.instanceMatrix.needsUpdate = true;
      let a = 0, b = 0;
      pts.forEach((pt, i) => {
        const mk = st.marks[i];
        if (mk.grow > 0.01) { const sk = mk.sink ?? 0; p.set(pt.x + (pt.sx ?? 0.5), -sk * 1.1 - (1 - mk.grow) * 1.0, pt.z + (pt.sz ?? 0.3)); s.set(1, 1, 1); m4.compose(p, q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i * 1.3), s); stakes.setMatrixAt(a, m4); tapes.setMatrixAt(a, m4); a++; }
        if (mk.cap > 0.01 && !pt.noCap) { p.set(pt.x, -(1 - mk.cap) * 0.3 - (mk.sink ?? 0) * 0.3, pt.z); s.set(1, 1, 1); m4.compose(p, q.identity(), s); caps.setMatrixAt(b++, m4); }
      });
      stakes.count = tapes.count = a; caps.count = b;
      stakes.instanceMatrix.needsUpdate = tapes.instanceMatrix.needsUpdate = caps.instanceMatrix.needsUpdate = true;
    }
  };
}
