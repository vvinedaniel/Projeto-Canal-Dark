# Agenda real: como trocar a agenda de demonstração pela Setmore

Hoje a agenda do site é uma **demonstração**. A visitante escolhe serviço, dia e horário, e sai com o
pedido escrito no WhatsApp; nada é reservado. Os horários são ilustrativos e a tela avisa isso.

O código já está separado para a troca:

- `src/components/agenda/provedor.ts` define o contrato de uma agenda (`ProvedorAgenda`: dias, horários e
  como finalizar o pedido).
- `src/components/agenda/ilustrativo.ts` é o provedor de demonstração (grade fixa e pedido pelo WhatsApp).
- `src/components/agenda/AgendaExterna.tsx` mostra a página de reserva de uma ferramenta externa (iframe)
  dentro da mesma moldura da agenda, com o link "Abrir a agenda em outra aba" de reserva.
- `src/components/secoes/AgendaSecao.tsx` escolhe qual usar: se `negocio.agendaReal` estiver preenchido,
  mostra a ferramenta real; se for `null`, mostra a demonstração.

## Ligar a Setmore (quando a conta existir)

1. Em `src/config/negocio.ts`, preencher:
   ```ts
   agendaReal: { ferramenta: "setmore", url: "https://<nome>.setmore.com" },
   ```
2. Em `next.config.ts`, acrescentar o domínio da página de reserva ao `frame-src` da política de
   segurança (CSP), senão o navegador bloqueia o iframe em produção:
   ```ts
   "frame-src https://www.google.com https://maps.google.com https://<nome>.setmore.com",
   ```
   Se a página carregar recursos de outro host da Setmore, o console do navegador mostra qual; acrescente
   só o host exato, não `*`.
3. Se a conta tiver pagamento integrado, trocar `allow="web-share"` por `allow="web-share; payment"` em
   `AgendaExterna.tsx`, como manda o código oficial [7].
4. `npm run build`, publicar e testar uma reserva de ponta a ponta no celular.

O destaque "Atendimento somente com hora marcada. Escolha o seu horário a qualquer hora do dia." e os botões
"Chamar no WhatsApp" continuam como estão: a Setmore não envia nada por WhatsApp (veja abaixo).

## O que o plano grátis da Setmore oferece

Pesquisa feita em 12/12/2026, só em páginas oficiais da Setmore. Fontes numeradas no fim.

- **Até 4 usuários** e **agendamentos ilimitados** [1][2]. Cada agenda de profissional conta como usuário,
  mesmo sem login próprio [1]. Dá para a Dra. Ivony e a profissional de sobrancelhas.
- **Fora do grátis** [1][2]: lembrete por SMS, segundo lembrete por e-mail (o grátis manda 1), remover a
  marca Setmore, formulários de agendamento, horário específico por serviço, agendamentos recorrentes,
  sinal/depósito, bloquear clientes, pedidos de avaliação no Google e API.
- **Google Agenda**: sincronização nos dois sentidos só no Pro [2]. A de um sentido (Setmore → Google, só
  leitura, pode demorar até 24 h) está documentada sem restrição de plano [3].
- **Serviços e horários**: cada serviço tem duração e preço [17] e cada profissional atende os seus
  serviços [18]. Horário de trabalho, intervalos e folgas são por profissional; um bloqueio avulso é um
  "Event" [19]. Tudo isso está no grátis; disponibilidade diferente por serviço é só no Pro [2].
- **Pagamento**: aparece como incluído no grátis [1], mas o Square só funciona nos EUA, Reino Unido, Canadá
  e Austrália [4]. Stripe e PayPal no Brasil: não confirmado.

## Como entra no site

- **Página de reserva**: `https://<nome>.setmore.com`, com `<nome>` personalizável [5]. Há também links
  diretos por profissional e por serviço [2].
- **Iframe, código oficial** [7]:
  ```html
  <iframe src="your_booking_page_URL" scrolling="yes" width="100%" height="100%" frameborder="0" allow="web-share"></iframe>
  ```
  A Setmore recomenda o iframe numa página separada [7]; aqui ele fica na seção da agenda, com altura
  própria (`.agenda-externa iframe` em `globals.css`) e o link para abrir em outra aba.
