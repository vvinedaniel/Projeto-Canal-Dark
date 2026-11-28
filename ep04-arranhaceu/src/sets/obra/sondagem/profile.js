// sondagem/profile.js — PERFIL DE RESISTÊNCIA do furo 1 desenhado sobre a face de corte, à direita do furo:
// uma barra horizontal por metro (como o NSPT de um boletim de sondagem), comprimento = resistência relativa
// (Lo.SPT.profile, NÃO monotônico), cores por camada, SEM números. Fundo escuro translúcido e eixo claro para ler
// como um gráfico didático limpo. As barras crescem de cima para baixo (S.sond.profile) e recolhem quando a
// sondagem sai (S.build.sondGone).
export function makeProfile(ctx, K, M, HX) {
  const { L, THREE, Lo } = ctx, ZF = Lo.ZF;
  const N = Math.round(-Lo.SPT.holes[0].rotary);        // 56 barras (1 por metro)
  const X0 = HX + 0.75, LMAX = 8.6, BH = 0.66;
  const P = Lo.SPT.profile;
  const val = (y) => {                                   // interpolação linear do perfil em y (negativo)
    if (y >= P[0][0]) return P[0][1];
    for (let i = 0; i < P.length - 1; i++) { const [ya, va] = P[i], [yb, vb] = P[i + 1]; if (y <= ya && y >= yb) return va + (vb - va) * (y - ya) / (yb - ya); }
    return P[P.length - 1][1];
  };
  const root = new THREE.Group(); ctx.scene.add(root);
  // painel de fundo (vidro escuro) e eixo vertical
  const panel = L.box(LMAX + 1.1, N + 1.0, 0.02, M.panel, X0 + (LMAX + 1.1) / 2 - 0.45, -(N + 1.0) / 2 + 0.2, ZF + 0.06);
  panel.renderOrder = 3; root.add(panel);
  const axis = L.box(0.07, N + 0.6, 0.05, M.axis, X0 - 0.06, -(N + 0.6) / 2 + 0.1, ZF + 0.1); root.add(axis);
  // marcas de escala sem números (a cada 5 m), traço curto no eixo
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.05, 0.04), M.axis, Math.floor(N / 5));
  { const m = new THREE.Matrix4(); for (let i = 0; i < ticks.count; i++) { m.makeTranslation(X0 - 0.2, -(i + 1) * 5, ZF + 0.1); ticks.setMatrixAt(i, m); } }
  root.add(ticks);
  // barras
  const bg = new THREE.BoxGeometry(1, BH, 0.08); bg.translate(0.5, 0, 0);
  const bars = new THREE.InstancedMesh(bg, M.bar, N); bars.renderOrder = 4;
  const lens = [], c = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const y = -(i + 1) + 0.5;                            // centro do metro i
    lens.push(val(-(i + 1)) * LMAX);
    c.set(Lo.layerAt(y).color); c.offsetHSL(0, 0.18, 0.1); bars.setColorAt(i, c);
  }
  root.add(bars);
  [panel, axis, ticks, bars].forEach((m) => { m.castShadow = false; m.receiveShadow = false; });
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  return {
    root, X0, LMAX, val,
    set(k, gone) {
      const a = k * (1 - gone);
      root.visible = a > 0.002;
      if (!root.visible) return;
      M.panel.opacity = 0.62 * Math.min(1, k * 4) * (1 - gone);
      axis.scale.y = Math.min(1, k * 1.6) * (1 - gone) + 1e-3; axis.position.y = -(N + 0.6) / 2 * axis.scale.y + 0.1;
      const front = k * (N + 10);                         // frente de crescimento descendo
      for (let i = 0; i < N; i++) {
        const g = Math.min(1, Math.max(0, (front - i) / 10)), e = (1 - Math.pow(1 - g, 3)) * (1 - gone);
        p.set(X0, -(i + 1) + 0.5, ZF + 0.12); s.set(Math.max(1e-3, lens[i] * e), e > 0 ? 1 : 1e-3, 1);
        m4.compose(p, q, s); bars.setMatrixAt(i, m4);
      }
      bars.instanceMatrix.needsUpdate = true;
      ticks.visible = k > 0.1 && gone < 0.5;
    }
  };
}
