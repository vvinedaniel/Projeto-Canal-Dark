# Biblioteca de modelos — Mundo por Dentro

Índice de tudo que já foi modelado e pode ser reaproveitado nos próximos episódios. Todos os modelos são **procedurais**
(three.js, sem arquivos baixados), **determinísticos** (sem `Math.random`; animação = função pura de `t` ou de um
progresso 0..1) e funcionam de trás para a frente (rebobinar). Detalhes de cada episódio em `epNN/docs/MODELOS.md`.

## Como reaproveitar
1. Copie o arquivo do modelo (e o `kit.js`/`parts.js` do mesmo módulo, se ele importar) para o módulo do episódio novo.
2. Use os **materiais realistas** de `biblioteca/materiais.js` (cópia canônica de `ep04-arranhaceu/src/sets/obra/materials.js`):
   textura triplanar em coordenadas do mundo, sem UV, funciona em geometria mesclada. É o padrão gráfico a partir do Ep. 04.
3. Troque as cotas pelo `layout.js` do episódio novo e ligue as fases ao `state.js` (o modelo só lê progressos 0..1).
4. Desempenho: junte por material (`bake`/`Merge`), instancie repetições, esconda o que não está em uso.

## Materiais, luz e utilidades
| Peça | Onde |
|---|---|
| Concreto (fresco/curado), aço, tinta industrial com desgaste, vergalhão, solo, asfalto, madeira, borracha, grama, fluido de perfuração | `biblioteca/materiais.js` |
| Vidro de fachada que reflete a cidade (cubemap único + PMREM) e céu de entardecer | `ep04-arranhaceu/src/sets/obra.js` + `Mt.facadeGlass` |
| Poeira instanciada | `Mt.dust` |
| Água com ondulação e cáusticas contínuas | `ep01-descarga/src/lib.js` (`L.water`, `waterize`) — está na `lib.js` de todos os episódios |
| Merge revelado por drawRange (1 draw call, revela peça a peça) | `ep04-arranhaceu/src/sets/obra/torre/kit.js` |
| Bake por material, pools instanciados, trajetos de veículos | `ep04-arranhaceu/src/sets/obra/{estacas/parts.js, escavacao/kit.js, radier/kit.js}` |
| Lente de ampliação ilustrativa (2º renderizador) | `ep03-torneira/src/main.js` (`ui.micro`) |
| Selos de tempo ("Dias depois") e selos didáticos | `ep04-arranhaceu/src/main.js` (`ui.badge`, `ui.seal`) |

## Pessoas
| Modelo | Onde |
|---|---|
| Operário com capacete e colete (9 poses, juntas, caminhada) e pessoa civil | `ep04-arranhaceu/src/sets/obra/cidade/people.js` |
| Operários instanciados (1 draw call por segmento) | `ep04-arranhaceu/src/sets/obra/{sondagem/kit.js, radier/crew.js}` |
| Mão articulada (falanges, unha, punho, manga) | `ep01-descarga/src/sets/casa.js`, `ep03-torneira/src/sets/mundo/casa/hand.js` |

