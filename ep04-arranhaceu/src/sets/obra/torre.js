// módulo TORRE — subsolo, núcleo com fôrma trepante, pilares, vigas, lajes com escoramento e andar em obra detalhado,
// grua (montagem, telescopagem, içamentos, desmontagem), bomba estacionária com tubulação e lança de distribuição,
// elevador de cremalheira, coroamento, oscilação didática por pavimento, setas de peso e raio-x da estrutura.
// Contrato em docs/MODULOS.md. Tudo é função pura de (t, S).
import { buildStructure } from './torre/estrutura.js';
import { buildWorkFloor } from './torre/andar.js';
import { buildEquipment } from './torre/equip.js';
import { buildCrane } from './torre/grua.js';
import { buildDidactic } from './torre/didatica.js';

export function create(ctx) {
  const { THREE, scene, settle, Mt, shared } = ctx;
  const M = {
    concrete: Mt.concrete('#aaa59b'),
    bslab: Mt.concrete('#aaa59b', { key: 'bslab' }),
    coreConc: Mt.concrete('#9d988e', { key: 'core' }),
    wet: Mt.wetConcrete('#77746d'),
    steel: Mt.steel('#7a8088'),
    steelDark: Mt.steel('#4b5057', { key: 'sd' }),
    chrome: Mt.steel('#d8dde2', { m: { roughness: 0.18, metalness: 1 }, key: 'chrome' }),
    rebar: Mt.rebar(),
    shore: Mt.paint('#3d7fc1', { key: 'shore' }),          // escoras metálicas pintadas (azul)
    timber: Mt.wood('#c08a4a'),                             // vigas de madeira (H20)
    ply: Mt.wood('#9a5a30', { key: 'ply' }),                // compensado plastificado
    colForm: Mt.paint('#c9472f', { key: 'cform' }),        // fôrmas metálicas dos pilares
    rail: Mt.paint('#e8c534', { key: 'rail' }),
    yellow: Mt.paint('#f2b705'),
    yellowDark: Mt.paint('#c99412', { key: 'yd' }),
    red: Mt.paint('#c8352a', { key: 'red' }),
    grating: Mt.steel('#5d636a', { key: 'grat' }),
    pumpPaint: Mt.paint('#e0661c', { key: 'pump' }),
    hoistGrey: Mt.paint('#9aa1a8', { key: 'hoist' }),
    pipe: Mt.paint('#5a6066', { key: 'pipe' }),
    rubber: Mt.rubber(),
    cable: new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.5, metalness: 0.6 }),
    sling: new THREE.MeshStandardMaterial({ color: '#d9d4c4', roughness: 0.7, metalness: 0.2 }),
    bucket: Mt.paint('#8f969c', { key: 'bucket' }),
    cabGlass: new THREE.MeshStandardMaterial({ color: '#2d4250', roughness: 0.08, metalness: 0.6 })
  };
  M.cabGlass.envMapIntensity = 1;
  (shared.envMats ||= []).push(M.cabGlass);

  const root = new THREE.Group(); root.name = 'torre'; settle.add(root);          // recalca junto com a fundação
  const site = new THREE.Group(); site.name = 'torre-canteiro'; scene.add(site);  // grua, bomba, elevador: no chão
  const st = buildStructure(ctx, root, M);
  const wf = buildWorkFloor(ctx, root, M, st);
  const eq = buildEquipment(ctx, root, site, M, st);
  const cr = buildCrane(ctx, site, M);
  const dd = buildDidactic(ctx, root, st);
  (shared.envHide ||= []).push(root, site);
  shared.tower = { coreY: st.coreY, colAt: st.colAt, colPts: st.colPts };

  // sombras só das peças grandes (estrutura, fôrma trepante, grua, bomba): o resto não projeta (custo do passe de sombra)
  [root, site].forEach((g) => g.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) o.castShadow = !!o.userData.cast || o.geometry.attributes.position.count > 1500; }));
  const ims = []; [root, site].forEach((g) => g.traverse((o) => { if (o.isInstancedMesh) ims.push(o); }));

  return {
    update(t, S, cam) {
      st.update(t, S);
      wf.update(t, S);
      eq.update(t, S);
      cr.update(t, S, { formOn: eq.formTop > 0 && S.build.core > 0.2 && S.build.crown < 0.35, formTop: eq.formTop });
      dd.update(t, S);
      for (const o of ims) if (o.visible) o.instanceMatrix.needsUpdate = true;
    }
  };
}