- **Botão "Book Now" ou flutuante**: o código sai do painel (Integrations > Booking Widget > "I'll embed
  the code myself") e não está publicado na documentação [6][7]. Não é necessário aqui: os botões
  "Agendar horário" do site já levam à seção da agenda.
- **API**: só no Pro, pedida por e-mail, com OAuth 2.0 [8]. Sem a API não dá para desenhar os horários da
  Setmore com o visual do site; por isso a troca é pelo iframe.
- **Webhook próprio**: não confirmado. O Zapier tem o gatilho "New appointment" [9], mas é cobrado à parte.
- **Google Analytics**: com o iframe, o agendamento não é registrado como evento [10].

## Idioma, fuso e avisos ao cliente

- **Idioma**: "Portuguese" está na lista [11]; se é português do Brasil ou de Portugal, não confirmado.
- **Fuso**: há menu de fuso nas configurações da empresa [12]; usar o de Aracaju (UTC−3, sem horário de
  verão). A página converte os horários para o fuso de quem agenda, ligado por padrão; dá para desligar
  quando todas as clientes estão no mesmo fuso [13]. Recomendo desligar.
- **Confirmação**: e-mail automático ao agendar, remarcar ou cancelar, com link para remarcar/cancelar se a
  opção estiver ligada [14][15]. O grátis manda 1 lembrete por e-mail, com antecedência configurável
  [14][15], e um e-mail pedindo avaliação 1 h depois do atendimento [15].
- **Campos**: só o nome é obrigatório; e-mail e telefone podem ser obrigatórios ou não [16]. Como no grátis
  o e-mail é o único canal de confirmação e lembrete, convém torná-lo obrigatório, junto com o telefone.
- **Aprovação manual** de cada agendamento: não confirmado. Isso importa porque a Dra. Ivony quer avaliação
  antes de qualquer protocolo; o caminho mais simples é deixar na Setmore só o serviço "Avaliação de
  estética regenerativa" para quem é nova.
- **WhatsApp**: nenhuma notificação por WhatsApp documentada [2]; SMS só via Zapier + Twilio, pagos à
  parte [9].

## Privacidade (LGPD)

A Setmore é dos EUA e trata privacidade pela GDPR; ela se coloca como operadora dos dados e a profissional
como controladora. Exclusão de dados é pedida a privacy@setmore.com, e os contatos podem ser exportados.
No agendamento, a cliente vê um aviso de que vai receber e-mails da Setmore [20]. A LGPD não é citada nas
páginas lidas. Antes de ligar a agenda real: publicar uma política de privacidade no site e pedir só os
campos necessários.

## O que pedir à Dra. Ivony

- E-mail para a conta e o nome do link (`<nome>.setmore.com`).
- Serviços com duração e preço (ou "sob consulta") e quem atende cada um.
- Horário de cada profissional, com intervalos, folgas e feriados.
- Política de cancelamento, antecedência mínima e quanto tempo antes enviar o lembrete.
- Campos obrigatórios no cadastro (nome, e-mail, telefone).
- Logo, imagem de capa, descrição curta, endereço com CEP confirmado e WhatsApp.
- Se aceita a marca Setmore na página de reserva (tirar a marca exige o Pro).

## Fontes

1. https://www.setmore.com/pricing
2. https://support.setmore.com/en/articles/4475815-setmore-pro-web-desktop
3. https://support.setmore.com/en/articles/490960-google-calendar-sync-1-way
4. https://support.setmore.com/en/articles/2438754-square
5. https://support.setmore.com/en/articles/490970-your-booking-page-url
6. https://support.setmore.com/en/articles/491016-add-the-book-now-button-to-your-website
7. https://support.setmore.com/en/articles/490991-embed-your-booking-page-on-your-website
8. https://support.setmore.com/en/articles/579360-request-access-to-the-setmore-api
9. https://support.setmore.com/en/articles/15253363-connect-setmore-to-twilio
10. https://support.setmore.com/en/articles/490934-connect-setmore-with-google-analytics
11. https://support.setmore.com/en/articles/13452950-choose-your-booking-page-language
12. https://support.setmore.com/en/articles/490884-manage-your-company-details
13. https://support.setmore.com/en/articles/491030-show-the-customer-s-local-time-zone
14. https://support.setmore.com/en/articles/491038-customer-email-notifications-reminders
15. https://support.setmore.com/en/articles/3378413-understanding-automated-notifications-in-setmore
16. https://support.setmore.com/en/articles/491031-customer-contact-fields
17. https://support.setmore.com/en/articles/5335526-how-to-create-a-service-or-class-in-setmore
18. https://support.setmore.com/en/articles/490957-add-edit-or-delete-team-members
19. https://support.setmore.com/en/articles/490976-set-working-hours-breaks-and-time-off
20. https://support.setmore.com/en/articles/1784801-setmore-and-gdpr
