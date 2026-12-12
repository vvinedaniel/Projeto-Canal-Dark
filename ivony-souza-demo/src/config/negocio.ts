/**
 * Todos os dados do consultório ficam aqui. Nenhum componente escreve nome, telefone,
 * endereço, serviço ou mensagem de WhatsApp por conta própria.
 *
 * O que ainda não foi confirmado com a Dra. Ivony fica `null` e não aparece na página.
 * Origem e data de cada dado: docs/a-confirmar.md (dados conferidos em 11 e 12/12/2026).
 */

export type Servico = {
  id: string;
  /** Nome exatamente como a Dra. Ivony usa (lista conferida em 11/12/2026). */
  nome: string;
};

export type GrupoServicos = {
  id: "tratamentos" | "tecnologias" | "bem-estar";
  titulo: string;
  itens: Servico[];
};

export type Profissional = {
  id: "ivony" | "sobrancelhas";
  /** Sem nome confirmado, fica null e a página mostra só a área. */
  nome: string | null;
  area: string;
  /** Recebe pedidos de horário agora. */
  ativa: boolean;
  /** Aparece como "em breve" na agenda e na seção própria. */
  emBreve: boolean;
};

const id = (nome: string) =>
  nome
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const lista = (...nomes: string[]): Servico[] => nomes.map((nome) => ({ id: id(nome), nome }));

export const negocio = {
  nome: "Dra. Ivony Souza",
  especialidade: "Estética regenerativa",
  /** Frase da própria Dra. Ivony (bio do Instagram). */
  frase: "Rejuvenescimento natural e planejado",
  /** Formação, como está na página de inauguração do consultório. */
  formacao: ["Esteticista pós-graduada em Estética Avançada", "Pós-graduanda em Cosmetologia"],
  cidade: "Aracaju",
  uf: "SE",
  /** Inauguração do consultório na 13 de Julho (bio do Instagram e página de inauguração). */
  inauguracao: "18 de novembro de 2026",

  contato: {
    /** Só dígitos, com 55 e DDD. */
    whatsapp: "5579999197876",
    whatsappExibicao: "(79) 99919-7876",
    instagram: "dra.ivonysouza",
    endereco: {
      rua: "Rua Ananias Azevedo, 159",
      complemento: "Sala 12, 1º andar",
      bairro: "Treze de Julho",
      cidade: "Aracaju",
      uf: "SE",
    },
    /** As fontes divergem (49020-085 × 49020-535): não aparece até a Dra. Ivony confirmar. */
    cep: null as string | null,
    /** Dias e horas reais de atendimento: a confirmar. A agenda usa horários ilustrativos. */
    horario: null as { dias: string; horas: string }[] | null,
  },

  /** Não existe ficha comercial no Google (conferido em 12/12/2026): a seção de avaliações fica de fora. */
  google: null as { nota: number; total: number; conferidoEm: string } | null,

  /** Mensagens que abrem no WhatsApp. Nenhum rótulo de botão usa a palavra "orçamento". */
  mensagens: {
    padrao: "Olá, Dra. Ivony! Vim pelo site e gostaria de agendar um horário.",
  },

  /** Primeiro item da agenda: tudo começa por ela. */
  avaliacao: { id: "avaliacao", nome: "Avaliação de estética regenerativa" } satisfies Servico,

  /** Lista conferida em 11/12/2026, com os nomes exatos, agrupada como a Dra. Ivony apresenta. */
  grupos: [
    {
      id: "tratamentos",
      titulo: "Tratamentos",
      itens: lista(
        "Limpeza de pele",
        "Peeling",
        "Micropeeling",
        "Microagulhamento",
        "Toxina botulínica",
        "Skinbooster",
        "Prevenção do envelhecimento",
        "Controle do melasma",
        "Tratamento para acne e cicatriz",
        "Intradermoterapia",
      ),
    },
    {
      id: "tecnologias",
      titulo: "Tecnologias",
      itens: lista("Jato de plasma", "Ultrassom micro e macro focado", "Radiofrequência", "Ledterapia", "Neurodyn"),
    },
    {
      id: "bem-estar",
      titulo: "Cuidados e bem-estar",
      itens: lista("Drenagem linfática", "Massagem relaxante", "Ritual com pedras quentes"),
    },
  ] satisfies GrupoServicos[],

  /**
   * Agenda real. Enquanto for null, a página usa a agenda de demonstração (horários ilustrativos e
   * pedido pelo WhatsApp). Com a Setmore configurada, basta pôr aqui o link da página de reserva
   * (ex.: "https://draivonysouza.setmore.com") e liberar o domínio no frame-src do next.config.ts.
   * Passo a passo: docs/agenda-real.md.
   */
  agendaReal: null as { ferramenta: "setmore"; url: string } | null,

  /** A agenda já nasce com duas profissionais; a de sobrancelhas entra quando tiver nome e serviços. */
  profissionais: [
    { id: "ivony", nome: "Dra. Ivony Souza", area: "Estética regenerativa", ativa: true, emBreve: false },
    { id: "sobrancelhas", nome: null, area: "Sobrancelhas", ativa: false, emBreve: true },
  ] satisfies Profissional[],
} as const;

/* ───────────────────────── derivados ───────────────────────── */

const enc = encodeURIComponent;

export function grupo(id: GrupoServicos["id"]): GrupoServicos {
  const g = negocio.grupos.find((x) => x.id === id);
  if (!g) throw new Error(`grupo desconhecido: ${id}`);
  return g;
}

/** "Rua Ananias Azevedo, 159 – Treze de Julho, Aracaju – SE" (para mapas: sem a sala). */
export function enderecoParaMapa(): string {
  const e = negocio.contato.endereco;
  return `${e.rua} – ${e.bairro}, ${e.cidade} – ${e.uf}`;
}

/** WhatsApp com a mensagem já escrita (sem mensagem, vale a padrão). */
export function linkWhatsApp(mensagem: string = negocio.mensagens.padrao): string {
  return `https://wa.me/${negocio.contato.whatsapp}?text=${enc(mensagem)}`;
}

export function linkInstagram(): string {
  return `https://www.instagram.com/${negocio.contato.instagram}/`;
}

/** Rota até o consultório no Google Maps (Maps URLs oficiais). */
export function linkComoChegar(): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${enc(enderecoParaMapa())}`;
}

/**
 * Ponto que o próprio Google Maps dá para "Rua Ananias Azevedo, 159 – Treze de Julho, Aracaju – SE"
 * (lido do mapa incorporado em 12/12/2026).
 */
const PONTO_DO_ENDERECO = { lat: -10.9335644, lng: -37.0506973 };

/**
 * Mapa incorporado centrado no ponto do endereço, SEM busca: com busca (q=), o Google abre um cartão
 * com o CEP, e o CEP não pode aparecer enquanto as fontes divergem. O centro do quadro é o endereço,
 * e ali a página desenha o ponto que pulsa. Não há ficha comercial do consultório no Google para usar.
 */
export function linkMapaIncorporado(): string {
  const { lat, lng } = PONTO_DO_ENDERECO;
  return `https://www.google.com/maps?ll=${lat},${lng}&z=17&hl=pt-BR&output=embed`;
}
