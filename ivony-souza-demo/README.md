# Dra. Ivony Souza · Estética regenerativa (demo)

Site de uma página, em demonstração, para a Dra. Ivony Souza (Aracaju/SE). O objetivo é um só: **a visitante
agenda sozinha, a qualquer hora.** A agenda é a peça central, e todo botão "Agendar horário" leva até ela.

- Publicado na Vercel como `ivony-souza-demo`, **fora dos buscadores** por três caminhos: meta `robots`
  (`src/app/layout.tsx`), cabeçalho `X-Robots-Tag` (`next.config.ts`) e `robots.txt` (`src/app/robots.ts`).
- Pendências com a dona: [`docs/a-confirmar.md`](docs/a-confirmar.md).
- Trocar a agenda de demonstração pela Setmore: [`docs/agenda-real.md`](docs/agenda-real.md).

## Rodar

```bash
npm ci
npm run dev        # http://localhost:3000
npm run build && npm run start
npm run lint
```

Next 16 com `cacheComponents` (leia `AGENTS.md`), React 19, Tailwind 4. Tudo é gerado como página estática.

## Onde está cada coisa

| O quê | Arquivo |
|---|---|
| Dados do negócio (nome, WhatsApp, endereço, serviços, profissionais, mensagens) | `src/config/negocio.ts` |
| Fotos e legendas | `src/content/fotos.ts` (gerado por `tools/preparar_fotos.py`) |
| Seções, na ordem da página | `src/app/page.tsx` → `src/components/secoes/*` |
| Agenda (etapas, provedor de demonstração, contrato, iframe da ferramenta real) | `src/components/agenda/*` |
| Visual, cores, véus e todas as animações | `src/app/globals.css` |
| Revelação ao entrar na tela / plano B das animações de rolagem | `src/components/Revelador.tsx`, `src/components/Rolagem.tsx` |
| Imagem de compartilhamento (1200×630) | `tools/gerar_capa.py` → `src/app/opengraph-image.jpg` |

Seções: topo com véus · o que é estética regenerativa (plano em 3 etapas) · tratamentos e tecnologias ·
agenda online · sobre · cuidados e bem-estar · consultório e mapa · em breve: sobrancelhas · rodapé.
A seção de avaliações do Google não existe porque ela não tem ficha comercial (ver `docs/a-confirmar.md`).

## Conceito visual: "em camadas"

O resultado da Dra. Ivony é "construído em camadas, no tempo". O site traduz isso em véus translúcidos que
se afastam e folhas que se sobrepõem. Paleta do perfil dela: café, areia, pêssego rosado e dourado fosco só
em detalhes; sempre com grão, nunca branco chapado. Títulos em Fraunces, texto em Manrope.

Movimento (só `transform` e `opacity`, tudo desligado com `prefers-reduced-motion`):

- Topo: três véus se separam conforme a página rola e revelam o título (animação presa à rolagem).
- Plano em 3 etapas: a linha se desenha e os pontos acendem com a rolagem.
- Títulos entram linha a linha; tratamentos e tecnologias abrem como folhas sobrepostas.
- Agenda: o horário escolhido "assenta" com um brilho suave e o pedido pronto entra em camadas.
- Mapa: o ponto do consultório pulsa 3 vezes e para (menos de 5 s).

As animações de rolagem usam CSS nativo (`animation-timeline`) onde o navegador suporta; nos outros, o
script em `Rolagem.tsx` move as mesmas animações pela posição da rolagem.

## Fotos

O site funciona sem fotos: cada espaço mostra uma composição de véus, sem rosto. Para usar as fotos reais
dela, salve os originais em `fotos-originais/` com estes nomes (veja `fotos-originais/LEIA-ME.md`):

| Arquivo | Onde aparece | Tipo |
|---|---|---|
| `retrato.jpg` | Topo, tela cheia | Retrato vertical, 1600 px de altura ou mais, rosto no terço de cima |
| `sobre.jpg` | Sobre | Outro retrato vertical, diferente do primeiro |
| `consultorio.jpg` | Consultório | Recepção, sala ou porta da Sala 12, horizontal |
| `detalhe.jpg` | Tratamentos | Mãos, aparelho ou bancada; nenhuma cliente identificável |
| `bem-estar.jpg` | Cuidados e bem-estar | Maca, pedras quentes, ambiente |

Depois:

```bash
python3 tools/preparar_fotos.py --conferir   # lista o que achou e avisa se alguma for pequena
python3 tools/preparar_fotos.py              # trata as fotos e reescreve src/content/fotos.ts
python3 tools/gerar_capa.py --retrato src/fotos/retrato.jpg   # opcional: imagem de compartilhamento com o retrato
npm run build
```

O script gira pela orientação da câmera, apaga todos os metadados (inclusive localização), converte para
sRGB e reduz o tamanho; não recorta. Legenda (`alt`) e enquadramento (`posicao`) de cada foto ficam em
`fotos-originais/legendas.json`. Nunca usar foto de banco de imagem nem captura com a interface do Instagram.

## Regras de conteúdo

- Só os dados conferidos e os serviços com os nomes exatos. Nada de preço, anos de experiência, número de
  clientes, depoimento, prazo, "antes e depois" ou explicação de técnica.
- Botões: "Agendar horário" leva à agenda; "Chamar no WhatsApp" abre o wa.me. Nunca "Orçamento".
- O botão final da agenda é "Enviar pedido no WhatsApp", porque nesta versão o horário ainda é um pedido que
  a Dra. Ivony confirma.

## Referências de acabamento

Pesquisadas em 12/12/2026 só como régua de qualidade (respiro, tamanho de título, poucas cores, uma chamada
com rótulo fixo, movimento lento). Nada foi copiado; os arcos e folhas arredondadas da Camelie foram
evitados de propósito.

1. PFRANKMD, Nova York: https://www.pfrankmd.com/
2. Epione Beverly Hills: https://www.epionebh.com/
3. Sol Clinic, Londres: https://www.solclinic.com/
4. AMRED Clinic, Seul: https://amredclinic.com/
5. Camelie Dermatologia, São Paulo: https://camelie.com.br/
6. Grupo Adriana Vilarinho, São Paulo: https://www.adrianavilarinho.com.br/
