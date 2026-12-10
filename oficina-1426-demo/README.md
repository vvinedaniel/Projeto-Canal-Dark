# 1426 Oficina Mecânica · site demonstrativo

One-page de demonstração para a 1426 Oficina Mecânica (Curitiba-PR). Conceito: **"A oficina que explica"**.
O número 1426 é pintado em estêncil no topo, os dígitos servem de moldura para ilustrações de peças
funcionando (pistão, correia dentada, bico injetor, disco de freio) e, ao rolar, o número encolhe até
virar a marca do cabeçalho.

Site **não indexável**: meta `robots` noindex, cabeçalho `X-Robots-Tag` em todas as rotas e `robots.txt`
bloqueando tudo.

Ordem da página: topo (nota do Google + WhatsApp) → serviços explicados → campanha de viagem →
mito ou verdade → avaliações do Google → por que a 1426 → como agendar → vídeos → onde fica (mapa) →
chamada final → rodapé. No celular, um botão de WhatsApp fica fixo no rodapé da tela.

## Onde mexer

| O quê | Arquivo |
|---|---|
| Dados do negócio (nome, redes, WhatsApp, endereço, horário, nota do Google, depoimentos, mensagens de WhatsApp, fotos dos dígitos) | `src/config/negocio.ts` |
| Textos (mito ou verdade, serviços, vídeos, passos) | `src/content/textos.ts` |
| Dados conferidos no Google (com data) e o que falta confirmar | `docs/a-confirmar.md` |
| Estilos e animações | `src/app/globals.css` |
| Número gigante (pintura, rolagem) | `src/components/hero/` |

**WhatsApp:** enquanto `contato.whatsapp` for `null`, todos os botões dizem "Chamar no Instagram" e
levam ao @oficina_1426. Preenchendo o número (só dígitos, com 55 e DDD), todos passam a dizer
"Chamar no WhatsApp" e abrem `wa.me` com a mensagem "Olá! Vim pelo site e gostaria de um orçamento."

**Fotos:** coloque em `public/fotos/` e aponte em `midiaDigitos` no `negocio.ts`; cada dígito vira moldura
da foto (em tom laranja). Sem foto, fica a ilustração própria.

## Rodar

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # build de produção
```

## Publicar

```bash
npx vercel --prod --yes
```

(time `vvine7`, projeto `oficina-1426-demo`)

## Técnica

- Next.js 16, TypeScript, Tailwind 4. Fontes: Black Ops One (estêncil) + Fira Sans (texto), via `next/font`.
- Paleta: laranja `#D24D0A` tirado do logo, preto com fundo petróleo, creme nos textos.
- Só `transform` e `opacity` são animados. A rolagem do topo usa `animation-timeline: scroll()` com
  alternativa em JS para navegadores sem suporte. Com `prefers-reduced-motion`, tudo fica estático.
- Os contornos dos dígitos foram extraídos da fonte (OFL) e viram máscaras vetoriais (`hero/glifos.ts`).
- Logo vetorizado a partir da foto de perfil do Instagram (`public/marca/logo-1426.svg`).
