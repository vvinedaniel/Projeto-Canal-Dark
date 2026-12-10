/**
 * Todos os dados do negócio ficam aqui. Nenhum componente escreve nome, rede,
 * telefone, endereço, nota ou mensagem de WhatsApp por conta própria.
 *
 * O que não estiver confirmado fica `null` e não aparece na página.
 * Origem e data de cada dado: docs/a-confirmar.md.
 */

export type Rede = { usuario: string; url: string };

export type Endereco = {
  rua: string;
  bairro: string;
  cidade: string;
  uf: string;
};

export type Depoimento = {
  /** Primeiro nome de quem escreveu, como está na ficha. */
  nome: string;
  /** Texto copiado literalmente da ficha do Google (com os erros de digitação originais). */
  texto: string;
  /** Data da avaliação na ficha (dd/mm/aaaa). */
  data: string;
};

export type Avaliacoes = {
  /** Nota exatamente como está na ficha do Google. */
  nota: number;
  /** Número de avaliações exatamente como está na ficha. */
  total: number;
  /** Data em que nota e total foram conferidos (dd/mm/aaaa). */
  conferidoEm: string;
  depoimentos: Depoimento[];
};

export const negocio = {
  nome: "1426 Oficina Mecânica",
  nomeAlternativo: "Oficina 1426",
  numero: "1426",
  cidade: "Curitiba",
  uf: "PR",

  /** Frase do perfil do Instagram, com as palavras deles. */
  bio: "Cuidamos do seu carro com confiança e atenção. Rapidez, Garantia, Eficiência.",

  redes: {
    instagram: { usuario: "oficina_1426", url: "https://www.instagram.com/oficina_1426/" } as Rede,
    tiktok: { usuario: "1426oficinamecanica", url: "https://www.tiktok.com/@1426oficinamecanica" } as Rede,
    /** Têm canal no YouTube, mas o link ainda não foi passado. */
    youtube: null as Rede | null,
  },

  contato: {
    /** Só dígitos, com 55 e DDD. Confirmado pelo responsável pela demo em 10/12/2026. */
    whatsapp: "5541988660131" as string | null,
    telefoneExibicao: "(41) 98866-0131",
    /** Confirmado pelo responsável pela demo; bate com a ficha do Google (10/12/2026). Sem CEP: ver docs. */
    endereco: {
      rua: "Rua Clevelândia, 7",
      bairro: "Sítio Cercado",
      cidade: "Curitiba",
      uf: "PR",
    } as Endereco | null,
    /** Horário publicado na ficha do Google em 10/12/2026 (a confirmar com o dono). */
    horario: [
      { dias: "Segunda a sexta", horas: "8h às 12h e 13h15 às 17h30" },
      { dias: "Sábado e domingo", horas: "Fechado" },
    ] as { dias: string; horas: string }[] | null,
  },

  /** Ficha "1426 Oficina Mecânica" no Google Maps. */
  google: {
    placeId: "ChIJ3eTaohP73JQRK5ucruA1vTc",
    /** Identificador da ficha no Maps (o mesmo do cid 4016425681802795819). */
    featureId: "0x94dcfb13a2dae4dd:0x37bd35e0ae9c9b2b",
    latitude: -25.5365554,
    longitude: -49.2693707,
    avaliacoes: {
      nota: 5,
      total: 76,
      conferidoEm: "10/12/2026",
      depoimentos: [
        {
          nome: "Jocemara",
          texto:
            "Atendimento nota Mil! Equipe atenciosa,educada e muito prestativa.Comunicação clara com envio de vídeos explicando o problema.Super recomendo!!!",
          data: "07/07/2026",
        },
        {
          nome: "Francisco",
          texto: "Atendimento ótimo, serviço de garantia, esse eu super recomendo",
          data: "19/08/2026",
        },
        {
          nome: "Marinez",
          texto:
            "Atendimento como sempre mto atenciosos, tenho confiança total neles, trabalho perfeito. Eu e o meu filho deixamos sempre com eles, sem dúvida fazem um trabalho com excelência.",
          data: "15/07/2026",
        },
      ],
    } as Avaliacoes | null,
  },

  /** Mensagens que abrem no WhatsApp. Nenhum rótulo de botão usa a palavra "orçamento". */
  mensagens: {
    padrao: "Olá! Vim pelo site e gostaria de um orçamento.",
    viagem: "Olá! Vim pelo site e quero agendar uma revisão antes de viajar.",
    duvida: "Olá! Vim pelo site e fiquei com uma dúvida sobre o meu carro.",
    agendar: "Olá! Vim pelo site e quero agendar um horário para o meu carro.",
  },

  /**
   * Fotos/vídeos reais que preenchem os dígitos do topo (caminhos em /public).
   * Enquanto estiverem `null`, cada dígito mostra uma ilustração animada própria.
   */
  midiaDigitos: {
    "1": null as string | null,
    "4": null as string | null,
    "2": null as string | null,
    "6": null as string | null,
  },
} as const;

/* ───────────────────────── links derivados ───────────────────────── */

const enc = encodeURIComponent;

export function enderecoEmLinha(): string | null {
  const e = negocio.contato.endereco;
  return e ? `${e.rua} – ${e.bairro}, ${e.cidade} – ${e.uf}` : null;
}

/** Abre a rota até a oficina no Google Maps (Maps URLs oficiais, com o place_id da ficha). */
export function linkComoChegar(): string {
  const destino = `${negocio.nome}, ${enderecoEmLinha() ?? negocio.cidade}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${enc(destino)}&destination_place_id=${negocio.google.placeId}`;
}

/** Abre a ficha da oficina no Google Maps, onde ficam as avaliações. */
export function linkFichaGoogle(): string {
  return `https://www.google.com/maps/search/?api=1&query=${enc(negocio.nome)}&query_place_id=${negocio.google.placeId}`;
}

/** Mapa incorporado ("Incorporar um mapa") com o pino na própria ficha da 1426. */
export function linkMapaIncorporado(): string {
  const g = negocio.google;
  return (
    "https://www.google.com/maps/embed?pb=" +
    `!1m18!1m12!1m3!1d1500!2d${g.longitude}!3d${g.latitude}` +
    "!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1" +
    `!3m3!1m2!1s${enc(g.featureId)}!2s${enc(negocio.nome)}` +
    "!5e0!3m2!1spt-BR!2sbr!4v1796923000000!5m2!1spt-BR!2sbr"
  );
}

export type Cta = {
  href: string;
  /** Rótulo completo do botão. */
  rotulo: string;
  /** Rótulo curto. */
  rotuloCurto: string;
  canal: "whatsapp" | "instagram";
};

/**
 * Destino dos botões de contato. Cada botão pode levar a própria mensagem;
 * sem mensagem, vale a padrão. Sem WhatsApp (null), cai no Instagram.
 */
export function cta(mensagem: string = negocio.mensagens.padrao): Cta {
  const numero = negocio.contato.whatsapp;
  if (numero) {
    return {
      href: `https://wa.me/${numero}?text=${enc(mensagem)}`,
      rotulo: "Chamar no WhatsApp",
      rotuloCurto: "WhatsApp",
      canal: "whatsapp",
    };
  }
  return {
    href: negocio.redes.instagram.url,
    rotulo: "Chamar no Instagram",
    rotuloCurto: "Chamar no Instagram",
    canal: "instagram",
  };
}
