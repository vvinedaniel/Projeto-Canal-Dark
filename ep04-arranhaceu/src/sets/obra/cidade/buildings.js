// Prédios das quadras (Lo.CITY.blocks): residenciais com varandas, escritórios de vidro (refletem a cidade/céu),
// mistos com lojas no térreo (toldos, letreiros sem texto) e prédios antigos baixos. Telhados técnicos: casa de máquinas,
// caixa-d'água de concreto ou tanques azuis, condensadoras, antenas, para-raios. Todos ≤ 18 pavimentos (bem abaixo da torre).
// Estático: mesclado por material; janelas instanciadas (vidro reflexivo + caixilho + luz acesa com S.build.lights).
export function buildBuildings(ctx, K, specsExtra = []) {
  const { L, THREE, Lo } = ctx, { TM, G, Merge, M, shade } = K;
  const root = new THREE.Group(); root.name = 'predios';
  const body = new Merge(), metal = new Merge(), paint = new Merge(), curtain = new Merge(), dark = new Merge();
  const wins = [], lits = [];                     // { m: Matrix4 } janelas e luzes acesas
  const HW = 0.17;
  const FACES = { '+x': [1, 0], '-x': [-1, 0], '+z': [0, 1], '-z': [0, -1] };
  const winM = (x, y, z, ry, w, h, off = 0.03) => TM(x + Math.sin(ry) * off, y, z + Math.cos(ry) * off, 0, ry, 0, w, h, 1);

  /** percorre as 4 fachadas: cb(face, nx, nz, len, cx, cz, ry, tx, tz) */
  function faces(b, cb) {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, d = b.z1 - b.z0;
    for (const [k, [nx, nz]] of Object.entries(FACES)) {
      const len = nx ? d : w, fx = cx + nx * w / 2, fz = cz + nz * d / 2, ry = Math.atan2(nx, nz);
      cb(k, nx, nz, len, fx, fz, ry, nz ? 1 : 0, nx ? 1 : 0);
    }
  }
  const at = (fx, fz, tx, tz, u) => [fx + tx * u, fz + tz * u];

  /* ---------- telhado técnico ---------- */
  function roof(b, top, rd, o = {}) {
    const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, d = b.z1 - b.z0;
    body.add(G.box(w - 0.3, 0.06, d - 0.3), '#6b6a66', TM(cx, top + 0.03, cz));                               // manta
    const ph = 1.0, col = o.parapet ?? '#cfc8bc';                                                              // platibanda
    body.add(G.box(w + 0.1, ph, 0.22), col, TM(cx, top + ph / 2, b.z0 + 0.06)).add(G.box(w + 0.1, ph, 0.22), col, TM(cx, top + ph / 2, b.z1 - 0.06));
    body.add(G.box(0.22, ph, d), col, TM(b.x0 + 0.06, top + ph / 2, cz)).add(G.box(0.22, ph, d), col, TM(b.x1 - 0.06, top + ph / 2, cz));
    metal.add(G.box(w + 0.16, 0.05, 0.3), '#9aa0a6', TM(cx, top + ph + 0.02, b.z1 - 0.06));                   // rufo
    if (o.tanks === 'blue') {                                                                                    // tanques de polietileno
      const n = Math.max(1, Math.min(3, Math.floor(w / 4)));
      body.add(G.box(n * 2.4 + 0.6, 0.5, 2.8), '#b9b2a6', TM(cx, top + 0.25, cz));
      for (let i = 0; i < n; i++) { const x = cx + (i - (n - 1) / 2) * 2.4; paint.add(G.cyl(0.95, 1.05, 1.4, 16), '#2f6fb0', TM(x, top + 1.2, cz)); paint.add(G.cyl(0.55, 0.95, 0.3, 16), '#2f6fb0', TM(x, top + 2.05, cz)); metal.add(G.cyl(0.04, 0.04, 2.2, 5), '#8a8f96', TM(x + 0.9, top + 1.0, cz + 0.9)); }
    } else if (o.machine !== false) {                                                                            // casa de máquinas + reservatório elevado
      const mx = cx + (rd() - 0.5) * w * 0.2, mz = cz + (rd() - 0.5) * d * 0.2, mw = Math.min(6, w * 0.4), md = Math.min(5, d * 0.35);
      body.add(G.box(mw, 3.0, md), shade(col, 0.95), TM(mx, top + 1.5, mz));
      body.add(G.box(mw + 0.8, 2.4, md + 0.6), shade(col, 0.88), TM(mx, top + 4.4, mz));                        // caixa-d'água de concreto
      body.add(G.box(mw + 1.0, 0.18, md + 0.8), '#c4bdb1', TM(mx, top + 5.7, mz));
      dark.add(G.box(0.9, 2.0, 0.05), '#3c3f42', TM(mx - mw / 4, top + 1.0, mz + md / 2 + 0.03));              // porta
      metal.add(G.cyl(0.03, 0.03, 4.5, 5), '#b9c0c7', TM(mx + mw / 2, top + 8.0, mz));                         // para-raios
      if (rd() < 0.8) { metal.add(G.cyl(0.05, 0.07, 7, 6), '#9aa0a6', TM(mx - mw / 2 + 0.3, top + 9.2, mz - md / 2 + 0.3)); metal.add(G.cyl(0.6, 0.6, 0.06, 12), '#d0d4d8', TM(mx - mw / 2 + 0.3, top + 11.5, mz - md / 2 + 0.3, 1.2, 0, 0)); }
    }
    // condensadoras e exaustores
    const n = 2 + Math.floor(rd() * 4);
    for (let i = 0; i < n; i++) {
      const x = L.lerp(b.x0 + 1.2, b.x1 - 1.2, rd()), z = L.lerp(b.z0 + 1.2, b.z1 - 1.2, rd());
      if (rd() < 0.6) { metal.add(G.box(1.0, 0.8, 0.45), '#d6d8d6', TM(x, top + 0.45, z)); dark.add(G.cyl(0.3, 0.3, 0.02, 12), '#2a2d30', TM(x, top + 0.45, z + 0.235, Math.PI / 2, 0, 0)); }
      else metal.add(G.cyl(0.35, 0.4, 0.7, 10), '#a9aeb3', TM(x, top + 0.4, z));
    }
    if (rd() < 0.5) metal.add(G.cyl(0.04, 0.06, 6, 5), '#8a8f96', TM(b.x0 + 1, top + 3, b.z0 + 1));
  }

  /* ---------- tipos ---------- */
  function residential(b, rd) {
    const nf = b.floors, g = 3.6, fh = 2.9, col = b.col, top = g + (nf - 1) * fh, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, d = b.z1 - b.z0;
    body.add(G.box(w, top, d), col, TM(cx, top / 2 + HW, cz));
    body.add(G.box(w + 0.06, g, d + 0.06), shade(col, 0.78), TM(cx, g / 2 + HW, cz));                          // térreo em revestimento escuro
    for (let i = 1; i < nf; i++) body.add(G.box(w + 0.14, 0.2, d + 0.14), '#e4e0d8', TM(cx, g + (i - 1) * fh + HW, cz));   // faixas das lajes
    const bay = 2.6 + rd() * 0.6;
    faces(b, (k, nx, nz, len, fx, fz, ry, tx, tz) => {
      const nb = Math.max(2, Math.floor(len / bay)), step = len / nb, isFront = k === b.front, balc = isFront || k === b.front2;
      for (let i = 1; i < nf; i++) {
        const y0 = g + (i - 1) * fh + HW;
        for (let j = 0; j < nb; j++) {
          const u = -len / 2 + (j + 0.5) * step, [x, z] = at(fx, fz, tx, tz, u), door = balc && j % 2 === 0;
          const wh = door ? 2.2 : 1.35, ww = door ? Math.min(2.2, step * 0.7) : Math.min(1.6, step * 0.55), wy = y0 + (door ? 1.15 : 1.6);
          wins.push(winM(x, wy, z, ry, ww, wh));
          if (rd() < (b.lit ?? 0.45)) lits.push({ m: winM(x, wy, z, ry, ww * 0.94, wh * 0.92, 0.045), c: rd() });
          if (door) {   // varanda: laje em balanço + guarda-corpo de vidro com corrimão
            const bw = step * 0.86, bd = 1.25, [bx, bz] = [x + nx * bd / 2, z + nz * bd / 2];
            body.add(G.box(nz ? bw : bd, 0.16, nz ? bd : bw), '#e8e4dc', TM(bx, y0 + 0.02, bz));
            curtain.add(G.box(nz ? bw : 0.03, 1.0, nz ? 0.03 : bw), '#7f98a6', TM(x + nx * bd, y0 + 0.6, z + nz * bd));
            metal.add(G.box(nz ? bw : 0.06, 0.05, nz ? 0.06 : bw), '#c9ced4', TM(x + nx * bd, y0 + 1.12, z + nz * bd));
          } else if (rd() < 0.18) metal.add(G.box(nz ? 0.8 : 0.45, 0.5, nz ? 0.45 : 0.8), '#e0e1de', TM(x + nx * 0.25 + tx * 1.1, y0 + 0.5, z + nz * 0.25 + tz * 1.1));   // ar-condicionado
        }
      }
      if (isFront) {   // portaria: vidro, marquise, porta
        const [x, z] = at(fx, fz, tx, tz, 0);
        curtain.add(G.box(nz ? Math.min(6, len * 0.4) : 0.06, 2.6, nz ? 0.06 : Math.min(6, len * 0.4)), '#7f98a6', TM(x + nx * 0.03, HW + 1.4, z + nz * 0.03));
        body.add(G.box(nz ? 7 : 2.4, 0.25, nz ? 2.4 : 7), '#efebe3', TM(x + nx * 1.2, HW + 3.1, z + nz * 1.2));
        metal.add(G.box(nz ? 0.1 : 0.1, 3.0, 0.1), '#8a8f96', TM(x + nx * 2.3 + tx * 3.3, HW + 1.5, z + nz * 2.3 + tz * 3.3));
        metal.add(G.box(0.1, 3.0, 0.1), '#8a8f96', TM(x + nx * 2.3 - tx * 3.3, HW + 1.5, z + nz * 2.3 - tz * 3.3));
        lits.push({ m: winM(x, HW + 1.4, z, ry, Math.min(6, len * 0.4) * 0.95, 2.4, 0.07), c: 0.1, always: true });
      } else if (rd() < 0.6) { const [x, z] = at(fx, fz, tx, tz, len * 0.25); dark.add(G.box(nz ? 3 : 0.05, 2.4, nz ? 0.05 : 3), '#4a4f55', TM(x + nx * 0.03, HW + 1.2, z + nz * 0.03)); }   // portão de garagem
    });
    roof(b, top + HW, rd, {});
  }
  function office(b, rd) {
    const nf = b.floors, g = 4.5, fh = 3.4, top = g + (nf - 1) * fh, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, d = b.z1 - b.z0;
    curtain.add(G.box(w, top - g, d), '#6c8796', TM(cx, g + (top - g) / 2 + HW, cz));
    body.add(G.box(w - 1.6, g, d - 1.6), '#cfc9bd', TM(cx, g / 2 + HW, cz));                                // térreo recuado
    curtain.add(G.box(w - 1.5, g - 0.6, d - 1.5), '#6c8796', TM(cx, (g - 0.6) / 2 + HW + 0.05, cz));
    for (const [x, z] of [[b.x0 + 0.4, b.z0 + 0.4], [b.x1 - 0.4, b.z0 + 0.4], [b.x0 + 0.4, b.z1 - 0.4], [b.x1 - 0.4, b.z1 - 0.4]]) body.add(G.box(0.8, g, 0.8), '#d8d2c6', TM(x, g / 2 + HW, z));
    body.add(G.box(w + 0.1, 0.6, d + 0.1), '#d8d2c6', TM(cx, g - 0.3 + HW, cz));
    const band = b.band ?? '#2e3338';
    for (let i = 0; i < nf; i++) metal.add(G.box(w + 0.08, 0.55, d + 0.08), band, TM(cx, g + i * fh - 0.1 + HW, cz));   // peitoris opacos
    faces(b, (k, nx, nz, len, fx, fz, ry, tx, tz) => {
      const nm = Math.round(len / 1.5);
      for (let j = 0; j <= nm; j++) { const [x, z] = at(fx, fz, tx, tz, -len / 2 + j * len / nm); metal.add(G.box(nz ? 0.07 : 0.12, top - g, nz ? 0.12 : 0.07), '#9aa3aa', TM(x, g + (top - g) / 2 + HW, z)); }
      for (let i = 1; i < nf; i++) {   // luzes por andar, em trechos
        const y = g + (i - 1) * fh + HW + 1.75, segs = Math.max(1, Math.floor(len / 6));
        for (let s = 0; s < segs; s++) if (rd() < (b.lit ?? 0.55)) { const u = -len / 2 + (s + 0.5) * len / segs, [x, z] = at(fx, fz, tx, tz, u); lits.push({ m: winM(x, y, z, ry, len / segs - 0.4, 2.4, 0.02), c: 0.6 + rd() * 0.4 }); }
      }
      if (k === b.front) { const [x, z] = at(fx, fz, tx, tz, 0); body.add(G.box(nz ? 8 : 3, 0.3, nz ? 3 : 8), '#e8e4dc', TM(x + nx * 0.8, HW + 3.4, z + nz * 0.8)); lits.push({ m: winM(x - nx * 0.75, HW + 1.9, z - nz * 0.75, ry, Math.min(len - 3, 10), 3.2, 0.02), c: 0.9, always: true }); }
    });
    // coroamento metálico e casa de máquinas com venezianas
    metal.add(G.box(w + 0.2, 1.4, d + 0.2), '#3f454c', TM(cx, top + 0.7 + HW, cz));
    const pw = w * 0.5, pd = d * 0.45;
    metal.add(G.box(pw, 3.2, pd), '#7c838a', TM(cx, top + 1.6 + HW, cz));
    for (let i = 0; i < 6; i++) dark.add(G.box(pw + 0.04, 0.08, pd + 0.04), '#3a3f45', TM(cx, top + 0.6 + i * 0.45 + HW, cz));
    metal.add(G.cyl(0.03, 0.03, 5, 5), '#b9c0c7', TM(cx + pw / 2 - 0.3, top + 5.5 + HW, cz));
    for (let i = 0; i < 3; i++) metal.add(G.box(1.6, 1.0, 1.6), '#c9ced4', TM(cx - pw / 2 + 1 + i * 2, top + 3.7 + HW, cz + pd / 2 - 1));
  }
  function mixed(b, rd, old = false) {
    const nf = b.floors, g = 4.0, fh = 3.0, col = b.col, top = g + (nf - 1) * fh, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, w = b.x1 - b.x0, d = b.z1 - b.z0;
    body.add(G.box(w, top, d), col, TM(cx, top / 2 + HW, cz));
    body.add(G.box(w + 0.2, 0.35, d + 0.2), shade(col, 0.85), TM(cx, g + HW, cz));                              // cornija sobre as lojas
    if (old) for (let i = 1; i < nf; i++) body.add(G.box(w + 0.1, 0.12, d + 0.1), shade(col, 0.9), TM(cx, g + i * fh - 0.1 + HW, cz));
    const AW = ['#c8333a', '#2f7d4a', '#2f6aa6', '#e09a1c', '#7a4fa0', '#1e6f6a', '#b5651d'];
    faces(b, (k, nx, nz, len, fx, fz, ry, tx, tz) => {
      const street = k === b.front || k === b.front2;
      const nb = Math.max(1, Math.floor(len / 3.2)), step = len / nb;
      for (let i = 1; i < nf; i++) for (let j = 0; j < nb; j++) {
        const [x, z] = at(fx, fz, tx, tz, -len / 2 + (j + 0.5) * step), y = g + (i - 1) * fh + HW + 1.55;
        wins.push(winM(x, y, z, ry, old ? 1.1 : 1.5, old ? 1.5 : 1.3));
        if (old) { body.add(G.box(nz ? 1.4 : 0.12, 0.1, nz ? 0.12 : 1.4), '#e9e3d6', TM(x + nx * 0.06, y - 0.82, z + nz * 0.06)); [-1, 1].forEach((s) => paint.add(G.box(nz ? 0.5 : 0.05, 1.55, nz ? 0.05 : 0.5), b.shut ?? '#4f7a5c', TM(x + nx * 0.06 + tx * s * 0.85, y, z + nz * 0.06 + tz * s * 0.85))); }
        if (rd() < (b.lit ?? 0.4)) lits.push({ m: winM(x, y, z, ry, (old ? 1.1 : 1.5) * 0.92, (old ? 1.5 : 1.3) * 0.92, 0.045), c: rd() });
        if (!old && rd() < 0.25) metal.add(G.box(nz ? 0.8 : 0.45, 0.5, nz ? 0.45 : 0.8), '#e0e1de', TM(x + nx * 0.25 + tx * 1.2, y - 0.6, z + nz * 0.25 + tz * 1.2));
      }
      if (street) {   // lojas: vitrine, toldo, faixa de letreiro (sem texto), porta de enrolar
        const ns = Math.max(1, Math.floor(len / 6)), ss = len / ns;
        for (let s = 0; s < ns; s++) {
          const [x, z] = at(fx, fz, tx, tz, -len / 2 + (s + 0.5) * ss), c = AW[Math.floor(rd() * AW.length)], sw = ss - 0.8;
          if (rd() < 0.8) { curtain.add(G.box(nz ? sw : 0.06, 2.6, nz ? 0.06 : sw), '#6f8a99', TM(x + nx * 0.03, HW + 1.45, z + nz * 0.03)); lits.push({ m: winM(x, HW + 1.45, z, ry, sw * 0.96, 2.5, 0.07), c: 0.15, always: true }); }
          else dark.add(G.box(nz ? sw : 0.06, 2.8, nz ? 0.06 : sw), '#7d8287', TM(x + nx * 0.03, HW + 1.5, z + nz * 0.03));
          paint.add(G.box(nz ? sw : 0.12, 0.65, nz ? 0.12 : sw), rd() < 0.5 ? c : '#e9e4da', TM(x + nx * 0.08, HW + 3.35, z + nz * 0.08));
          for (let q = 0; q < 3; q++) paint.add(G.box(nz ? sw * (0.2 + rd() * 0.4) : 0.04, 0.12, nz ? 0.04 : sw * (0.2 + rd() * 0.4)), '#f4f1ea', TM(x + nx * 0.15 + tx * (rd() - 0.5) * sw * 0.4, HW + 3.25 + q * 0.13 - 0.1, z + nz * 0.15 + tz * (rd() - 0.5) * sw * 0.4));
          paint.add(G.box(nz ? sw : 1.3, 0.08, nz ? 1.3 : sw), c, TM(x + nx * 0.7, HW + 2.85, z + nz * 0.7, nz ? nz * 0.28 : 0, 0, nx ? -nx * 0.28 : 0));
        }
      } else if (rd() < 0.5) { const [x, z] = at(fx, fz, tx, tz, 0); dark.add(G.box(nz ? 2.6 : 0.05, 2.6, nz ? 0.05 : 2.6), '#55595e', TM(x + nx * 0.03, HW + 1.3, z + nz * 0.03)); }
    });
    roof(b, top + HW, rd, { tanks: nf <= 6 ? 'blue' : undefined, parapet: shade(col, 1.05) });
  }

  /* ---------- quadras (posições fixas; fronts = fachadas para a rua) ---------- */
  const SPECS = [
    // quadra A (esquerda, frente): o prédio da simulação (Lo.DEMO) fica na face — módulo demo
    { id: 'A1', x0: -68, x1: -57, z0: -28, z1: -17, floors: 12, type: 'res', col: '#d9cbb2', front: '-z', front2: '+x' },
    { id: 'A2', x0: -55, x1: -47, z0: -28, z1: -19, floors: 4, type: 'mixed', col: '#e3c9a6', front: '+x', front2: '-z' },
    { id: 'A3', x0: -68, x1: -47, z0: -14.5, z1: -1.5, floors: 7, type: 'office', front: '+x', band: '#3a4046' },
    // quadra B (direita, frente)
    { id: 'B1', x0: 47, x1: 58, z0: 1, z1: 12.5, floors: 5, type: 'mixed', col: '#c9d2d6', front: '-x', front2: '+z' },
    { id: 'B2', x0: 60, x1: 69, z0: -2, z1: 12.5, floors: 14, type: 'res', col: '#e6dccb', front: '+z', front2: '-x' },
    { id: 'B3', x0: 47, x1: 57, z0: -28, z1: -3.5, floors: 10, type: 'office', front: '-x', band: '#283038' },
    { id: 'B4', x0: 59, x1: 69, z0: -28, z1: -5, floors: 3, type: 'old', col: '#c98f6a', front: '-z', shut: '#5a6f8a' },
    // quadra C (fundo esquerda)
    { id: 'C1', x0: -68, x1: -58, z0: -78, z1: -63, floors: 16, type: 'res', col: '#b9a68e', front: '+z', front2: '+x' },
    { id: 'C2', x0: -56, x1: -47, z0: -78, z1: -64, floors: 8, type: 'res', col: '#a9b7a8', front: '+x', front2: '+z' },
    { id: 'C3', x0: -68, x1: -47, z0: -60, z1: -47, floors: 3, type: 'mixed', col: '#e8dcc0', front: '+z', front2: '+x' },
    // quadra D (fundo, atrás do lote: aparece atrás da torre nas vistas de frente)
    { id: 'D1', x0: -29, x1: -18, z0: -60, z1: -47, floors: 10, type: 'res', col: '#d8b8a0', front: '+z', front2: '-x' },
    { id: 'D2', x0: -15, x1: -3, z0: -62, z1: -47, floors: 18, type: 'office', front: '+z', band: '#2e3338' },
    { id: 'D3', x0: -1, x1: 11, z0: -58, z1: -47, floors: 5, type: 'mixed', col: '#d6c3a5', front: '+z' },
    { id: 'D4', x0: 14, x1: 29, z0: -62, z1: -47, floors: 12, type: 'res', col: '#c9d2d6', front: '+z', front2: '+x' },
    { id: 'D5', x0: -29, x1: -9, z0: -78, z1: -64, floors: 6, type: 'old', col: '#b98b72', front: '-x', shut: '#6b4a2e' },
    { id: 'D6', x0: -6, x1: 11, z0: -78, z1: -65, floors: 14, type: 'office', front: '+z', band: '#394048' },
    { id: 'D7', x0: 14, x1: 29, z0: -78, z1: -66, floors: 4, type: 'mixed', col: '#e1d6bf', front: '+x' },
    // quadra E (fundo direita)
    { id: 'E1', x0: 47, x1: 57, z0: -78, z1: -47, floors: 9, type: 'res', col: '#d0c4ae', front: '-x', front2: '+z' },
    { id: 'E2', x0: 59, x1: 69, z0: -78, z1: -61, floors: 17, type: 'office', front: '-z', band: '#2a3036' },
    { id: 'E3', x0: 59, x1: 69, z0: -58, z1: -47, floors: 2, type: 'mixed', col: '#f0d9b5', front: '+z' },
    ...specsExtra
  ];
  SPECS.forEach((b, i) => {
    const rd = L.rng(100 + i * 13);
    if (b.type === 'res') residential(b, rd); else if (b.type === 'office') office(b, rd); else mixed(b, rd, b.type === 'old');
  });
  // jardins/recuos: gramados e arbustos entre os prédios e as calçadas
  const grass = new Merge(), treeSpots = [];
  [[-46.8, -45.2, -17, -15.5], [45.2, 46.8, -3, 0.5], [45.2, 46.8, -45, -2]].forEach(() => {});
  SPECS.forEach((b, i) => { const rd = L.rng(500 + i); const [nx, nz] = FACES[b.front]; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    for (let k = 0; k < 2; k++) { const u = (k ? 0.35 : -0.35) * (nz ? b.x1 - b.x0 : b.z1 - b.z0); const x = nz ? cx + u : (nx > 0 ? b.x1 + 0.9 : b.x0 - 0.9), z = nz ? (nz > 0 ? b.z1 + 0.9 : b.z0 - 0.9) : cz + u;
      if (Math.abs(x) > 69.5 || z < -79.5 || z > 15) continue; grass.add(G.box(nz ? 3.2 : 1.2, 0.06, nz ? 1.2 : 3.2), '#5d7a3a', TM(x, HW + 0.03, z));
      for (let q = 0; q < 3; q++) { const s = 0.35 + rd() * 0.3; grass.add(G.ico(1, 1), ['#3f6b2f', '#4f7d38', '#5a7a32'][q], TM(x + (nz ? (q - 1) * 0.9 : 0), HW + s * 0.7, z + (nx ? (q - 1) * 0.9 : 0), 0, rd() * 3, 0, s, s * 0.85, s)); }
    }
    if (rd() < 0.6) treeSpots.push({ x: b.x0 - 0.9 > -70 ? b.x0 - 1.2 : b.x1 + 1.2, z: (b.z0 + b.z1) / 2 + (rd() - 0.5) * 4, s: 0.8 + rd() * 0.3 });
  });
  const add = (m) => { if (m) root.add(m); return m; };
  add(body.mesh(M.wall)); add(metal.mesh(M.metal)); add(paint.mesh(M.paint)); add(dark.mesh(M.dark)); add(grass.mesh(ctx.Mt.grass('#ffffff', { m: { vertexColors: true } }), { cast: false }));
  const cm = add(curtain.mesh(M.glass)); if (cm) cm.castShadow = true;

  /* ---------- janelas instanciadas ---------- */
  const glassGeo = new THREE.PlaneGeometry(1, 1);
  const glassIM = new THREE.InstancedMesh(glassGeo, M.glassWin, wins.length);
  const tint = new THREE.Color(), rdw = L.rng(77);
  wins.forEach((m, i) => { glassIM.setMatrixAt(i, m); glassIM.setColorAt(i, tint.setHSL(0.55 + rdw() * 0.05, 0.1, 0.55 + rdw() * 0.35)); });
  glassIM.castShadow = false; glassIM.receiveShadow = true; root.add(glassIM);
  // caixilho (alumínio) + peitoril: 1 geometria unitária escalada por janela
  const fr = new Merge(), FC = '#d9dbd8', t = 0.055;
  fr.add(G.box(1 + 2 * t, t, 0.06), FC, TM(0, 0.5 + t / 2, 0.01)).add(G.box(1 + 2 * t, t, 0.06), FC, TM(0, -0.5 - t / 2, 0.01));
  fr.add(G.box(t, 1, 0.06), FC, TM(-0.5 - t / 2, 0, 0.01)).add(G.box(t, 1, 0.06), FC, TM(0.5 + t / 2, 0, 0.01)).add(G.box(t * 0.6, 1, 0.04), FC, TM(0, 0, 0.01));
  fr.add(G.box(1.25, 0.06, 0.16), '#e6e2da', TM(0, -0.55, 0.06));
  const frameIM = new THREE.InstancedMesh(fr.geometry(), M.metal, wins.length);
  wins.forEach((m, i) => frameIM.setMatrixAt(i, m));
  frameIM.castShadow = false; frameIM.receiveShadow = true; root.add(frameIM);
  // luzes acesas (entardecer): quadros emissivos na frente do vidro
  const litIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), lits.length);
  const LC = [new THREE.Color('#ffc978'), new THREE.Color('#ffe0ad'), new THREE.Color('#fff2d8'), new THREE.Color('#d6e6ff')];
  lits.forEach((l, i) => { litIM.setMatrixAt(i, l.m); litIM.setColorAt(i, LC[Math.min(3, Math.floor(l.c * 4))].clone().multiplyScalar(0.75 + 0.35 * ((i * 37) % 7) / 7)); });
  litIM.castShadow = litIM.receiveShadow = false; litIM.renderOrder = 4; root.add(litIM);
  return {
    root, specs: SPECS, treeSpots, count: { windows: wins.length, lits: lits.length },
    update(t, S) { const li = S.build.lights; litIM.visible = li > 0.01; litIM.material.opacity = 0.92 * li; }
  };
}
