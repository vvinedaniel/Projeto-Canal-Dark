# Ep. 04 — a maquete única e seus módulos

O episódio inteiro acontece numa **só maquete** (`src/sets/obra.js`): um quarteirão de cidade com o lote do arranha-céu
no centro, recortado pela frente (plano **z = ZF**) para mostrar o solo em camadas, a cava, o radier e as estacas em
meia seção. Do lote vazio ao prédio pronto, tudo é construído **na frente da câmera**, com máquinas trabalhando.

Leia antes: `CLAUDE.md` (raiz), `docs/STORYBOARD.md`, `docs/CIENCIA.md`, `docs/REFERENCIAS.md` (e as imagens em
`out/ref/ref01–18.png`), `src/sets/obra/layout.js`, `src/sets/obra/state.js`, `src/sets/obra/materials.js`,
`src/sets/obra/direction.js`, `src/sets/obra.js`, `src/lib.js`.

| Módulo | Arquivo(s) | É dono de |
|---|---|---|
| terreno | `obra/terreno.js` (+ `obra/terreno/*`) | **bloco de solo** (`Lo.BLOCK`): camadas `Lo.LAYERS` com contato levemente ondulado, textura granular, pedregulhos/lentes; **face de corte** (z = ZF) com **máscara de furos** (`shared.faceHoles`) e o **vão da cava** (abre conforme `S.build.excav`); faces laterais, de trás e de baixo; **topo do lote** (mato e entulho antes de `S.build.clear`, depois terra batida com marcas de esteira; fundo da cava em −13,5 com brita); **lençol d'água** (linha tracejada azul na face, `Lo.NA`) discreto; **raio-x** do solo (`S.xray`) e a **janela circular de raio-x** no chão (`S.window`, ref. 17); destaque das camadas uma a uma (`S.sond.layers`) |
| cidade | `obra/cidade.js` (+ `obra/cidade/*`) | ruas (`Lo.STREETS`), calçadas com meio-fio, faixas, postes, semáforos, árvores; **quarteirões** (`Lo.CITY`) com prédios variados (2–18 pav., janelas, telhados técnicos, caixas-d'água) — todos BEM mais baixos que a torre; carros andando (determinístico), ônibus, pedestres; **tapume** do lote com portão, contêineres do canteiro (`Lo.SITE.offices`), banheiros químicos, baias de material; **operário reutilizável** (`shared.makeWorker(opts)` → Group com capacete, colete, botas; poses: em pé, apontando, agachado, segurando prancheta) e **pessoa civil** (`shared.makePerson`); **prédio da simulação hipotética** (`Lo.DEMO`): genérico, sapatas rasas na argila mole visíveis no corte, recalque desigual e inclinação quando `S.demo.k` (sem desabar, com fissuras e bulbo de solo comprimido sob as sapatas); luzes da cidade (`S.build.lights`) |
| sondagem | `obra/sondagem.js` (+ `obra/sondagem/*`) | caminhão que traz o equipamento; **tripé/torre de sondagem SPT** com roldana, corda/cabo e **martelo de 65 kg** caindo de 75 cm (golpes ritmados), hastes rosqueadas, **amostrador** (bipartido) descendo no furo 1 **em meia seção na face**; trado/lavagem; **amostras** saindo e indo para **caixas de amostras** com divisórias e etiquetas por metro; trecho **rotativo** na rocha (coroa diamantada, testemunho cilíndrico); furos 2 e 3 em time-lapse; equipe com prancheta; **perfil de resistência** (barras horizontais crescendo ao lado do furo 1 na face, cores por camada, **sem números**, perfil NÃO monotônico `Lo.SPT.profile`); a sondagem sai em `S.build.sondGone` |
| escavação | `obra/escavacao.js` (+ `obra/escavacao/*`) | **parede diafragma** (`Lo.PIT`, `Lo.DWALL`): mureta-guia, **clamshell (caçamba de mandíbulas) num guindaste** escavando painel sob fluido, gaiola descida, concreto — painel a painel; viga de coroamento; tirantes ou estroncas (escolha coerente e mostre); **escavadeiras** escavando em camadas, **caminhões basculantes** carregando e saindo pelo portão e pela rua de trás, **rampa** provisória (`Lo.RAMP`, some no fim), **poeira** (`Mt.dust`), regularização do fundo; **central de fluido estabilizante** (`Lo.SITE.slurryPlant`: silos/tanques, misturador, desarenador, bombas, mangotes) que também abastece as estacas (`shared.slurryHose` = ponto de saída do mangote) |
| estacas | `obra/estacas.js` (+ `obra/estacas/*`) | as **64 estacas** (`Lo.PILE.list`; fileira da frente em meia seção na face: concreto cortado com **armadura à mostra**); **perfuratriz rotativa** de esteira com mastro, cabeça rotativa, **barra kelly telescópica girando**, **caçamba/trado** subindo cheia de solo e despejando ao lado (pilha de solo que cresce, retirada); **camisa metálica**; **fluido estabilizante** no furo (nível acompanha, recirculação pelo mangote); **guindaste de esteira** içando a **gaiola** (barras longitudinais + espiral, roletes espaçadores, ganchos), gaiola descendo no furo; **tubo tremonha** com funil, **caminhão betoneira** (tambor girando) e/ou bomba alimentando; **concreto subindo de baixo para cima e expulsando o fluido** (fluido recolhido de volta à central); camisa retirada; time-lapse das outras 63 (`Lo.PILE_ORDER`, `S.build.piles`); **arrasamento** (martelete, concreto excedente caindo, esperas expostas); **setas de carga**: peso descendo, **resistência de ponta** (laranja `Lo.COL.tip`) e **atrito lateral** (ciano `Lo.COL.side`) ao longo do fuste (`S.load`); **brilho** das armaduras de cima para baixo (`S.glow`); recalque junto (no grupo `ctx.settle`) |
| radier | `obra/radier.js` (+ `obra/radier/*`) | **concreto magro**; **malha inferior** e **malha superior** (barras nas duas direções, caranguejos/espaçadores, armaduras de punção ao redor das cabeças) montadas por operários; **arranques** do núcleo e dos pilares (`Lo.TOWER`); **caminhão bomba-lança** (`Lo.SITE.boomPump`: lança articulada desdobrando, mangote na ponta) + **betoneiras** em fila descarregando; **concretagem em camadas** (frente de concreto avançando, vibradores de imersão, operários com régua/rodo); **cura** (molhado brilhante, mantas); o radier pronto em **meia seção na face** com as duas malhas aparentes no corte; **setas de distribuição** (`S.dist`): carga entra no radier e se espalha para as estacas e **direto para o solo pela base do radier** (verde `Lo.COL.raft`); recalque junto (no grupo `ctx.settle`) |
| torre | `obra/torre.js` (+ `obra/torre/*`) | **subsolo** (pilares, lajes B1/térreo, rampa de veículos, escadas) sobre o radier; **núcleo** de concreto com **fôrma trepante amarela** (plataformas, guarda-corpo, telas) sempre 3–4 pavimentos à frente; **pilares** (afinando com a altura), **vigas de borda**, **lajes** com **escoramento** dos pavimentos recém-concretados, telas de proteção, bandejas; **grua** (`Lo.SITE.towerCrane`): montagem, mastro telescopando com o prédio, ancoragens nas lajes, carrinho e gancho **içando** armaduras/fôrmas/vigas aos andares (determinístico), **desmontagem** de cima para baixo (`S.build.craneOff`); **bomba estacionária** (`Lo.SITE.statPump`) com tubulação subindo pelo núcleo e **lança de distribuição** no topo; **elevador de cremalheira** (`Lo.SITE.hoist`); coroamento/casa de máquinas/para-raios; **oscilação didática** (`St.swayDx/swayRot`) aplicada por pavimento; raio-x da torre no plano final; recalque junto (no grupo `ctx.settle`) |
| fachada | `obra/fachada.js` (+ `obra/fachada/*`) | **fachada unitizada de vidro** (`Mt.facadeGlass`: reflete a cidade e o céu) com montantes, travessas, faixas de peitoril opacas, variação sutil de tom entre painéis; instalação **módulo a módulo** por guincho/minigrua no andar, alguns pavimentos atrás da estrutura (`S.build.facade`); térreo com pé-direito duplo, portaria, marquise (`S.build.finish`); **luzes** das janelas ao entardecer (`S.build.lights`); **vento** (`S.wind`): linhas de escoamento animadas contornando a torre, maiores e mais rápidas no alto, setas de carga lateral; acompanha a **oscilação** (`St.swayDx`); **recalque** (`S.settle`): **pinos de recalque** nos pilares do térreo, **nível óptico** num tripé com operário e mira, leitura animada, indicador com faixa "limite de projeto" (sem números) e a torre descendo um pouco (exagerado) e parando; recalque junto (no grupo `ctx.settle`) |

## Contrato

```js
// src/sets/obra/<id>.js
export function create(ctx) {           // pode ser async
  const { L, THREE, scene, settle, Lo, St, Mt, rig, shared } = ctx;   // L = lib.js; Lo = layout; St = state; Mt = materiais
  // monte tudo aqui (uma vez); scene.add(grupo)  — o que RECALCA (fundação e prédio) vai em settle.add(grupo)
  return { update(t, S, cam) { /* posiciona/anima a partir de S (estado) e t (fase de movimento contínuo) */ } };
}
```

- **S = St.state(t)** é a única fonte de "o que está construído" (`S.build.*`), das sub-fases da estaca da frente
  (`S.hero.*`), da sondagem (`S.sond.*`) e da didática (`S.xray`, `S.window`, `S.glow`, `S.weight`, `S.demo`, `S.load`,
  `S.dist`, `S.wind`, `S.sway`, `S.settle`). Leia `state.js` inteiro. **Não invente tempos de obra**: derive sub-fases
  de `S.build.x`. Use `t` só para movimento contínuo (giro, golpes, rodas, poeira, setas, vento).
- `update` é **função pura de (t, S)**: quadros são renderizados fora de ordem, em paralelo. Nada acumulado entre quadros.
- **Presente e rebobinar**: em t < 10,8 tudo está pronto (`S.present`); 10,8–12,4 o relógio da história volta e a obra
  se desfaz sozinha (porque depende de `S.build`). **Nada aparece pronto do nada**: cada estrutura nasce em etapas
  legíveis (fôrma → armadura → concreto; painel a painel; andar por andar), com a máquina ou a equipe que a faz.
- **Máquinas trabalham de verdade**: a perfuratriz gira e retira solo, o guindaste ergue e posiciona a gaiola, o tambor
  da betoneira gira, a bomba está ligada à tremonha/mangote, a grua carrega materiais aos andares. Nada estático
  enquanto a obra "acontece sozinha". Entram e saem de cena andando (esteira/rodas girando), não somem.
- **Face de corte (z = ZF)**: tudo que é cortado pela face mostra **seção** (parede com espessura, armadura no concreto,
  fluido com volume). Quem tem algo cortado pela face registra um furo na máscara do terreno, no `create`:
  `shared.faceHoles.push({ x, y0, y1, r, fn })` — retângulo arredondado de largura 2r em x e altura y0..y1;
  `fn(S)` opcional devolve `{ y0, y1, r }` dinâmicos (ex.: furo da estaca até a profundidade perfurada) ou `null`.
  A face do terreno usa a máscara para **não desenhar** solo ali (o dono do furo desenha o interior: parede do furo,
  fluido, concreto). O vão da cava (|x| < 19, acima de −13,5·excav) o próprio terreno abre.
- **Recalque**: estacas, radier, torre e fachada vão no grupo `ctx.settle` (o integrador desce o grupo inteiro por
  `S.settle.dy`). Cidade, terreno, sondagem e escavação ficam em `scene`.
- **Oscilação**: torre e fachada aplicam `St.swayDx(S, y)` (deslocamento em x) e `St.swayRot(S, y)` **por pavimento**
  (cada laje/painel no seu y). Base fixa no radier.
- **Raio-x** (`S.xray` 0..1): solo (faces e topo) fica translúcido para ver todas as estacas e o radier. Use
  `Mt.xray(material, S.xray)` em materiais opacos que precisam ficar translúcidos. No raio-x as armaduras das estacas
  ganham contorno luminoso (`S.glow`, ref. 17).
- `ctx.shared` é o registro entre módulos (escreva no `create`, leia no `update`): `faceHoles` (máscara da face),
  `envMats` (materiais que recebem o reflexo da cidade — `Mt.facadeGlass` e `Mt.brightMetal` já se registram),
  `envHide` (objetos escondidos durante a captura do reflexo: **a fachada e a torre** se registram aqui),
  `makeWorker`, `makePerson` (cidade), `slurryHose` (escavação), `soilMats` (terreno). Precisa de mais? Escreva no relatório.
- **Não mude `layout.js`, `state.js`, `direction.js`, `obra.js`, `main.js`, `lib.js`**. Se algo não encaixa, faça o
  melhor localmente e diga no relatório o que precisa mudar (o integrador ajusta).

## Direção de arte — novo padrão gráfico (o cliente pediu: "fim do aspecto plástico")

- **Materiais sempre de `materials.js`** (`Mt.concrete`, `Mt.wetConcrete`, `Mt.steel`, `Mt.paint`, `Mt.rebar`,
  `Mt.soil`, `Mt.asphalt`, `Mt.wood`, `Mt.rubber`, `Mt.grass`, `Mt.slurry`, `Mt.facadeGlass`, `Mt.brightMetal`):
  textura triplanar em coordenadas do mundo (manchas, poros, rugosidade variável, relevo), funciona em geometria
  mesclada. Concreto fresco = `wetConcrete` (escuro e brilhante); curado = `concrete`. `L.mat` puro só para
  setas/brilhos/emissivos. Nada de cor chapada lisa em superfície grande.
- **Detalhe que dá escala**: chanfros (`L.rbox`), parafusos, soldas, faixas de segurança amarelo/preto, mangueiras,
  cabos, sujeira de obra; pessoas e carros (`shared.makeWorker`, `shared.makePerson`) para mostrar que o prédio é
  **gigantesco**. Operários com capacete e colete em todas as frentes de serviço.
- **Máquinas detalhadas**: esteiras com sapatas e roletes, cabine com vidro, contrapeso, cilindros hidráulicos com haste
  cromada, cabos de aço com roldanas, lanças treliçadas (barras, não caixas). Pintura industrial (amarelo, laranja,
  vermelho, branco) com desgaste (`Mt.paint`).
- **Luz de fim de tarde**: sol baixo e quente vindo da frente-direita; sombras longas. Emissivos (luzes, brilho de solda,
  setas) com moderação. Poeira com `Mt.dust`.
- **Leitura didática**: setas e destaques com as cores de `Lo.COL` (carga amarelo, ponta laranja, lateral ciano,
  radier verde, problema vermelho). Rótulos de texto são do integrador (direction.js): **não** crie texto 3D.
- **Escala real em metros**; exagere só o fino (vergalhões, cabos, partículas, espessura de chapas) para ler no celular.
- Sombras: `L.shadows(obj)`; peças minúsculas sem `castShadow`.

## Desempenho (render por software: cada triângulo e cada draw call custam 3 vezes — sombra, imagem, oclusão)

- **Junte geometria estática por material** (`L.BGU.mergeGeometries`): um andar inteiro de concreto = 1 malha.
  Repetições com `InstancedMesh` (estacas, barras, janelas, carros, árvores, painéis de fachada, parafusos).
- Não crie geometria/material no `update`. Esconda (`visible = false`) o que não está em uso (obra não iniciada, máquina
  que já saiu, detalhe interno longe da câmera).
- Metas por módulo (no pior instante): **≤ 250 mil triângulos e ≤ 150 draw calls** (cidade e torre: ≤ 400 mil e ≤ 200).
  Meça com `node tools/bench3.cjs` ou `window.__info` (veja "Como testar").

## Como testar (faça muito isso)

```bash
cd /home/user/projeto-canal-dark/ep04-arranhaceu
# quadros do filme (câmera do trilho), só com alguns módulos, em 1/4 da resolução
node tools/render.cjs stills --t 18,30,52 --scale 0.3 --mods terreno,estacas --out out/<id>
# câmera livre para inspecionar um detalhe
node tools/plate.cjs --scale 0.4 --mods terreno,estacas --t 40 --cam '{"p":[20,-10,45],"l":[6.75,-20,15.75],"fov":40}' --out out/<id>/x.jpg
# vários de uma vez: --batch arquivo.json  ([{t, cam?, out}])
# trecho animado curto (para validar movimento): quadros seguidos → mp4 pequeno
node tools/render.cjs frames --from 1030 --to 1090 --scale 0.3 --mods terreno,estacas --out out/<id>/anim && ffmpeg -y -framerate 30 -i out/<id>/anim/f%05d.jpg -vf scale=324:-2 out/<id>/anim.mp4
```
Olhe as imagens (Read) e itere. Um módulo só está pronto quando **cada etapa dele foi vista** em imagem: começo,
desenvolvimento e resultado de cada obra; todas as peças de cada máquina; máquinas em movimento; conexões certas.
