# D’Lamarques Mecânica Automotiva — site demonstrativo

Página única para a D’Lamarques (Boqueirão, Curitiba), feita como proposta. Objetivo: quem procura “oficina
mecânica no Boqueirão” chamar no WhatsApp. **Fora dos buscadores** (meta robots, `X-Robots-Tag` e `robots.txt`).

Conceito **“Letreiro”**: a identidade vem do letreiro real da fachada (foto da ficha no Google). Chapa preta
canelada, nome em branco, “Mecânica Automotiva” em laranja com a sombra marrom dura do logo, telefones grandes.
Fundo escuro na maior parte, laranja em blocos (faixa de serviços, botões, chamada final), cantos retos.
Nada inventado: serviços só os do letreiro e os citados por clientes; sem selo de garantia nem passos supostos.

## Rodar

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm run start
npm run lint
```

Next.js 16.5 (App Router, `cacheComponents`), React 19, TypeScript, Tailwind CSS 4.
Fontes pelo `next/font`: Barlow Condensed (títulos em caixa alta, 600–800) e Open Sans (texto, mesma família do logo).

## Onde mexer

- `src/config/negocio.ts`: **todos** os dados (nome, contatos, endereço, nota, avaliações, serviços e a mensagem de
  WhatsApp de cada um). O que está `null` ainda não foi confirmado e não aparece.
- `docs/a-confirmar.md`: origem de cada dado, data da conferência e pendências com o dono.
- `src/components/secoes/`: uma seção por arquivo (barra de progresso, cabeçalho, topo, faixa de serviços, serviços,
  avaliações, por que, como funciona, onde fica, chamada final, rodapé, barra fixa do celular).
- `src/app/globals.css`: cores, chapa canelada (CSS puro) e todas as animações.

## Animações

Só `transform` e `opacity`. Com movimento reduzido tudo fica parado e visível; sem JavaScript, nada fica escondido.

- **Topo**: a foto da oficina aproxima devagar (`scale`), as três linhas do título sobem por trás de uma máscara,
  o resto entra em sequência e as estrelas acendem uma a uma.
- **Faixa laranja**: os serviços correm em loop (`translateX`), param ao passar o mouse; com movimento reduzido,
  ficam parados em linhas.
- **Serviços**: cards sobem em sequência e a foto aproxima ao aparecer; no mouse, a foto cresce e o traço laranja
  do título estica.
- **Nota 4,9**: gira como odômetro (cada dígito é uma coluna 0…n que desliza); o valor final é o estado padrão.
- **Assuntos das avaliações**: barras enchem por `scaleX`.
- **Como funciona**: o trilho corre (`scaleX` no computador, `scaleY` no celular) e cada marca acende quando ele passa.
- **Onde fica**: a placa “É aqui” cai sobre o letreiro na foto da rua, com um anel pulsando.
- **Botões**: placa com a sombra marrom dura; sobe no mouse e afunda até a sombra ao tocar.
- **Barra de progresso** laranja no topo: `animation-timeline: scroll(root)`, só onde há suporte (é decorativa).
- `Revelador.tsx` marca `.visto` quando cada bloco entra na tela; os estados iniciais só existem com `html.js`
  e `prefers-reduced-motion: no-preference`.

## Referências (o que foi aproveitado, sem copiar)

Sites de oficinas com animação consultados em 11/12/2026. Nenhum layout, texto, foto ou fonte foi copiado; ficou só
o vocabulário visual de oficina, aplicado às cores e ao letreiro da D’Lamarques.

| Referência | O que serviu de ideia |
|---|---|
| driveautorepairs.com | faixa que corre e lista de serviços com divisórias sobre fundo escuro |
| sageautorepair.com | títulos condensados em caixa alta |
| burnsedpaintandbody.com | topo escuro com foto real e faixas de cor sólida |
| ajcautomotive.com | serviços em lista com títulos grandes e fotos reais da oficina |
| bigg-boy-auto-marine.webflow.io | foto da oficina em tela cheia e revelações por rolagem |
| andreas-fleet-services-chicago.webflow.io | preto com laranja em blocos, cartões com borda fina |

Também foram evitadas as escolhas das outras demos de mecânica do projeto (portão de enrolar, número estêncil,
pistões, tela espelhada, Black Ops One, Archivo, IBM Plex).

## Gerar de novo os arquivos

```bash
pip install uharfbuzz fonttools pillow numpy
python3 tools/gerar_logo.py    # logo vetorial (Open Sans Bold) e ícone da aba
python3 tools/gerar_fotos.py   # baixa, borra placas, corta e trata as fotos (src/fotos/)
```

A imagem de compartilhamento (`src/app/opengraph-image.jpg`) é uma captura do topo em 1600×840 reduzida para 1200×630.

## Publicação

Vercel (time `vvine7`), diretório raiz `dlamarques-mecanica-demo`.
