import type { StaticImageData } from "next/image";

/**
 * Fotos reais da Dra. Ivony e do consultório. Chegam salvas pela responsável pela demo em
 * fotos-originais/ e são tratadas por tools/preparar_fotos.py, que grava em src/fotos/.
 * ESTE ARQUIVO É REESCRITO PELO SCRIPT: para mudar legenda ou enquadramento, edite
 * fotos-originais/legendas.json e rode o script de novo.
 *
 * Enquanto uma foto não chega, a entrada fica `null` e a seção mostra uma composição de espera
 * (véus e textura, sem rosto). Nenhuma foto de banco de imagem, nenhuma com interface do Instagram.
 */
export type Foto = {
  src: StaticImageData;
  alt: string;
  /** object-position para manter o rosto no quadro (ex.: "50% 30%"). */
  posicao?: string;
};

export const fotos: {
  /** Topo, tela cheia: retrato vertical. */
  retrato: Foto | null;
  /** Sobre: segundo retrato, diferente do primeiro. */
  retratoSobre: Foto | null;
  /** O consultório: recepção, sala ou porta da Sala 12. */
  consultorio: Foto | null;
  /** Detalhe de atendimento (mãos, aparelho), sem cliente identificável. */
  detalhe: Foto | null;
  /** Cuidados e bem-estar: maca, pedras quentes. */
  bemEstar: Foto | null;
} = {
  retrato: null,
  retratoSobre: null,
  consultorio: null,
  detalhe: null,
  bemEstar: null,
};
