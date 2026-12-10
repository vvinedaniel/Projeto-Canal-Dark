# Mecânica Twins · demo "Conferido em dobro"

Site de uma página, demonstrativo, para apresentar uma proposta à **Mecânica Twins Serviços Automotivos**
(R. Holanda, 1972 – Boa Vista, Curitiba-PR). Objetivo: quem procura "oficina mecânica na Boa Vista" chamar no WhatsApp.

> Não é o site oficial. Tudo está com `noindex` (meta robots, cabeçalho `X-Robots-Tag` e `robots.txt` bloqueando tudo).
> O que falta confirmar com a oficina está em [`docs/a-confirmar.md`](docs/a-confirmar.md).

## Rodar

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Next.js 16 (App Router, Turbopack), TypeScript, Tailwind 4. Página estática, sem banco nem API.

## Onde mexer

| O quê | Arquivo |
|---|---|
| Nome, telefones, endereço, horário, nota e avaliações do Google, mensagens de WhatsApp | `src/config/negocio.ts` (**único lugar com dados do negócio**) |
| Serviços, etapas do "Como funciona", motivos | `src/content/textos.ts` |
| Cores, tipografia, animações | `src/app/globals.css` |
| Movimento que depende de JS (pares, pistões, gêmeo dos títulos) | `src/components/Movimento.tsx` |
| noindex | `src/app/layout.tsx`, `next.config.ts`, `src/app/robots.ts` |

Botões dizem só "Chamar no WhatsApp" ou "WhatsApp" (nunca "orçamento"); cada serviço abre o WhatsApp com a própria mensagem.

## Conceito: "Conferido em dobro"

Tudo em pares: o topo é a mesma foto em duas metades espelhadas que deslizam e travam na costura (lado a lado no
computador, uma em cima da outra no celular); os títulos têm um "gêmeo" em contorno que se alinha ao título no centro
da tela; cartões, avaliações, etapas e fotos entram de dois em dois, um de cada lado; dois pistões alternam com a rolagem
(1º olhar, diagnóstico; 2º olhar, conferência); a nota conta até 4,7 e as estrelas acendem de duas em duas; o botão
principal tem sombra dupla que se junta ao toque.

- Só `transform` e `opacity` são animados. Com `prefers-reduced-motion`, tudo fica estático e visível.
- O gêmeo dos títulos usa `animation-timeline: view()` onde existe e uma alternativa em JS nos outros navegadores.
- Sem JS, nada fica escondido (o `js` do `<html>` cai sozinho se o script não rodar em 5 s).
- O mapa do Google só é carregado quando a seção "Onde fica" chega perto da tela.

**Cores:** as da placa da fachada mandam (o logo ainda não chegou como arquivo, então a placa é a referência):
amarelo `#F6D911` e vermelho `#E22A27`, amostrados da fachada em dia de sol, sobre preto azulado `#0B0F14`, com branco gelo
`#EEF2F5`. A paleta padrão do briefing (azul cobalto + coral) foi substituída por elas.

**Tipografia:** Archivo (variável, eixo de largura em 62% e peso 900, grotesca condensada pesada que aguenta o contorno)
para títulos; IBM Plex Sans para texto; IBM Plex Mono para etiquetas. Par diferente das outras demos
(a `oficina-1426-demo` usa Black Ops One + Fira Sans).

## Origem das imagens

Todas as fotos são da **ficha da oficina no Google Maps**, usadas com **autorização do Marcelo** (responsável pela oficina),
baixadas no tamanho original em 10/12/2026, recortadas e tratadas (leve ajuste de contraste e saturação, JPEG q86).
Placas de veículos foram **desfocadas** até ficarem ilegíveis e conferidas com zoom.

| Arquivo | Origem | Tratamento |
|---|---|---|
| `src/assets/fotos/fachada.jpg` | ficha do Google: fachada com a placa amarela | recorte sem o pilar do portão; placa do carro desfocada |
| `src/assets/fotos/patio.jpg` | ficha do Google: pátio com elevador | placas de 4 carros desfocadas |
| `src/assets/fotos/topo-metade.jpg` | mesma foto do pátio | recorte da metade esquerda; usada espelhada no topo |
| `src/assets/fotos/boxes.jpg` | ficha do Google: boxes cobertos | recorte sem as pessoas da direita; placas desfocadas |
| `src/assets/fotos/recepcao.jpg` | ficha do Google: recepção | recorte sem o pôster de financiamento de banco, a porta e as revistas |
| `src/assets/fotos/placa.jpg` | foto da placa da fachada enviada junto com o briefing (a mesma placa aparece numa foto de cliente na ficha) | recorte |
| `src/app/opengraph-image.jpg` | captura do topo deste site | — |

Não usadas: foto de um Mazda RX-7 (parece banco de imagens, não a oficina) e a selfie de um cliente (rosto).
Nenhuma imagem tem interface de aplicativo ou perfil de terceiros.

## Marca

O logo **não é o arquivo original**: foi redesenhado em vetor a partir da placa da fachada (foto endireitada por
perspectiva, letras "TWINS" refeitas como polígonos, oval cinza e carro vermelho vetorizados, ® redesenhado):
`public/marca/logo-twins-placa.svg` (placa completa), `logo-twins.svg`, `marca-oval.svg`, `marca-twins.svg`, e o ícone
`src/app/icon.svg`. Quando a oficina mandar o logo, troque esses arquivos.

## Publicação

Vercel, time `vvine7`, projeto `mecanica-twins-demo`, com *Root Directory* = `mecanica-twins-demo`.
