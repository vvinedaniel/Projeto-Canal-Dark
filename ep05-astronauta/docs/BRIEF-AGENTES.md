# Brief comum dos agentes de modelagem — Ep. 05 "Para onde vai o cocô dos astronautas?"

Você é um dos 5 agentes que constroem, em paralelo, os cenários 3D (three.js) de um vídeo vertical 1080×1920 de
TikTok (canal educativo "Mundo por Dentro"). O ep01 (o cocô da descarga) viralizou; este episódio segue a mesma
linha: **curiosidade engraçada com mecanismo real mostrado por dentro**, com o padrão gráfico alto do ep04
(materiais com textura, máquinas e objetos detalhados e funcionando, nada de aspecto de plástico ou de slide).

1. Leia, nesta ordem: `/home/user/projeto-canal-dark/CLAUDE.md`, `docs/STORYBOARD.md`, `docs/CIENCIA.md`,
   `docs/MODULOS.md`, `docs/GUIA-DE-CENARIOS.md`, `src/lib.js`, `src/timeline.js`, `src/phrases.js`,
   `src/sets/comum/*.js`, `src/main.js` (a parte do `ui`). Diretório: `/home/user/projeto-canal-dark/ep05-astronauta`.
   Modelos de episódios anteriores que podem ser copiados e melhorados: `../biblioteca/README.md` (índice),
   `../ep01-descarga/src/sets/` (mão articulada, vaso sanitário, cocô, água), `../ep04-arranhaceu/src/sets/obra/`
   (pessoas articuladas `cidade/people.js`, materiais, máquinas), `../ep03-torneira/src/sets/mundo/` (bombas, filtros,
   tanques em corte, lente de ampliação).
2. Edite **só os seus arquivos** (o seu cenário `src/sets/<id>.js` + `src/sets/<id>/*` e as peças comuns de que você é
   dono em `src/sets/comum/`). Não edite main.js, lib.js, timeline.js, materials.js nem arquivos dos outros. Precisa de
   algo deles? Escreva no relatório final, ou faça uma versão local no seu arquivo e documente.
3. Antes de modelar, faça o storyboard do seu cenário: para cada frase da sua janela, "tempo → o que a tela mostra"
   (câmera, objeto, rótulo, seta), ancorado em `PH[n].a/.b`. Mudança visual a cada 3–5 s.
4. Modele com riqueza de detalhes reais e reconhecíveis. Tom divertido pela situação, nunca nojento ou explícito
   (veja STORYBOARD e CIENCIA: nada de anatomia, nada de logotipos, astronautas genéricos). Nenhum número na tela
   além dos permitidos em CIENCIA.md.
5. Teste renderizando MUITO e **olhe as imagens**: stills em escala 0.3 (`--only <id>`), e trechos animados curtos
   (quadros seguidos → mp4 → confira alguns quadros) para movimentos. Saídas em `out/<id>/`. Confira composição 9:16
   (assunto entre y 12–62%, nada importante atrás das legendas em y 64–77%), rótulos sem sobreposição, câmera que não
   atravessa paredes, primeiro e último quadro bons para o dissolve.
6. A máquina é compartilhada por 5 agentes (CPU, sem GPU): escala 0.25–0.4, poucos quadros por vez, nada de filme
   inteiro. Nunca use `pgrep -f` num script que contém o próprio padrão. Meta de desempenho em MODULOS.md.
7. Não use serviços pagos nem baixe modelos/texturas: tudo procedural, em código.
8. Relatório final (sua resposta), curto:
   - "tempo → tela" do seu cenário;
   - peças/modelos novos (para `docs/MODELOS.md`) e o que você entrega nas peças comuns;
   - draw calls e s/quadro aproximados (`node tools/bench3.cjs` se servir, ou medição simples);
   - pedidos ao integrador e problemas conhecidos;
   - deixas de efeitos sonoros com tempos (ex.: "34,4 ventilador liga", "80,2 estalo de quebra") para a trilha;
   - caminhos de 4–8 quadros de teste representativos.
