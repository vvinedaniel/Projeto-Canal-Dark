// Pessoas low-poly articuladas (≈ 300–420 triângulos): operário de obra (capacete, colete refletivo, botas, luvas) e
// pessoa civil. Esqueleto simples (quadril, joelho, ombro, cotovelo) com poses; geometria mesclada com cor por vértice.
//   shared.makeWorker({ pose, color, vest, seed, rig })  → THREE.Group (1 malha; rig:true → membros com pivôs animáveis)
//   shared.makePerson({ pose, seed, shirt, pants })      → THREE.Group
//   shared.personGeo(kind, opts) → BufferGeometry (para InstancedMesh)   shared.personMat → material comum
// Poses: 'stand', 'point', 'crouch', 'clipboard', 'carry', 'walkA', 'walkB', 'shovel', 'hold' (braços à frente, segurando algo)
// Escala: 1,75 m (capacete ~1,82 m). Frente da pessoa = +z; pés em y = 0.
export function makePeople(ctx, K) {
  const { L, THREE, Mt } = ctx, { TM, G, Merge } = K;
  const SKIN = ['#c68e64', '#8d5a3b', '#e0b08a', '#a8724e', '#5e3a26', '#d9a074'];
  const HAIR = ['#2a1d15', '#3b2a1e', '#1a1512', '#6b4a2e', '#8a8580'];
  const mat = Mt.grain(new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.72, metalness: 0.02 }), { scale: 0.5, color: 0.12, rough: 0.2, bump: 0.15, pores: 0.1, key: 'people' });
  // ângulos: braço [pitch (− = para frente), roll (abre), cotovelo (− = dobra para frente)]; perna [pitch, joelho (+ dobra p/ trás)]
  const POSES = {
    stand: { aL: [0.05, 0.12, -0.15], aR: [0.05, -0.12, -0.15], lL: [0, 0], lR: [0, 0] },
    walkA: { aL: [0.45, 0.1, -0.35], aR: [-0.45, -0.1, -0.45], lL: [-0.42, 0.25], lR: [0.38, 0.35] },
    walkB: { aL: [-0.45, 0.1, -0.45], aR: [0.45, -0.1, -0.35], lL: [0.38, 0.35], lR: [-0.42, 0.25] },
    point: { aL: [0.05, 0.12, -0.2], aR: [-1.45, -0.25, -0.05], lL: [0, 0], lR: [-0.1, 0.1] },
    crouch: { aL: [-0.9, 0.2, -0.8], aR: [-1.0, -0.2, -0.6], lL: [-1.5, 2.3], lR: [-0.7, 2.0], lean: 0.45 },
    clipboard: { aL: [-0.6, 0.15, -1.25], aR: [-0.45, -0.25, -1.3], lL: [0, 0], lR: [0.05, 0.05], prop: 'clipboard' },
    carry: { aL: [-0.75, 0.25, -0.9], aR: [-0.75, -0.25, -0.9], lL: [-0.25, 0.2], lR: [0.25, 0.3], prop: 'box', lean: -0.05 },
    hold: { aL: [-0.95, 0.15, -0.5], aR: [-0.95, -0.15, -0.5], lL: [0, 0], lR: [0, 0], lean: 0.08 },
    shovel: { aL: [-0.9, 0.3, -0.4], aR: [-0.5, -0.2, -0.9], lL: [-0.35, 0.3], lR: [0.2, 0.1], prop: 'shovel', lean: 0.35 }
  };
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  function build(kind, o = {}) {
    const rd = L.rng(o.seed ?? 7), P = POSES[o.pose] || POSES.stand;
    const skin = o.skin ?? SKIN[Math.floor(rd() * SKIN.length)], hair = HAIR[Math.floor(rd() * HAIR.length)];
    const worker = kind === 'worker';
    const shirt = o.shirt ?? (worker ? ['#2f4f7a', '#4a5560', '#6c7a86', '#24364f'][Math.floor(rd() * 4)] : ['#d8433a', '#2f7fd6', '#e9e4da', '#3aa864', '#f2b51c', '#7a4fa0', '#1e2730', '#e07b2a'][Math.floor(rd() * 8)]);
    const pants = o.pants ?? (worker ? ['#2b3a55', '#3a3f45', '#2d3b2f'][Math.floor(rd() * 3)] : ['#26324a', '#3a3f45', '#8a7a62', '#1d1f24', '#4b5d78'][Math.floor(rd() * 5)]);
    const shoe = worker ? '#4a3220' : ['#1e1e20', '#e8e6e0', '#6b4a2e'][Math.floor(rd() * 3)];
    const vest = o.vest ?? '#ff7a1a', helm = o.color ?? '#f6c12c', glove = '#c9b48a';
    const parts = { body: new Merge(), armL: new Merge(), armR: new Merge(), legL: new Merge(), legR: new Merge() };
    const lean = P.lean ?? 0;
    // pernas: cadeia quadril → joelho → tornozelo (em coordenadas do quadril)
    const legChain = (side, [pitch, knee], into, root) => {
      const hip = TM(side * 0.1, 0, 0).multiply(TM(0, 0, 0, pitch, 0, 0));
      const out = root ? root.clone().multiply(hip) : hip;
      into.add(G.box(0.16, 0.44, 0.18), pants, out.clone().multiply(TM(0, -0.22, 0)));
      const kn = out.clone().multiply(TM(0, -0.44, 0)).multiply(TM(0, 0, 0, knee, 0, 0));
      into.add(G.box(0.14, 0.42, 0.15), pants, kn.clone().multiply(TM(0, -0.21, 0)));
      const an = kn.clone().multiply(TM(0, -0.42, 0)).multiply(TM(0, 0, 0, -pitch - knee, 0, 0));   // pé paralelo ao chão
      into.add(G.box(0.15, 0.11, 0.28), shoe, an.clone().multiply(TM(0, -0.04, 0.05)));
      return an.clone().multiply(TM(0, -0.095, 0));
    };
    // altura do quadril para os pés tocarem o chão
    const tmp = new Merge();
    const fa = new THREE.Vector3().setFromMatrixPosition(legChain(-1, P.lL, tmp)), fb = new THREE.Vector3().setFromMatrixPosition(legChain(1, P.lR, tmp));
    const hipY = -Math.min(fa.y, fb.y);
    const HIP = TM(0, hipY, 0), TOR = HIP.clone().multiply(TM(0, 0, 0, lean, 0, 0));   // tronco inclina a partir do quadril
    legChain(-1, P.lL, o.rig ? parts.legL : parts.body, o.rig ? TM() : HIP);
    legChain(1, P.lR, o.rig ? parts.legR : parts.body, o.rig ? TM() : HIP);
    const b = parts.body;
    b.add(G.box(0.36, 0.2, 0.21), pants, TOR.clone().multiply(TM(0, 0.04, 0)));                 // quadril
    b.add(G.box(0.4, 0.5, 0.23), shirt, TOR.clone().multiply(TM(0, 0.38, 0)));                  // tronco
    if (worker) {
      b.add(G.box(0.425, 0.4, 0.25), vest, TOR.clone().multiply(TM(0, 0.4, 0)));                 // colete
      b.add(G.box(0.43, 0.045, 0.26), '#e8eef2', TOR.clone().multiply(TM(0, 0.3, 0)));           // faixas refletivas
      b.add(G.box(0.43, 0.045, 0.26), '#e8eef2', TOR.clone().multiply(TM(0, 0.47, 0)));
    } else if (rd() < 0.4) b.add(G.box(0.3, 0.34, 0.12), ['#3a3f45', '#6b4a2e', '#2f4f7a'][Math.floor(rd() * 3)], TOR.clone().multiply(TM(0, 0.4, -0.17)));   // mochila
    b.add(G.box(0.1, 0.09, 0.1), skin, TOR.clone().multiply(TM(0, 0.67, 0)));                    // pescoço
    const HEAD = TOR.clone().multiply(TM(0, 0.8, 0.01));
    b.add(G.ico(0.105, 1), skin, HEAD.clone().multiply(TM(0, 0, 0, 0, 0, 0, 0.92, 1.1, 1)));
    if (worker) {
      b.add(new THREE.SphereGeometry(0.128, 9, 3, 0, Math.PI * 2, 0, Math.PI / 2), helm, HEAD.clone().multiply(TM(0, 0.02, 0)));
      b.add(G.cyl(0.15, 0.15, 0.02, 10), helm, HEAD.clone().multiply(TM(0, 0.025, 0.02, 0, 0, 0, 1, 1, 1.12)));
    } else {
      b.add(new THREE.SphereGeometry(0.112, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2), hair, HEAD.clone().multiply(TM(0, 0.015, -0.01)));
    }
    // braços: ombro → cotovelo → mão
    const armChain = (side, [pitch, roll, elbow], into, root) => {
      const sh = root.clone().multiply(TM(side * 0.255, 0.6, 0)).multiply(TM(0, 0, 0, pitch, 0, side * -roll));
      into.add(G.box(0.1, 0.3, 0.11), worker ? shirt : shirt, sh.clone().multiply(TM(0, -0.14, 0)));
      const el = sh.clone().multiply(TM(0, -0.29, 0)).multiply(TM(0, 0, 0, elbow, 0, 0));
      into.add(G.box(0.09, 0.27, 0.095), worker ? shirt : skin, el.clone().multiply(TM(0, -0.13, 0)));
      into.add(G.box(0.085, 0.1, 0.05), worker ? glove : skin, el.clone().multiply(TM(0, -0.3, 0)));
      return el.clone().multiply(TM(0, -0.32, 0));
    };
    const hl = armChain(-1, P.aL, o.rig ? parts.armL : b, o.rig ? TM(0.255, -0.6, 0) : TOR);
    const hr = armChain(1, P.aR, o.rig ? parts.armR : b, o.rig ? TM(-0.255, -0.6, 0) : TOR);
    const hp = (m) => new THREE.Vector3().setFromMatrixPosition(m);
    if (P.prop === 'clipboard') { const p = hp(hl); b.add(G.box(0.24, 0.32, 0.02), '#7a5230', TM(p.x + 0.05, p.y + 0.06, p.z + 0.05, -0.6, 0, 0)).add(G.box(0.2, 0.26, 0.01), '#f2f0ea', TM(p.x + 0.05, p.y + 0.065, p.z + 0.065, -0.6, 0, 0)); }
    if (P.prop === 'box') { const a = hp(hl), c = hp(hr); b.add(G.box(0.5, 0.32, 0.38), '#b08a5a', TM((a.x + c.x) / 2, (a.y + c.y) / 2 + 0.12, (a.z + c.z) / 2 + 0.08)); }
    if (P.prop === 'shovel') { const a = hp(hl), c = hp(hr); const d = c.clone().sub(a), mid = a.clone().add(c).multiplyScalar(0.5); const ang = Math.atan2(d.z, d.y);
      b.add(G.cyl(0.018, 0.018, 1.4, 5), '#9a6b3f', TM(mid.x, mid.y - 0.25, mid.z + 0.25, 0.9, 0, 0)).add(G.box(0.24, 0.3, 0.02), '#5b5f66', TM(mid.x, mid.y - 0.72, mid.z + 0.85, 0.5, 0, 0)); void ang; }
    return { parts, hipY, TOR };
  }
  const tris = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
  function personGeo(kind, o = {}) { return build(kind, o).parts.body.geometry(); }
  function group(kind, o = {}) {
    const g = new THREE.Group(); g.name = kind;
    if (!o.rig) {
      const geo = personGeo(kind, o), m = new THREE.Mesh(geo, mat); m.castShadow = o.cast !== false; m.receiveShadow = true;
      g.add(m); g.userData.tris = tris(geo); return g;
    }
    // rig: tronco + 4 membros em pivôs (ombros/quadris) → userData.joints { armL, armR, legL, legR } (gire .rotation.x)
    const r = build(kind, { ...o, pose: o.pose || 'stand' });
    const add = (merge, parent) => { const geo = merge.geometry(); if (!geo) return; const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; parent.add(m); };
    add(r.parts.body, g);
    const J = {};
    const tor = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); r.TOR.decompose(tor, q, s);
    [['armL', -0.255, 0.6], ['armR', 0.255, 0.6]].forEach(([k, x, y]) => { const p = new THREE.Group(); p.position.set(x, tor.y + y, 0); add(r.parts[k], p); g.add(p); J[k] = p; });
    [['legL', -0.1], ['legR', 0.1]].forEach(([k, x]) => { const p = new THREE.Group(); p.position.set(0, r.hipY, 0); add(r.parts[k], p); g.add(p); J[k] = p; void x; });
    g.userData.joints = J;
    /** passo de caminhada (fase em ciclos) — opcional para quem anima */
    g.userData.walk = (ph) => { const s1 = Math.sin(ph * Math.PI * 2); J.legL.rotation.x = -0.4 * s1; J.legR.rotation.x = 0.4 * s1; J.armL.rotation.x = 0.4 * s1; J.armR.rotation.x = -0.4 * s1; };
    return g;
  }
  return {
    mat, personGeo, POSES,
    makeWorker: (o = {}) => group('worker', o),
    makePerson: (o = {}) => group('person', o)
  };
}
