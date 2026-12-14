// Cocô estilizado (dono: agente banheiro). O ícone que todo mundo reconhece: espiral de 3 gomos que afina até uma
// ponta curvada, marrom com variação (mais escuro nos vincos), brilho úmido suave. SEM rosto.
//   makePoop(L, { size = 1, seed = 1, color, sheen = 1 }) → THREE.Group
//   ~0,12 m de altura e ~0,13 m de largura com size 1; origem no CENTRO do volume (gira bem quando flutua).
//   Uma malha só (1 draw call). Geometria e materiais são cacheados por seed/cor: pode criar dezenas.
//   g.userData.radius = raio aproximado (m) para colisões/enquadramento.

const GEO = new Map(), MAT = new Map();

function poopGeometry(L, seed) {
  // Superfície de revolução com SULCO EM HÉLICE: o raio depende de uma coordenada helicoidal h = y − passo·θ/2π,
  // então os gomos formam uma espiral contínua (sem emenda) e afinam com a altura; no alto, a ponta se curva.
  const { THREE } = L;
  const rd = L.rng(seed * 7919 + 13);
  const Yt = 0.118 + rd() * 0.008, pitch = 0.033 + rd() * 0.003, Rb = 0.064 + rd() * 0.004;
  const tipDir = rd() * Math.PI * 2, tipBend = 0.014 + rd() * 0.008, wob = rd() * 10;
  const NA = 44, NY = 130;
  const pos = [], col = [], idx = [];
  const cDark = new THREE.Color('#26130a'), cMid = new THREE.Color('#43230f'), cHi = new THREE.Color('#6a3e1d'), c = new THREE.Color();
  const taper = (y) => {
    const k = y / Yt;
    let r = Rb * Math.pow(Math.max(0, 1 - k), 0.62) * (1 + 0.1 * (1 - k));
    r *= Math.pow(Math.sin(Math.min(1, y / 0.022) * Math.PI / 2), 0.55);   // base arredondada (fecha em y = 0)
    return r;
  };
  for (let i = 0; i <= NY; i++) {
    const y = (i / NY) * Yt;
    const tip = L.sstep(0.62, 1, y / Yt);
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * Math.PI * 2;
      const h = (y - pitch * a / (Math.PI * 2)) / pitch, f = h - Math.floor(h);
      const lobe = Math.pow(Math.sin(Math.PI * f), 0.7);        // perfil circular de cada gomo
      const groove = (1 - tip) * 0.34;
      let r = taper(y) * (1 - groove + groove * lobe) * (1 + 0.035 * Math.sin(a * 3 + y * 90 + wob));
      const bx = Math.cos(tipDir) * tipBend * tip * tip, bz = Math.sin(tipDir) * tipBend * tip * tip;
      pos.push(Math.cos(a) * r + bx, y + (i === NY ? 0.004 : 0), Math.sin(a) * r + bz);
      const crease = (1 - Math.sin(Math.PI * f)) * (1 - tip * 0.7), n = 0.5 + 0.5 * Math.sin(a * 5 + y * 160 + wob) * Math.sin(y * 70 - a * 2);
      c.copy(cMid).lerp(cHi, L.clamp01(lobe - 0.75) * 1.6 * 0.5 + n * 0.2).lerp(cDark, Math.pow(crease, 0.8) * 0.7);
      if (y < 0.006) c.lerp(cDark, 0.5);
      col.push(c.r, c.g, c.b);
    }
  }
  const row = NA + 1;
  for (let i = 0; i < NY; i++) for (let j = 0; j < NA; j++) {
    const a = i * row + j, b = a + 1, cc = a + row, d = cc + 1;
    idx.push(a, b, cc, b, d, cc);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g = L.BGU.mergeVertices(g, 1e-5); g.computeVertexNormals();
  g.computeBoundingBox(); const ctr = new THREE.Vector3(); g.boundingBox.getCenter(ctr); g.translate(-ctr.x, -ctr.y, -ctr.z);
  g.computeBoundingSphere();
  return g;
}

export function makePoop(L, { size = 1, seed = 1, color = '#ffffff', sheen = 1 } = {}) {
  const { THREE } = L;
  const s = (seed % 5) + 1;                    // 5 formatos diferentes bastam
  if (!GEO.has(s)) GEO.set(s, poopGeometry(L, s));
  const key = color + '|' + sheen;
  if (!MAT.has(key)) {
    const m = new THREE.MeshPhysicalMaterial({ color, vertexColors: true, roughness: 0.5, metalness: 0, clearcoat: 0.4 * sheen, clearcoatRoughness: 0.35, sheen: 0 });
    MAT.set(key, m);
  }
  const g = new THREE.Group();
  const m = new THREE.Mesh(GEO.get(s), MAT.get(key)); m.castShadow = true; m.receiveShadow = true;
  g.add(m); g.scale.setScalar(size);
  g.userData.radius = 0.07 * size; g.userData.mesh = m;
  return g;
}
