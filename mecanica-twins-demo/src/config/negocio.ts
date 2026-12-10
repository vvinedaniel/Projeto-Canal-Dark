/**
 * Todos os dados do negócio ficam aqui. Nenhum componente escreve nome, telefone,
 * endereço, horário, nota do Google ou mensagem de WhatsApp por conta própria.
 *
 * O que não estiver confirmado fica `null` e não aparece na página.
 * Origem e data de cada dado: docs/a-confirmar.md.
 */

export type Depoimento = {
  /** Primeiro nome de quem escreveu, como está na ficha. */
  nome: string;
  /** Texto copiado literalmente da ficha do Google (grafia original; quebras de linha da ficha viram \n). */
  texto: string;
  /** Data da avaliação na ficha (dd/mm/aaaa). */
  data: string;
};

export type Horario = { dias: string; horas: string };

export const negocio = {
  /** Nome da ficha do Google. */
  nome: "Mecânica Twins Serviços Automotivos",
  /** Nome curto usado nos textos. */
  nomeCurto: "Twins",
  /** Nome que aparece no Facebook (só para referência, não exibido). */
  nomeFacebook: "Twins Centro Automotivo",
  contatoResponsavel: "Marcelo",
  cidade: "Curitiba",
  uf: "PR",

  contato: {
    /** Só dígitos, com 55 e DDD. Informado pelo responsável pela demo. */
    whatsapp: "5541992153636",
    whatsappExibicao: "(41) 99215-3636",
    /** Fixo: igual na ficha do Google e na placa da fachada (10/12/2026). */
    telefone: "+554130291035",
    telefoneExibicao: "(41) 3029-1035",
    endereco: {
      rua: "R. Holanda, 1972",
      bairro: "Boa Vista",
      cidade: "Curitiba",
      uf: "PR",
      cep: "82540-040",
    },
    /** Horário publicado na ficha do Google em 10/12/2026 (a confirmar com o Marcelo). */
    horario: [
      { dias: "Segunda a sexta", horas: "7h30 às 11h30 e 13h às 17h30" },
      { dias: "Sábado e domingo", horas: "Fechado" },
    ] as Horario[] | null,
  },

  /** Ficha "Mecânica Twins Serviços Automotivos" no Google Maps. */
  google: {
    placeId: "ChIJ-8wF0JPm3JQR4zp9UiDWHpI",
    featureId: "0x94dce693d005ccfb:0x921ed620527d3ae3",
    latitude: -25.3909776,
    longitude: -49.2566725,
    /** Exatamente como na ficha em 10/12/2026. */
    nota: 4.7,
    totalAvaliacoes: 141,
    conferidoEm: "10/12/2026",
    /** Palavras-chave que o próprio Google destaca nas avaliações (com a contagem da ficha). */
    palavrasDestaque: [
      { palavra: "preço", vezes: 26 },
      { palavra: "confiança", vezes: 15 },
      { palavra: "honestos", vezes: 10 },
    ],
    depoimentos: [
      {
        nome: "Waldis",
        texto:
          "Fui em uma mecânica e me informaram. que precisa trocar peças do meu carro. Fiz orçamento com a Twins e levei para trocar.\nApós análise do mecânico, viram que não precisava trocar absolutamente nada.\nHonestos e de confiança.",
        data: "04/04/2024",
      },
      {
        nome: "Isis",
        texto: "Boa mecânica, tem preços justos e são super eficientes. Olham cada detalhe do carro.",
        data: "24/11/2024",
      },
      {
        nome: "Rafael",
        texto:
          "Trabalho exemplar de toda a equipe Twins!\nSou cliente e indico sempre que posso. Trabalho e atendimento impecável,  com valores e diagnósticos justos.\nParabéns a toda equipe Twins,  sempre fui muito bem atendido por todos!!!",
        data: "10/10/2025",
      },
    ] as Depoimento[],
  },

  /** Ano de abertura (CNPJ de 2000). Só aparece depois que o Marcelo confirmar. */
  anoAbertura: null as number | null,

  /** Mensagens que abrem no WhatsApp. Nenhum rótulo de botão usa a palavra "orçamento". */
  mensagens: {
    padrao: "Olá! Vim pelo site e gostaria de um orçamento.",
    revisao: "Olá! Vim pelo site e gostaria de um orçamento de revisão geral.",
    diagnostico: "Olá! Vim pelo site. Acendeu uma luz no painel do meu carro e gostaria de um orçamento.",
    ignicao: "Olá! Vim pelo site e gostaria de um orçamento para velas e bobinas de ignição.",
    correia: "Olá! Vim pelo site e gostaria de um orçamento para a troca da correia dentada.",
    outro: "Olá! Vim pelo site e gostaria de um orçamento para outro serviço.",
    visita: "Olá! Vim pelo site e gostaria de um orçamento. Posso levar o carro aí na R. Holanda?",
  },
} as const;

export type ChaveMensagem = keyof typeof negocio.mensagens;

/* ───────────────────────── links derivados ───────────────────────── */

const enc = encodeURIComponent;

export function enderecoEmLinha(): string {
  const e = negocio.contato.endereco;
  return `${e.rua} – ${e.bairro}, ${e.cidade} – ${e.uf}`;
}

/** wa.me com a mensagem pedida (sem mensagem, vale a padrão). */
export function linkWhatsApp(chave: ChaveMensagem = "padrao"): string {
  return `https://wa.me/${negocio.contato.whatsapp}?text=${enc(negocio.mensagens[chave])}`;
}

export function linkTelefone(): string {
  return `tel:${negocio.contato.telefone}`;
}

/** Rota até a oficina no Google Maps (URL oficial do Maps, com o place_id da ficha). */
export function linkComoChegar(): string {
  const destino = `${negocio.nome}, ${enderecoEmLinha()}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${enc(destino)}&destination_place_id=${negocio.google.placeId}`;
}

/** A ficha da oficina no Google Maps, onde ficam as avaliações. */
export function linkFichaGoogle(): string {
  return `https://www.google.com/maps/search/?api=1&query=${enc(negocio.nome)}&query_place_id=${negocio.google.placeId}`;
}

/** Mapa incorporado ("Incorporar um mapa") com o pino na própria ficha da Twins. */
export function linkMapaIncorporado(): string {
  const g = negocio.google;
  return (
    "https://www.google.com/maps/embed?pb=" +
    `!1m18!1m12!1m3!1d1800!2d${g.longitude}!3d${g.latitude}` +
    "!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1" +
    `!3m3!1m2!1s${enc(g.featureId)}!2s${enc(negocio.nome)}` +
    "!5e0!3m2!1spt-BR!2sbr!4v1796931000000!5m2!1spt-BR!2sbr"
  );
}

/** Nota no formato brasileiro: 4.7 → "4,7". */
export function notaBR(n: number = negocio.google.nota): string {
  return n.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}
