// Cenário `orbita` (0 – 9,0 s, PH1–2): gancho dentro do laboratório da estação (cocô, caneta e gotas flutuando),
// a câmera recua pela janela e revela a estação inteira sobre a Terra; régua "400 km de altura".
// Unidades do cenário: 1 = 10 m (a estação, modelada em metros, entra com escala 0,1), para caber no near/far do motor
// no plano aberto. A Terra tem raio 400 (fora de escala, com selo); a estação fica 30 acima da superfície.
import { makeStation } from './comum/iss.js';
import { makeEarth } from './comum/terra.js';
import { makeSpace } from './comum/espaco.js';
import { makeLabInterior } from './orbita/interior.js';

export const SUN = [0.6, 0.55, 0.45];
export const EARTH = { R: 400, cy: -430, lat: 10.5, lon: -81 };

/** orienta a Terra para que o ponto (lat, lon) do mapa procedural fique embaixo da estação (+Y do mundo) */
export function faceEarth(THREE, E, lat, lon) {
  const la = lat * Math.PI / 180, lo = lon * Math.PI / 180;
  const D = new THREE.Vector3(Math.cos(la) * Math.cos(lo), Math.sin(la), Math.cos(la) * Math.sin(lo));
  E.root.quaternion.setFromUnitVectors(D, new THREE.Vector3(0, 1, 0));
}

