import type { ChaveMensagem } from "@/config/negocio";

/**
 * Textos da página. Serviços: só os que aparecem na ficha do Google e nas avaliações
 * (ver docs/a-confirmar.md). Nada de especialidade inventada.
 */

export type Servico = {
  id: string;
  titulo: string;
  texto: string;
  mensagem: ChaveMensagem;
  icone: "revisao" | "painel" | "vela" | "correia";
};

/** Sempre em número par: os cartões entram de dois em dois. */
export const servicos: Servico[] = [
  {
    id: "revisao",
    titulo: "Revisão geral",
    texto: "Uma avaliação completa do carro, com a lista do que precisa ser feito agora e do que ainda pode esperar.",
    mensagem: "revisao",
    icone: "revisao",
  },
  {
    id: "diagnostico",
    titulo: "Luz acesa no painel",
    texto: "Diagnóstico antes de qualquer troca: primeiro descobrir a causa, depois falar de peça.",
    mensagem: "diagnostico",
    icone: "painel",
  },
  {
    id: "ignicao",
    titulo: "Velas e bobinas",
    texto: "Falhas, trancos e consumo alto podem vir da ignição. Velas e bobinas avaliadas e trocadas quando precisam.",
    mensagem: "ignicao",
    icone: "vela",
  },
  {
    id: "correia",
    titulo: "Correia dentada",
    texto: "Correia, polia e tensor trocados no prazo, antes que um rompimento vire um estrago maior no motor.",
    mensagem: "correia",
    icone: "correia",
  },
];

export type Etapa = { titulo: string; olha: string; confere: string };

/** "Como funciona": cada etapa em dupla, o que a gente olha e o que a gente confere de novo. */
export const etapas: Etapa[] = [
  {
    titulo: "Você chama no WhatsApp",
    olha: "Você conta o que o carro está fazendo: barulho, luz no painel, revisão vencida.",
    confere: "A gente confirma o horário para você trazer o carro à R. Holanda.",
  },
  {
    titulo: "Diagnóstico",
    olha: "O carro é avaliado na oficina, a partir do que você relatou.",
    confere: "Antes de falar em peça, o diagnóstico é conferido de novo.",
  },
  {
    titulo: "Orçamento",
    olha: "Peças e mão de obra explicadas item por item, com o que é urgente e o que pode esperar.",
    confere: "Nenhum serviço começa sem a sua aprovação.",
  },
  {
    titulo: "Serviço e entrega",
    olha: "O serviço aprovado é feito no box.",
    confere: "Conferência final antes de devolver o carro para você.",
  },
];

export type Motivo = { titulo: string; texto: string };

/** "Por que a Twins": só o que dá para mostrar com fonte (avaliações e fotos da ficha). */
export const motivos: Motivo[] = [
  {
    titulo: "Preço justo",
    texto: "É o assunto que mais aparece nas avaliações do Google: a palavra “preço” está em 26 delas.",
  },
  {
    titulo: "Confiança",
    texto: "“Confiança” e “honestos” vêm logo depois. Tem avaliação de quem é cliente há 10 anos.",
  },
  {
    titulo: "Orçamento explicado",
    texto: "Quem avalia conta que as dúvidas são tiradas sem enrolação e que o orçamento vem detalhado.",
  },
  {
    titulo: "Estrutura na Boa Vista",
    texto: "Boxes cobertos, elevador e recepção própria, na R. Holanda, 1972.",
  },
];
