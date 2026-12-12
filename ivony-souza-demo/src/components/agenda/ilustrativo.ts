import { linkWhatsApp } from "@/config/negocio";
import type { Agora, Dia, Horario, Pedido, ProvedorAgenda } from "./provedor";

/**
 * Provedor de demonstração: horários de exemplo (a Dra. Ivony ainda não passou os reais) e
 * pedido finalizado no WhatsApp com a mensagem pronta. Nada é reservado de verdade.
 *
 * Grade de exemplo: segunda a sexta com manhã e tarde, sábado só de manhã, domingo fechado.
 * Alguns horários aparecem ocupados de forma fixa (mesmo resultado a cada visita), para a grade
 * parecer uma agenda em uso. Hoje só mostra horários a partir de 2 h depois de agora.
 */

const FUSO = "America/Maceio";

const SEMANA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
const SEMANA_CURTA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

const GRADE: Record<number, string[]> = {
  0: [],
  1: ["09:00", "10:30", "13:30", "15:00", "16:30"],
  2: ["09:00", "10:30", "13:30", "15:00", "16:30"],
  3: ["09:00", "10:30", "13:30", "15:00", "16:30"],
  4: ["09:00", "10:30", "13:30", "15:00", "16:30"],
  5: ["09:00", "10:30", "13:30", "15:00", "16:30"],
  6: ["09:00", "10:30"],
};

/** Nomes próprios que não começam com minúscula no meio da frase. */
const NOMES_PROPRIOS = new Set(["Neurodyn"]);

/** Hash pequeno e estável: o mesmo dia/hora dá sempre o mesmo resultado. */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const paraMinutos = (hora: string) => {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
};

/** Soma dias a uma data AAAA-MM-DD sem depender do fuso do aparelho. */
function somarDias(iso: string, n: number): { iso: string; semana: number; dia: number; mes: number } {
  const [a, m, d] = iso.split("-").map(Number);
  const t = new Date(Date.UTC(a, m - 1, d + n));
  return {
    iso: t.toISOString().slice(0, 10),
    semana: t.getUTCDay(),
    dia: t.getUTCDate(),
    mes: t.getUTCMonth(),
  };
}

function horariosDoDia(iso: string, semana: number, agora: Agora): Horario[] {
  return GRADE[semana].map((hora) => {
    const passou = iso === agora.hoje && paraMinutos(hora) < agora.minutos + 120;
    const ocupado = hash(`${iso} ${hora}`) % 10 < 3;
    return { hora, livre: !passou && !ocupado };
  });
}

/** "15:00" → "15h"; "10:30" → "10h30". */
export function horaFalada(hora: string): string {
  const [h, m] = hora.split(":");
  return m === "00" ? `${Number(h)}h` : `${Number(h)}h${m}`;
}

/** "na quinta-feira, 18/12, às 15h" / "no sábado, 20/12, às 10h30". */
export function quandoFalado(dia: Dia, hora: string): string {
  const artigo = dia.semana.endsWith("feira") ? "na" : "no";
  return `${artigo} ${dia.semana}, ${dia.diaMes}, às ${horaFalada(hora)}`;
}

function servicoNaFrase(nome: string): string {
  const primeira = nome.split(" ")[0];
  return NOMES_PROPRIOS.has(primeira) ? nome : nome.charAt(0).toLowerCase() + nome.slice(1);
}

export function mensagemDoPedido(p: Pedido): string {
  const saudacao = p.profissional.id === "ivony" ? "Olá, Dra. Ivony!" : "Olá!";
  const com = p.profissional.id === "ivony" || !p.profissional.nome ? "" : ` com ${p.profissional.nome}`;
  return `${saudacao} Vim pelo site e quero agendar ${servicoNaFrase(p.servico.nome)}${com} ${quandoFalado(p.dia, p.hora)}. Pode confirmar?`;
}

export const provedorIlustrativo: ProvedorAgenda = {
  ilustrativo: true,
  fuso: FUSO,

  dias(_profissional, agora, quantos) {
    const lista: Dia[] = [];
    for (let i = 0; i < quantos; i++) {
      const d = somarDias(agora.hoje, i);
      lista.push({
        iso: d.iso,
        semana: SEMANA[d.semana],
        semanaCurta: SEMANA_CURTA[d.semana],
        dia: String(d.dia),
        mes: MESES[d.mes],
        diaMes: `${String(d.dia).padStart(2, "0")}/${String(d.mes + 1).padStart(2, "0")}`,
        livre: horariosDoDia(d.iso, d.semana, agora).some((h) => h.livre),
      });
    }
    return lista;
  },

  horarios(_profissional, dia, agora) {
    const semana = SEMANA.indexOf(dia.semana);
    return horariosDoDia(dia.iso, semana, agora);
  },

  finalizar(pedido) {
    const mensagem = mensagemDoPedido(pedido);
    return { url: linkWhatsApp(mensagem), mensagem, rotulo: "Enviar pedido no WhatsApp" };
  },
};

/** Data e minutos de agora no fuso do consultório (só no navegador). */
export function agoraNoConsultorio(fuso: string = FUSO): Agora {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: fuso,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const v = (t: string) => partes.find((p) => p.type === t)?.value ?? "00";
  return { hoje: `${v("year")}-${v("month")}-${v("day")}`, minutos: Number(v("hour")) * 60 + Number(v("minute")) };
}
