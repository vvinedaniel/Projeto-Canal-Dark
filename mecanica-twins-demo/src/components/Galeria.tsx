import Image, { type StaticImageData } from "next/image";
import { linkComoChegar } from "@/config/negocio";
import fachada from "@/assets/fotos/fachada.jpg";
import placa from "@/assets/fotos/placa.jpg";
import boxes from "@/assets/fotos/boxes.jpg";
import patio from "@/assets/fotos/patio.jpg";
import recepcao from "@/assets/fotos/recepcao.jpg";
import { BotaoWhats } from "./BotaoWhats";
import { IconePino } from "./Icones";
import { Olho, TituloGemeo } from "./TituloGemeo";

type Foto = { src: StaticImageData; alt: string; legenda: string };

const fotos: Foto[] = [
  { src: fachada, alt: "Fachada da Mecânica Twins, com a placa amarela sobre o portão", legenda: "A fachada na R. Holanda, 1972" },
  { src: placa, alt: "Placa amarela da Twins Serviços Automotivos com o telefone 3029-1035", legenda: "A placa que você vai ver da rua" },
  { src: boxes, alt: "Boxes cobertos da oficina com carros em serviço", legenda: "Boxes cobertos" },
  { src: patio, alt: "Pátio da oficina com o elevador automotivo", legenda: "Elevador no pátio" },
  { src: recepcao, alt: "Recepção da oficina, com balcão e área de espera", legenda: "Recepção" },
];

function Quadro({ f, lado }: { f: Foto; lado: "a" | "b" }) {
  return (
    <figure className={`foto lado-${lado}`}>
      <div className="foto-moldura">
        <Image src={f.src} alt={f.alt} sizes="(max-width: 767px) 100vw, 50vw" placeholder="blur" />
      </div>
      <figcaption>{f.legenda}</figcaption>
    </figure>
  );
}

export function Galeria() {
  return (
    <section id="galeria" className="secao galeria" aria-labelledby="galeria-titulo">
      <div className="conteiner">
        <header className="secao-cabeca">
          <Olho>A oficina</Olho>
          <TituloGemeo id="galeria-titulo" linhas={["Vista por dentro", "e por fora"]} />
          <p className="secao-lide">Fotos reais da Mecânica Twins, publicadas na ficha da oficina no Google.</p>
        </header>

        <div className="pares galeria-pares">
          <div className="par par--largo-a" data-par>
            <Quadro f={fotos[0]} lado="a" />
            <Quadro f={fotos[1]} lado="b" />
            <span className="par-costura" aria-hidden="true" />
          </div>
          <div className="par par--largo-b" data-par>
            <Quadro f={fotos[2]} lado="a" />
            <Quadro f={fotos[3]} lado="b" />
            <span className="par-costura" aria-hidden="true" />
          </div>
          <div className="par par--largo-a" data-par>
            <Quadro f={fotos[4]} lado="a" />
            <div className="galeria-convite lado-b">
              <p className="galeria-convite-titulo">Venha ver de perto.</p>
              <p>A oficina fica na Boa Vista, em Curitiba. Combine o horário pelo WhatsApp antes de levar o carro.</p>
              <div className="galeria-convite-acoes">
                <BotaoWhats mensagem="visita" variante="escuro" />
                <a className="link-seta link-seta--escuro" href={linkComoChegar()} target="_blank" rel="noopener noreferrer">
                  <IconePino className="link-seta-icone" /> Como chegar
                </a>
              </div>
            </div>
            <span className="par-costura" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
