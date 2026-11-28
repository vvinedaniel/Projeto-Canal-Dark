// Ep. 04 — a maquete única: do lote vazio ao arranha-céu pronto, com a fundação em corte.
// Integra os módulos (cada um dono de uma parte do mundo), o céu de fim de tarde, a câmera (um trilho só), o reflexo
// da cidade no vidro (capturado uma vez), os rótulos, as passagens de tempo e os selos didáticos.
// Contrato de módulo: export function create(ctx) -> { update(t, S, cam) }   (veja docs/MODULOS.md)
import * as Lo from './obra/layout.js';
import * as St from './obra/state.js';
import * as Mt from './obra/materials.js';
import { CAM, LABELS } from './obra/direction.js';

export const MODULES = ['terreno', 'cidade', 'sondagem', 'escavacao', 'estacas', 'radier', 'torre', 'fachada'];

/** céu de estúdio ao entardecer: azul-petróleo escuro em cima, faixa âmbar no horizonte; acompanha a câmera */
function sky(THREE) {
  const R = 520, geo = new THREE.SphereGeometry(R, 48, 24), pa = geo.attributes.position, cols = [];
  const top = new THREE.Color('#163450'), mid = new THREE.Color('#4a78a0'), hor = new THREE.Color('#f2a466'), low = new THREE.Color('#3a434e');
  const sunD = new THREE.Vector3(0.62, 0.16, 0.77).normalize(), v = new THREE.Vector3();
  for (let i = 0; i < pa.count; i++) {
    v.set(pa.getX(i), pa.getY(i), pa.getZ(i)).normalize();
    const h = v.y, c = new THREE.Color();
    if (h > 0.02) c.copy(hor).lerp(mid, Math.min(1, Math.pow((h - 0.02) / 0.35, 0.7))).lerp(top, Math.max(0, Math.min(1, (h - 0.3) / 0.6)));
    else c.copy(hor).lerp(low, Math.min(1, (0.02 - h) / 0.25));
    const g = Math.pow(Math.max(0, v.dot(sunD)), 10); c.lerp(new THREE.Color('#ffc27a'), g * 0.7);   // brilho em volta do sol
    cols.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.renderOrder = -10; m.frustumCulled = false;
  return m;
}

export async function createAsync(L, { PH, renderer }) {
  const { THREE } = L;
  const scene = new THREE.Scene();
  // luz de fim de tarde: sol baixo e quente, contraluz fria; sombras longas da torre sobre a cidade
  const rig = L.studio(scene, { bg: '#0d1b26', backdrop: false, fogNear: 420, fogFar: 1100, size: 80, shadowMap: 4096,
    sunDir: [0.62, 0.42, 0.66], sunColor: 0xffc08a, sun: 3.1, hemi: 0.75, skyLight: 0xb9d2ec, groundLight: 0x4a3a30, rimColor: 0x86b8ff, rim: 0.7, softness: 2.5 });
  scene.fog.color.set('#2a3440');
  const dome = sky(THREE); scene.add(dome);
  const settle = new THREE.Group(); settle.name = 'settle'; scene.add(settle);   // tudo que recalca junto (estacas, radier, torre, fachada)
  const ctx = { L, THREE, scene, settle, Lo, St, Mt, PH, rig, shared: { envMats: [], envHide: [], faceHoles: [] }, q: new URLSearchParams(location.search) };
  const mods = [];
  const only = ctx.q.get('mods') ? ctx.q.get('mods').split(',') : null;          // ?mods=terreno,estacas para testar isolado
  for (const id of MODULES) {
    if (only && !only.includes(id)) continue;
    try { const m = await import(`./obra/${id}.js`); mods.push({ id, ...(await m.create(ctx)) }); }
    catch (e) { console.warn(`[módulo ${id}]`, e.message, (e.stack || '').split('\n')[1]); }
  }
  const rail = L.camRail(CAM, { fov: 40, smooth: 0.55, drift: 0.005, tension: 0.35 });

  // reflexo da cidade e do céu no vidro: captura única no estado PRONTO, com a torre escondida
  if (renderer && ctx.shared.envMats.length && !ctx.q.has('noenv')) {
    const S0 = St.state(0), cam0 = new THREE.PerspectiveCamera(); cam0.position.set(0, 60, 80);
    for (const m of mods) m.update(0, S0, cam0);
    const hidden = ctx.shared.envHide.map((o) => [o, o.visible]); for (const [o] of hidden) o.visible = false;
    const crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
    const cube = new THREE.CubeCamera(0.5, 600, crt); cube.position.set(0, 70, 0); scene.add(cube);
    dome.position.copy(cube.position); rig.focus(0, 40, 0, 120);
    cube.update(renderer, scene);
    const pm = new THREE.PMREMGenerator(renderer), env = pm.fromCubemap(crt.texture).texture;
    for (const m of ctx.shared.envMats) { m.envMap = env; m.needsUpdate = true; }
    for (const [o, v] of hidden) o.visible = v;
    scene.remove(cube); crt.dispose(); pm.dispose();
  }

  function update(t, cam, ui) {
    const S = St.state(t);
    let look;
    if (window.__cam) { const c = window.__cam; cam.position.set(...c.p); look = new THREE.Vector3(...c.l); cam.lookAt(look); if (c.fov) { cam.fov = c.fov; cam.updateProjectionMatrix(); } }
    else look = rail(t, cam);
    cam.updateMatrixWorld(true);
    dome.position.copy(cam.position);
    const dist = cam.position.distanceTo(look);
    rig.focus(look.x, look.y, look.z, Math.min(150, Math.max(10, dist * 0.6)));
    settle.position.y = S.settle.dy;
    for (const m of mods) m.update(t, S, cam);
    // rótulos (no máximo 2 ao mesmo tempo; janelas em direction.js)
    for (const lb of LABELS) { const a = L.pulse(t, lb.a, lb.b, 0.25, 0.25); if (a > 0.001) { const p = new THREE.Vector3(...lb.p); ui.label(lb.id, lb.text, p, a, lb.o || {}); } }
    for (const b of St.BADGES) { const a = L.pulse(t, b.a, b.b, 0.25, 0.35); if (a > 0.001) ui.badge(b.text, a); }
    for (const s of St.SEALS) { const a = L.pulse(t, s.a, s.b, 0.3, 0.3); if (a > 0.001) ui.seal(s.text, a); }
    ui.dark(0);
    return S;
  }
  return { scene, update, ao: { radius: 2.2, thickness: 6, scale: 1, intensity: 0.85 } };
}
