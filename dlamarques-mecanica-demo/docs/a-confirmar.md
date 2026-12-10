# D’Lamarques — origem dos dados e itens a confirmar

Site demonstrativo (ainda não contratado). Nada desta lista aparece como selo na página: o que não foi
confirmado fica `null` em `src/config/negocio.ts` e simplesmente não é exibido.

Conferência feita em **10/12/2026** na ficha pública do Google Maps “D'Lamarques Mecânica Automotiva”
(visualização sem login).

## Dados que estão na página

| Dado | Na página | Origem |
|---|---|---|
| Nome | D’Lamarques Mecânica Automotiva | Ficha do Google e logo enviado |
| Endereço | R. Hipólito da Costa, 944 – Boqueirão, Curitiba – PR | Ficha do Google |
| WhatsApp | (41) 99920-4401 → `https://wa.me/5541999204401` | Briefing (não aparece na ficha do Google) |
| Fixo | (41) 3023-4279 | Ficha do Google |
| Nota | 4,9 | Ficha do Google, 10/12/2026 |
| Total de avaliações | 115 | Ficha do Google, 10/12/2026 |
| Assuntos citados (nº de avaliações) | preço 15, honestos 7, confiança 5, mão de obra 4, garantia 3, atendimento 3 | Filtros “Refinar avaliações” da ficha, 10/12/2026. O filtro “nota 4” ficou de fora (ambíguo). |
| Mapa e “Como chegar” | place_id `ChIJ7bFCGdj63JQRAVmHNDQCvbU` | Ficha do Google (cid 13095625714706110721, id `0x94dcfad81942b1ed:0xb5bd023434875901`, −25,4899423 / −49,2426943) |

### Depoimentos (copiados literalmente, com a grafia original)

Na página aparece só o primeiro nome. Datas relativas como a ficha mostrava em 10/12/2026 (não vão para a página).

1. **Daniele** (Daniele Renesto, “há um mês”): “Serviço excelente e ótimo atendimento , preço justo, qualidade e
   capricho no serviço prestado sempre. Faz somente o que precisa ser feito, sem enrolação e cobra somente o que precisa.”
2. **Otavio** (Otavio cruz De Oliveira, “há 3 semanas”): “Muito Chow pessoas direita Onesta de confiança fiz motor
   Radiador ventoinha e muito Mais serviços especiais com garantia e nota fiscal.Muito Obrigado recomendo Sempre”
3. **Edmilson** (“há uma semana”): “Ótimo atendimento e mecânico nota 10”

Não usadas: a avaliação sobre troca de embreagem (aparece cortada com “…” sem login) e a que reclama de não achar o
WhatsApp no Google (não apareceu na visualização limitada, que mostra só 5 avaliações).

## Pendências: confirmar com o dono

1. **Horário de funcionamento.** Não aparece na página (`contato.horario = null`); a página só sugere combinar o
   horário pelo WhatsApp. A aba “Visão geral” da ficha não abriu sem login.
2. **Ano de abertura e tempo de mercado.** O briefing fala em 2004 (~22 anos). Não aparece (`desde = null`).
   Cadastros de CNPJ mostram “D'Lamarques Auto Center Ltda” no nº 950 da mesma rua: confirmar se é a mesma empresa.
3. **Lista de serviços.** A página mostra seis serviços de mecânica geral (revisão e troca de óleo, freios,
   suspensão e direção, embreagem, motor, arrefecimento), tirados do briefing e das avaliações (motor, radiador,
   ventoinha, embreagem). Confirmar se faz todos e se quer incluir outros (injeção, elétrica, ar-condicionado,
   alinhamento etc. não foram listados para não inventar especialidade).
4. **Garantia.** A página diz “serviço garantido” / “com garantia” (tema citado nas avaliações; serviço tem a
   garantia legal do CDC). Prazo e cobertura não aparecem: confirmar as condições antes de detalhar.
5. **“Quem atende é o dono.”** Vem do briefing e das avaliações (“excelente atendimento por mesmo dono”). Confirmar
   e perguntar se o dono quer aparecer com nome e foto. As respostas da ficha vêm assinadas “Muito obrigada”.
6. **Como funciona.** Quatro passos genéricos (chama no WhatsApp → traz o carro → fica sabendo o que precisa e quanto
   custa antes de começar → retira com o serviço garantido). Confirmar o processo real (precisa agendar? avalia na hora?).
7. **WhatsApp.** Confirmar que (41) 99920-4401 é o número de atendimento e sugerir incluí-lo na ficha do Google.
   Confirmar se o fixo (41) 3023-4279 continua atendendo.
8. **Nota fiscal.** Só aparece dentro do depoimento literal do Otavio, não como promessa da oficina.
9. **CEP** 81650-280 (listagens de terceiros): não está na página.
10. **Logo.** Redesenhado em vetor (Open Sans Bold, mesma família) a partir da imagem enviada; laranja estimado
    `#F08A4B` e sombra `#7A3B17`. Pedir o arquivo original e as cores oficiais
    (`public/marca/logo-dlamarques.svg`, `src/content/logo.ts`).
11. **Fotos.** Nenhuma foto na página. Pedir fotos da fachada e da oficina (sem pessoas reconhecíveis sem autorização).
12. **Depoimentos.** São públicos, mas vale avisar o dono e, se ele preferir, trocar por outros.
13. **Assinatura e carimbo.** São desenhos tipográficos (fonte Birthstone Bounce), não a assinatura do dono; o rodapé
    avisa isso. Se o dono tiver rubrica própria, dá para vetorizar e usar no lugar.
14. **Mapa.** Incorporado pela ficha (place_id/id). Conferir o pino no link publicado a cada mudança da ficha.
15. **Domínio e indexação.** Demo fora dos buscadores (meta robots, cabeçalho `X-Robots-Tag` e `robots.txt`).
    Ao virar site oficial: tirar o noindex (`src/app/layout.tsx`, `next.config.ts`, `src/app/robots.ts`), definir
    domínio e `metadataBase`, criar sitemap e dados estruturados (`AutoRepair`).
