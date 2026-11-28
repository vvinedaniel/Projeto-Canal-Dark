# Ep. 04 — modelos novos reutilizáveis

Todos em `src/sets/obra/<módulo>/`, procedurais (sem baixar nada), determinísticos (sem `Math.random`), animados por
progresso 0..1 (`S.build.*`) e/ou por `t`, funcionando de trás para a frente (rebobinar). Materiais de
`src/sets/obra/materials.js` (textura triplanar: concreto, aço, tinta, vergalhão, solo, asfalto, madeira, borracha,
grama, fluido estabilizante, vidro de fachada que reflete a cidade). Índice geral de todos os episódios:
`../biblioteca/README.md`.

## Materiais e utilidades
| Peça | Arquivo | Uso |
|---|---|---|
| Materiais realistas (triplanar, sem UV) | `materials.js` | `Mt.concrete()`, `Mt.wetConcrete()`, `Mt.steel()`, `Mt.paint(cor)`, `Mt.rebar()`, `Mt.soil(cor)`, `Mt.asphalt()`, `Mt.wood()`, `Mt.rubber()`, `Mt.grass()`, `Mt.slurry()`, `Mt.facadeGlass(shared)`, `Mt.brightMetal(shared)`; `Mt.grain(m, o)` injeta a textura em qualquer MeshStandard |
| Poeira instanciada | `materials.js` | `Mt.dust(parent, { n, color, size })` → `d.update(t, cam, emissores, quantidade)` |
| Raio-x de material | `materials.js` | `Mt.xray(m, x)` (troca `transparent` com `needsUpdate`) |
| Reflexo da cidade no vidro | `../obra.js` | CubeCamera única no estado pronto, com a torre escondida (`shared.envHide`) → PMREM → `shared.envMats` |
| Céu de estúdio ao entardecer | `../obra.js` (`sky`) | domo em degradê que acompanha a câmera (azul no alto, âmbar no horizonte, brilho do sol) |
| Merge com revelação por drawRange | `torre/kit.js` | `new Merge()` + `reveal(mesh, n)`: um material = 1 draw call, revelado peça a peça (andar a andar) |
| Flexão de oscilação na CPU | `torre/kit.js` (`bender`) | aplica `St.swayDx/swayRot` vértice a vértice |
| Bake por material/cor de vértice | `estacas/parts.js`, `escavacao/kit.js`, `radier/kit.js` | junta malhas por material; pools instanciados de cilindros, hastes cromadas, cabos, pneus |
| Esteiras, treliças, hélices, meia seção | `estacas/parts.js` | `tracks`, `lattice`, `helixGeo`, `halfSectionGeo`, `rod`/`placeRod` |
| Trajetos de veículos (frente/ré) | `escavacao/kit.js` (`route`), `radier/kit.js` | posição/rumo por segmentos, função pura de t |

## Pessoas
| Modelo | Arquivo | Peças e animação |
|---|---|---|
| Operário | `cidade/people.js` → `shared.makeWorker({ pose, color, vest, seed, rig })` | capacete, colete com faixas refletivas, botas, luvas; poses stand/point/crouch/clipboard/carry/hold/shovel/walkA/walkB; `rig:true` expõe juntas e `walk(fase)`; ~405 triângulos |
| Pessoa civil | `cidade/people.js` → `shared.makePerson()` | roupas variadas; `shared.personGeo/personMat` para InstancedMesh |
| Operário articulado instanciado | `sondagem/kit.js`, `radier/crew.js` | 1 InstancedMesh por segmento do corpo; ciclo de caminhada; poses de puxar, agachar, vibrar |