## Máquinas de obra
| Modelo | Onde |
|---|---|
| Perfuratriz rotativa com kelly telescópica e caçamba | `ep04-arranhaceu/src/sets/obra/estacas/rig.js` |
| Guindaste de esteira (lança treliçada, mira automática) | `ep04-arranhaceu/src/sets/obra/estacas/crane.js` |
| Guindaste com clamshell | `ep04-arranhaceu/src/sets/obra/escavacao/machines.js` |
| Escavadeira hidráulica, caminhão basculante | `ep04-arranhaceu/src/sets/obra/escavacao/machines.js` (melhorados do `ep02-alagamento/src/sets/cidade/reservoir/machines.js`) |
| Betoneira | `ep04-arranhaceu/src/sets/obra/estacas/mixer.js`, `radier/trucks.js` |
| Caminhão bomba-lança (lança de 4 seções com IK) | `ep04-arranhaceu/src/sets/obra/radier/trucks.js` |
| Grua com montagem, telescopagem, içamento e desmontagem | `ep04-arranhaceu/src/sets/obra/torre/grua.js` (versão simples: `ep02-alagamento/src/sets/cidade/city/machines.js`) |
| Fôrma autotrepante, bomba estacionária, lança de distribuição, elevador de cremalheira | `ep04-arranhaceu/src/sets/obra/torre/equip.js` |
| Tripé de sondagem SPT com martelo, caminhão de sondagem | `ep04-arranhaceu/src/sets/obra/sondagem/{tripod,truck}.js` |
| Central de fluido estabilizante + caminhão poliguindaste | `ep04-arranhaceu/src/sets/obra/escavacao/plant.js` |
| Munck, vibroacabadora, rolo, mini-carregadeira | `ep02-alagamento/src/sets/cidade/{drainage/crane.js, city/machines.js, green/machines.js}` |
| Bomba centrífuga em corte, motobomba, válvulas | `ep02-alagamento/src/sets/cidade/reservoir/pump.js`, `ep03-torneira/src/sets/mundo/captacao/pumps.js` |

## Estruturas e construção progressiva
| Modelo | Onde |
|---|---|
| Estaca escavada (furo, fluido, gaiola, tremonha, concreto subindo, arrasamento) | `ep04-arranhaceu/src/sets/obra/estacas.js` |
| Parede diafragma com tirantes | `ep04-arranhaceu/src/sets/obra/escavacao/dwall.js` |
| Radier com duas malhas, arranques, concretagem e cura | `ep04-arranhaceu/src/sets/obra/radier/rebar.js`, `radier.js` |
| Andar em obra (escoras, fôrmas, armadura, concreto), torre, subsolo | `ep04-arranhaceu/src/sets/obra/torre/{andar,estrutura}.js` |
| Fachada unitizada de vidro (instanciada, janelas acesas) e térreo | `ep04-arranhaceu/src/sets/obra/fachada/{panels,finish}.js` |
| Piscinão, galerias, bocas de lobo, pavimento permeável | `ep02-alagamento/src/sets/cidade/` |
| Captação, ETA completa, reservatórios, torre d'água, hidrômetro, caixa-d'água com boia | `ep03-torneira/src/sets/mundo/` (`docs/MODELOS.md`) |
| Vaso sanitário, rede de esgoto, ETE | `ep01-descarga/src/sets/` |

## Cidade e terreno
| Modelo | Onde |
|---|---|
| Ruas com sinalização, semáforos, postes; prédios procedurais (4 tipos); tráfego sem colisões; canteiro com tapume | `ep04-arranhaceu/src/sets/obra/cidade/` |
| Bloco de solo em camadas (shader único, litologia, máscara de furos, janela de raio-x) | `ep04-arranhaceu/src/sets/obra/terreno/soilmat.js` |
| Relevo, represa, rios, barragem, vegetação | `ep03-torneira/src/sets/mundo/terreno/` |
| Cidade com alagamento e água contínua | `ep02-alagamento/src/sets/cidade/` |

## Didática
| Modelo | Onde |
|---|---|
| Setas de carga (peso, ponta, atrito), distribuição pelo radier | `ep04-arranhaceu/src/sets/obra/estacas.js`, `radier/arrows.js` |
| Vento contornando edifício, oscilação por pavimento | `ep04-arranhaceu/src/sets/obra/fachada/wind.js`, `state.js` (`swayDx/swayRot`) |
| Monitoramento de recalque (pino, nível óptico, indicador sem números) | `ep04-arranhaceu/src/sets/obra/fachada/settle.js` |
| Simulação hipotética (prédio inclinando, bulbos, fissuras) | `ep04-arranhaceu/src/sets/obra/cidade/demo.js` |
| Perfil de sondagem e caixas de amostras | `ep04-arranhaceu/src/sets/obra/sondagem/{profile,bench}.js` |
| Linha piezométrica e manômetros, fluxo com chevrons/partículas | `ep03-torneira/src/sets/mundo/cidade/piezo.js`, `lib.js` (`Flow`, `Chevrons`) |
