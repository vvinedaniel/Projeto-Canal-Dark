/**
 * Todos os dados do negócio ficam aqui. Nenhum componente escreve nome, rede,
 * telefone ou endereço por conta própria: tudo vem deste arquivo.
 *
 * Regra da demo: o que ainda não foi confirmado pela oficina fica `null`
 * e simplesmente não aparece na página. A lista do que falta está em
 * docs/a-confirmar.md (com os dados encontrados no perfil do Google, prontos
 * para colar aqui quando a oficina confirmar).
 */

export type Rede = { usuario: string; url: string };

export type Contato = {
  /** Número só com dígitos, com DDI e DDD. Ex.: "5541999999999". */
  whatsapp: string | null;
  /** Texto do endereço completo, já confirmado pela oficina. */
  endereco: string | null;
  /** Link do Google Maps do endereço confirmado. */
  mapa: string | null;
  /** Linhas de horário, já confirmadas. Ex.: ["Seg a sex: 8h–12h e 13h15–17h30"]. */
  horario: string[] | null;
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
    /** Do perfil da empresa no Google; ativado em 10/12/2026 a pedido do responsável pela demo. */
    whatsapp: "5541988660131",
    endereco: null,
    mapa: null,
    horario: null,
  } as Contato,

  /** Mensagem que abre no WhatsApp quando o número for confirmado. */
  mensagemWhatsapp: "Olá! Vim pelo site e gostaria de um orçamento.",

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

export type Cta = {
  href: string;
  /** Rótulo completo do botão. */
  rotulo: string;
  /** Rótulo curto (só quando há WhatsApp: "WhatsApp"). */
  rotuloCurto: string;
  canal: "whatsapp" | "instagram";
};

/**
 * Destino de todos os botões de contato.
 * Sem WhatsApp confirmado, os botões levam ao Instagram e dizem "Chamar no Instagram".
 */
export function cta(): Cta {
  const numero = negocio.contato.whatsapp;
  if (numero) {
    return {
      href: `https://wa.me/${numero}?text=${encodeURIComponent(negocio.mensagemWhatsapp)}`,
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
