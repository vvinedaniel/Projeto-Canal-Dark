// MÓDULO FACHADA (Ep. 04) — fachada unitizada de vidro, vento, oscilação, recalque e acabamento final.
// Dono descrito em docs/MODULOS.md. Partes:
//   fachada/panels.js  módulos de vidro instanciados, cantos, coroamento, minigruas de instalação, janelas acesas
//   fachada/wind.js    linhas de escoamento e setas de carga lateral (S.wind), seguindo a oscilação
//   fachada/settle.js  pinos de recalque, nível óptico, mira, linha de visada, indicador "limite de projeto" (S.settle)
//   fachada/finish.js  térreo de pé-direito duplo, portaria, marquise, praça e paisagismo (S.build.finish)
import { buildPanels } from './fachada/panels.js';
import { buildWind } from './fachada/wind.js';
import { buildSettle } from './fachada/settle.js';
import { buildFinish } from './fachada/finish.js';

export function create(ctx) {
  const { THREE, scene, settle, Mt, shared } = ctx;
  const tower = new THREE.Group(); tower.name = 'fachada'; settle.add(tower);      // recalca junto com a torre
  const site = new THREE.Group(); site.name = 'fachada-site'; scene.add(site);     // vento, nível, indicador, praça
  const panels = buildPanels(ctx, tower);
  const wind = buildWind(ctx, site);
  const mon = buildSettle(ctx, site, tower);
  const fin = buildFinish(ctx, tower, site, panels);
  (shared.envHide ||= []).push(tower);           // fora da captura do reflexo da cidade
  shared.facade = { plane: panels.E, moduleW: panels.MW, story: panels.MH, heroPin: mon.HERO, level: mon.LV, indicator: mon.IND };
  const glassMats = [panels.glassM, panels.spandM, panels.frameM];
  return {
    update(t, S, cam) {
      // raio-x final (descida do topo à fundação): a fachada fica translúcida junto com o solo
      const xr = t > 112.5 ? S.xray : 0;
      for (const m of glassMats) Mt.xray(m, xr, 0.12);
      panels.update(t, S, cam);
      wind.update(t, S, cam);
      mon.update(t, S, cam);
      fin.update(t, S, cam);
    }
  };
}
