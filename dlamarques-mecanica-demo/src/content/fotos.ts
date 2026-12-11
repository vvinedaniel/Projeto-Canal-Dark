import type { StaticImageData } from "next/image";
import fachadaEntrada from "@/fotos/fachada-entrada.jpg";
import fachadaRua from "@/fotos/fachada-rua.jpg";
import arrefecimento from "@/fotos/servico-arrefecimento.jpg";
import embreagem from "@/fotos/servico-embreagem.jpg";
import freios from "@/fotos/servico-freios.jpg";
import motor from "@/fotos/servico-motor.jpg";
import outro from "@/fotos/servico-outro.jpg";
import revisao from "@/fotos/servico-revisao.jpg";
import suspensao from "@/fotos/servico-suspensao.jpg";

/**
 * Fotos da página (tratadas por tools/gerar_fotos.py).
 * Fachada: fotos públicas da ficha da oficina no Google Maps, com placas e rosto borrados.
 * Serviços: fotos ilustrativas do Unsplash (Licença Unsplash), sem pessoas reconhecíveis.
 */
export type Foto = { src: StaticImageData; alt: string; credito: string; origem: string };

const unsplash = (id: string) => `https://unsplash.com/photos/${id}`;
const FICHA = "Ficha da D’Lamarques no Google Maps";

export const fotos = {
  fachadaEntrada: {
    src: fachadaEntrada,
    alt: "Entrada da D’Lamarques Mecânica Automotiva, com o letreiro, elevadores e um carro no box",
    credito: FICHA,
    origem: "google",
  },
  fachadaRua: {
    src: fachadaRua,
    alt: "Fachada da D’Lamarques vista da R. Hipólito da Costa, com o letreiro preto e laranja",
    credito: FICHA,
    origem: "google",
  },
} satisfies Record<string, Foto>;

export const fotosServicos: Record<string, Foto> = {
  revisao: {
    src: revisao,
    alt: "Óleo novo sendo colocado no motor",
    credito: "Tim Mossholder / Unsplash",
    origem: unsplash("V37iTrYZz2E"),
  },
  freios: {
    src: freios,
    alt: "Disco e pinça de freio",
    credito: "Toby Hall / Unsplash",
    origem: unsplash("ii4XEyJEm_I"),
  },
  suspensao: {
    src: suspensao,
    alt: "Suspensão vista por baixo do carro",
    credito: "Zoshua Colah / Unsplash",
    origem: unsplash("RDhXpNrafIU"),
  },
  embreagem: {
    src: embreagem,
    alt: "Pedais de embreagem, freio e acelerador",
    credito: "Adhitya Sibikumar / Unsplash",
    origem: unsplash("QMliuxs0Xjs"),
  },
  motor: {
    src: motor,
    alt: "Mãos com graxa apertando uma peça do motor com chave",
    credito: "Christian Buehner / Unsplash",
    origem: unsplash("Fd6osyVbtG4"),
  },
  arrefecimento: {
    src: arrefecimento,
    alt: "Reservatório de água do radiador",
    credito: "Erik Mclean / Unsplash",
    origem: unsplash("j_O3lq1mbJY"),
  },
  outro: {
    src: outro,
    alt: "Mecânico procurando a causa de um problema no motor",
    credito: "Mustafa Sheikhmouss / Unsplash",
    origem: unsplash("ZFIgxM5BP5g"),
  },
};
