// MÓDULO CIDADE — ruas, calçadas, postes, semáforos, árvores, quarteirões com prédios, tráfego e pedestres,
// canteiro (tapume, portão, contêineres, banheiros, baias, vergalhões), praça do acabamento, operário/pessoa reutilizáveis
// e o prédio da SIMULAÇÃO HIPOTÉTICA (Lo.DEMO). Contrato em docs/MODULOS.md. Tudo é função pura de (t, S).
import { makeKit } from './cidade/kit.js';
import { makePeople } from './cidade/people.js';
import { buildStreets } from './cidade/streets.js';
import { buildBuildings } from './cidade/buildings.js';
import { buildTraffic } from './cidade/traffic.js';
import { buildSite } from './cidade/site.js';
import { buildDemo } from './cidade/demo.js';

export function create(ctx) {
  const { L, THREE, scene, shared } = ctx;
  const K = makeKit(ctx);
  // operário e pessoa reutilizáveis (os módulos de obra são criados depois deste)
  const P = makePeople(ctx, K);
  shared.makeWorker = P.makeWorker; shared.makePerson = P.makePerson;
  shared.personGeo = P.personGeo; shared.personMat = P.mat;
  const root = new THREE.Group(); root.name = 'cidade'; scene.add(root);
  const streets = buildStreets(ctx, K); root.add(streets.root);
  const blds = buildBuildings(ctx, K); root.add(blds.root);
  const site = buildSite(ctx, K, P); root.add(site.root);
  const traffic = buildTraffic(ctx, K, P, streets); root.add(traffic.root);
  const demo = buildDemo(ctx, K); root.add(demo.root);

  /* ---------- árvores (rua, quadras e praça do acabamento): tronco + copa instanciados ---------- */
  const trees = [...streets.treePos.map((p) => ({ ...p, kind: p.lot ? 'lot' : 'street' })), ...blds.treeSpots.map((p) => ({ ...p, kind: 'street' })), ...site.plazaTrees.map((p) => ({ ...p, kind: 'plaza' }))];
  const canopy = new K.Merge(), rdc = L.rng(9);
  [[0, 0, 0, 1.6], [0.9, -0.4, 0.3, 1.15], [-0.8, -0.3, -0.5, 1.2], [0.2, 0.7, -0.6, 1.0], [-0.3, -0.2, 0.9, 1.05]].forEach(([x, y, z, r]) => canopy.add(K.G.ico(r, 1), '#ffffff', K.TM(x * 1.1, 4.5 + y, z * 1.1, rdc(), rdc(), 0, 1, 0.8, 1)));
  const trunkG = new K.Merge().add(K.G.cyl(0.11, 0.17, 3.8, 7), '#ffffff', K.TM(0, 1.9, 0)).add(K.G.cyl(0.06, 0.08, 1.6, 5), '#ffffff', K.TM(0.4, 3.7, 0, 0, 0, -0.6)).add(K.G.cyl(0.06, 0.08, 1.5, 5), '#ffffff', K.TM(-0.35, 3.6, 0.2, 0.3, 0, 0.6)).geometry();
  const trunkIM = new THREE.InstancedMesh(trunkG, ctx.Mt.wood('#ffffff', { m: { vertexColors: true } }), trees.length);
  const leafIM = new THREE.InstancedMesh(canopy.geometry(), ctx.Mt.grass('#ffffff', { m: { vertexColors: true, roughness: 0.9 }, scale: 1.2, bump: 0.9 }), trees.length);
  const TC = ['#4f7d38', '#5f8a3a', '#3f6b2f', '#6d8f3e', '#557a34'], col = new THREE.Color();
  const treeM = (p, k) => { const s = (p.s ?? 1) * Math.max(0.001, k); return K.TM(p.x, 0.17, p.z, 0, (p.x * 7.1 + p.z * 3.3) % 6.28, 0, s, s, s); };
  trees.forEach((p, i) => { trunkIM.setMatrixAt(i, treeM(p, 1)); leafIM.setMatrixAt(i, treeM(p, 1)); leafIM.setColorAt(i, col.set(TC[i % TC.length])); trunkIM.setColorAt(i, col.set('#5a4330')); });
  [trunkIM, leafIM].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; root.add(m); });
  const plazaIdx = trees.map((p, i) => (p.kind === 'plaza' ? i : -1)).filter((i) => i >= 0);

  // estatística (teste isolado: ?mods=...): triângulos e malhas do módulo
  if (ctx.q && ctx.q.has('mods')) { let tri = 0, dc = 0; root.traverse((o) => { if (!o.isMesh) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3; tri += n * (o.isInstancedMesh ? o.count : 1); dc++; }); const rw = P.makeWorker({ pose: 'point', rig: true }), w1 = P.makeWorker({ pose: 'clipboard' }); console.log('[cidade] rig', Object.keys(rw.userData.joints).join(','), 'operário tris', w1.userData.tris); console.log('[cidade] malhas', dc, 'triângulos', Math.round(tri), 'janelas', blds.count.windows); }
  return {
    update(t, S, cam) {
      streets.update(t, S); blds.update(t, S); site.update(t, S, cam); traffic.update(t, S, cam); demo.update(t, S, cam);
      // árvores da praça: plantadas no acabamento (crescem de muda)
      const f = S.build.finish;
      plazaIdx.forEach((i, k) => { const g = S.window > 0.01 ? 0 : L.clamp01((f - 0.35 - 0.4 * k / plazaIdx.length) * 5); const m = treeM(trees[i], g > 0 ? 0.35 + 0.65 * g : 0); trunkIM.setMatrixAt(i, m); leafIM.setMatrixAt(i, m); });
      if (plazaIdx.length) { trunkIM.instanceMatrix.needsUpdate = true; leafIM.instanceMatrix.needsUpdate = true; }
    }
  };
}
