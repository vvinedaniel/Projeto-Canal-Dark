// Texturas de detalhe do solo (ladrilháveis, geradas uma vez em canvas): grão de areia/silte, pedregulhos com volume,
// raízes do aterro. Adaptado do Ep. 03 (mundo/terreno/soil.js) — tudo procedural.
import * as L from '../../../lib.js';
const { THREE, TAU } = L;

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function wrapDraw(W, H, x, y, r, f) { for (const dx of [0, -W, W]) for (const dy of [0, -H, H]) { if (x + dx < -r || x + dx > W + r || y + dy < -r || y + dy > H + r) continue; f(x + dx, y + dy); } }
function tex(c, o = {}) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.colorSpace = o.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace; return t;
}
function grainTex() {
  const N = 1024, [c, g] = canvas(N, N), rd = L.rng(311);
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 3200; i++) { const v = 100 + rd() * 56, r = 10 + rd() * 40; g.fillStyle = `rgba(${v},${v},${v},.18)`; wrapDraw(N, N, rd() * N, rd() * N, r, (x, y) => { g.beginPath(); g.ellipse(x, y, r, r * (0.35 + rd() * 0.4), rd() * 0.6 - 0.3, 0, TAU); g.fill(); }); }
  for (let i = 0; i < 42000; i++) { const lt = rd() < 0.5, s = 0.8 + rd() * 2.6, x = rd() * N, y = rd() * N; g.fillStyle = lt ? `rgba(235,235,235,${0.18 + rd() * 0.3})` : `rgba(20,20,20,${0.16 + rd() * 0.3})`; g.fillRect(x, y, s, s * (0.5 + rd() * 0.6)); }
  return tex(c, { srgb: false });
}
function stonesTex(N, n, rMin, rMax, seed, warm) {
  const [c, g] = canvas(N, N), rd = L.rng(seed);
  const list = [];
  for (let i = 0; i < n; i++) list.push({ x: rd() * N, y: rd() * N, r: rMin + Math.pow(rd(), 2.2) * (rMax - rMin), e: 0.5 + rd() * 0.4, a: rd() * 3.1, v: rd(), w: rd() });
  list.sort((a, b) => a.y - b.y);
  for (const s of list) wrapDraw(N, N, s.x, s.y, s.r * 2, (x, y) => {
    g.save(); g.translate(x, y); g.rotate(s.a * 0.35 - 0.5);
    g.fillStyle = 'rgba(15,8,3,.38)'; g.beginPath(); g.ellipse(s.r * 0.18, s.r * 0.22, s.r * 1.12, s.r * s.e * 1.18, 0, 0, TAU); g.fill();
    const base = warm ? [[150, 128, 104], [178, 160, 136], [122, 116, 108], [196, 184, 160], [140, 102, 70]][Math.floor(s.w * 5)] : [[132, 130, 126], [160, 154, 144], [110, 108, 104], [176, 166, 150], [126, 110, 92]][Math.floor(s.w * 5)];
    const k = 0.8 + s.v * 0.4, col = (m) => `rgb(${Math.round(base[0] * k * m)},${Math.round(base[1] * k * m)},${Math.round(base[2] * k * m)})`;
    const gr = g.createRadialGradient(-s.r * 0.35, -s.r * 0.35 * s.e, s.r * 0.08, 0, 0, s.r * 1.05);
    gr.addColorStop(0, col(1.28)); gr.addColorStop(0.55, col(1.0)); gr.addColorStop(1, col(0.62));
    g.fillStyle = gr; g.beginPath();
    for (let j = 0; j <= 14; j++) { const a = (j / 14) * TAU, rr = s.r * (1 + 0.1 * Math.sin(a * 3 + s.v * 9) + 0.06 * Math.sin(a * 5 + s.w * 7)); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * s.e; j ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(30,20,12,.45)'; g.lineWidth = Math.max(0.6, s.r * 0.07); g.stroke();
    if (s.r > 6) { g.strokeStyle = 'rgba(255,250,240,.25)'; g.lineWidth = Math.max(0.5, s.r * 0.05); g.beginPath(); g.ellipse(-s.r * 0.2, -s.r * 0.25 * s.e, s.r * 0.45, s.r * 0.25 * s.e, 0, 3.6, 5.4); g.stroke(); }
    g.restore();
  });
  return tex(c);
}
function rootsTex() { // u = horizontal, v = profundidade (topo em v = 1)
  const W = 2048, H = 512, [c, g] = canvas(W, H), rd = L.rng(517);
  const root = (x, y, ang, w, len, dark, depth) => {
    g.strokeStyle = dark ? `rgba(48,30,16,${0.55 + rd() * 0.3})` : `rgba(206,176,128,${0.35 + rd() * 0.3})`; g.lineCap = 'round';
    let px = x, py = y;
    for (let i = 0; i < len; i++) {
      ang += (rd() - 0.5) * 0.5; ang = Math.min(Math.PI * 0.92, Math.max(Math.PI * 0.08, ang));
      const nx = px + Math.cos(ang) * 9, ny = py + Math.sin(ang) * 9;
      g.lineWidth = Math.max(0.6, w * (1 - i / len)); wrapDraw(W, 1e9, px, 0, 20, (ox) => { g.beginPath(); g.moveTo(ox, py); g.lineTo(ox + (nx - px), ny); g.stroke(); });
      px = nx; py = ny;
      if (depth < 2 && rd() < 0.07) root(px, py, ang + (rd() < 0.5 ? -0.8 : 0.8), w * 0.55, Math.floor(len * 0.5), dark, depth + 1);
      if (py > H) break;
    }
  };
  for (let i = 0; i < 70; i++) root(rd() * W, 0, Math.PI / 2 + (rd() - 0.5) * 0.6, 2.5 + rd() * 4.5, 18 + Math.floor(rd() * 40), rd() < 0.75, 0);
  for (let i = 0; i < 160; i++) root(rd() * W, rd() * 40, Math.PI / 2 + (rd() - 0.5) * 1.2, 0.9 + rd() * 1.4, 4 + Math.floor(rd() * 10), rd() < 0.6, 2);
  const t = tex(c); t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = true; return t;
}
let _T = null;
export function soilTextures() { if (!_T) _T = { grain: grainTex(), pebA: stonesTex(2048, 2600, 2.5, 10, 41, true), pebB: stonesTex(2048, 210, 6, 30, 73, false), roots: rootsTex() }; return _T; }
