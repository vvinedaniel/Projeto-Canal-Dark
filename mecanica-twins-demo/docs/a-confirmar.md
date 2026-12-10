# Mecânica Twins: o que conferir antes de virar site oficial

Esta página é uma **demonstração comercial**. Nada desta lista aparece como selo no site:
o que não foi confirmado ou ficou de fora, ou entrou só com a fonte pública indicada abaixo.

## 1. Dados conferidos na ficha do Google (10/12/2026)

Ficha: **Mecânica Twins Serviços Automotivos** (Google Maps, place_id `ChIJ-8wF0JPm3JQR4zp9UiDWHpI`).

| Dado | Valor na ficha em 10/12/2026 | Onde aparece no site |
|---|---|---|
| Nome | Mecânica Twins Serviços Automotivos | cabeçalho (logo), rodapé, mapa |
| Categoria | Oficina mecânica | título da página |
| Endereço | R. Holanda, 1972 – Boa Vista, Curitiba – PR, 82540-040 | topo, "Onde fica", rodapé, "Como chegar" |
| Telefone fixo | (41) 3029-1035 (o mesmo da placa da fachada) | cabeçalho, "Onde fica", chamada final, rodapé |
| Nota | **4,7** | topo e "Avaliações" |
| Avaliações | **141** | topo e "Avaliações" |
| Horário | seg. a sex. 7h30–11h30 e 13h–17h30; sáb. e dom. fechado | "Onde fica" e rodapé |
| Site | nenhum cadastrado | — |
| Palavras em destaque nas avaliações | preço (26), confiança (15), honestos (10) | "Por que a Twins" |

**Antes de publicar de verdade:** abrir a ficha no dia, conferir nota e contagem e atualizar
`src/config/negocio.ts` (campos `nota`, `totalAvaliacoes`, `conferidoEm`). O rodapé mostra a data da conferência.

## 2. A confirmar com o Marcelo

- [ ] **WhatsApp (41) 99215-3636**: número informado para a demo; não aparece na ficha do Google. Confirmar que é o
      WhatsApp da oficina e quem responde.
- [ ] **Horário**: o da ficha está no site. Confirmar (inclusive se abre sábado de manhã e se atende com hora marcada:
      uma avaliação de 2022 diz "trabalha com agendamento").
- [ ] **Serviços**: o site mostra só o que aparece nas avaliações e nas fotos da ficha: revisão geral, diagnóstico de
      luz no painel (luz do motor), velas e bobinas, correia dentada (com polia e tensor). Confirmar a lista e o que
      mais ele quer destacar (freios, suspensão, injeção, ar-condicionado, troca de óleo...). Nada disso foi colocado.
- [ ] **"Atende todas as marcas e modelos"**: está no Facebook (Twins Centro Automotivo), **não foi usado** no site.
- [ ] **Dupla conferência / "Como funciona"**: as 4 etapas (contato, diagnóstico, orçamento aprovado pelo cliente,
      conferência final antes da entrega) são a proposta do conceito "Conferido em dobro". Confirmar que descrevem o
      jeito real de trabalhar e ajustar o texto (`src/content/textos.ts`).
- [ ] **Tempo de mercado**: CNPJ 03.685.368/0001-29 aberto em 2000 (~26 anos); o Facebook fala em "mais de 25 anos".
      **Não aparece no site** (`anoAbertura: null`). Exibir só depois da confirmação.
- [ ] **Equipe** (nomes, quantos mecânicos, o próprio Marcelo): nada exibido.
- [ ] **Garantia dos serviços**: nada exibido.
- [ ] **Formas de pagamento**: nada exibido.
- [ ] **Logo original** (arquivo vetorial ou PNG de alta resolução): o do site foi redesenhado a partir da placa
      (ver README). Se ele mandar o arquivo, trocar `public/marca/*.svg` e `src/app/icon.svg`.
- [ ] **Depoimentos**: três avaliações públicas da ficha, copiadas literalmente, só com o primeiro nome
      (Waldis, 04/04/2024; Isis, 24/11/2024; Rafael, 10/10/2025; todas com 5 estrelas). Confirmar que ele está de acordo
      em destacá-las.
- [ ] **Fotos**: as da ficha do Google foram usadas com a autorização dele (ver README). Confirmar se prefere outras.
- [ ] **Domínio e indexação**: a demo está com `noindex` em tudo. Para virar o site oficial: definir domínio, tirar o
      `noindex` (meta em `src/app/layout.tsx`, cabeçalho em `next.config.ts`, `src/app/robots.ts`) e tirar o aviso de
      site demonstrativo do rodapé.

## 3. O que ficou de fora de propósito

- **Telefone antigo (41) 3023-3377**, que ainda aparece em alguns catálogos: não usado (a ficha e a placa dizem 3029-1035).
- **Foto de um Mazda RX-7 amarelo** da galeria da ficha: parece foto de banco de imagens, não da oficina. Não usada.
- **Fotos enviadas por clientes**: a única com pessoa (selfie de um cliente) foi descartada; a outra mostra a mesma placa.
- **Avaliações negativas** (há duas de 1 estrela e uma de 3): não citadas. A nota 4,7 já as inclui.
- **Pôster de financiamento de banco** que aparecia na foto da recepção: cortado (nenhuma marca de terceiros nas imagens).
