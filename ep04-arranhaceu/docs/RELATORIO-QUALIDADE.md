# Ep. 04 — relatório de qualidade (antes e depois do render final)

Filme: 121 s, 3.630 quadros, 1080×1920, 30 fps, render direto na resolução final (sem upscale), sem reduzir
nenhuma configuração de qualidade (MSAA 4×, GTAO em meia resolução, sombra 4096, ACES).

## 1. Validação visual (antes do render definitivo)
- **25 etapas** (`docs/etapas.json`), 4 quadros por etapa com todos os módulos ligados (`tools/validate.sh` →
  `out/valid/etapa-NN.jpg`): **0 erros de página**.
- **11 testes animados** (`out/anim/*.mp4` + tiras): sondagem SPT, perfuratriz/kelly, escavação, gaiola içada,
  concretagem submersa, radier, time-lapse das estacas, andares, grua, oscilação ao vento, recalque. Reunidos em
  `out/teste/testes-animados.mp4` e enviados ao cliente junto com 6 folhas temáticas (escala, sondagem/escavação,
  estacas, radier, torre/fachada, recalque/final).
- **Benchmark** (`tools/bench3.cjs`, resolução final): média 6,8 s/quadro com captura; picos de ~10 s em 65 s e
  100 s; 420–950 draw calls, 1,7–2,7 M triângulos. No render real: 3,9–4,9 s/quadro.

## 2. Os cinco pontos pedidos pelo cliente
| Ponto | Como foi atendido |
|---|---|
| Escala real | operários com capacete/colete, pedestres, carros, ônibus, caminhões e máquinas em escala de 1:1 com a torre; vizinhos de 2–18 andares contra 40 andares |
| Construção progressiva | estacas uma a uma (time-lapse com selo de tempo), radier em camadas, andares revelados peça a peça (escoras → fôrmas → armadura → concreto), núcleo com fôrma trepante à frente, fachada subindo depois da estrutura; nada aparece "do nada" e tudo rebobina |
| Máquinas funcionais | perfuratriz com kelly telescópica e caçamba que despeja, clamshell, escavadeira e caminhões em ciclo, guindaste içando a gaiola, betoneiras girando, bomba-lança com IK, grua com ciclos de içamento, elevador de obra, martelo SPT em golpes |
| Materiais e luz | textura triplanar (concreto, aço, solo, asfalto, madeira, vergalhão), vidro que reflete a cidade (CubeCamera + PMREM), céu de entardecer, sol quente com sombra e oclusão ambiente |
| Final cinematográfico | do topo da torre até a fundação em corte, terminando no plano geral da torre inteira com as 64 estacas no bloco de solo |

## 3. Problemas encontrados e corrigidos
1. Textura granulada demais → menos oitavas, relevo ×0,35, escalas maiores.
2. Vidro marrom e gancho com cara de noite → céu mais claro; o vidro reflete degradê azul→dourado.
3. Plano final escondido pela cartela e estacas pouco visíveis → câmeras novas; cartela em 120,5 s.
4. Setas de carga (ponta/atrito) pequenas → ampliadas; câmeras recuadas para a ponta não cair sob a legenda.
5. Rótulos fora do quadro ou sob a legenda → reposicionados (camadas, SPT, parede diafragma, tirantes, ponta, bomba).
6. Retângulo escuro na face antes da parede diafragma → furo da mureta-guia só existe depois que a obra começa.
7. Elevador de obra tapando o recalque → desmontado antes do trecho.
8. Fôrma do núcleo "flutuando" ~1 s em 71 s → início do núcleo em 72,0 s.
9. Rampa provisória cobrindo estacas no time-lapse → essas estacas executadas por último.
10. Simulação hipotética cortada no quadro → câmera nova; selo "Cenário hipotético ilustrativo — inclinação exagerada".

## 4. Honestidade técnica (o que está escrito na tela)
- "Cenário hipotético ilustrativo — inclinação exagerada" (prédio genérico em sapatas rasas).
- "Movimento exagerado para visualização" (vento) e "Deslocamento exagerado para visualização" (recalque).
- "Edifício e fundação fictícios" e "Dimensões ilustrativas — não é um projeto estrutural".
- Nenhuma cota, carga ou número de projeto na tela; o perfil SPT aparece em barras sem números. Base em `docs/CIENCIA.md`.

## 5. Áudio
Narração entregue; efeitos sintetizados em `tools/sfx_ep04.py` (perfuratriz, martelo SPT, guincho, betoneira, bomba,
vento, rangido etc.) com as mesmas deixas da tela; mixagem `tools/mix.sh` (alvo −14 LUFS, pico ≤ −1 dBTP).
**Medido no mix final:** −14,0 LUFS integrado, true peak −1,5 dBTP, LRA 2,0 LU, 48 kHz estéreo, 121,0 s. Vídeo final: H.264 1080×1920, 30 fps, 3.630 quadros, AAC; 324 MB (original) e versão leve de ~2 passes.

## 6. Limitações conhecidas
- Render por software (SwiftShader): ~4–5 s/quadro, ~4 h por episódio nesta máquina. Correções pontuais com `tools/patch.cjs`.
- Pessoas e veículos são estilizados (procedurais, sem captura de movimento).
