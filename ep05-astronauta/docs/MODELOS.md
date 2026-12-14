# Ep. 05: modelos reutilizáveis

Todos são procedurais (three.js, sem texturas baixadas) e seguem o contrato dos episódios anteriores: são criados uma vez,
no `create` do cenário, e animados por funções puras de `t`.

## Peças comuns (`src/sets/comum/`)

| Arquivo | Função | O que é |
|---|---|---|
| `fundo.js` | `spaceBackdrop(L, scene, {studio, earth:{dir, ang}})` | Substitui o estúdio azul: céu preto com estrelas e Via Láctea, brilho do sol e Terra barata (textura equiretangular gerada na CPU + atmosfera) "no infinito". Mantém as luzes do `L.studio`. Chame `rig.update(t, camera)` depois de posicionar a câmera. |
| `fundo.js` | `hullShell(L, Mt, {x0, x1, cy, cz, r, open:[θa, θb]})` | Casco cilíndrico de módulo em corte (manta branca por fora, parede e nervuras por dentro, face de corte bege). 4 draw calls. |
| `terra.js` | `makeEarth(L, {radius, sunDir})` | Terra procedural de alta qualidade: oceano com brilho, continentes, nuvens com volume e borda antisserrilhada, terminador com luzes de cidade. ~2,7–3 s/quadro quando ocupa meia tela. |
| `espaco.js` | `makeSpace`, `Bake`, `TM`, `segM`, `glowTex` | Espaço com sol duro e luz da Terra; utilitários de modelagem e de junção por material. |
| `iss.js` | `makeStation(L, {porthole})` | Estação espacial: treliça, painéis solares, radiadores, módulos e `ports.cargo`. |
| `cargueiro.js` | `makeCargo` | Nave de carga com porão, corte (`cutaway`), queima, RCS, aquecimento e quebra (`breakup`). |
| `modulo.js` | `makeModule(L, {length, window, xray, keep, clutter})` | Interior de módulo da estação em corte: racks, cabos, corrimãos, velcro e janela. Também exporta `makeKit`, que junta peças por material. |
| `vaso.js` | `makeToilet(L, {curtain})` | Vaso a vácuo da estação: assento, funil e mangueira, ventilador com voluta, motor e rotor, recipiente com saquinho e cortina. |
| `coco.js` | `makePoop(L, {size, seed})` | Cocô estilizado (espiral de 3 gomos, úmido). |
| `astronauta.js` | `makeAstronaut(L, {outfit:'iss'\|'apollo', seed})` | Boneco rígido sobre SkinnedMesh, com 4 draw calls. Dedos com falanges e rosto com expressões. O outfit 'iss' usa macacão de voo azul com patches genéricos e headset. Usa `POSES` e `mixPose`. |
| `materials.js` | `panelWhite`, `fabric`, `foil`, `plastic`, … | Materiais com grão triplanar. Não use `.clone()`: crie um material novo. |

## Locais por cenário

- **`apollo/capsule.js`:** cápsula de comando em meia seção, com painéis, assentos e janelas.
- **`apollo/props.js`:** saco com anel adesivo e germicida, fita, guardanapo, lista de verificação, relógio e a cena da lente.
- **`banheiro/maquina.js`:** baia (`makeStall`), rack de reciclagem com tambor (`makeRecycler`) e tanque (`makeTank`).
- **`agua/*`:** rack de reciclagem de água em corte (destilador, condensador, filtros, reator, sensor), bebida e painel de porcentagem.
- **`lixo/recipiente.js`:** recipiente com camadas prensadas, pistão e tampa de transporte. `lixo/lixo.js` traz sacos, embrulhos e recipientes fechados.
- **`reentrada/streak.js`:** risco de fogo (`Streak`). `reentrada/mar.js` traz mar ao entardecer, barco de pesca com lampião e marinheiro.

## Lições

- O shader da Terra era o maior custo do episódio, com ~5 s/quadro. Os cortes que funcionaram:
  - triplanar só onde o peso é relevante;
  - oitavas abaixo do pixel trocadas pela média;
  - gradientes analíticos.
  
  O custo caiu para menos da metade sem mudança visível.
- Nuvens: limiar estreito dá blocos, base suave demais dá borrão. Use base de 4 oitavas, borda curta por `fwidth`, fiapos só na borda e textura de brilho dentro da nuvem.
- O GTAO desenha quadrados escuros em volta de objetos aditivos ou sem `depthWrite`. Esconda-os no passe de normais.
- Material transparente dentro de outro transparente não aparece. Use conteúdo opaco por dentro.
- Velcro e detalhes pequenos longe da borda do corte. Muitos quadradinhos escuros viram "confete" na tela.
