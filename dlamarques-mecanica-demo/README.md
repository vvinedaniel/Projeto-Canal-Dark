# D’Lamarques Mecânica Automotiva — site demonstrativo

Página única para a D’Lamarques (Boqueirão, Curitiba), feita como proposta. Objetivo: quem procura “oficina
mecânica no Boqueirão” chamar no WhatsApp. **Fora dos buscadores** (meta robots, `X-Robots-Tag` e `robots.txt`).

Conceito **“Serviço assinado”**: a assinatura D’Lamarques se escreve no topo, volta na folha do “Como funciona” e na
chamada final, e o carimbo “Garantido” bate em cada serviço e nas avaliações. Cores do logo enviado (preto, branco,
laranja e a sombra ferrugem), papel marfim com textura leve.

## Rodar

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm run start
npm run lint
```

Next.js 16.5 (App Router, `cacheComponents`), React 19, TypeScript, Tailwind CSS 4.
Fontes pelo `next/font`: Newsreader (títulos) e Open Sans (texto, mesma família do logo).

## Onde mexer

- `src/config/negocio.ts`: **todos** os dados (nome, contatos, endereço, nota, avaliações, serviços e a mensagem de
  WhatsApp de cada um). O que está `null` ainda não foi confirmado e não aparece.
- `docs/a-confirmar.md`: origem de cada dado, data da conferência e pendências com o dono.
- `src/components/secoes/`: uma seção por arquivo (cabeçalho, topo, serviços, avaliações, por que, como funciona,
  onde fica, chamada final, rodapé, barra fixa do celular, linha de tinta).
- `src/app/globals.css`: cores, texturas e todas as animações.

## Animações

Só `transform` e `opacity`, e nada escondido sem JavaScript ou com movimento reduzido.

- **Assinatura** (`Traco.tsx`): o texto manuscrito vira centenas de pinceladas curtas na ordem da caneta, recortadas
  pelo contorno das letras; cada uma aparece por opacidade e uma pena acompanha a escrita (keyframes de `translate`).
- **Linha de tinta**: desce com a rolagem (`animation-timeline: scroll(root)`, só onde há suporte; é decorativa).
- **Títulos, tiques, traço sob o botão**: revelados por cortina (dois `translateX` opostos).
- **Carimbo, estrelas, barras**: impacto com giro, estrelas em sequência, barras por `scaleX`.
- `Revelador.tsx` marca `.visto` quando cada bloco entra na tela; os estados iniciais só existem com `html.js`
  e `prefers-reduced-motion: no-preference`.

## Gerar de novo os desenhos

```bash
pip install uharfbuzz fonttools scikit-image scipy numpy pillow
python3 tools/gerar_tracos.py     # assinatura, "4,9", "Garantido", logo vetorial e ícone da aba
python3 tools/gerar_texturas.py   # texturas de papel, concreto e do carimbo
python3 tools/gerar_fotos.py      # baixa, borra placas, corta e trata as fotos (src/fotos/)
```

## Publicação

Vercel (time `vvine7`), diretório raiz `dlamarques-mecanica-demo`.
