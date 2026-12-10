# 1426 Oficina Mecânica — dados conferidos e pendências

Tudo o que a página mostra vem de `src/config/negocio.ts`. O que não estiver confirmado
fica `null` e não aparece.

## Conferência na ficha do Google Maps — 10/12/2026

Ficha "1426 Oficina Mecânica" (place_id `ChIJ3eTaohP73JQRK5ucruA1vTc`, cid `4016425681802795819`,
a mesma ficha do link de busca que o responsável pela demo enviou).

| Dado | Na ficha do Google (10/12/2026) | Na página |
|---|---|---|
| Nome | 1426 Oficina Mecânica | igual |
| Endereço | R. Clevelândia, 07 - Sítio Cercado, Curitiba - PR | **Rua Clevelândia, 7 – Sítio Cercado, Curitiba – PR** (endereço confirmado pelo responsável; rua, número, bairro e cidade batem com a ficha) |
| CEP | **85530-000** (errado, ver abaixo) | **não exibido** |
| Telefone | (41) 98866-0131 | WhatsApp (41) 98866-0131 |
| Nota | **5,0** | 5,0 |
| Avaliações | **76** | 76 |
| Horário | Seg a sex 08:00–12:00 e 13:15–17:30 · Sáb e dom fechado | exibido na seção "Onde fica" |
| Categorias | Oficina mecânica · Mecânica para carros · Serviço de troca de óleo | — |
| Coordenadas | -25.5365554, -49.2693707 | pino do mapa incorporado |

### Atenção: CEP errado na ficha do Google

A ficha mostra **85530-000**, que é o CEP geral do município de **Clevelândia-PR** (outra cidade),
provavelmente confundido com o nome da rua. Pelo OpenStreetMap, a Rua Clevelândia no Sítio Cercado
fica no CEP **81910-000**. Recomendação para a oficina: conferir o CEP nos Correios e corrigir no
Perfil da Empresa no Google. A página não mostra CEP até isso ser confirmado.

### Endereço antigo (não usar)

Cadastros de CNPJ ainda mostram a Rua Coronel Joaquim Antônio de Azevedo. É o endereço antigo:
não aparece em lugar nenhum da página.

## Avaliações citadas na página

Copiadas literalmente da ficha (com a grafia original), primeiro nome de quem escreveu, todas 5 estrelas.
Escolhidas entre as que não citam nomes da equipe.

| Quem | Data | Texto |
|---|---|---|
| Jocemara | 07/07/2026 | "Atendimento nota Mil! Equipe atenciosa,educada e muito prestativa.Comunicação clara com envio de vídeos explicando o problema.Super recomendo!!!" |
| Francisco | 19/08/2026 | "Atendimento ótimo, serviço de garantia, esse eu super recomendo" |
| Marinez | 15/07/2026 | "Atendimento como sempre mto atenciosos, tenho confiança total neles, trabalho perfeito. Eu e o meu filho deixamos sempre com eles, sem dúvida fazem um trabalho com excelência." |

Para atualizar nota e contagem: editar `google.avaliacoes` em `src/config/negocio.ts` e a data de conferência.

## Pendências

- [ ] **Horário de funcionamento**: o da ficha do Google está na página; confirmar com o dono.
- [ ] **CEP**: confirmar nos Correios (81910-000?) e corrigir a ficha do Google (hoje 85530-000).
- [ ] **WhatsApp**: confirmado pelo responsável pela demo; vale a Ana confirmar que é o número que recebe os contatos do site.
- [ ] **Depoimentos**: são públicos no Google, mas vale o dono aprovar o uso no site.
- [ ] **Campanha "Vai viajar em dezembro?"**: trocar o texto depois de dezembro (fica em `src/app/page.tsx`, seção `#viagem`, e a mensagem em `negocio.mensagens.viagem`).
- [ ] **Lista completa de serviços** (a página mostra os vistos no conteúdo: revisão preventiva, troca de óleo, correia dentada, limpeza de bicos injetores, retífica e junta do cabeçote, freios).
- [ ] **Garantia**: prazos e condições. A página fala de garantia sem números.
- [ ] **Anos de mercado** e **equipe**: não exibidos.
- [ ] **Link do canal do YouTube**: sem link na página até chegar.
- [ ] **Vídeos**: links de vídeos específicos (hoje os cartões levam aos perfis).
- [ ] **Fotos reais** da oficina (com autorização de quem aparecer).
- [ ] **Logo em arquivo original** (vetor ou PNG grande).
- [ ] **Domínio** definitivo e quando liberar a indexação (hoje tudo bloqueado: meta robots, X-Robots-Tag e robots.txt).

## Imagens (auditoria de 10/12/2026)

A página usa só cinco arquivos de imagem, e nenhum vem de print de tela:

| Arquivo | O que é |
|---|---|
| `public/marca/logo-1426.svg` | Logo redesenhado em vetor: só as formas laranja (carro, chave e "1426 OFICINA MECÂNICA"), sem imagem embutida |
| `src/app/icon.svg` | Ícone da aba: "14/26" desenhado com os contornos da fonte |
| `public/textura/tinta.png`, `public/textura/portao.png` | Texturas de tinta e de portão geradas por código |
| `src/app/opengraph-image.jpg` | Imagem de compartilhamento: captura do próprio topo do site |

O print do Instagram recebido como referência não foi copiado para o projeto (nem para o histórico do git).
As ilustrações dentro dos dígitos e das capas de vídeo são desenhos próprios em SVG, no código.
Nenhum perfil além de @oficina_1426 e @1426oficinamecanica aparece na página.
