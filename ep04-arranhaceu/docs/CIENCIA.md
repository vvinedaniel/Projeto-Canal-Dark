# Ep. 04: "Por que os arranha-céus não afundam?" (validação científica)

Data: 28/11/2026. Escopo: um arranha-céu **fictício** em concreto armado, com fundação em **radier estaqueado**
(piled raft / CPRF) sobre **estacas escavadas com fluido estabilizante**. Este documento vale para o roteiro,
o storyboard, os rótulos e a modelagem.

## 0. Como esta checagem foi feita (e seus limites)

- As buscas foram feitas com WebSearch. **O WebFetch não abriu nenhuma página**: scielo.br, issmge.org, fhwa.dot.gov,
  tuprints (TU Darmstadt), prefeitura.pbh.gov.br e repositorio.ifpb.edu.br deram "host fora da rede permitida".
  Por isso as citações vêm dos trechos que a busca devolveu, e não da leitura das páginas inteiras. Firecrawl e serviços pagos não foram usados.
- As normas ABNT são pagas e não têm texto aberto. O que aparece abaixo como "valor da norma" foi conferido em fontes
  secundárias (trabalhos acadêmicos, catálogos, cadernos técnicos). Quando nem isso foi possível, o item está marcado
  como **[não confirmado nesta sessão]**. Nenhum número com essa marca deve ir para a tela.
- Edições vigentes (conferidas em catálogos):
  - **NBR 6122** (Projeto e execução de fundações): edição 2019, com emenda/versão de 03/2022 listada no catálogo.
  - **NBR 6484:2020** (SPT): publicada em 10/2020.
  - **NBR 8036:1983** (programação de sondagens): aparece como "Vigente". Não achei prova de que tenha sido cancelada.
    Além dela, a NBR 6122:2019 (item 4.3) exige uma campanha de investigação geotécnica preliminar.
  - **NBR 6123:2023** (Forças devidas ao vento): publicada em 12/2023, substitui a edição de 1988 e traz um novo mapa de isopletas.
  - **NBR 6118:2023** (Projeto de estruturas de concreto).

## 1. Decisão: qual estaca usar

**Escolha: estaca escavada mecanicamente com fluido estabilizante (bentonita ou polímero), feita com perfuratriz
rotativa de haste telescópica (kelly bar) e caçamba (bucket) ou trado.** É a estaca de grande diâmetro usada sob torres altas.

