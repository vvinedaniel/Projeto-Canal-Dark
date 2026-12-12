# A confirmar com a Dra. Ivony Souza

Demo publicada em 12/12/2026. Tudo o que está no site veio da lista conferida em 11/12/2026, sem nenhum
acréscimo. O que não foi conferido ficou fora do site; o que precisa de resposta dela está abaixo.

## Pendências (em ordem de prioridade)

1. **CEP.** As fontes divergem: 49020-085 (cadastro do CNPJ) × 49020-535 (página de inauguração).
   O site não mostra CEP. Quando ela confirmar, basta preencher `contato.cep` em `src/config/negocio.ts`;
   ele aparece sozinho no endereço da seção "Consultório" e no rodapé. Pista: o Google Maps associa o
   endereço a 49020-535 (12/12/2026). Por isso o mapa do site é centrado na coordenada do endereço, sem
   busca, porque com busca o Google abre um cartão que mostra esse CEP.
2. **Horários reais de atendimento.** Faltam dias, horas, duração de cada serviço e intervalo entre
   atendimentos. A agenda usa uma grade ilustrativa (seg–sex 9h, 10h30, 13h30, 15h e 16h30; sábado 9h e
   10h30; domingo fechado), com o aviso "Demonstração: horários ilustrativos." Com os horários reais:
   preencher `contato.horario` (aparece na seção "Consultório") e configurar a agenda real
   (`docs/agenda-real.md`).
3. **Como apresentar os injetáveis.** Toxina botulínica, skinbooster e intradermoterapia aparecem só pelo
   nome, na lista de tratamentos, sem explicação de técnica e sem promessa de resultado. Confirmar com ela:
   o nome exato que ela usa, se esses itens devem aparecer num site público e se há alguma regra da
   categoria profissional sobre como divulgá-los.
4. **Autorização das fotos.** Por escrito, para cada foto usada: dela, do consultório e de qualquer outra
   pessoa que apareça. Nenhuma foto de cliente identificável, nenhum "antes e depois".
5. **Logo e cores oficiais.** Se existirem, substituem o monograma tipográfico "Ivony Souza" e a paleta
   tirada do perfil (café, areia, pêssego rosado, dourado fosco). Arquivos: `src/app/globals.css`
   (`@theme`), `src/app/icon.svg`, `tools/gerar_capa.py`.
6. **Sobrancelhas.** Nome da profissional, serviços, se o vínculo de família deve aparecer (hoje não
   aparece) e quando começa. O site mostra só "Em breve: Sobrancelhas"; na agenda ela já existe como
   segunda profissional, desativada. Com os dados: `profissionais` em `src/config/negocio.ts`.
7. **Quem fez a página de inauguração** (ivony-inauguracao-vip.vercel.app). Ela foi usada só como fonte de
   dados; nada do visual foi copiado. Saber quem fez evita conflito de autoria e mostra se já existe outro
   fornecedor cuidando da presença online.
8. **Texto da mensagem e do botão final da agenda.** O botão diz "Enviar pedido no WhatsApp" e a mensagem
   sai assim: "Olá, Dra. Ivony! Vim pelo site e quero agendar avaliação de estética regenerativa na
   terça-feira, 15/12, às 15h. Pode confirmar?". O botão do rodapé e o flutuante abrem com: "Olá, Dra. Ivony!
   Vim pelo site e gostaria de agendar um horário." Aprovar ou ajustar.
9. **Ficha no Google (Perfil da Empresa).** Não existe ficha comercial dela no Google (busca de 12/12/2026),
   por isso a seção de avaliações ficou de fora e o mapa aponta para o endereço, não para um local com
   nome. Criar a ficha deixa o mapa com o nome dela e, com avaliações reais, a seção pode voltar.
   Nenhuma avaliação será escrita ou copiada de outro lugar.
10. **Residência em HOF.** Um post de 22/11/2026 cita residência em HOF no Instituto Daface. Não entrou no
    site porque não estava na lista conferida. Perguntar se quer citar e com que nome.
11. **Agenda real.** Se ela quer agendamento que reserva o horário de verdade (Setmore grátis, até 4
    profissionais). O que pedir a ela está em `docs/agenda-real.md`.

## De onde veio cada dado do site

| Dado no site | Fonte | Situação |
|---|---|---|
| Nome "Dra. Ivony Souza", especialidade "Estética regenerativa" | Perfil @dra.ivonysouza | Conferido em 11/12/2026 |
| "Rejuvenescimento natural e planejado"; resultado "construído em camadas, no tempo"; avaliação antes de qualquer protocolo | Perfil @dra.ivonysouza | Conferido em 11/12/2026 |
| Esteticista pós-graduada em Estética Avançada; pós-graduanda em Cosmetologia | Página de inauguração | Conferido em 11/12/2026 |
| Atendimento somente com hora marcada | Perfil comercial do WhatsApp | Conferido em 11/12/2026 |
| WhatsApp (79) 99919-7876 | Perfil comercial do WhatsApp | Conferido em 11/12/2026 |
| Rua Ananias Azevedo, 159, Sala 12, 1º andar, Treze de Julho, Aracaju/SE | Lista conferida | Conferido em 11/12/2026 (CEP fora, ver item 1) |
| Inaugurado em 18/11/2026 | Lista conferida | Conferido em 11/12/2026 |
| 10 tratamentos e 5 tecnologias (nomes exatos, agrupados como ela agrupa) | Perfil comercial do WhatsApp | Conferido em 11/12/2026 |
| Cuidados e bem-estar: drenagem linfática, massagem relaxante, ritual com pedras quentes | Página de inauguração | Conferido em 11/12/2026 |
| "Em breve: Sobrancelhas" | Lista conferida | Sem nome e sem serviços, de propósito |
| Instagram @dra.ivonysouza | Perfil | Só como texto discreto no rodapé |
| Horários da agenda | Inventados para a demonstração | Aviso discreto na agenda: "Demonstração: horários ilustrativos." |

A página não tem nenhum selo de "a confirmar": o que falta está só neste arquivo.

## O que ficou fora do site, e por quê

- **CEP**: as duas fontes divergem (item 1).
- **Avaliações do Google**: não há ficha comercial (item 9). O cadastro do CNPJ (43.973.996/0001-24) aparece
  em diretórios como "Ivony Souza Estética Avançada", com "Loja 12" e CEP 49020-085, enquanto a página de
  inauguração diz "Sala 12" e CEP 49020-535. O site usa "Sala 12", como na lista conferida.
- **Residência em HOF** (item 10).
- **Peeling químico, "ritual completo" e procedimentos em lábios**: aparecem em posts ou na página de
  inauguração, mas não estão na lista conferida.
- **Número de seguidores** (4.192 na conferência; outra fonte dizia 4.194): não é informação útil para quem
  agenda e muda todo dia.
- **Preços, anos de experiência, número de clientes, depoimentos, prazos, "antes e depois" e explicação de
  técnica**: proibidos no pedido; nada disso aparece.
