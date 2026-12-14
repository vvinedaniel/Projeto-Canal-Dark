# Ep. 05 — contrato dos cenários e das peças comuns

Diretório: `/home/user/projeto-canal-dark/ep05-astronauta`. Motor `src/main.js`, biblioteca `src/lib.js`, linha do
tempo `src/timeline.js` (+ `src/phrases.js`, `src/words.js`), guia geral `docs/GUIA-DE-CENARIOS.md`.

## Cenário
`src/sets/<id>.js` exporta `create(L, { PH, def })` (ou `async createAsync`) → `{ scene, ao, exposure?, envIntensity?, update(t, camera, ui) }`.
- `update` é função PURA de t (quadros fora de ordem, em processos separados): sem `Math.random`, sem estado
  acumulado; sorteios só na construção com `L.rng(seed)`.
- Janela do cenário: `def.t0 … def.t1` (ver `docs/STORYBOARD.md`). Corte de entrada e de saída com dissolve em zoom
  (0,55 s): o 1º quadro do cenário já deve estar bem composto e a câmera em movimento; nos últimos ~0,3 s a câmera
  avança para o próximo assunto.
- `ui.label(id, texto, ponto, alpha, { cls, stem, dx, dy })` — no máximo 2 rótulos ao mesmo tempo, em sequência sem
  sobreposição; `ui.badge(texto, a)` (selo no alto: "Missões Apollo · 1969–1972", "Hoje · Estação Espacial");
  `ui.seal(texto, a)` (selo pequeno embaixo: "Representação ilustrativa", "Distâncias fora de escala").
- Câmera: `L.camRail(keys)` + `rig.focus(...)` a cada quadro; câmera sempre em movimento; enquadre o assunto entre
  y 12–62% da tela (legendas ocupam y 64–77%: mire a câmera um pouco ABAIXO do objeto para subi-lo na tela).
- Estúdio: os cenários "de dentro" (apollo, banheiro, agua, lixo) são maquetes em CORTE flutuando num fundo escuro
  (`L.studio`), como no ep01. Os cenários "de fora" (orbita, reentrada) usam espaço: fundo preto com estrelas, Terra,
  sol forte e duro (luz direcional única, quase sem preenchimento), brilho da atmosfera.

## Peças comuns (`src/sets/comum/`) — cada uma tem UM dono; os outros só importam
| Arquivo | Dono | Interface |
|---|---|---|
| `materials.js` | integrador | materiais triplanares do ep04 + `panelWhite`, `fabric`, `foil`, `plastic` |
| `coco.js` | banheiro | `makePoop(L, { size=1, seed })` → `THREE.Group` (cocô estilizado: espiral de 3 gomos, marrom, sem rosto; ~0,12 m de altura com size 1, origem no centro) |
| `modulo.js` | banheiro | `makeModule(L, { length=4, cut=true, window=false, seed })` → `{ root, anchors }` interior de módulo da estação em corte (casco cilíndrico/quadrado, racks brancos, corrimãos, cabos, bolsas, luzes) |
| `vaso.js` | banheiro | `makeToilet(L, {})` → `{ root, parts: { fan, funnel, hose, seat, lid, canister, bagSpot }, setXray(x), update(t, st) }` |
| `astronauta.js` | apollo | `makeAstronaut(L, { outfit: 'apollo'|'iss', seed })` → `{ root, joints, pose(obj) }` (corpo articulado: cabeça com rosto simples, pescoço, tronco, braços com ombro/cotovelo/punho, mãos com dedos, pernas; `pose({ ... ângulos })`) |
| `iss.js` | orbita | `makeStation(L, {})` → `{ root, ports: { cargo: Object3D } }` estação genérica (treliça, módulos, painéis solares, radiadores); escala em METROS (~100 m de envergadura) |
| `terra.js` | orbita | `makeEarth(L, { radius })` → `{ root, update(t) }` (oceano, continentes, nuvens, atmosfera em brilho na borda, noite/dia) |
| `cargueiro.js` | orbita | `makeCargo(L, {})` → `{ root, cutaway(x), hold: Object3D, burn(k), breakup(k) }` nave de carga genérica |
| `espaco.js` | orbita | `makeSpace(L, scene, {})` → fundo de estrelas + sol (luz) |

Enquanto o dono não terminar, o arquivo é um STUB com a mesma interface (`src/sets/comum/*.js` já existem).
Importe com `import { makePoop } from './comum/coco.js'`. Se precisar de algo a mais numa peça comum, peça ao
dono pelo relatório final (o integrador repassa) ou faça uma versão local no seu arquivo.

## Desempenho
Render por software (SwiftShader, sem GPU): meta ≤ 4 s/quadro em 1080×1920. Junte geometrias por material
(`BufferGeometryUtils.mergeGeometries`, `L.BGU`), use InstancedMesh para repetições, ≤ 300 draw calls por cenário,
sombras só de um sol. `tools/bench3.cjs` mede s/quadro e draw calls.

## Como testar
- Still: `node tools/render.cjs stills --t 12,18 --scale 0.3 --only <id> --out out/<id>` (veja as opções no topo de
  `tools/render.cjs`) e OLHE as imagens.
- Movimento: `node tools/render.cjs frames --from <quadro> --to <quadro> --scale 0.3 --only <id> --out out/<id>/anim`
  e monte um mp4/tira com ffmpeg para conferir quadros seguidos.
- A máquina é compartilhada por 5 agentes: escala 0.25–0.4, poucos quadros por vez, nada de filme inteiro.
