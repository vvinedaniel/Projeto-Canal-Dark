# D’Lamarques — origem dos dados e itens a confirmar

Site demonstrativo (ainda não contratado). Nada desta lista aparece como selo na página: o que não foi
confirmado fica `null` em `src/config/negocio.ts` e simplesmente não é exibido.

Conferência feita em **10/12/2026** na ficha pública do Google Maps “D'Lamarques Mecânica Automotiva”
(visualização sem login). Nota e total conferidos de novo em **11/12/2026** no cartão do mapa publicado: 4,9 (115).

## Dados que estão na página

| Dado | Na página | Origem |
|---|---|---|
| Nome | D’Lamarques Mecânica Automotiva | Ficha do Google e logo enviado |
| Endereço | R. Hipólito da Costa, 944 – Boqueirão, Curitiba – PR | Ficha do Google |
| WhatsApp | (41) 99920-4401 → `https://wa.me/5541999204401` | Briefing (não aparece na ficha do Google) |
| Fixo | (41) 3023-4279 | Ficha do Google |
| Nota | 4,9 | Ficha do Google, 10/12/2026; conferida de novo em 11/12/2026 (data mostrada na página) |
| Total de avaliações | 115 | Ficha do Google, 10/12/2026; conferido de novo em 11/12/2026 |
| Serviços | Mecânica geral, suspensão, troca de óleo; motor, radiador e ventoinha, embreagem | Letreiro da fachada (foto da ficha) e clientes (avaliação do Otavio; embreagem pelo briefing) |
| Assuntos citados (nº de avaliações) | preço 15, honestos 7, confiança 5, mão de obra 4, garantia 3, atendimento 3 | Filtros “Refinar avaliações” da ficha, 10/12/2026. O filtro “nota 4” ficou de fora (ambíguo). |
| Mapa e “Como chegar” | place_id `ChIJ7bFCGdj63JQRAVmHNDQCvbU` | Ficha do Google (cid 13095625714706110721, id `0x94dcfad81942b1ed:0xb5bd023434875901`, −25,4899423 / −49,2426943) |

### Fotos (geradas por `tools/gerar_fotos.py`, arquivos em `src/fotos/`)

| Foto | Onde aparece | Origem |
|---|---|---|
| `fachada-entrada.jpg` (portão com o letreiro e o elevador) | Fundo do topo e imagem de compartilhamento | Ficha do Google Maps da oficina, foto pública, consultada em 11/12/2026. Placas dos carros borradas. |
| `fachada-rua.jpg` (fachada vista da rua) | “Onde fica”, com o marcador “É aqui” sobre o letreiro | Ficha do Google Maps da oficina, foto pública, consultada em 11/12/2026. Placas e rosto do pedestre borrados. |
| `servico-mecanica.jpg` | Card “Mecânica geral” | Mustafa Sheikhmouss, Unsplash `ZFIgxM5BP5g` |
| `servico-suspensao.jpg` | Card “Suspensão” | Zoshua Colah, Unsplash `RDhXpNrafIU` |
| `servico-oleo.jpg` | Card “Troca de óleo” | Tim Mossholder, Unsplash `V37iTrYZz2E` |
| `servico-motor.jpg` | Card “Motor” | Christian Buehner, Unsplash `Fd6osyVbtG4` |
| `servico-radiador.jpg` | Card “Radiador e ventoinha” | Erik Mclean, Unsplash `j_O3lq1mbJY` |
| `servico-embreagem.jpg` | Card “Embreagem” | Adhitya Sibikumar, Unsplash `QMliuxs0Xjs` |

As fotos dos serviços são ilustrativas (Licença Unsplash: uso comercial livre), sem pessoas reconhecíveis, só mãos,
peças e motores. Nenhuma tem interface de aplicativo ou perfil. O rodapé credita a ficha do Google e os autores.

### Depoimentos (copiados literalmente, com a grafia original)

Na página aparece só o primeiro nome. Datas relativas como a ficha mostrava em 10/12/2026 (não vão para a página).
A página mostra a data da cópia dos depoimentos e dos assuntos (10/12/2026) separada da data da nota (11/12/2026).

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
   A foto da rua mostra, ao lado da oficina, um segundo letreiro com “Geometria · Balanceamento · Borr…”: perguntar
   se é dele.
