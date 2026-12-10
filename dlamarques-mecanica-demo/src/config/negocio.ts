/**
 * Todos os dados do negócio ficam aqui. Nenhum componente escreve nome, telefone,
 * endereço, nota, avaliações ou mensagem de WhatsApp por conta própria.
 *
 * O que ainda não foi confirmado com o dono fica `null` e não aparece na página.
 * Origem e data de cada dado: docs/a-confirmar.md.
 */

export type Depoimento = {
  /** Primeiro nome de quem escreveu, como está na ficha do Google. */
  nome: string;
  /** Texto copiado literalmente da ficha (com a grafia original). */
  texto: string;
  /** Quando foi publicada, como a ficha mostrava no dia da conferência. */
  quando: string;
};

export type Servico = {
  id: string;
  titulo: string;
  texto: string;
  /** Mensagem própria que abre no WhatsApp. */
  mensagem: string;
  icone: "oleo" | "freio" | "suspensao" | "embreagem" | "motor" | "arrefecimento";
};

export const negocio = {
  nome: "D’Lamarques Mecânica Automotiva",
  nomeCurto: "D’Lamarques",
  segmento: "Oficina mecânica",
  cidade: "Curitiba",
  uf: "PR",

  contato: {
    /** Só dígitos, com 55 e DDD. Passado pelo responsável pela demo. */
    whatsapp: "5541999204401",
    whatsappExibicao: "(41) 99920-4401",
    /** Fixo publicado na ficha do Google. */
    fixo: "554130234279",
    fixoExibicao: "(41) 3023-4279",
    endereco: {
      rua: "R. Hipólito da Costa, 944",
      bairro: "Boqueirão",
      cidade: "Curitiba",
      uf: "PR",
    },
    /** Horário: a confirmar com o dono (não aparece na página enquanto for null). */
    horario: null as { dias: string; horas: string }[] | null,
  },

  /** Ficha "D'Lamarques Mecânica Automotiva" no Google Maps. */
  google: {
    placeId: "ChIJ7bFCGdj63JQRAVmHNDQCvbU",
    /** Identificador da ficha no Maps (o mesmo do cid 13095625714706110721). */
    featureId: "0x94dcfad81942b1ed:0xb5bd023434875901",
    latitude: -25.4899423,
    longitude: -49.2426943,
    avaliacoes: {
      nota: 4.9,
      total: 115,
      /** Data em que nota, total e temas foram conferidos na ficha. */
      conferidoEm: "10/12/2026",
      /** Temas que o próprio Google destaca nas avaliações, com o número de menções. */
      temas: [
        { tema: "preço", mencoes: 15 },
        { tema: "honestos", mencoes: 7 },
        { tema: "confiança", mencoes: 5 },
        { tema: "mão de obra", mencoes: 4 },
        { tema: "garantia", mencoes: 3 },
        { tema: "atendimento", mencoes: 3 },
      ],
      depoimentos: [
        {
          nome: "Daniele",
          texto:
            "Serviço excelente e ótimo atendimento , preço justo, qualidade e capricho no serviço prestado sempre. Faz somente o que precisa ser feito, sem enrolação e cobra somente o que precisa.",
          quando: "há um mês",
        },
        {
          nome: "Otavio",
          texto:
            "Muito Chow pessoas direita Onesta de confiança fiz motor Radiador ventoinha e muito Mais serviços especiais com garantia e nota fiscal.Muito Obrigado recomendo Sempre",
          quando: "há 3 semanas",
        },
        {
          nome: "Edmilson",
          texto: "Ótimo atendimento e mecânico nota 10",
          quando: "há uma semana",
        },
      ] as Depoimento[],
    },
  },

  /** Ano de abertura (2004) e tempo de mercado: a confirmar com o dono. Não aparece enquanto for null. */
  desde: null as number | null,

  /** Mensagens que abrem no WhatsApp. Nenhum rótulo de botão usa a palavra "orçamento". */
  mensagens: {
    padrao: "Olá! Vim pelo site e gostaria de um orçamento.",
    outro: "Olá! Vim pelo site e queria explicar o que o meu carro está fazendo.",
  },

  /** Mecânica geral (lista completa a confirmar com o dono). */
  servicos: [
    {
      id: "revisao",
      titulo: "Revisão e troca de óleo",
      texto: "Óleo, filtros e os itens da revisão no tempo certo, para o carro não deixar você na mão.",
      mensagem: "Olá! Vim pelo site e gostaria de um orçamento de revisão e troca de óleo.",
      icone: "oleo",
    },
    {
      id: "freios",
      titulo: "Freios",
      texto: "Pastilhas, discos e fluido. Se o pedal mudou ou apareceu barulho ao frear, vale olhar logo.",
      mensagem: "Olá! Vim pelo site e gostaria de um orçamento para os freios.",
      icone: "freio",
    },
    {
      id: "suspensao",
      titulo: "Suspensão e direção",
      texto: "Amortecedores, buchas e terminais. Para o carro que bate seco, puxa para um lado ou faz barulho no buraco.",
      mensagem: "Olá! Vim pelo site e gostaria de um orçamento de suspensão e direção.",
      icone: "suspensao",
    },
    {
      id: "embreagem",
      titulo: "Embreagem",
      texto: "Pedal duro, carro patinando ou trepidando na saída? Troca do conjunto de embreagem.",
      mensagem: "Olá! Vim pelo site e gostaria de um orçamento de embreagem.",
      icone: "embreagem",
    },
    {
      id: "motor",
      titulo: "Motor",
      texto: "Do barulho estranho ao serviço mais pesado: diagnóstico e reparo do motor.",
      mensagem: "Olá! Vim pelo site e gostaria de um orçamento de serviço no motor.",
      icone: "motor",
    },
    {
      id: "arrefecimento",
      titulo: "Arrefecimento",
      texto: "Radiador, ventoinha, bomba d’água e mangueiras. Temperatura subindo não é para esperar.",
      mensagem: "Olá! Vim pelo site e gostaria de um orçamento de radiador e arrefecimento.",
      icone: "arrefecimento",
    },
  ] as Servico[],
} as const;

