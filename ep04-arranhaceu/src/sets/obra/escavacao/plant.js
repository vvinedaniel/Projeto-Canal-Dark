// CENTRAL DE FLUIDO ESTABILIZANTE (dono: escavação) em Lo.SITE.slurryPlant, ao longo do tapume esquerdo.
// Três módulos sobre skids (transportados por caminhão poliguindaste):
//   U1 silo de bentonita/polímero (pernas, cone, escada com guarda-corpo, rosca transportadora até o misturador)
//   U2 tanques de mistura e armazenamento (contêiner aberto com nervuras, agitadores, funil misturador, bomba)
//   U3 desarenador (tanque inferior, peneira vibratória sobre molas, 2 hidrociclones com coletor, bomba, monte de areia)
// Mangotes: alimentação e retorno até a borda da cava (shared.slurryHose / shared.slurryReturn) e, durante a parede
// diafragma, até a vala do painel herói.
export function makePlant(ctx, K) {
  const { L, THREE } = ctx, { MAT, bake, rod } = K;
  const PI = Math.PI, PX = -28.75;
  const root = new THREE.Group(); root.name = 'slurryPlant';
  const units = [];

  function skid(g, len, w = 2.3) {
    [-w / 2 + 0.12, w / 2 - 0.12].forEach((x) => g.add(L.box(0.2, 0.28, len, MAT.dark, x, 0.14, 0)));
    for (let i = 0; i <= Math.round(len / 1.2); i++) g.add(L.box(w, 0.16, 0.14, MAT.dark, 0, 0.2, -len / 2 + 0.1 + i * ((len - 0.2) / Math.round(len / 1.2))));
    [-len / 2, len / 2].forEach((z) => g.add(L.torus(0.16, 0.045, MAT.iron, 0, 0.45, z - Math.sign(z) * 0.05)));   // olhais do gancho
  }
  /* ---------- U1 silo ---------- */
  {
    const len = 4.6, g = new THREE.Group(); skid(g, len);
    const silo = new THREE.Group();
    [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]].forEach(([x, z]) => silo.add(L.box(0.16, 2.6, 0.16, MAT.grey, x, 1.6, z)));
    [[-0.8, 0, 0], [0.8, 0, 0]].forEach(([x]) => silo.add(L.box(0.08, 0.08, 1.6, MAT.grey, x, 1.0, 0)));
    silo.add(L.lathe([[0.22, 1.3], [0.3, 1.35], [1.12, 2.6], [1.12, 5.9], [0.9, 6.25], [0.25, 6.4], [0.001, 6.42]], MAT.white, 28));
    for (let i = 0; i < 4; i++) silo.add(L.torus(1.13, 0.035, MAT.grey, 0, 3.0 + i * 0.85, 0).rotateX(PI / 2));
    silo.add(L.torus(1.0, 0.03, MAT.hazard, 0, 7.1, 0).rotateX(PI / 2));
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * PI; silo.add(L.box(0.04, 0.75, 0.04, MAT.hazard, Math.cos(a) * 1.0, 6.75, Math.sin(a) * 1.0)); }
    // escada com gaiola
    [-0.22, 0.22].forEach((z) => silo.add(L.box(0.05, 4.4, 0.05, MAT.grey, 1.25, 4.6, z)));
    for (let y = 2.6; y < 6.8; y += 0.35) silo.add(L.box(0.04, 0.04, 0.44, MAT.grey, 1.25, y, 0));
    for (let y = 4.4; y < 7; y += 0.8) silo.add(L.torus(0.38, 0.025, MAT.hazard, 1.42, y, 0).rotateX(PI / 2));
    silo.add(L.box(0.3, 0.3, 0.3, MAT.dark, 0, 1.15, 0));             // válvula rotativa
    g.add(silo);
    // rosca transportadora até o funil do U2
    g.add(rod([0, 1.0, 0.2], [0, 2.95, 4.3], 0.16, MAT.grey, 12));
    g.add(L.box(0.5, 0.4, 0.5, MAT.blue, 0, 2.95, 4.35));
    const r = bake(g); r.position.set(PX, 0, -17.6); root.add(r);
    units.push({ id: 'U1', root: r, len, home: new THREE.Vector3(PX, 0, -17.6) });
  }
  /* ---------- U2 tanques ---------- */
  const agit = [];
  {
    const len = 6.2, g = new THREE.Group(); skid(g, len, 2.4);
    g.add(L.box(2.4, 0.1, len, MAT.blue, 0, 0.33, 0));
    [-1.2, 1.2].forEach((x) => { g.add(L.box(0.06, 2.2, len, MAT.blue, x, 1.45, 0)); for (let i = 0; i < 12; i++) g.add(L.box(0.1, 2.2, 0.12, MAT.blue, x + Math.sign(x) * 0.05, 1.45, -len / 2 + 0.3 + i * ((len - 0.6) / 11))); });
    [-len / 2, len / 2].forEach((z) => g.add(L.box(2.46, 2.2, 0.08, MAT.blue, 0, 1.45, z)));
    g.add(L.box(0.06, 2.1, 2.3, MAT.blue, 0, 1.45, 0.4));            // divisória (2 compartimentos)
    g.add(L.box(2.3, 0.04, len - 0.1, MAT.slurry, 0, 2.25, 0));      // superfície do fluido
    // passarela com guarda-corpo ao longo do lado de fora
    g.add(L.box(0.7, 0.06, len, MAT.galv, 1.55, 2.58, 0));
    for (let i = 0; i <= 5; i++) g.add(L.box(0.04, 1.0, 0.04, MAT.hazard, 1.88, 3.08, -len / 2 + 0.1 + i * (len - 0.2) / 5));
    g.add(L.box(0.04, 0.04, len, MAT.hazard, 1.88, 3.56, 0), L.box(0.04, 0.04, len, MAT.hazard, 1.88, 3.1, 0));
    for (let y = 0.5; y < 2.6; y += 0.35) g.add(L.box(0.04, 0.04, 0.44, MAT.grey, 1.9, y, len / 2 - 0.4));
    // vigas dos agitadores + motorredutores
    [-1.6, 1.6].forEach((z) => { g.add(L.box(2.5, 0.2, 0.25, MAT.dark, 0, 2.62, z)); g.add(L.cyl(0.22, 0.22, 0.5, MAT.green, 0, 3.0, z, 14)); g.add(L.box(0.38, 0.3, 0.38, MAT.dark, 0, 2.78, z)); });
    // funil misturador (venturi) na ponta
    { const f = L.lathe([[0.08, 0], [0.08, 0.3], [0.5, 0.95], [0.52, 1.0]], MAT.steel, 16); f.position.set(-0.3, 2.65, -len / 2 + 0.6); g.add(f); }
    g.add(rod([-0.3, 2.65, -len / 2 + 0.6], [-0.3, 1.6, -len / 2 - 0.2], 0.08, MAT.steel, 8));
    // bomba centrífuga no lado da cava
    g.add(L.box(1.4, 0.15, 0.8, MAT.dark, 1.75, 0.3, len / 2 - 1.2));
    g.add(L.cyl(0.26, 0.26, 0.7, MAT.green, 1.55, 0.7, len / 2 - 1.2, 14).rotateX(PI / 2));
    g.add(L.cyl(0.32, 0.32, 0.25, MAT.blue, 2.0, 0.7, len / 2 - 1.2, 16).rotateZ(PI / 2));
    g.add(rod([2.15, 0.7, len / 2 - 1.2], [2.15, 1.1, len / 2 - 1.2], 0.09, MAT.steel, 8));
    const r = bake(g); r.position.set(PX, 0, -11.8); root.add(r);
    // pás dos agitadores (giram; vistas por cima)
    [-1.6, 1.6].forEach((z) => { const a = L.box(1.6, 0.05, 0.14, MAT.steel, 0, 2.3, 0, { cast: false }); const p = new THREE.Group(); p.position.set(0, 0, z); p.add(a); r.add(p); agit.push(p); });
    units.push({ id: 'U2', root: r, len, home: new THREE.Vector3(PX, 0, -11.8) });
  }
  /* ---------- U3 desarenador ---------- */
  let screen = null;
  {
    const len = 5.2, g = new THREE.Group(); skid(g, len);
    g.add(L.box(2.3, 1.3, 4.9, MAT.orange, 0, 0.95, 0));
    for (let i = 0; i < 8; i++) g.add(L.box(2.36, 1.1, 0.08, MAT.orange, 0, 0.95, -2.3 + i * 0.66));
    // estrutura e hidrociclones
    [[-0.9, -1.8], [0.9, -1.8], [-0.9, 0.2], [0.9, 0.2]].forEach(([x, z]) => g.add(L.box(0.12, 2.6, 0.12, MAT.dark, x, 2.9, z)));
    g.add(L.box(2.0, 0.12, 2.2, MAT.dark, 0, 4.2, -0.8));
    [-0.45, 0.45].forEach((x) => { { const c = L.lathe([[0.04, 0], [0.32, 1.1], [0.32, 1.5], [0.2, 1.62]], MAT.grey, 16); c.position.set(x, 3.15, -0.8); g.add(c); } g.add(L.cyl(0.07, 0.07, 0.5, MAT.steel, x, 4.9, -0.8, 8)); });
    g.add(rod([-0.7, 4.65, -0.8], [0.7, 4.65, -0.8], 0.12, MAT.steel, 10));
    g.add(rod([0.7, 4.65, -0.8], [1.2, 4.65, -0.8], 0.12, MAT.steel, 10), rod([1.2, 4.65, -0.8], [1.2, 1.0, -0.8], 0.12, MAT.steel, 10));
    // calha de descarga de areia
    g.add(rod([0, 1.75, 2.3], [0, 0.9, 3.2], 0.18, MAT.grey, 8));
    // bomba
    g.add(L.cyl(0.24, 0.24, 0.65, MAT.green, 1.55, 0.7, -1.8, 14).rotateX(PI / 2));
    g.add(L.cyl(0.3, 0.3, 0.22, MAT.orange, 1.55, 0.7, -2.25, 16).rotateX(PI / 2));
    const r = bake(g); r.position.set(PX, 0, -5.7); root.add(r);
    // peneira vibratória sobre molas
    const sg = new THREE.Group();
    sg.add(L.box(1.9, 0.08, 2.5, MAT.steel, 0, 0, 0));
    [-0.95, 0.95].forEach((x) => sg.add(L.box(0.08, 0.4, 2.5, MAT.orange, x, 0.15, 0)));
    for (let i = 0; i < 9; i++) sg.add(L.box(1.85, 0.03, 0.03, MAT.dark, 0, 0.05, -1.2 + i * 0.3));
    sg.add(L.cyl(0.16, 0.16, 0.5, MAT.dark, 0, 0.45, -0.8, 12).rotateZ(PI / 2), L.cyl(0.16, 0.16, 0.5, MAT.dark, 0, 0.45, 0.4, 12).rotateZ(PI / 2));
    screen = bake(sg); screen.position.set(0, 1.85, 1.1); screen.rotation.x = -0.09; r.add(screen);
    [[-0.85, 0.0], [0.85, 0.0], [-0.85, 2.2], [0.85, 2.2]].forEach(([x, z]) => r.add(L.cyl(0.09, 0.09, 0.28, MAT.steel, x, 1.68, z, 8)));
    units.push({ id: 'U3', root: r, len, home: new THREE.Vector3(PX, 0, -5.7) });
  }
  units.forEach((u) => L.shadows(u.root));
  // monte de areia retirado pelo desarenador
  const sand = L.lathe([[1.4, 0], [1.1, 0.35], [0.5, 0.78], [0.001, 0.9]], ctx.Mt.soil('#c9a46c'), 16); sand.position.set(PX, 0, -1.9); root.add(sand);

  /* ---------- mangotes ---------- */
  const hoseP = { x: -18.75, y: 0.32, z: -2.0 }, retP = { x: -18.75, y: 0.32, z: -0.8 };
  const mkHose = (pts, r, m) => { const h = L.tube(pts, r, m, 80, 8); h.castShadow = true; root.add(h); return h; };
  const supply = mkHose([[-27.0, 0.75, -9.8], [-26.2, 0.15, -9.2], [-23.5, 0.12, -6.0], [-21.2, 0.12, -3.0], [-20.2, 0.14, -2.2], [-19.6, 0.5, -2.0], [hoseP.x, hoseP.y, hoseP.z]], 0.11, MAT.hose);
  const ret = mkHose([[-27.1, 0.7, -7.5], [-26.0, 0.15, -6.0], [-23.0, 0.12, -2.4], [-20.4, 0.14, -0.9], [-19.6, 0.5, -0.8], [retP.x, retP.y, retP.z]], 0.11, MAT.hoseOr);
  const heroHose = mkHose([[-27.0, 0.75, -9.8], [-26.6, 0.12, -8.6], [-26.5, 0.12, 6.0], [-26.0, 0.12, 8.8], [-23.0, 0.12, 9.1], [-20.6, 0.12, 9.4], [-20.35, 0.14, 10.8], [-20.1, 0.45, 11.4], [-19.6, 0.4, 11.5], [-19.4, 0.1, 11.6]], 0.1, MAT.hose);
  // conectores de engate rápido nas pontas (para o módulo estacas emendar)
  const cp = L.cyl(0.15, 0.15, 0.3, MAT.steel, hoseP.x, hoseP.y, hoseP.z, 10); cp.rotation.z = PI / 2; root.add(cp);
  const cr = L.cyl(0.15, 0.15, 0.3, MAT.steel, retP.x, retP.y, retP.z, 10); cr.rotation.z = PI / 2; root.add(cr);

  return {
    root, units, sand, hoseP, retP, supply, ret, heroHose, conns: [cp, cr],
    animate(t, on) { agit.forEach((p, i) => { p.rotation.y = on ? t * (3 + i) : 0; }); if (screen) screen.position.y = 1.85 + (on ? 0.02 * Math.sin(t * 47) : 0); }
  };
}