3. **Lista de serviços.** A página mostra só o que tem fonte: **do letreiro da fachada** “Mecânica · Suspensão ·
   Troca de óleo” (mecânica geral, suspensão, troca de óleo) e **dos clientes** motor, radiador e ventoinha (avaliação
   do Otavio) e embreagem (troca citada por um cliente, segundo o briefing). **Freios saiu** (não havia fonte).
   O texto de cada serviço descreve sintomas do carro, sem prometer peça, prazo ou garantia. Confirmar se faz todos
   e se quer incluir outros (freios, injeção, elétrica, ar-condicionado, alinhamento etc.). O letreiro vizinho
   anuncia geometria e balanceamento: se for da oficina, dá para acrescentar. Fonte de cada um: campo `fonte`
   em `src/config/negocio.ts`.
4. **Garantia.** A página **não promete garantia**: “garantia” aparece só como assunto citado em 3 avaliações (painel
   do “Por que”) e dentro do depoimento literal do Otavio. Confirmar prazo e condições antes de anunciar.
5. **“Quem atende é o dono.”** Está no topo e no título do “Por que”. Vem do briefing e das avaliações (“excelente
   atendimento por mesmo dono”). Confirmar e perguntar se o dono quer aparecer com nome e foto. As respostas da
   ficha vêm assinadas “Muito obrigada”.
6. **Como funciona.** Reduzido a três passos que não afirmam nada sobre a oficina (chama no WhatsApp → combina o dia
   pela conversa → leva o carro ao endereço). Saíram “fica sabendo quanto custa antes de começar” e “retira com o
   serviço garantido”, que eram suposições. Confirmar o processo real (precisa agendar? avalia na hora?).
7. **WhatsApp.** Confirmar que (41) 99920-4401 é o número de atendimento e sugerir incluí-lo na ficha do Google.
   Confirmar se o fixo (41) 3023-4279 continua atendendo.
8. **Nota fiscal.** Só aparece dentro do depoimento literal do Otavio, não como promessa da oficina.
9. **CEP** 81650-280 (listagens de terceiros): não está na página.
10. **Logo.** Redesenhado em vetor (Open Sans Bold, mesma família) a partir da imagem enviada; laranja estimado
    `#F08A4B` e sombra `#7A3B17`. Pedir o arquivo original e as cores oficiais
    (`public/marca/logo-dlamarques.svg`, `src/content/logo.ts`).
11. **Fotos.** A fachada vem da ficha do Google (placas borradas) e os serviços são fotos ilustrativas do Unsplash
    (tabela acima). Pedir ao dono fotos próprias da oficina por dentro, do elevador e de serviços feitos ali
    (sem pessoas reconhecíveis sem autorização) para trocar as ilustrativas; e confirmar se ele autoriza usar as da ficha.
12. **Depoimentos.** São públicos, mas vale avisar o dono e, se ele preferir, trocar por outros.
13. **Identidade visual.** A assinatura manuscrita e o carimbo “Garantido” **saíram** da página (eram desenhos
    tipográficos, não da oficina). A identidade agora vem do letreiro real: chapa preta canelada, nome em branco,
    “Mecânica Automotiva” em laranja com a sombra marrom do logo. Títulos em Barlow Condensed (OFL), texto em Open Sans
    (a família do logo). Se o dono tiver o arquivo do letreiro ou do logo, trocar pelas cores e formas oficiais.
14. **Mapa.** Incorporado pela ficha (place_id/id). Conferir o pino no link publicado a cada mudança da ficha.
15. **Domínio e indexação.** Demo fora dos buscadores (meta robots, cabeçalho `X-Robots-Tag` e `robots.txt`).
    Ao virar site oficial: tirar o noindex (`src/app/layout.tsx`, `next.config.ts`, `src/app/robots.ts`), definir
    domínio e `metadataBase`, criar sitemap e dados estruturados (`AutoRepair`).
