// sondagem/hole.js — furo 1 em MEIA SEÇÃO na face de corte (x = −24, z = ZF): parede do furo com as cores das
// camadas, revestimento no topo, composição de hastes rosqueadas (luvas a cada metro), amostrador padrão bipartido
// (meia casca com sapata cortante e cabeça) com o solo dentro, e no trecho rotativo o barrilete com coroa diamantada
// e o testemunho de rocha. Diâmetros exagerados para ler no celular (furo Ø 0,7 m, amostrador Ø 0,32 m).
export function makeHole(ctx, K, M, HX) {
  const { L, THREE, Lo } = ctx, PI = Math.PI, ZF = Lo.ZF;
  const R = 0.35, DEPTH = -Lo.SPT.holes[0].depth, AX = ZF - 0.07;   // eixo da composição um pouco atrás da face
  const root = new THREE.Group(); root.position.set(HX, 0, 0);

  /* ---- parede do furo (meia casca, lado de trás), cores das camadas, revelada de cima para baixo ---- */
  const STEP = 0.25, ROWS = Math.round(DEPTH / STEP), RAD = 12;
  // grade própria em ordem de LINHAS (de cima para baixo) para revelar a parede com setDrawRange
  const wallG = new THREE.BufferGeometry();
  {
    const pos = [], nor = [], col = [], idx = [], c = new THREE.Color();
    for (let j = 0; j <= ROWS; j++) {
      const y = -j * STEP, ly = Lo.layerAt(Math.min(-0.01, y + (j === 0 ? -0.01 : 0.001)));
      c.set(ly.color).multiplyScalar(0.85);
      for (let i = 0; i <= RAD; i++) {
        const th = PI / 2 + PI * i / RAD, sx = Math.sin(th), cz = Math.cos(th);
        const jit = 1 + 0.06 * Math.sin(j * 1.7 + i * 2.3) * Math.sin(j * 0.31);     // parede irregular
        pos.push(R * sx * jit, y, R * cz * jit); nor.push(-sx, 0, -cz);
        const sh = 0.8 + 0.2 * Math.abs(sx);                                             // fundo do furo mais escuro
        col.push(c.r * sh, c.g * sh, c.b * sh);
      }
    }
    for (let j = 0; j < ROWS; j++) for (let i = 0; i < RAD; i++) {
      const a = j * (RAD + 1) + i, b = a + 1, d = a + RAD + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    wallG.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    wallG.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    wallG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    wallG.setIndex(idx);
  }
  const wall = new THREE.Mesh(wallG, M.holeWall); wall.position.z = ZF; wall.receiveShadow = true; root.add(wall);
  const IDX_ROW = RAD * 6;
  // fundo do furo (meio disco) e lábios da face (faixa escura fina na borda do corte, dá leitura de "buraco")
  const botG = new THREE.CircleGeometry(R, 12, 0, PI); botG.rotateX(-PI / 2);
  const bottom = new THREE.Mesh(botG, M.holeBot); bottom.position.z = ZF; root.add(bottom);
  const lipG = new THREE.BoxGeometry(0.025, 1, 0.03); lipG.translate(0, -0.5, 0);
  const lips = [-1, 1].map((sx) => { const m = new THREE.Mesh(lipG, M.lip); m.position.set(sx * (R + 0.02), 0, ZF + 0.01); root.add(m); return m; });

  /* ---- revestimento (tubo de aço no topo do furo), meia seção com as faces cortadas ---- */
  // revestimento: corpo de altura unitária (escala = até onde o furo chegou, máx. 4 m) + colar no topo
  const CAS_TOP = 0.35, CAS_MAX = 4.0;
  const casing = new THREE.Group(); casing.position.set(0, CAS_TOP, ZF); root.add(casing);
  const casBody = new THREE.Group(); casing.add(casBody);
  {
    const g = new THREE.Group();
    const sh = L.lathe([[0.3, 0], [0.345, 0], [0.345, -1], [0.3, -1], [0.3, 0]], M.casing, 16, PI / 2, PI);
    sh.material.side = THREE.DoubleSide; g.add(sh);
    [-1, 1].forEach((sx) => g.add(L.box(0.045, 1, 0.01, M.casingCut, sx * 0.3225, -0.5, 0)));
    casBody.add(K.bake(g));
    const c = K.bake(new THREE.Group().add(L.lathe([[0.345, -0.08], [0.42, -0.08], [0.42, 0], [0.345, 0]], M.casing, 16, PI / 2, PI)));
    casing.add(c);
  }

  /* ---- composição de hastes (cilindro unitário escalado) + luvas a cada metro ---- */
  const rods = L.cyl(0.06, 0.06, 1, M.rod, 0, 0, AX, 12); root.add(rods);
  const NL = 72, lg = new THREE.CylinderGeometry(0.085, 0.085, 0.13, 6);
  const luvas = new THREE.InstancedMesh(lg, M.rodDark, NL); luvas.position.z = AX; root.add(luvas);
  // marcas de giz a cada 15 cm no trecho de cima (3 marcas do ensaio)
  const chalk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.063, 0.063, 0.025, 12), M.chalk, 3); chalk.position.z = AX; root.add(chalk);

  /* ---- amostrador bipartido: cabeça + corpo (meia casca) + sapata, solo dentro ---- */
  const SAMP_L = 0.95, RS = 0.16;
  const sampler = new THREE.Group(); root.add(sampler);
  {
    const g = new THREE.Group();
    const body = L.lathe([[RS - 0.035, 0.18], [RS, 0.18], [RS, SAMP_L - 0.12], [RS - 0.035, SAMP_L - 0.12]], M.sampler, 16, PI / 2, PI); g.add(body);
    const shoe = L.lathe([[RS - 0.035, 0], [RS - 0.012, 0], [RS, 0.04], [RS, 0.18], [RS - 0.035, 0.18]], M.rodDark, 16, PI / 2, PI); g.add(shoe);
    const head = L.lathe([[0.04, SAMP_L - 0.12], [RS, SAMP_L - 0.12], [RS, SAMP_L - 0.02], [0.07, SAMP_L + 0.06], [0.04, SAMP_L + 0.06]], M.rodDark, 16, PI / 2, PI); g.add(head);
    [-1, 1].forEach((sx) => g.add(L.box(0.035, SAMP_L - 0.12, 0.01, M.casingCut, sx * (RS - 0.0175), (SAMP_L - 0.12) / 2, 0)));   // face cortada da parede
    g.add(L.box(0.012, SAMP_L - 0.3, 0.012, M.dark, RS, 0.5, -0.02));          // junta do tubo bipartido
    g.children.forEach((m) => { if (m.material) m.material.side = THREE.DoubleSide; });
    sampler.add(K.bake(g));
  }
  const coreSoilG = new THREE.CylinderGeometry(RS - 0.04, RS - 0.04, 1, 12, 1, false, PI / 2, PI); coreSoilG.translate(0, 0.5, 0);
  const soilIn = new THREE.Mesh(coreSoilG, M.sampleSoil); soilIn.position.y = 0.02; sampler.add(soilIn);
  sampler.position.z = AX;

  /* ---- ensaio rotativo: barrilete (meia casca) com coroa diamantada e testemunho de rocha ---- */
  const BAR_L = 1.6, RB = 0.17;
  const barrel = new THREE.Group(); root.add(barrel); barrel.position.z = AX;
  {
    const g = new THREE.Group();
    const b = L.lathe([[RB - 0.03, 0.08], [RB, 0.08], [RB, BAR_L], [RB - 0.03, BAR_L]], M.barrel, 16, PI / 2, PI); b.material.side = THREE.DoubleSide; g.add(b);
    const crown = L.lathe([[RB - 0.035, 0], [RB + 0.01, 0], [RB + 0.01, 0.09], [RB - 0.035, 0.09]], M.crown, 16, PI / 2, PI); g.add(crown);
    [-1, 1].forEach((sx) => g.add(L.box(0.03, BAR_L - 0.08, 0.01, M.casingCut, sx * (RB - 0.015), (BAR_L + 0.08) / 2, 0)));
    g.add(L.lathe([[0.05, BAR_L], [RB, BAR_L], [0.07, BAR_L + 0.18], [0.05, BAR_L + 0.18]], M.rodDark, 16, PI / 2, PI));
    barrel.add(K.bake(g));
  }
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.035, 0.03, 0.035), M.diamond, 7);
  { const m4 = new THREE.Matrix4(); for (let i = 0; i < 7; i++) { const a = PI / 2 + (i + 0.5) * PI / 7; m4.makeTranslation((RB - 0.012) * Math.sin(a), -0.012, (RB - 0.012) * Math.cos(a)); teeth.setMatrixAt(i, m4); } }
  barrel.add(teeth);
  const coreG = new THREE.CylinderGeometry(RB - 0.05, RB - 0.05, 1, 14, 1, false, PI / 2, PI); coreG.translate(0, 0.5, 0);
  const core = new THREE.Mesh(coreG, M.rockCore); core.position.y = 0.1; barrel.add(core);
  // fraturas no testemunho (discos escuros finos)
  const frac = new THREE.InstancedMesh(new THREE.CylinderGeometry(RB - 0.045, RB - 0.045, 0.02, 14, 1, false, PI / 2, PI), M.dark, 3); barrel.add(frac);
  // trecho já perfurado em rocha abaixo do topo da rocha: o furo continua (mesma parede, cores da rocha)

  L.shadows(root, false, true);
  [rods, luvas, sampler, barrel].forEach((o) => L.shadows(o, true, true));

  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(1, 1, 1), p4 = new THREE.Vector3();
  const cSoil = new THREE.Color();
  return {
    root, R, AX, SAMP_L,
    /**
     * o = { depth (m, positivo, até onde o furo chegou), anvilY (topo da composição), mode: 'spt'|'rot'|'pull',
     *       rotDrill (m perfurados na rocha), spin (rad), pullTop (m: quanto a composição já subiu), show }
     */
    set(o) {
      root.visible = o.show;
      if (!o.show) return;
      const d = Math.max(0.02, o.depth);
      // parede: linhas de 0,25 m até a profundidade
      const rows = Math.min(ROWS, Math.ceil(d / STEP));
      wallG.setDrawRange(0, rows * IDX_ROW);
      bottom.position.y = -d; bottom.visible = o.mode !== 'pull' || true;
      lips.forEach((m) => { m.scale.y = d; });
      casBody.scale.y = CAS_TOP + Math.min(CAS_MAX, d);
      // ferramenta no fundo
      const isRot = o.mode === 'rot';
      const lift = o.pullTop ?? 0;                     // retirada da composição (sobe)
      const toolBot = -d + lift;
      sampler.visible = !isRot && o.tool !== false; barrel.visible = isRot && o.tool !== false;
      const toolTop = toolBot + (isRot ? BAR_L + 0.18 : SAMP_L + 0.06);
      if (sampler.visible) {
        sampler.position.y = toolBot;
        const ly = Lo.layerAt(Math.min(-0.2, -d + 0.4)); cSoil.set(ly.color); M.sampleSoil.color.copy(cSoil);
        const fill = Math.min(SAMP_L - 0.2, 0.25 + 0.7 * (o.fillK ?? 0.6)); soilIn.scale.y = fill;
      }
      if (barrel.visible) {
        barrel.position.y = toolBot; barrel.rotation.y = 0;
        const cl = Math.min(BAR_L - 0.12, Math.max(0.02, o.rotDrill ?? 0));
        core.scale.y = cl;
        let n = 0; [0.35, 0.82, 1.21].forEach((h) => { if (h < cl) { m4.makeTranslation(0, 0.1 + h, 0); frac.setMatrixAt(n++, m4); } });
        frac.count = n; frac.instanceMatrix.needsUpdate = true;
        teeth.rotation.y = 0;
      }
      // hastes do topo da ferramenta até a cabeça de bater
      const top = o.anvilY, len = Math.max(0.01, top - toolTop);
      rods.visible = o.tool !== false; rods.position.y = toolTop + len / 2; rods.scale.y = len;
      // luvas a cada metro, contadas a partir da ferramenta
      let n = 0;
      q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.spin ?? 0);
      for (let k = 1; k < NL + 1 && n < NL; k++) { const y = toolTop + k * 1.0; if (y > top - 0.15) break; p4.set(0, y, 0); m4.compose(p4, q4, s4); luvas.setMatrixAt(n++, m4); }
      luvas.count = rods.visible ? n : 0; luvas.instanceMatrix.needsUpdate = true;
      // giz: 3 marcas de 15 cm acima da boca do revestimento, na haste do topo
      let c = 0; if (rods.visible && o.mode === 'spt') for (let k = 0; k < 3; k++) { const y = 0.42 + k * 0.15 + ((top - 0.75) % 1 + 1) % 1 * 0; if (y < top - 0.2) { m4.makeTranslation(0, y, 0); chalk.setMatrixAt(c++, m4); } }
      chalk.count = c; chalk.instanceMatrix.needsUpdate = true;
    }
  };
}