## Máquinas
| Modelo | Arquivo | Peças e animação |
|---|---|---|
| Perfuratriz rotativa (estaca escavada) | `estacas/rig.js` | esteiras com sapatas e giro no lugar, superestrutura giratória, cabine, contrapeso, mastro em caixão com cilindros, mesa rotativa, **kelly telescópica de 4 seções**, caçamba com fundo basculante e dentes, cabos e roldanas |
| Guindaste de esteira (lança treliçada 42 m) | `estacas/crane.js` | cavalete, tirantes, contrapesos, moitão; calcula giro e ângulo da lança para um alvo |
| Guindaste com clamshell (parede diafragma) | `escavacao/machines.js` | lança de 24 m, caçamba de mandíbulas hidráulica com cilindros e mangueira |
| Escavadeira hidráulica e caminhão basculante | `escavacao/machines.js` | ciclo cavar/girar/despejar, báscula, rodas girando, ré |
| Caminhão poliguindaste + central de fluido estabilizante | `escavacao/plant.js` | silo com rosca, tanques com agitadores, desarenador com peneira vibratória e hidrociclones, mangotes |
| Betoneira | `estacas/mixer.js`, `radier/trucks.js` | tambor inclinado girando (aletas, faixas), bica orientável, funil, escada, tanque d'água, fio de concreto |
| Caminhão bomba-lança | `radier/trucks.js` | patolas giratórias e telescópicas com sapatas, torre giratória, **lança de 4 seções com IK**, cilindros recalculados, mangote |
| Grua (guindaste de torre) | `torre/grua.js` | montagem peça a peça, mastro em seções que telescopa, ancoragens às lajes, giratória com cabine, lança de 10 seções, carrinho e gancho com ciclo de içamento (vergalhão, fôrmas, caçamba, escoras), desmontagem de cima para baixo |
| Fôrma autotrepante do núcleo | `torre/equip.js` | 3 plataformas, revestimento amarelo, cilindros hidráulicos, armadura de espera |
| Bomba estacionária + lança de distribuição | `torre/equip.js` | pistões trabalhando, tubulação até o núcleo, lança que gira seguindo a concretagem |
| Elevador de cremalheira | `torre/equip.js` | mastro, ancoragens, cabine subindo e descendo |
| Tripé de sondagem SPT | `sondagem/tripod.js` | roldana, corda, **martelo de 65 kg** em golpes ritmados, hastes com luvas, cabeça de bater, guincho a motor, cabeçote rotativo |
| Caminhão de sondagem | `sondagem/truck.js` | carroceria de madeira, rack de hastes, tanque IBC, giroflex |
| Minigrua de fachada | `fachada/panels.js` | carrinho, cabo, balancim, cavalete de módulos |

## Obra e estrutura
| Modelo | Arquivo | Peças e animação |
|---|---|---|
| Estaca escavada em meia seção | `estacas.js` | furo com fluido, camisa, gaiola (barras + espiral + roletes), tremonha, concreto subindo e expulsando o fluido, arrasamento com esperas |
| Gaiola de armadura | `estacas.js`, `escavacao/dwall.js`, `radier/rebar.js` | barras longitudinais, espiral/estribos, alças de içamento |
| Parede diafragma | `escavacao/dwall.js` | mureta-guia, vala sob fluido, painéis com juntas, viga de coroamento, tirantes em corte |
| Radier com duas malhas | `radier/rebar.js` | barras montadas uma a uma, caranguejos, punção, arranques de pilar e cortinas do núcleo, concretagem em camadas, cura com mantas |
| Andar em obra | `torre/andar.js` | escoras, vigas H20, compensado, malha dupla, concreto avançando, fôrmas de pilar com aprumadores, bandejas, guarda-corpos, telas |
| Torre de concreto + subsolo | `torre/estrutura.js` | pilares afinando, lajes, núcleo, rampas, coroamento; 1 draw call por tipo de concreto |
| Fachada unitizada | `fachada/panels.js` | ~3.200 módulos instanciados (vidro, peitoril, caixilho), janelas acesas por shader, quinas, aletas do coroamento |
| Térreo de prédio de escritórios | `fachada/finish.js` | pé-direito duplo, porta giratória, marquise com tirantes, floreiras, árvores, bancos, postes |

## Didática
| Modelo | Arquivo | Uso |
|---|---|---|
| Setas de carga (peso, ponta, atrito lateral) | `estacas.js` | `S.load` — amarelo/laranja/ciano, bulbo de pressão na ponta, partículas no contato |
| Distribuição pelo radier | `radier/arrows.js` | leque dentro do radier até as estacas + setas verdes radier → solo |
| Vento ao redor de edifício | `fachada/wind.js` | fitas de escoamento potencial animadas no shader + setas com perfil de vento |
| Monitoramento de recalque | `fachada/settle.js` | pino, mira, nível óptico no tripé, linha de visada, indicador com faixa "limite de projeto" (sem números) |
| Simulação hipotética de recalque diferencial | `cidade/demo.js` | prédio genérico em sapatas rasas inclinando, bulbos de tensão, fissuras crescendo |
| Bloco de solo em camadas | `terreno/soilmat.js` | um shader para todas as camadas (contatos ondulados iguais em JS e GLSL), litologia por camada, máscara de furos na face, janela circular de raio-x, bulbo de tensões |
| Sondagem: perfil de resistência e caixas de amostras | `sondagem/profile.js`, `sondagem/bench.js` | barras por metro sem números; caixas com compartimentos por metro |

## Cidade
`cidade/streets.js` (asfalto com remendos, faixas, meio-fio, bueiros, semáforos com ciclo, postes), `cidade/buildings.js`
(prédios procedurais de 4 tipos com telhados técnicos), `cidade/traffic.js` (carros, SUV, caminhão-baú, ônibus parando no
ponto, sem sobreposição, recortados pela borda da maquete), `cidade/site.js` (tapume, portão de correr, contêineres,
banheiros químicos, baias, placa de obra).
