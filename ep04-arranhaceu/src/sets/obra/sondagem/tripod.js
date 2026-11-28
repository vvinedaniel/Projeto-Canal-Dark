// sondagem/tripod.js — tripé de sondagem SPT (NBR 6484): três pernas de tubo de aço (~5,6 m), cabeçote com roldana,
// corda, martelo de 65 kg (cilindro ~0,36 × 0,5 m, exagerado para ler) com haste-guia, cabeça de bater e cabrestante
// motorizado (motor estacionário com tambor). Coordenadas locais: origem = boca do furo no chão; a face fica em z = 0
// (as pernas ficam todas em z ≤ 0). set(o) posiciona tudo a partir de parâmetros (função pura).
export function makeTripod(ctx, K, M) {
  const { L, THREE } = ctx, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const APEX = V(0, 5.6, 0), FEET = [V(-2.0, 0, -0.18), V(2.0, 0, -0.18)], REAR = 6.66;   // |apex − pé traseiro| (pé em z −3,6)
  const PIV_Z = -0.18, AZ = -0.07;   // AZ: eixo da composição (um pouco atrás da face, como no furo)
  const root = new THREE.Group();

  /* ---- quadro em A (2 pernas + cabeçote + roldana) — gira em torno do eixo dos pés da frente ---- */
  const aPivot = new THREE.Group(); aPivot.position.set(0, 0.08, PIV_Z); root.add(aPivot);
  const aFrame = new THREE.Group(); aFrame.position.set(0, -0.08, -PIV_Z); aPivot.add(aFrame);
  {
    const g = new THREE.Group();
    FEET.forEach((f) => {
      g.add(K.rodBetween(f, APEX.clone().add(V(Math.sign(f.x) * 0.12, -0.2, 0)), 0.065, M.galv, 12));
      g.add(L.cyl(0.13, 0.15, 0.08, M.dark, f.x, 0.04, f.z, 12));                                // sapata
      for (let k = 1; k < 4; k++) { const p = f.clone().lerp(APEX, k / 4), c = L.cyl(0.08, 0.08, 0.12, M.galvDark, 0, 0, 0, 10); c.position.copy(p); c.quaternion.setFromUnitVectors(V(0, 1, 0), APEX.clone().sub(f).normalize()); g.add(c); } // luvas das emendas
    });
    // travessa de amarração entre as pernas (altura ~1,4 m) e degraus
    // cabeçote: chapa, garfo da roldana e gancho
    g.add(L.rbox(0.5, 0.16, 0.42, 0.04, M.dark, 0, APEX.y + 0.02, 0));
    [-0.09, 0.09].forEach((z) => g.add(L.box(0.06, 0.5, 0.03, M.dark, 0, APEX.y + 0.3, z)));
    { const c = L.cyl(0.03, 0.03, 0.26, M.galvDark, 0, APEX.y + 0.44, 0, 8); c.rotation.x = PI / 2; g.add(c); }          // eixo
    aFrame.add(K.bake(g));
  }
  // roldana (gira com a corda)
  const pulley = new THREE.Group(); pulley.position.set(0, APEX.y + 0.44, 0); aFrame.add(pulley);
  {
    const wh = L.lathe([[0.04, -0.05], [0.2, -0.06], [0.22, -0.045], [0.17, 0], [0.22, 0.045], [0.2, 0.06], [0.04, 0.05]], M.pulley, 28);
    const pg = new THREE.Group(); wh.rotation.x = PI / 2; pg.add(wh);
    [0, 1, 2, 3].forEach((i) => { const s = L.box(0.03, 0.3, 0.02, M.pulley, 0, 0, 0.055); s.rotation.z = i * PI / 4; pg.add(s); });
    pulley.add(K.bake(pg));
  }
  const RP = 0.17;

  /* ---- perna traseira (vai do cabeçote ao chão; o pé desliza enquanto o tripé é erguido) ---- */
  const rear = L.cyl(0.065, 0.065, 1, M.galv, 0, 0, 0, 12); rear.castShadow = true; root.add(rear);
  const rearFoot = L.cyl(0.13, 0.15, 0.08, M.dark, 0, 0.04, 0, 12); root.add(rearFoot);

  /* ---- cabeça de bater, haste-guia, martelo ---- */
  const anvil = new THREE.Group(); root.add(anvil);
  {
    const g = new THREE.Group();
    g.add(L.cyl(0.12, 0.12, 0.16, M.dark, 0, 0.08, 0, 16));        // cabeça de bater (bigorna) sobre a composição
    g.add(L.cyl(0.09, 0.09, 0.05, M.galvDark, 0, 0.185, 0, 16));
    g.add(L.cyl(0.028, 0.028, 1.45, M.galv, 0, 0.2 + 0.72, 0, 8));   // haste-guia
    g.add(L.cyl(0.06, 0.06, 0.05, M.dark, 0, 1.66, 0, 10));           // batente do topo
    anvil.add(K.bake(g));
  }
  const hammer = new THREE.Group(); root.add(hammer);
  {
    const g = new THREE.Group();
    g.add(L.cyl(0.18, 0.18, 0.46, M.hammer, 0, 0.23, 0, 24));
    g.add(L.cyl(0.19, 0.19, 0.05, M.dark, 0, 0.02, 0, 24)); g.add(L.cyl(0.19, 0.19, 0.05, M.dark, 0, 0.44, 0, 24));
    g.add(L.cyl(0.05, 0.05, 0.1, M.dark, 0, 0.5, 0, 10));
    const eye = L.torus(0.06, 0.016, M.dark, 0, 0.6, 0); g.add(eye);
    hammer.add(K.bake(g));
  }

  /* ---- cabrestante motorizado (base, motor, tanque, tambor) ---- */
  const WINCH = V(2.35, 0, -1.25);
  const winch = new THREE.Group(); root.add(winch);
  {
    const g = new THREE.Group();
    [-0.32, 0.32].forEach((z) => g.add(L.box(1.25, 0.08, 0.08, M.dark, 0, 0.04, z)));                  // esqui
    g.add(L.box(1.1, 0.04, 0.7, M.dark, 0, 0.1, 0));
    g.add(L.rbox(0.46, 0.4, 0.42, 0.05, M.yellow, -0.25, 0.34, 0));                                     // motor
    g.add(L.rbox(0.28, 0.16, 0.3, 0.05, M.red, -0.25, 0.62, 0));                                         // tanque
    { const c = L.cyl(0.12, 0.12, 0.08, M.dark, -0.25, 0.34, 0.25, 14); c.rotation.x = PI / 2; g.add(c); }                   // partida
    for (let i = 0; i < 5; i++) g.add(L.box(0.02, 0.32, 0.4, M.dark, -0.44 + i * 0.03, 0.34, 0));         // aletas
    g.add(L.rbox(0.3, 0.28, 0.3, 0.04, M.yellow, 0.16, 0.3, 0));                                         // redutor
    g.add(L.cyl(0.03, 0.03, 0.18, M.galvDark, -0.05, 0.62, -0.12, 8));                                  // escapamento
    g.add(L.box(0.08, 0.5, 0.08, M.dark, 0.48, 0.3, 0.26)); g.add(L.box(0.08, 0.5, 0.08, M.dark, 0.48, 0.3, -0.26));
    winch.add(K.bake(g));
  }
  const drum = new THREE.Group(); drum.position.set(0.48, 0.55, 0); winch.add(drum);
  { const dg = new THREE.Group(); const d = L.lathe([[0.02, -0.22], [0.16, -0.22], [0.1, -0.15], [0.09, 0], [0.1, 0.15], [0.16, 0.22], [0.02, 0.22]], M.galv, 20); d.rotation.x = PI / 2; dg.add(d);
    dg.add(L.box(0.02, 0.21, 0.36, M.galv, 0, 0, 0)); drum.add(K.bake(dg)); }
  winch.position.copy(WINCH); winch.rotation.y = 0.35;

  /* ---- corda (sisal): martelo → roldana → tambor → mão do operador ---- */
  const ropeM = M.rope;
  const mkRope = () => { const c = L.cyl(0.018, 0.018, 1, ropeM, 0, 0, 0, 6); c.castShadow = false; root.add(c); return c; };
  const ropeA = mkRope(), ropeB = mkRope(), ropeC = mkRope();

  const tmp = V(0, 0, 0), q = new THREE.Quaternion(), e = new THREE.Euler();
  const api = {
    root, APEX, WINCH,
    /** pontos de mão do operador do cabrestante (para posicionar o operário) */
    handPt: V(3.1, 1.0, -0.6),
    /**
     * raise 0..1 (0 = deitado, 1 = de pé) · anvilY: altura do topo da composição (m acima do chão)
     * lift: altura do martelo acima da cabeça de bater (0..0.75) · drum: giro do tambor (rad) · showTools: martelo/corda/cabrestante
     * hold: martelo erguido e preso no topo (ensaio rotativo)
     */
    set(o) {
      const k = o.raise;
      const th = -(1 - k) * (PI / 2 - 0.1);
      aPivot.rotation.x = th;
      aPivot.updateMatrixWorld(true); root.updateMatrixWorld(true);
      // ápice no espaço local do root
      const ap = APEX.clone().sub(V(0, 0.08, PIV_Z)).applyAxisAngle(V(1, 0, 0), th).add(V(0, 0.08, PIV_Z));
      const dz = Math.sqrt(Math.max(0.01, REAR * REAR - ap.y * ap.y));
      const foot = V(0, 0, ap.z - dz);
      K.setSpan(rear, foot.clone().add(V(0, 0.05, 0)), ap.clone().add(V(0, -0.15, -0.1)));
      rearFoot.position.set(foot.x, 0.04, foot.z);
      const tools = o.showTools ?? (k > 0.999);
      anvil.visible = hammer.visible = ropeA.visible = ropeB.visible = ropeC.visible = tools && o.anvilY != null;
      winch.visible = o.showWinch ?? tools;
      if (!anvil.visible) return;
      anvil.position.set(0, o.anvilY, AZ); anvil.visible = !o.noAnvil;
      const hy = o.anvilY + 0.2 + (o.hold ? 1.5 : o.lift);
      hammer.position.set(0, hy, AZ);
      // corda: do olhal do martelo à roldana (lado esquerdo), roldana → tambor, tambor → mão
      const pTop = V(-RP, APEX.y + 0.44, 0), pOut = V(RP * 0.8, APEX.y + 0.44 - 0.08, 0);
      K.setSpan(ropeA, V(0, hy + 0.62, AZ), V(-0.02, APEX.y + 0.3, 0));
      winch.updateMatrixWorld(true);
      const drumW = drum.getWorldPosition(V(0, 0, 0)); root.worldToLocal(drumW);
      K.setSpan(ropeB, pOut, drumW.clone().add(V(0, 0.1, 0)));
      K.setSpan(ropeC, drumW.clone().add(V(0.05, -0.08, 0.05)), o.hand ?? api.handPt);
      pulley.rotation.z = -(hy) / RP;
      drum.rotation.z = o.drum ?? 0;
      void pTop; void tmp; void q; void e;
    }
  };
  L.shadows(root);
  ropeA.castShadow = ropeB.castShadow = ropeC.castShadow = false;
  return api;
}
