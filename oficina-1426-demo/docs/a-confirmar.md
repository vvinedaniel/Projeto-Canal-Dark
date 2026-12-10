# 1426 Oficina Mecânica — o que falta confirmar

Nada desta lista aparece na página. Tudo o que depende de confirmação fica `null`
em `src/config/negocio.ts` e a página se ajusta sozinha quando o dado é preenchido.

## Dados encontrados no perfil do Google (ainda NÃO confirmados pela oficina)

Achados no perfil da empresa no Google ("1426 Oficina Mecânica"). Como a oficina
mudou de endereço há cerca de um ano, o perfil pode estar desatualizado. Confirmar
com a Ana / o dono antes de publicar.

| Dado | Valor no Google | O que confirmar |
|---|---|---|
| Endereço | R. Clevelândia, 07 - Sítio Cercado, Curitiba - PR, 85530-000 | É o endereço atual (depois da mudança)? |
| Telefone | (41) 98866-0131 | **Já ativado como WhatsApp nos botões.** Confirmar que é o número certo para os contatos do site. |
| Horário | Seg a sex: 08:00–12:00 e 13:15–17:30 · Sáb e dom: fechado | Está atualizado? Atende sábado em alguma época (campanhas de viagem)? |

### Como ativar quando confirmar

Em `src/config/negocio.ts`, dentro de `contato`:

```ts
whatsapp: "5541988660131",          // já ativo: todos os botões abrem o wa.me
endereco: "R. Clevelândia, 07 - Sítio Cercado, Curitiba - PR, 85530-000",
mapa: "https://maps.google.com/?q=...", // link do ponto certo no Maps
horario: ["Seg a sex: 8h–12h e 13h15–17h30", "Sáb e dom: fechado"],
```

- Com `whatsapp` preenchido, todos os botões viram "Chamar no WhatsApp" e abrem
  `https://wa.me/<número>?text=Olá! Vim pelo site e gostaria de um orçamento.`
- Com `endereco`, `mapa` e `horario` preenchidos, aparecem na seção de contato.
  Não há mapa embutido: só um link, para não arriscar um ponto errado.

## Pendências

- [x] **WhatsApp**: ativado em 10/12/2026 com o (41) 98866-0131 do perfil do Google. Todos os botões dizem
  "Chamar no WhatsApp" e abrem o wa.me com a mensagem combinada. Ainda vale a Ana confirmar que é o número
  certo para receber os contatos do site.
- [ ] **Telefone fixo**, se houver.
- [ ] **Endereço atual** (mudaram há cerca de um ano) e link do Google Maps do ponto certo.
- [ ] **Horário de funcionamento** (confirmar o do Google).
- [ ] **Lista completa de serviços** (a página mostra só os vistos no conteúdo: revisão preventiva, troca de óleo, correia dentada, limpeza de bicos injetores, retífica e junta do cabeçote, freios).
- [ ] **Anos de mercado** — não exibido.
- [ ] **Equipe** (nome do dono, se ele quiser aparecer com nome) — não exibido.
- [ ] **Garantia**: prazos e condições — a página fala de garantia sem números.
- [ ] **Avaliações do Google** (nota e quantidade) — não exibidas.
- [ ] **Link do canal do YouTube** — sem link na página até chegar.
- [ ] **Fotos reais** da oficina, do dono trabalhando e dos carros (com autorização de quem aparecer).
- [ ] **Vídeos**: links de 4 a 6 vídeos específicos para a faixa de vídeos (hoje os cartões levam aos perfis).
- [ ] **Logo em arquivo original** (vetor ou PNG grande). O logo da página foi redesenhado em vetor a partir da foto de perfil do Instagram.
- [ ] **Domínio** definitivo e quando liberar a indexação (hoje tudo está bloqueado: meta robots, X-Robots-Tag e robots.txt).

## Imagens

- Não recebemos fotos. As figuras dentro dos dígitos "1426" e nos cartões de vídeo são
  **ilustrações próprias em linha, feitas para a demo** (pistão, correia, bico injetor,
  freio, óleo, revisão). Não há fotos de banco de imagens nem pessoas.
- Quando chegarem fotos, basta colocá-las em `public/fotos/` e apontar em
  `midiaDigitos` (`src/config/negocio.ts`): cada dígito vira moldura da foto.
- O rodapé avisa: "Site demonstrativo. Imagens ilustrativas."

## Textos que dependem da oficina validar

- Respostas do "Mito ou verdade" são gerais e seguras, mas vale o dono revisar com o jeito dele de explicar.
- As descrições de serviço não citam preço, prazo nem marca.
