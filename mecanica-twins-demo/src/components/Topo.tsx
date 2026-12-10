import Image from "next/image";
import { linkFichaGoogle, negocio, notaBR } from "@/config/negocio";
import topo from "@/assets/fotos/topo-metade.jpg";
import { BotaoWhats } from "./BotaoWhats";
import { Estrelas } from "./Estrelas";
import { Olho, TituloGemeo } from "./TituloGemeo";

/**
 * Topo dividido: a mesma foto do pátio em duas metades espelhadas que deslizam
 * de lados opostos e se encaixam na costura do meio (no celular, uma em cima da outra).
 */
export function Topo() {
  const { endereco } = negocio.contato;
  const g = negocio.google;
  return (
    <section id="topo" className="topo" aria-labelledby="topo-titulo">
      <div className="topo-metades">
        <div className="metade metade--a">
          <div className="metade-foto">
            <Image
              src={topo}
              alt="Pátio da Mecânica Twins, com o elevador sob a cobertura"
              fill
              preload
              fetchPriority="high"
              sizes="(max-width: 767px) 100vw, 50vw"
              placeholder="blur"
            />
          </div>
        </div>
        <div className="metade metade--b" aria-hidden="true">
          <div className="metade-foto">
            <Image src={topo} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" placeholder="blur" />
          </div>
        </div>
      </div>
      <span className="topo-costura" aria-hidden="true" />

      <div className="conteiner topo-conteudo">
        <Olho className="entra entra-1">
          Mecânica {negocio.nomeCurto} · {endereco.bairro}, {endereco.cidade}
        </Olho>
        <TituloGemeo as="h1" id="topo-titulo" linhas={["Conferido", <em key="e">em dobro.</em>]} className="topo-titulo" />
        <p className="topo-lide entra entra-2">
          Oficina mecânica na {endereco.rua}. Aqui o serviço passa por dois olhares: o diagnóstico e a conferência antes de o carro voltar para você.
        </p>
        <div className="topo-acoes entra entra-3">
          <BotaoWhats />
          <a className="selo-google" href={linkFichaGoogle()} target="_blank" rel="noopener noreferrer">
            <span className="selo-linha">
              <Estrelas nota={g.nota} className="estrelas--carga" />
              <span className="selo-nota">
                <strong>{notaBR()}</strong> no Google,
              </span>
            </span>
            <span className="selo-total">com {g.totalAvaliacoes} avaliações</span>
          </a>
        </div>
      </div>
    </section>
  );
}
