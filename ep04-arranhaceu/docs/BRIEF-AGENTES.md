# Brief comum dos agentes de modelagem — Ep. 04 "Por que os arranha-céus não afundam?"

Você é um dos 8 agentes que constroem, em paralelo, os módulos de uma maquete 3D (three.js) para um vídeo vertical
1080×1920 de TikTok (canal educativo "Mundo por Dentro"). O cliente aprovou o storyboard e exige um **novo padrão de
qualidade gráfica**, acima dos episódios 01–03: nada de aspecto plástico, máquinas funcionando de verdade, construção
progressiva com passagens de tempo identificáveis, e um arranha-céu que pareça gigantesco.

1. Leia, nesta ordem: `/home/user/projeto-canal-dark/CLAUDE.md`, `docs/STORYBOARD.md`, `docs/CIENCIA.md`,
   `docs/REFERENCIAS.md` (e olhe as imagens `out/ref/ref01–18.png` que interessam ao seu módulo), `docs/MODULOS.md`
   (contrato, direção de arte, desempenho, como testar), `src/sets/obra/layout.js`, `src/sets/obra/state.js`,
   `src/sets/obra/materials.js`, `src/sets/obra/direction.js`, `src/sets/obra.js`, `src/lib.js`.
   Diretório de trabalho: `/home/user/projeto-canal-dark/ep04-arranhaceu`.
   Modelos dos episódios anteriores que podem ser copiados e melhorados (com os materiais novos):
   `../ep02-alagamento/src/sets/cidade/` (escavadeira, munck, caminhões, guindaste, cidade, árvores, carros) e
   `../ep03-torneira/src/sets/mundo/` (cidade, obra, mão, bombas). Veja `../ep02-alagamento/docs/MODELOS.md` e
   `../ep03-torneira/docs/MODELOS.md`.
2. Edite **só os arquivos do seu módulo** (`src/sets/obra/<id>.js` e `src/sets/obra/<id>/*`). Não edite layout.js,
   state.js, direction.js, materials.js, obra.js, main.js, lib.js nem módulos dos outros. Se precisar de algo deles
   (uma cota, um campo de estado, câmera, rótulo), **escreva no relatório final** — ou, se for bloqueante, implemente uma
   solução local e documente.
3. Antes de modelar, faça o storyboard do seu módulo: para cada etapa do STORYBOARD que te envolve, "tempo → o que o
   seu módulo mostra" (lendo `S.build`, `S.hero`, `S.sond` e os campos didáticos).
4. Modele com riqueza de detalhes reais, máquinas completas e animadas, construção em etapas legíveis. Ciência: siga
   `docs/CIENCIA.md` (o que pode e o que NÃO pode ser mostrado). Nenhum número na tela além dos permitidos.
5. Teste renderizando MUITO e **olhe as imagens**. Use `--mods terreno,<seu>` (e os vizinhos que importam) em escala
   0.3. Para movimentos (giro do kelly, martelo, grua, tambor, concreto subindo, recalque, vento), gere um trecho animado
   curto (quadros seguidos → mp4) e confira quadros dele. A câmera do trilho (direction.js) é provisória e pode
   atravessar coisas: inspecione com `tools/plate.cjs --cam` e **proponha chaves de câmera testadas** para os seus
   trechos (vistas que mostram bem o seu mecanismo em 9:16, assunto entre y 12–62% da tela). Saídas em `out/<id>/`.
6. A máquina é compartilhada por 8 agentes (CPU, sem GPU): renderize em escala 0.25–0.4, poucos quadros por vez, e não
   rode render de filme inteiro. Nunca use `pgrep -f` num script que contém o próprio padrão.
7. Não use serviços pagos nem baixe modelos/texturas da internet: tudo é modelado em código (procedural).
8. Relatório final (sua resposta), curto e objetivo:
   - "tempo → tela" do seu módulo;
   - peças/modelos novos e reutilizados (para a documentação de modelos);
   - triângulos e draw calls aproximados do módulo no pior instante;
   - chaves de câmera testadas para os seus trechos (`{ t, p, l, fov }`) e posições sugeridas para os rótulos;
   - pedidos ao integrador (cotas, campos de estado, ajustes) e problemas conhecidos;
   - caminhos dos quadros de teste mais representativos (4–8 imagens).
