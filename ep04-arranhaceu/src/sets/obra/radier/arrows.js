// radier/arrows — "o radier distribui" (S.dist, REPRESENTAÇÃO DIDÁTICA): setas amarelas de carga descem pelos pilares e
// paredes do núcleo, ENTRAM no topo do radier e se ESPALHAM até as cabeças das estacas (no plano da face); setas VERDES
// (Lo.COL.raft) saem da BASE do radier direto para o solo — na face e, no raio-x, numa grade sob todo o radier —
// e uma faixa verde marca o contato radier–solo. Tudo numa InstancedMesh de chevrons (1 draw call) + faixa.
export function makeArrows(ctx, parent) {
  const { L, THREE, Lo } = ctx, R = Lo.RAFT, ZF = Lo.ZF, COL = Lo.COL;
  const zA = ZF + 0.3;
  const s = new THREE.Shape(); s.moveTo(-0.6, 0.7); s.lineTo(0.1, 0.7); s.lineTo(0.8, 0); s.lineTo(0.1, -0.7); s.lineTo(-0.6, -0.7); s.lineTo(0.1, 0); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false }); geo.translate(0, 0, -0.08);
  const paths = [];
  const add = (pts, kind, n, size) => paths.push({ c: new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), kind, n, size });
  // entradas de carga (pilares da fileira da frente e paredes do núcleo, projetadas na face)
  const entries = [-15, -7.5, -5.7, 5.7, 7.5, 15];
  const heads = Lo.PILE.xs;
  for (const x of entries) {
    add([[x, -1.5, zA], [x, -6, zA], [x, R.top + 0.05, zA]], 'load', 5, 1.0);
    for (const xp of heads) {
      if (Math.abs(xp - x) > 5.2) continue;
      add([[x, R.top - 0.15, zA], [x + (xp - x) * 0.35, R.top - 1.0, zA], [xp, R.bot + 0.9, zA], [xp, R.bot - 0.25, zA]], 'spread', 3, 0.62);
    }
  }
  // base do radier → solo, na face (entre as estacas)
  const mids = [R.x0 + 0.9, ...heads.slice(0, -1).map((x, i) => (x + heads[i + 1]) / 2), R.x1 - 0.9];
  for (const x of mids) add([[x, R.bot - 0.05, zA], [x, R.bot - 2.2, zA], [x, R.bot - 4.6, zA]], 'soil', 3, 0.85);
  // grade sob o radier inteiro (vista no raio-x do solo)
  const zm = Lo.PILE.zs.slice(0, -1).map((z, i) => (z + Lo.PILE.zs[i + 1]) / 2);
  for (const z of zm) for (const x of mids.slice(1, -1)) add([[x, R.lean - 0.1, z], [x, R.lean - 3.6, z]], 'soilX', 2, 0.6);
  // trilhas finas e luminosas do espalhamento (leque dentro do radier, no plano da face)
  const trail = new THREE.Mesh(L.BGU.mergeGeometries(paths.filter((p) => p.kind === 'spread').map((p) => new THREE.TubeGeometry(p.c, 24, 0.07, 5).toNonIndexed())),
    new THREE.MeshBasicMaterial({ color: COL.load, transparent: true, toneMapped: false, depthWrite: false }));
  trail.renderOrder = 30; parent.add(trail);
  let N = 0; for (const p of paths) { p.off = N; N += p.n; }
  const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, toneMapped: false, depthWrite: false }), N);
  im.frustumCulled = false; im.renderOrder = 31; im.castShadow = false; parent.add(im);
  const cLoad = new THREE.Color(COL.load), cRaft = new THREE.Color(COL.raft);
  for (const p of paths) for (let i = 0; i < p.n; i++) im.setColorAt(p.off + i, p.kind === 'load' || p.kind === 'spread' ? cLoad : cRaft);
  im.instanceColor.needsUpdate = true;
  // faixa de contato radier–solo (na face) + lâmina sob o radier (no raio-x)
  const band = new THREE.Mesh(new THREE.PlaneGeometry(R.x1 - R.x0, 0.3), new THREE.MeshBasicMaterial({ color: COL.raft, transparent: true, toneMapped: false, depthWrite: false }));
  band.position.set(0, R.lean - 0.06, ZF + 0.22); band.renderOrder = 30; parent.add(band);
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(R.x1 - R.x0, ZF - R.z0), new THREE.MeshBasicMaterial({ color: COL.raft, transparent: true, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }));
  sheet.rotation.x = -Math.PI / 2; sheet.position.set(0, R.lean - 0.06, (ZF + R.z0) / 2); sheet.renderOrder = 29; parent.add(sheet);
  const _p = new THREE.Vector3(), _t = new THREE.Vector3(), nrm = new THREE.Vector3(0, 0, 1), b = new THREE.Vector3(), nn = new THREE.Vector3(), mx = new THREE.Matrix4(), sc = new THREE.Vector3();
  const ss = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  function update(t, S) {
    const D = S.dist, a = D.a;
    im.visible = a > 0.01; band.visible = sheet.visible = a > 0.01 && D.soil > 0.01;
    trail.visible = im.visible && D.spread > 0.01; trail.material.opacity = 0.55 * D.spread * a;
    if (!im.visible) return;
    im.material.opacity = Math.min(1, a * 1.2);
    band.material.opacity = 0.85 * D.soil * a * (0.75 + 0.25 * Math.sin(t * 5));
    sheet.material.opacity = 0.22 * D.soil * a * S.xray;
    for (const p of paths) {
      // revelação: carga entra primeiro; espalha com D.spread; solo com D.soil (a grade do raio-x também)
      const head = p.kind === 'load' ? ss(a * 1.5) : p.kind === 'spread' ? D.spread : D.soil * (p.kind === 'soilX' ? Math.min(1, S.xray * 1.2) : 1);
      const speed = p.kind === 'load' ? 0.45 : 0.4;
      for (let i = 0; i < p.n; i++) {
        const u = ((i / p.n + t * speed) % 1 + 1) % 1, on = u <= head;
        p.c.getPointAt(u, _p); p.c.getTangentAt(u, _t);
        b.crossVectors(nrm, _t).normalize(); nn.crossVectors(_t, b).normalize();
        const k = on ? p.size * Math.min(1, Math.min(u, head - u) * 10 + 0.25) : 0;
        mx.makeBasis(_t, b, nn); mx.scale(sc.set(k, k, k)); mx.setPosition(_p);
        im.setMatrixAt(p.off + i, mx);
      }
    }
    im.instanceMatrix.needsUpdate = true;
  }
  return { update };
}
