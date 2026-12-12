import type { Profissional, Servico } from "@/config/negocio";

/**
 * Contrato da agenda. A tela (Agenda.tsx) só conversa com um ProvedorAgenda, nunca com
 * horários soltos. Hoje o provedor é o `ilustrativo` (horários de exemplo e pedido pelo
 * WhatsApp); quando a Dra. Ivony tiver uma ferramenta real (candidata: Setmore), troca-se
 * o provedor aqui e a tela continua a mesma. Passo a passo em docs/agenda-real.md.
 */

export type Dia = {
  /** AAAA-MM-DD no fuso do consultório. */
  iso: string;
  /** "quinta-feira" */
  semana: string;
  /** "qui" */
  semanaCurta: string;
  /** "18" */
  dia: string;
  /** "dez" */
  mes: string;
  /** "18/12" */
  diaMes: string;
  /** Tem pelo menos um horário livre. */
  livre: boolean;
};

export type Horario = {
  /** "15:00" */
  hora: string;
  livre: boolean;
};

export type Pedido = {
  profissional: Profissional;
  servico: Servico;
  dia: Dia;
  hora: string;
};

export type Finalizacao = {
  /** Para onde o botão final leva (WhatsApp com a mensagem, ou a página de reserva da ferramenta real). */
  url: string;
  /** Texto que vai pronto no WhatsApp (vazio quando a ferramenta real confirma sozinha). */
  mensagem: string;
  rotulo: string;
};

export type Agora = {
  /** Data de hoje no fuso do consultório (AAAA-MM-DD). */
  hoje: string;
  /** Minutos desde a meia-noite, no fuso do consultório. */
  minutos: number;
};

export interface ProvedorAgenda {
  /** Mostra o aviso "horários ilustrativos". */
  ilustrativo: boolean;
  /** Fuso do consultório (Aracaju não tem horário de verão). */
  fuso: string;
  dias(profissional: Profissional, agora: Agora, quantos: number): Dia[];
  horarios(profissional: Profissional, dia: Dia, agora: Agora): Horario[];
  finalizar(pedido: Pedido): Finalizacao;
}