/* ───────────────────────── links derivados ───────────────────────── */

const enc = encodeURIComponent;

export function enderecoEmLinha(): string {
  const e = negocio.contato.endereco;
  return `${e.rua} – ${e.bairro}, ${e.cidade} – ${e.uf}`;
}

/** Botão de WhatsApp com a mensagem pré-preenchida (sem mensagem, vale a padrão). */
export function linkWhatsApp(mensagem: string = negocio.mensagens.padrao): string {
  return `https://wa.me/${negocio.contato.whatsapp}?text=${enc(mensagem)}`;
}

export function linkFixo(): string {
  return `tel:+${negocio.contato.fixo}`;
}

/** Rota até a oficina no Google Maps (Maps URLs oficiais, com o place_id da ficha). */
export function linkComoChegar(): string {
  const destino = `${negocio.nome}, ${enderecoEmLinha()}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${enc(destino)}&destination_place_id=${negocio.google.placeId}`;
}

/** Ficha da oficina no Google Maps, onde ficam as avaliações. */
export function linkFichaGoogle(): string {
  return `https://www.google.com/maps/search/?api=1&query=${enc(negocio.nome)}&query_place_id=${negocio.google.placeId}`;
}

/** Mapa incorporado ("Incorporar um mapa") com o pino na própria ficha. */
export function linkMapaIncorporado(): string {
  const g = negocio.google;
  return (
    "https://www.google.com/maps/embed?pb=" +
    `!1m18!1m12!1m3!1d1400!2d${g.longitude}!3d${g.latitude}` +
    "!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1" +
    `!3m3!1m2!1s${enc(g.featureId)}!2s${enc(negocio.nome)}` +
    "!5e0!3m2!1spt-BR!2sbr!4v1797000000000!5m2!1spt-BR!2sbr"
  );
}

/** "4,9" no formato brasileiro. */
export function notaFormatada(): string {
  return negocio.google.avaliacoes.nota.toFixed(1).replace(".", ",");
}