export function create(L, { PH, def }) {
  const { THREE, V, sstep, pulse, ease, prog, lerp } = L;
  const scene = new THREE.Scene();
  const S = 0.1;                                   // metros → unidades do cenário
  const sp = makeSpace(L, scene, { sunDir: SUN, earthshine: 0.3 });
  const st = makeStation(L, { porthole: true }); st.root.scale.setScalar(S); scene.add(st.root);
  const E = makeEarth(L, { radius: EARTH.R, sunDir: SUN }); E.root.position.set(0, EARTH.cy, 0); scene.add(E.root);
  faceEarth(THREE, E, EARTH.lat, EARTH.lon);
  const inn = makeLabInterior(L, { y: -5, zc: 8.2, length: 7.4 }); st.root.add(inn.group);
  // luz interna (painéis de LED) — some quando a câmera sai
  const lamp = new THREE.PointLight('#fff2de', 0, 0, 0); lamp.position.set(0, -4.3, 8.0); st.root.add(lamp);
  const lamp2 = new THREE.PointLight('#fff2de', 0, 0, 0); lamp2.position.set(0, -4.4, 5.6); st.root.add(lamp2);

  /* ---------- régua de altitude ---------- */
  const Y0 = -0.85, Y1 = EARTH.cy + EARTH.R;       // da parte de baixo da estação até a superfície
  const ruler = new THREE.Group(); scene.add(ruler);
  const rMat = L.glow(L.PAL.accent, 2.2, { toneMapped: false });
  const rLine = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 12), rMat); ruler.add(rLine);
  const headT = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.0, 16), rMat), headB = headT.clone();
  ruler.add(headT, headB);
  const ticks = [];
  for (let i = 1; i < 8; i++) { const tk = new THREE.Mesh(new THREE.BoxGeometry(i % 4 === 0 ? 1.1 : 0.6, 0.08, 0.08), rMat); ruler.add(tk); ticks.push(tk); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.06, 32), L.glow(L.PAL.accent, 1.2, { transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
  ruler.add(cap);
  ruler.traverse((m) => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; } });
  const RX = 0.3, RZ = 0.2;

  /* ---------- câmera (unidades do cenário; o começo vem das coordenadas da estação × 0,1) ---------- */
  const w = (p) => [p[0] * S, p[1] * S, p[2] * S];
  const rail = L.camRail([
    { t: 0.0, p: w([0.70, -4.74, 10.8]), l: w([-0.2, -5.12, 5.4]), fov: 52 },
    { t: 1.4, p: w([0.68, -4.77, 10.5]), l: w([-0.22, -5.1, 5.8]), fov: 52 },
    { t: 2.65, p: w([0.6, -4.84, 9.8]), l: w([-0.5, -5.06, 6.5]), fov: 50 },
    { t: 3.35, p: w([0.45, -4.95, 8.75]), l: w([-1.0, -5.0, 7.95]), fov: 48 },
    { t: 3.85, p: w([0.85, -5.0, 8.22]), l: w([-1.0, -5.0, 8.2]), fov: 48 },
    { t: 4.3, p: w([1.9, -5.0, 8.2]), l: w([-0.6, -5.0, 8.2]), fov: 46 },
    { t: 4.75, p: w([4.3, -4.92, 8.3]), l: w([1.6, -5.0, 8.2]), fov: 44 },
    { t: 5.45, p: w([10.5, -3.0, 10.8]), l: w([1.0, -4.6, 7.6]), fov: 42 },
    { t: 6.3, p: [7.0, 5.5, 13.0], l: [0.2, -3.0, 0.6], fov: 42 },
    { t: 7.4, p: [16.3, 30, 36.5], l: [0.3, -18, 0.2], fov: 44 },
    { t: 9.0, p: [14.0, 26, 32.5], l: [0.3, -17, 0.2], fov: 44 }
  ], { smooth: 0, drift: 0.004, tension: 0.5 });

  /* ---------- trajetos dos objetos (coordenadas da estação, metros) ---------- */
  const poopA = V(0.12, -4.98, 7.3), poopB = V(0.54, -4.87, 9.55), poopC = V(0.95, -4.92, 10.6);
  const poopPos = (t) => {
    const k = ease.in(prog(t, -0.2, 2.62)) * 0.75 + prog(t, -0.2, 2.62) * 0.25;
    const p = V().lerpVectors(poopA, poopB, k);
    p.lerp(poopC, sstep(2.62, 3.3, t));
    p.y += Math.sin(t * 1.3) * 0.02;
    return p;
  };
  const penA = V(-0.35, -4.62, 8.6);

  return {
    scene, ao: { radius: 0.05, intensity: 0.8 }, envIntensity: 0.4,
    update(t, camera, ui) {
      const look = rail(t, camera);
      // near/far: dentro do módulo a câmera passa rente aos objetos
      camera.near = t < 3.95 ? 0.002 : t < 5.0 ? 0.012 : 0.05; camera.far = 600; camera.updateProjectionMatrix();
      const out = sstep(3.9, 4.8, t);              // 0 dentro → 1 fora
      scene.environmentIntensity = lerp(0.42, 0.05, out);
      lamp.intensity = lamp2.intensity = 2.2 * (1 - out);
      sp.fill.intensity = lerp(0.12, 0.3, out);
      const fs = lerp(0.42, 6.5, sstep(4.2, 6.2, t));
      sp.focus(look.x, look.y, look.z, fs); sp.update(t, camera); E.update(t);
      inn.group.visible = t < 6.0;

      // objetos flutuando (vista de dentro)
      const pp = poopPos(t); inn.poop.position.copy(pp);
      inn.poop.rotation.set(0.35 + t * 0.55, t * 0.8 + 0.6, 0.25 + Math.sin(t * 0.7) * 0.4);
      inn.pen.position.set(penA.x + t * 0.05, penA.y - t * 0.03 + Math.sin(t * 0.9) * 0.02, penA.z + t * 0.09);
      inn.pen.rotation.set(1.1 + t * 0.7, 0.3, 0.5 + t * 0.45);
      for (const d of inn.drops) {
        d.m.position.copy(d.base).addScaledVector(d.vel, t); d.m.position.y += Math.sin(t * 1.7 + d.ph) * 0.015;
        const wob = 1 + Math.sin(t * 9 + d.ph) * 0.08; d.m.scale.set(d.s * wob, d.s / wob, d.s * wob);
      }
      if (st.parts.windowGlass) st.parts.windowGlass.material.opacity = 0.16 * (1 - pulse(t, 3.95, 4.55, 0.15, 0.15));

      // régua 400 km
      const g = ease.io(prog(t, 6.45, 7.35)), on = pulse(t, 6.35, 9.6, 0.2, 0.3);
      ruler.visible = on > 0.01;
      if (ruler.visible) {
        const yb = lerp(Y0, Y1, g), len = Math.max(0.01, Y0 - yb);
        rLine.scale.set(on, len, on); rLine.position.set(RX, (Y0 + yb) / 2, RZ);
        headT.position.set(RX, Y0 - 0.45, RZ); headT.rotation.x = 0; headT.scale.setScalar(on);
        headB.position.set(RX, yb + 0.45, RZ); headB.rotation.x = Math.PI; headB.scale.setScalar(on * sstep(0.85, 1, g));
        ticks.forEach((tk, i) => { const yy = lerp(Y0, Y1, (i + 1) / 8); tk.position.set(RX, yy, RZ); tk.visible = yy > yb; });
        cap.position.set(RX, Y1 + 0.05, RZ); cap.scale.setScalar(sstep(0.9, 1, g) * on);
      }
      ui.label('alt', '400 km de altura', V(RX, lerp(Y0, Y1, 0.5), RZ), pulse(t, 6.75, 9.3, 0.3, 0.3) * sstep(0.4, 0.7, g), { cls: 'accent big', stem: 0, dx: -235, dy: 30 });
      ui.label('est', 'Estação Espacial', V(0.2, 0.25, 0.2), pulse(t, 5.35, 6.55, 0.25, 0.25), { cls: 'plain', stem: 60 });
      ui.seal('Distâncias fora de escala', pulse(t, 6.6, 9.5, 0.3, 0.2));
    }
  };
}