Motivos:
1. **A narração descreve essa estaca e não a hélice contínua.** O texto diz: "dentro dessas perfurações são instaladas
   enormes estruturas de aço, **que recebem concreto**", ou seja, primeiro o aço e depois o concreto. Na estaca
   escavada com fluido a gaiola de armadura desce antes da concretagem submersa. Na **hélice contínua a ordem é a
   inversa**: o concreto é injetado pela haste enquanto o trado sobe, e a armadura é empurrada para dentro do concreto
   fresco, com comprimento limitado (o Caderno de Encargos da PBH registra que "o comprimento máximo da armadura é
   limitado devido ao processo executivo").
2. **Diâmetro, profundidade e carga.** Os torres altas documentadas na literatura usam estacas escavadas de 1,2 a 2,5 m de diâmetro e de
   30 a 50 m de comprimento. Exemplos: Burj Khalifa, estacas escavadas de 1,5 m com cerca de 47 a 50 m (Poulos & Bunce);
   Incheon Tower, 172 estacas escavadas de 2,5 m (Poulos); Messeturm, 64 estacas com média de 30 m (Katzenbach).
   No Brasil a hélice contínua chegou a cerca de 24 m e 1,0 a 1,2 m de diâmetro (Instituto de Engenharia; trabalhos da UFRJ).
   Ela serve muito bem para prédios médios, mas é menos representativa de uma torre.
3. **Estaca-raiz não serve para este papel.** Ela tem pequeno diâmetro (micro-estaca) e é usada em reforço e em
   contenções. Não deve aparecer como fundação principal.

Fontes: apostila de fundações profundas da USP (PEF3405) e "Aula 6 Estacas"; Caderno Técnico SINAPI/CAIXA
"Estacas broca, Strauss e escavada com fluido estabilizante"; Caderno de Encargos SUDECAP/PBH, cap. 4;
Instituto de Engenharia, "Hélice contínua". URLs na seção 13.

## 2. Afirmação por afirmação da narração

| # | Trecho | Veredito | O que a imagem pode mostrar com segurança |
|---|---|---|---|
| 1 | "prédio que pesa milhares de toneladas" | **Correta** (é até modesta: uma torre de 40 pavimentos pesa dezenas de milhares de toneladas; estimativa de ordem de grandeza, sem número na tela) | Torre pronta e setas de carga descendo pelos pilares e pelo núcleo |
| 2 | "fica de pé sem afundar" | **Correta com ressalva**: todo prédio **recalca** um pouco. "Não afundar" quer dizer recalque pequeno e controlado (seção 9) | Não mostrar "zero movimento". Nos itens 17 e 18 o vídeo mostra o recalque pequeno |
| 3 | "gigantesca estrutura que você nunca consegue enxergar" | **Correta** | Corte do terreno com radier e estacas sob a torre |
| 4 | "descobrir o que existe debaixo do terreno" | **Correta**. NBR 6122:2019 item 4.3 e NBR 8036 | Sondagens em vários pontos do terreno |
| 5 | "máquinas perfuram o solo e coletam amostras de diferentes profundidades" | **Correta**. No SPT sai uma amostra por metro (NBR 6484:2020) | Tripé SPT, amostrador saindo com solo, amostras etiquetadas por profundidade (seção 3) |
| 6 | "ajudam a descobrir quanto peso o terreno consegue suportar" | **Correta com ressalva**: o NSPT entra em métodos semiempíricos (Décourt-Quaresma 1978, Aoki-Velloso) e em correlações. A capacidade final é verificada em projeto e por provas de carga | Perfil de sondagem com camadas e NSPT por metro (barras), sem valores de capacidade |
| 7 | "começa a preparação da fundação" | **Correta** | Escavação e contenção (seção 4.3) |
| 8 | "Grandes máquinas perfuram o solo, criando espaços que podem atingir dezenas de metros" | **Correta**. Torres usam de 30 a 50 m | Perfuratriz rotativa com kelly e caçamba e a coluna de fluido; corte mostrando a profundidade proporcional |
| 9 | "são instaladas enormes estruturas de aço" | **Correta com ressalva**: são **gaiolas de armadura** (barras longitudinais e estribos ou espirais), não perfis ou tubos de aço | Gaiola içada por guindaste de esteira e descida dentro do furo com fluido |
| 10 | "que recebem concreto e formam as chamadas estacas" | **Correta**: concretagem submersa com tubo tremonha, de baixo para cima, deslocando o fluido | Concreto subindo, fluido sendo deslocado e recolhido |
| 11 | "Parte da carga pela ponta ... parte pelo contato das laterais" | **Correta**: resistência de ponta e atrito lateral (seção 6) | Setas de atrito ao longo do fuste e de ponta na base |
| 12 | "Sobre essas estacas, pode ser construída uma gigantesca base de concreto armado, chamada radier" | **Correta**. "Pode" é honesto, porque também existem blocos de coroamento | Radier contínuo sobre todas as estacas, com duas malhas de armadura |
| 13 | "Essa estrutura ajuda a distribuir o peso" | **Correta com ressalva**: no radier **estaqueado** o radier também **apoia diretamente no solo** e leva parte da carga. As estacas reduzem sobretudo o recalque (Poulos 2001) | Setas do radier para o solo (pressão de contato) **e** setas para as estacas |
| 14 | "Guindastes transportam materiais; pilares, vigas, lajes e núcleo" | **Correta com ressalva**: muitas torres de concreto usam laje plana (às vezes protendida) sem vigas. "Vigas" pode ficar só na periferia, como vigas de borda | Grua de torre, núcleo subindo à frente dos pavimentos, pilares, lajes (seção 7) |
| 15 | "quanto mais alto ... maior o desafio do vento" | **Correta**. NBR 6123:2023. No Brasil (sismicidade baixa) o vento costuma comandar o projeto lateral das torres | Linhas de vento, pressão na fachada, deformada **exagerada e rotulada** |
| 16 | "projetada para resistir ... e permitir pequenas movimentações controladas" | **Correta** (estado-limite de serviço da NBR 6118, mais conforto) | Topo oscilando, exagerado e rotulado |
| 17 | "edifícios gigantescos podem apresentar pequenos deslocamentos e acomodações no solo" | **Correta**. Recalque é esperado. A NBR 6122 exige monitoramento em certos casos | Pinos de recalque nos pilares e nivelamento |
| 18 | "manter esses movimentos dentro de limites seguros" | **Correta**. Os limites são **de projeto**, de cada obra | Faixa verde "dentro do limite de projeto", **sem número** |
| 19 | "milhares de toneladas de concreto, aço e vidro" | **Correta** | Fachada de vidro fechando por pavimento |
| 20 | "a parte responsável por transmitir esse peso continua escondida" | **Correta** | Raio-x final mostrando o sistema inteiro: torre, radier, estacas, camadas |

## 3. Sondagem SPT (NBR 6484:2020) e sondagem mista

**Como funciona (correta):**
- **Torre (tripé)** de tubos de aço, com cerca de 5 a 6 m de altura, roldana no topo e corda ou cabo. Sondas manuais com
  cabrestante a motor são muito comuns. Também existem sondas mecanizadas e automáticas, e um trabalho cita sondas
  automáticas com martelo de 64,9 a 65 kg e queda nominal de 750 mm, conforme a NBR 6484:2020.
- **Martelo de 65 kg**, com **queda livre de 75 cm**, sobre a composição de hastes. Energia teórica de cerca de 478 J.
  Fontes: PUC Goiás; UEM; boletins de sondagem que citam a NBR 6484:2020.
- **Amostrador padrão** (tipo Raymond-Terzaghi): tubo bipartido com sapata cortante e cabeça com válvula,
  **diâmetro externo de 50,8 mm e interno de 34,9 mm** (boletim de sondagem que cita a NBR 6484/2020).
- **Ensaio a cada metro.** O amostrador é cravado **45 cm em três trechos de 15 cm**, e **NSPT é a soma dos golpes dos 30 cm
  finais**. A haste leva marcas de giz a cada 15 cm.
- **Avanço entre ensaios:** trado (concha ou helicoidal) acima do nível d'água. Quando o trado não avança ou abaixo da água,
  usa-se **trépano com circulação de água (lavagem)** e **tubo de revestimento**. [Detalhes de diâmetros e critérios
  da edição 2020 não confirmados nesta sessão; a revisão de 2020 mudou tubos de revestimento, locação de furos e critério de parada (PUC Goiás).]
- **Amostras**: cada uma vai para um recipiente (pote ou saco) etiquetado com obra, furo e profundidade, e é classificada
  em textura, cor e consistência ou compacidade.
- **Nível d'água**: anota-se a profundidade em que a água aparece e faz-se nova leitura depois da estabilização.
  [O intervalo exato exigido pela norma não foi confirmado; não pôr em tela.]
- **Resultado**: um perfil por furo com camadas, NSPT por metro e nível d'água.
- **Quantidade e posição dos furos**: NBR 8036 (por exemplo, no mínimo 2 furos para projeção até 200 m², número que
  cresce com a área). Para a torre, mostrar **vários furos** espalhados (5 ou mais), nunca um só.

**"Impenetrável":**
- "Impenetrável à percussão" quer dizer que o amostrador ou o trépano **não avança mais** pelos critérios de paralisação da norma
  (a NBR 6484:2020, item 5.2.4.2, trata do furo parado por impenetrabilidade). **Isso não prova que há rocha**:
  pode ser um matacão, pedregulho ou solo muito compacto.
- Para confirmar a rocha faz-se a **sondagem mista**: SPT no solo e, a partir do impenetrável, **sondagem rotativa**
  com coroa diamantada e barrilete, que tira **testemunhos cilíndricos**. Nela se medem a recuperação e o **RQD**
  (DNER-PRO 102/97 e DNER-PAD 111/97, DNIT).

**Pode mostrar:** tripé, martelo erguido e caindo, marcas de 15 cm na haste, amostrador aberto com solo, potes
etiquetados, contador de golpes estilizado ("golpes nos 30 cm finais"), perfil com barras de NSPT crescendo com a profundidade
(valores ilustrativos e sem rótulo numérico), caixa de testemunhos de rocha.
**Não mostrar:** um único furo decidindo tudo; "impenetrável = rocha"; perfuratriz de estaca no lugar da sonda SPT.

## 4. Estaca escavada com fluido: execução e sequência da obra

### 4.1 Etapas de uma estaca (em ordem)

1. **Locação** do eixo pela topografia.
2. **Camisa-guia metálica** (tubo curto) cravada ou vibrada no topo, para proteger a boca do furo contra desmoronamento
   e guiar a ferramenta (apostila USP).
3. **Perfuração** com perfuratriz rotativa: kelly bar telescópica, com **caçamba (bucket)** no solo e **trado** em solo
   coesivo, ou ferramentas para rocha branda. A caçamba sobe cheia, gira e esvazia ao lado do furo.
4. **Fluido estabilizante** (lama bentonítica ou polímero) mantido **acima do nível do lençol** dentro do furo. É o empuxo do fluido
   que segura as paredes. Na obra, mostrar **silos ou tanques de fluido, bomba e desarenador**.
5. **Limpeza do fundo** e **troca ou desarenação do fluido** antes da concretagem, com air-lift ou bomba submersa (apostila USP).
   Fluido denso prejudica a aderência entre armadura e concreto (apostila USP).
6. **Descida da gaiola de armadura** com guindaste (de esteira), em um ou mais segmentos emendados na boca do furo,
   com espaçadores ("roletes" ou "pastilhas") para garantir o cobrimento.
7. **Tubo tremonha** descido até o fundo. A **concretagem submersa** é feita **de baixo para cima**, com a ponta da tremonha
   **sempre mergulhada no concreto**. O concreto (fluido, de alto abatimento) sobe e **desloca o fluido**, que é bombeado
   de volta aos tanques.
8. A concretagem vai **além da cota de arrasamento**, porque o concreto do topo fica contaminado pela lama.
   Depois sai a **camisa-guia**.
9. **Arrasamento** (depois da cura e da escavação até a cota do radier): o excesso de concreto é demolido com rompedores até a cota de
   projeto e ficam expostas as **barras de espera**, que serão ancoradas no radier.
10. **Controle**: ensaio de integridade e prova de carga (estática, dinâmica ou bidirecional) por amostragem, conforme o projeto e a NBR 6122.
    [Número mínimo de ensaios da norma não confirmado; não pôr em tela.]

Concreto: o Caderno de Encargos PBH (adaptado da ABNT 2022) indica **C30** para estaca escavada com fluido nas classes de
agressividade I e II e C40 nas classes III e IV. Uma fonte secundária (Sienge) diz que a revisão de 2019 baixou o consumo mínimo de cimento de
400 para 350 kg/m³. [Abatimento exato e outros parâmetros não confirmados; não pôr em tela.]

### 4.2 Pode mostrar / evitar
- **Pode:** coluna de fluido marrom-acinzentado (bentonita) no corte; caçamba subindo cheia e girando; camisa no topo; gaiola descendo;
  concreto cinza subindo e empurrando a lama (fronteira nítida com uma faixa contaminada no topo); fluido indo para o tanque;
  arrasamento com esperas expostas.
- **Evitar:** furo seco sem fluido e com parede vertical abaixo do lençol; concreto jogado do topo em queda livre dentro da lama;
  armadura empurrada no concreto (isso é a hélice); a tremonha subindo para fora do concreto.

### 4.3 Escavação geral e estacas: qual vem antes

As duas sequências existem:
- **A. Estacas feitas do nível do terreno, antes da escavação** (comum em subsolos profundos e com lençol alto):
  primeiro a contenção periférica (parede diafragma ou cortina de estacas). As estacas são concretadas só até um pouco acima da
  cota de arrasamento, que fica lá embaixo, e o trecho de cima fica vazio ou é reaterrado. Depois vem a escavação, com tirantes ou estroncas.
  No método invertido (top-down) os pilares podem até ser pré-instalados nas estacas.
- **B. Escavação primeiro, estacas do fundo da cava** (comum com 1 ou 2 subsolos e acesso por rampa): contenção, escavação até a
  cota do radier, perfuratrizes descem e trabalham no fundo.

**Decisão para o vídeo: B**, com contenção periférica visível (parede diafragma em corte). É coerente com a narração
("começa a preparação da fundação. Grandes máquinas perfuram o solo..."), dispensa o trecho de furo vazio, que confunde no celular,
e é uma prática real. A sequência completa está no fim.

Fontes: Instituto de Engenharia (contenções usuais em subsolos: perfis metálicos e parede diafragma);
LTA Singapura (parede diafragma, de estacas ou de estacas-prancha); estudo de caso no Geo-Case Histories Journal com estacas escavadas e
stanchions acima da cota de arrasamento (sequência A).

## 5. Radier, bloco de coroamento e radier estaqueado

- **Radier**: laje contínua de fundação apoiada **diretamente no solo** (fundação rasa).
- **Bloco de coroamento**: peça de concreto sobre um grupo de estacas. No cálculo convencional a carga vai **só para as estacas**
  e o contato bloco-solo é desprezado.
- **Radier estaqueado** (fundação mista, CPRF): a carga vai ao solo **pela base do radier e pelo fuste e pela ponta das estacas**
  (TCC UFSJ, 2021). Em Poulos (2001), *Géotechnique* 51(2):95-113, as estacas entram onde o radier sozinho teria capacidade suficiente
  mas **recalque ou recalque diferencial acima do admissível**. As estacas dão sobretudo **rigidez**, ou seja, controlam o recalque em
  serviço, e o radier dá capacidade na ruptura. A diretriz internacional é a **ISSMGE CPRF Guideline** (TC 212, Katzenbach & Choudhury, 2013).
  Os prédios de Frankfurt (Messeturm: radier de 3 a 6 m sobre 64 estacas de cerca de 30 m, contra 316 estacas de uma solução só com estacas,
  segundo Katzenbach) são o exemplo clássico de economia de estacas.
- **Ressalva normativa:** uma fonte secundária (Sienge) diz que a NBR 6122 **não se aplica** a fundações de "aplicação restrita, como
  sapatas estaqueadas, radiers estaqueados...". Portanto **não afirmar que a NBR 6122 rege o projeto do radier estaqueado**. A base são a
  literatura (Poulos) e a diretriz ISSMGE. A execução das estacas segue a NBR 6122.

**Execução do radier (pode mostrar):**
- Concreto magro (lastro) sobre o fundo arrasado.
- **Duas malhas de armadura**, inferior e superior, com barras grossas em duas direções, apoiadas em **cavaletes ("caranguejos")**,
  armadura de punção e cisalhamento sob o núcleo e os pilares, e **arranques (esperas)** dos pilares e das paredes do núcleo saindo da malha superior.
- **Concreto massa**: o grande volume gera calor de hidratação. Há plano de controle térmico com termopares embutidos, mantas, cura úmida e
  concretagem em **etapas ou camadas com juntas de concretagem** previstas em projeto, ou concretagem contínua com muitos caminhões e bombas.
  Referência de especificação: ACI 301 limita a temperatura máxima a 70 °C e a diferença centro-superfície a 19 °C (35 °F), via FAQ do ACI.
  É critério de especificação e não lei física; o engenheiro pode aceitar outro valor calculado. **Não pôr em tela.**
- **Evitar:** radier fino, uma malha só, concretagem sem caminhões e bombas suficientes, esperas inexistentes.

## 6. Transferência de carga: atrito lateral e ponta

- **Correta:** a capacidade é a soma da **resistência de ponta** e da **resistência lateral (atrito no fuste)**: Qu = qp·Ap + qs·Al
  (Décourt-Quaresma 1978, revisto por Décourt em 1982, 1983, 1996 e 2021).
- **Estacas não precisam chegar à rocha.** Muitas estacas trabalham sobretudo por atrito ("estacas flutuantes"). Exemplos: Frankfurt
  (argila) e o radier estaqueado em geral, que é favorável em argilas rijas e areias compactas (Poulos 2001). O Burj Khalifa está em rocha fraca.
- **Ordem de mobilização:** o atrito lateral se mobiliza com **pequenos deslocamentos** e chega ao máximo primeiro. A ponta só se mobiliza
  por completo com **deslocamentos bem maiores** (material da USP baseado em Velloso & Lopes, 2010; trabalho da Unicamp). O FHWA (GEC 10)
  usa como critério de ruptura da estaca escavada o recalque de **5% do diâmetro** (FHWA 2010). [O "~10% D" para a ponta não foi confirmado
  nesta sessão; não usar número.]
- **Pode mostrar:** ao carregar, setas de atrito acendendo primeiro ao longo do fuste (de cima para baixo) e depois a ponta acendendo;
  o solo ao redor em tons diferentes por camada; uma estaca que **termina no solo** (sem rocha).
- **Evitar:** todas as estacas apoiadas em rocha; texto "a estaca segura o prédio só pela ponta".

## 7. Construção da torre

- **Núcleo de concreto** (escadas, elevadores, shafts) feito com **fôrmas trepantes ou autotrepantes**, avançando **à frente das lajes**,
  em geral 3 a 4 pavimentos adiante (Doka SCP; ForConstructionPros). As fôrmas deslizantes (contínuas) também existem; escolha uma só: **autotrepante**.
- **Pilares, lajes e vigas de borda** seguem o núcleo, com fôrmas e escoramentos e reescoramento nos andares de baixo.
- **Grua (guindaste de torre)**: torres altas usam grua **ascensional** (dentro do núcleo ou ancorada) ou grua externa **ancorada à estrutura**
  por braços de ancoragem a cada certa altura. [Detalhe de ancoragem ao núcleo não confirmado na busca; é prática corrente.]
- **Concreto**: caminhão betoneira, **bomba estacionária**, tubulação vertical subindo pelo prédio e **lança distribuidora (placing boom)** no topo,
  que pode ser integrada à plataforma autotrepante (Doka). **A bomba-lança de caminhão só alcança os primeiros andares**: use-a no radier e no início da torre.
- **Fachada unitizada (cortina de vidro)**: módulos montados em fábrica, na altura de um pé-direito, içados e encaixados **de baixo para cima**,
  presos a ancoragens na borda das lajes, alguns andares abaixo da frente da estrutura (catálogos Feal/Kawneer; monografias Poli-USP).
- **Evitar:** núcleo atrás das lajes; vidro instalado antes da estrutura; bomba-lança de caminhão concretando o 40º andar.

## 8. Vento (NBR 6123:2023 e NBR 6118)

- **NBR 6123:2023** define velocidade básica, fatores e coeficientes de pressão e forma. Para prédios flexíveis (frequência baixa, menor que 1 Hz),
  prevê resposta dinâmica. Torres muito altas costumam passar por **túnel de vento**.
- **Deslocamento lateral, estado-limite de serviço (NBR 6118, tabela 13.3):** o valor usual é **H/1700 no topo e Hi/850 entre pavimentos**,
  para o vento em **combinação frequente (ψ1 = 0,30)**. **O "H/500" sugerido no pedido não é o critério da NBR 6118 para concreto: ajustar.**
  (H/400 e H/500 aparecem em outros contextos, como estruturas de aço e referências estrangeiras.)
  [H/1700 e Hi/850 são conhecimento consolidado e muito citado, mas não li o texto da norma nesta sessão; não pôr na tela.]
- **Conforto (aceleração):** quem sente o movimento é o ocupante, pela **aceleração** e não pelo deslocamento (USGS). Os critérios estão em
  ISO 10137 (2007) e, no código canadense, entre 10 e 30 milli-g, com o limite menor para residências. Não há padrão internacional único.
  Alguns prédios usam **amortecedores** (TMD, de massa sintonizada, ou de líquido). Não mostrar TMD no prédio fictício sem motivo; se aparecer, dizer "alguns prédios".
- **Oscilação no vídeo:** em serviço, H/1700 numa torre de 140 m dá centímetros, que é invisível na escala da maquete. Exagerar é **aceitável**
  se estiver **rotulado**: "**Movimento exagerado para visualização**" (ou "Deformação ampliada ×N"). Mostrar uma régua ou faixa de "limite de projeto"
  sem número. O movimento deve ser uma **flexão suave** da torre (base fixa, topo deslocando), não um balanço rígido girando na base.

## 9. Recalques

- **Todos os edifícios recalcam.** O **recalque total** é a média do afundamento. O **diferencial** é a diferença entre pontos e gera **distorção
  angular** (δ/L), que é o que trinca as paredes e inclina o prédio. Literatura clássica: Skempton & MacDonald (1956); Bjerrum (1963).
  [Valores 1/500, 1/300 e 1/150 são de memória, não confirmados aqui; **não pôr em tela**.]
- A rigidez do radier **reduz os recalques diferenciais** (Revista do Regne, UFRN).
- **Monitoramento:** a NBR 6122 (desde 2010) torna obrigatório o monitoramento de recalques em certas edificações (trabalhos da UFPB e do UniCEUB).
  [O critério exato, por altura e esbeltez, não foi confirmado.] Na obra: **pinos de recalque** nos pilares do térreo, lidos por
  **nivelamento geométrico de precisão** (nível e mira) a partir de um **marco de referência profundo (benchmark)** fora da área de influência,
  em cada etapa da obra.
- **Limites são do projeto de cada obra.** Não inventar números.

## 10. "Demonstração hipotética de fundação inadequada"

Como mostrar com honestidade:
- Um prédio **genérico** (não a torre do episódio, nem um prédio real reconhecível) sobre **fundação rasa** (sapatas ou radier raso)
  apoiado em **argila mole espessa**, com camadas visíveis no corte.
- Conforme o peso sobe, a argila adensa (água saindo), o **recalque é grande e desigual**, porque a camada mole é mais espessa de um lado ou a carga é excêntrica,
  e o prédio **inclina**.
- Comparação lado a lado: mesma argila, **estacas atravessando a argila mole até uma camada resistente** e radier: recalque pequeno.
- Rótulo fixo durante toda a cena: "**Simulação hipotética — movimento exagerado**". Não mencionar cidade, orla ou prédio real
  (nada de "prédios tortos de Santos", "Torre de Pisa" ou nomes).
- Não mostrar o prédio desabando nem "afundando inteiro como num líquido". O mecanismo real é adensamento lento e inclinação.

## 11. Valores que podem aparecer na tela (com fonte primária e ano)

Só estes, e de preferência como texto curto e didático:

| Valor | Fonte primária | Observação |
|---|---|---|
| Martelo de **65 kg**, queda de **75 cm** | ABNT NBR 6484:2020 | Conferido em várias fontes secundárias |
| Amostra/ensaio **a cada 1 m** | ABNT NBR 6484:2020 | |
| NSPT = golpes nos **30 cm finais** (de 45 cm) | ABNT NBR 6484:2020 | |
| "Estacas com **dezenas de metros**" | Narração; Poulos (2016) e Poulos & Bunce (Burj, cerca de 47 a 50 m) | Mantém-se sem número exato |
| "Vento: ABNT NBR 6123:2023" | ABNT, 12/2023 | Como fonte em rodapé |
| "Fundações: ABNT NBR 6122" | ABNT, 2019 (emenda 2022) | Como fonte em rodapé |

Rodapé sugerido no fim: "Fontes: ABNT NBR 6484:2020, 6122:2019, 6123:2023, 6118:2023; Poulos (2001)."

## 12. O que NÃO mostrar

- Dimensões, pesos, número de estacas ou nome de **prédios reais**. Os números de Burj, Messeturm e Incheon servem só de referência para a modelagem.
- "**Todas as estacas apoiadas na rocha**" ou rocha sempre logo abaixo.
- "**O prédio não recalca / não se move**".
- **Oscilação real em metros** ou "o topo balança X m". Também nenhum valor de limite (H/1700, distorção, recalque admissível) na tela.
- Hélice contínua com armadura descendo antes do concreto (mistura de métodos).
- Concreto despejado de cima dentro da lama; furo de estaca sem fluido nem camisa abaixo do lençol.
- Bomba-lança de caminhão nos andares altos; vidro antes da estrutura; núcleo atrás das lajes.
- "Impenetrável = rocha".
- Capacidade de carga ("o solo aguenta X t/m²") ou fator de segurança.
- Prédio desabando na demonstração hipotética; prédio real como exemplo de falha.

## 13. Dimensões fictícias para o modelo (ordem de grandeza típica, NÃO vão para a tela)

| Item | Valor do modelo | Faixa típica e fonte |
|---|---|---|
| Pavimentos | **40** acima do térreo, mais 1 subsolo | Torre alta brasileira típica |
| Altura piso a piso | **3,5 m**, total de cerca de **140 m** | Residencial de 2,9 a 3,2 m; escritórios de 3,6 a 4,2 m (prática) |
| Planta da torre | **32 × 32 m**, esbeltez de cerca de 4,4 | |
| Núcleo | **12 × 12 m**, paredes de **0,6 m** | Prática |
| Pilares periféricos | **1,0 × 1,0 m** na base, afinando com a altura | Prática |
| Laje | **0,25 m** (plana) mais vigas de borda | Prática |
| Estacas | **Ø 1,4 m**, comprimento **35 m**, terminando em **solo** resistente (areia compacta ou argila rija), não em rocha | Ø de 1,2 a 2,5 m e L de 30 a 50 m em torres (Poulos & Bunce; Poulos; Katzenbach) |
| Espaçamento | **3,5 Ø ≈ 4,9 m** (malha), mais densa sob o núcleo | Estudos de 3 a 7 Ø (Griffith); CPRF costuma ter mais de 5 Ø (Latapie); 3 Ø citado como nominal |
| Nº de estacas | cerca de **49** (malha 7 × 7) mais um reforço sob o núcleo, cerca de **60** | Messeturm teve 64 |
| Radier | **3,0 m** de espessura, **36 × 36 m** (passa um pouco da torre) | Messeturm de 3 a 6 m; Burj 3,7 m; Incheon 5,5 m; hotel em Frankfurt 2 m |
| Camisa-guia | Ø estaca mais 0,1 m, comprimento de cerca de 3 m | Prática |
| Perfil de solo | Aterro de 2 m; argila mole a média até cerca de 10 m; areia média até 22 m; argila rija e areia compacta até 45 m; rocha abaixo de 50 m (aparece só na sondagem mista, abaixo da ponta) | Fictício e coerente com a decisão de estaca de atrito e ponta em solo |
| Nível d'água | cerca de **4 m** de profundidade | Fictício |
| Contenção | parede diafragma de **0,6 m** até cerca de **12 m** | Prática |
| Sonda SPT | tripé de cerca de 5,5 m, martelo de 65 kg (cilindro de cerca de 0,3 m), haste de cerca de 33 mm, amostrador de Ø 50,8 mm | NBR 6484 |

Escala visual: pode exagerar diâmetro e espessura para ler no celular (regra do CLAUDE.md), **mantendo a ordem de grandeza relativa**:
estaca bem mais longa que a espessura do radier, profundidade das estacas de cerca de 1/4 da altura da torre.

## 14. Fontes (URLs)

- NBR 6484 / SPT: PUC Goiás, artigo Gean & Rafael, https://repositorio.pucgoias.edu.br/jspui/bitstream/123456789/2254/1/Artigo%20-%20Gean%20e%20Rafael.pdf ;
  boletim de sondagem que cita a NBR 6484:2020 (Orindiúva-SP), https://www.orindiuva.sp.gov.br/api/public/v1/orindiuva/files/cmoabdnfu00sbs1hyqwp4a9q5 ;
  UEM Acta Sci., https://periodicos.uem.br/actascitechnol/index.php/ActaSciTechnol/article/download/3105/2233/9082 ;
  USP Lista 2, https://edisciplinas.usp.br/pluginfile.php/5536684/mod_resource/content/14/Lista%202%20-%20Resolu%C3%A7%C3%A3o.pdf ;
  catálogo, https://normas.com.br/visualizar/abnt-nbr-nm/2743/abnt-nbr6484-solo-sondagem-de-simples-reconhecimento-com-spt-metodo-de-ensaio
- Sondagem rotativa e mista: DNER-PRO 102/97, https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/procedimento-pro/dner_pro_102_97-1.pdf ;
  DNER-PAD 111/97, https://www.gov.br/dnit/pt-br/assuntos/planejamento-e-pesquisa/ipr/coletanea-de-normas/coletanea-de-normas/padronizacao-pad/dner_pad_111_97-1.pdf
- NBR 8036 (vigente, 1983), https://www.normas.com.br/visualizar/abnt-nbr-nm/5221/abnt-nbr8036-programacao-de-sondagens-de-simples-reconhecimento-do-solos-para-fundacoes-de-edificios-procedimento
- NBR 6122 (2019, emenda 2022; escopo; consumo de cimento): https://sienge.com.br/blog/nbr-6122/ ; https://www.normas.com.br/visualizar/abnt-nbr-nm/5248/nbr6122-projeto-e-execucao-de-fundacoes
- Estaca escavada com fluido: SINAPI/CAIXA, https://www.caixa.gov.br/Downloads/sinapi-cadernos-tecnicos/SINAPI-CT-ESTACAS-BROCA-STRAUSS-E-ESCAVADA-COM-FLUIDO-ESTABILIZANTE.pdf ;
  USP Fundações Profundas 2022, https://edisciplinas.usp.br/pluginfile.php/7929443/mod_resource/content/1/Fundacoes%20Profundas%202022.pdf ;
  USP Aula 6 Estacas, https://edisciplinas.usp.br/pluginfile.php/5536702/mod_resource/content/16/Aula%206%20Estacas.pdf ;
  UFU (barrete, fluido NBR 6122:2019), https://repositorio.ufu.br/bitstream/123456789/35981/1/Contribui%c3%a7%c3%a3oProjetoFunda%c3%a7%c3%a3o.pdf ;
  Caderno de Encargos SUDECAP/PBH cap. 4 (não abriu, citado pelo trecho da busca), https://prefeitura.pbh.gov.br/sites/default/files/estrutura-de-governo/obras-e-infraestrutura/cap04-26-09-25.pdf
- Hélice contínua (histórico de diâmetro e comprimento): https://www.institutodeengenharia.org.br/site/wp-content/uploads/2023/08/Helice-continua.pdf ;
  USP PEF3405, https://edisciplinas.usp.br/pluginfile.php/7929442/mod_resource/content/1/TEXTO%20SOBRE%20FUNDA%C3%87%C3%95ES%20PROFUNDAS%20PEF3405%202022-II.pdf
- Contenção e subsolos: Instituto de Engenharia, https://www.institutodeengenharia.org.br/site/wp-content/uploads/2017/10/arqnot6978.pdf ;
  LTA Singapura, https://www.lta.gov.sg/content/dam/ltagov/getting_around/public_transport/rail_network/pdf/dw_final.pdf ;
  Geo-Case Histories, https://www.geocasehistoriesjournal.org/issues/volume-3-1/combined-pile-foundation-system-for-a-residential-complex/pdf
- Radier estaqueado: Poulos, H.G. (2001) *Géotechnique* 51(2):95-113, DOI 10.1680/geot.2001.51.2.95 ;
  ISSMGE TC18 (2001), https://www.scribd.com/document/376185766/TC18-Report-July-2001-pdf ;
  ISSMGE CPRF Guideline (TC212, 2013), referência em https://www.routledge.com/Combined-Pile-Raft-Foundations-Design-and-Practice/Reul-Randolph/p/book/9781032155517 ;
  Katzenbach (Messeturm), https://www.kivi.nl/uploads/media/5761734796d43/Katzenbach%20-%20Le_TheHague-2016.pdf ;
  Poulos (2016) *Innov. Infrastruct. Solut.* 1:10, https://link.springer.com/article/10.1007/s41062-016-0010-2 ;
  Poulos, Incheon Tower, https://core.ac.uk/download/229080832.pdf ;
  Burj Khalifa (Poulos & Bunce), https://fr.slideshare.net/astoria104/foundation-deisgn-of-burj-khalifa ;
  TCC UFSJ 2021, https://ufsj.edu.br/portal2-repositorio/File/infrageo/TCC-06_2021_2-Bruna%20Moura-site.pdf ;
  UFRN Regne, https://periodicos.ufrn.br/revistadoregne/article/download/36983/20306/141454 ;
  Griffith (espaçamento), https://research-repository.griffith.edu.au/server/api/core/bitstreams/9dbb8d0f-231c-5c69-b960-5d8233f62267/content ;
  Latapie (CPRF Dubai), https://www.slideshare.net/BenoitLatapie/161115-fdtb-from-pile-group-to-piled-raftbenoit-latapie
- Transferência de carga: USP (Velloso & Lopes), https://edisciplinas.usp.br/mod/resource/view.php?id=4737129 ;
  Unicamp, https://www.fecfau.unicamp.br/~pjra/wp-content/uploads/2022/08/An%C3%A1lise-da-Transfer%C3%AAncia-de-Carga-em-Profundidade-de-Tubul%C3%B5es-a-C%C3%A9u-Aberto-em-Solo-Tropical-.pdf ;
  FHWA GEC 10 (2010, NHI-10-016), https://www.ltrc.lsu.edu/pdf/2010/fr_470.pdf (LTRC, que resume o critério de 5% D) ;
  Décourt-Quaresma, https://www.fecfau.unicamp.br/~pjra/wp-content/uploads/2024/01/M%C3%A9todo-de-D%C3%A9court_SEFE-2023_Polido-et-al..pdf
- Concreto massa: ACI FAQ, https://www.concrete.org/frequentlyaskedquestions.aspx?faqid=12 ; https://www.structuremag.org/article/mass-concreting/
- Núcleo autotrepante: https://www.doka.com/en/system-groups/doka-climbing-systems/automatic-climbing-formwork/platform-scp/index ;
  https://www.forconstructionpros.com/concrete/equipment-products/forms/article/21940348/7-facts-on-selfclimbing-concrete-forming-systems
- Fachada unitizada: https://www.aecweb.com.br/produto/sistema-de-fachada-feal-unitized/34021 ; https://www.aecweb.com.br/produto/kawneer-aa201-br/34989 ;
  Poli-USP, https://poli-integra.poli.usp.br/wp-content/uploads/2022/11/2018_Daniel-Charles-da-Silva-Lima.pdf
- Vento e conforto: NBR 6123:2023 (CBIC), https://cbic.org.br/cbic-divulga-boletim-de-alteracoes-de-normas-tecnicas-de-dezembro-e-janeiro/ ;
  Univates, https://www.univates.br/bduserver/api/core/bitstreams/9e98d1a4-2e6b-4c75-b1af-a2dd46197a8a/content ;
  Denoon & Strobel (2012), https://cppwind.com/wp-content/uploads/2020/12/Practical-Considerations-in-the-Assessment-of-Building-Motion-Acceptability-DenoonStrobel-2012.pdf ;
  USGS, https://pubs.usgs.gov/of/1990/0019/report.pdf
- Recalques: UFPB, https://repositorio.ufpb.br/jspui/bitstream/123456789/36057/1/Monitoramento-de-recalque-em-obra-de-edificacao.pdf ;
  UniCEUB, https://repositorio.uniceub.br/jspui/bitstream/235/6353/1/20890737.pdf

## 15. Sequência construtiva recomendada para o storyboard

1. Terreno vazio, com corte mostrando as camadas (a cor revela o solo).
2. Sondagens SPT em vários pontos: tripé, martelo, amostras por metro; nível d'água; um furo vira **sondagem mista** com testemunho de rocha
   (só para mostrar que a rocha está **abaixo** das estacas). Perfil de NSPT por metro.
3. Contenção periférica (parede diafragma) e escavação até a cota do radier (1 subsolo).
4. Estacas a partir do fundo da cava: camisa-guia, perfuração com caçamba sob fluido, limpeza, gaiola descendo, tremonha, concreto subindo e deslocando
   a lama (várias estacas em paralelo, em fases).
5. Arrasamento das cabeças com esperas expostas, e concreto magro.
6. Explicação da carga numa estaca em corte: atrito acende primeiro, a ponta depois.
7. Radier: malha inferior, cavaletes, malha superior, esperas do núcleo e dos pilares; concretagem com várias bombas, termopares, cura.
   Setas do radier para o solo **e** para as estacas.
8. Torre: núcleo autotrepante à frente, pilares e lajes, grua ancorada, bomba estacionária com lança no topo; fachada unitizada subindo alguns andares atrás.
9. Vento: deformada exagerada e rotulada, faixa de "limite de projeto" sem número.
10. Recalque: pinos de recalque, nivelamento, recalque pequeno e uniforme dentro do limite.
11. (Opcional) Demonstração hipotética: prédio genérico em sapatas sobre argila mole inclinando, ao lado do radier estaqueado; rótulo "hipotético/exagerado".
12. Revelação final: torre pronta e raio-x do radier com as estacas no solo.
