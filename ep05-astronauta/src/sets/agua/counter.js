// Painel "98%" (PH13): tela flutuante sobre o rack com o número grande, barra enchendo até 98% e a fonte.
// Sem contagem progressiva (só o número 98 pode aparecer na tela — docs/CIENCIA.md).
export function buildCounter(L, K, root, T) {
  const { THREE } = L, W = 1024, H = 600;
  const g = new THREE.Group(); g.position.set(0.15, 3.55, 0.45); g.rotation.x = -0.04; root.add(g);
  const PW = 2.4, PHh = PW * H / W;
  const frame = L.rbox(PW + 0.08, PHh + 0.08, 0.05, 0.03, L.metal('#9aa6b1', { roughness: 0.35 }), 0, 0, -0.03); g.add(frame);
  const back = L.rbox(PW + 0.02, PHh + 0.02, 0.06, 0.02, L.mat('#1a232c', { roughness: 0.6 }), 0, 0, -0.05); g.add(back);
  const tex = K.canvasTex(W, H, () => {}), ctx = tex.userData.ctx;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(PW, PHh), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true }));
  scr.position.z = 0.002; g.add(scr);
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  let last = '';
  function draw(numK, barK, subK) {
    const key = numK.toFixed(3) + barK.toFixed(3) + subK.toFixed(2); if (key === last) return; last = key;
    const c = ctx; c.clearRect(0, 0, W, H);
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0e2433'); gr.addColorStop(1, '#081520'); c.fillStyle = gr; rr(0, 0, W, H, 26); c.fill();
    c.strokeStyle = 'rgba(98,203,242,.55)'; c.lineWidth = 6; rr(8, 8, W - 16, H - 16, 22); c.stroke();
    // número
    if (numK > 0.001) {
      const s = 0.55 + 0.45 * L.ease.back(Math.min(1, numK));
      c.save(); c.translate(W / 2, 222); c.scale(s, s); c.globalAlpha = Math.min(1, numK * 1.5);
      c.font = '900 270px "Montserrat", Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.lineWidth = 16; c.strokeStyle = '#05101a'; c.strokeText('98%', 0, 0);
      c.fillStyle = '#ffffff'; c.fillText('98%', 0, 0); c.restore();
    }
    // barra (gota à esquerda)
    const bx = 150, by = 380, bw = 800, bh = 50;
    c.globalAlpha = 1; c.fillStyle = '#1c3446'; rr(bx, by, bw, bh, 27); c.fill();
    if (barK > 0.002) { const fw = Math.max(bh, bw * 0.98 * barK); const g2 = c.createLinearGradient(bx, 0, bx + bw, 0); g2.addColorStop(0, '#1d8fd0'); g2.addColorStop(1, '#6fe0ff'); c.fillStyle = g2; rr(bx, by, fw, bh, 27); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; rr(bx + 10, by + 8, fw - 20, 12, 6); c.fill(); }
    c.fillStyle = '#62cbf2'; c.beginPath(); c.moveTo(92, by - 6); c.bezierCurveTo(70, by + 24, 58, by + 40, 92, by + 64); c.bezierCurveTo(126, by + 40, 114, by + 24, 92, by - 6); c.fill();
    // texto e fonte
    c.globalAlpha = subK; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 54px "Montserrat", Arial, sans-serif'; c.fillStyle = '#cfe9f5'; c.fillText('da água é recuperada', W / 2, 480);
    c.font = '700 48px "Montserrat", Arial, sans-serif'; c.fillStyle = '#9fc3d6'; c.fillText('Fonte: NASA, 2023', W / 2, 548);
    c.globalAlpha = 1;
    tex.needsUpdate = true;
  }
  draw(0, 0, 0);
  return {
    group: g,
    update(t) {
      const a = L.sstep(T.a13 - 0.05, T.a13 + 0.4, t);
      g.visible = a > 0.001; if (!g.visible) return;
      const out = 1 - L.sstep(T.b13 - 0.2, T.b13 + 0.05, t); const s = (0.4 + 0.6 * L.ease.back(a)) * Math.max(0.001, out); g.scale.setScalar(s); g.visible = out > 0.002;
      g.position.y = 3.55 + 0.02 * Math.sin(t * 1.4);
      draw(L.clamp01((t - (T.n98 - 0.05)) / 0.35), L.ease.out(L.prog(t, T.n98 - 0.1, T.n98 + 1.4)), L.sstep(T.n98 + 0.6, T.n98 + 1.0, t));
    }
  };
}
