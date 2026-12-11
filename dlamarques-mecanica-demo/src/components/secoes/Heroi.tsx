import Image from "next/image";
import type { CSSProperties } from "react";
import { linkFichaGoogle, linkFixo, negocio, notaFormatada } from "@/config/negocio";
import { fotos } from "@/content/fotos";
import { BotaoWhatsApp } from "../BotaoWhatsApp";
import { Estrelas } from "../Estrelas";
import { Icone } from "../Icones";

/** Atraso de cada peça da entrada (ms). */
const t = (ms: number) => ({ "--t": `${ms}ms` }) as CSSProperties;

export function Heroi() {
  const { contato, google } = negocio;
  const e = contato.endereco;
  return (
    <section id="topo" className="heroi" aria-labelledby="titulo-topo">
      {/* a oficina de verdade: foto da ficha no Google, com o letreiro e o elevador (placas borradas) */}
      <div className="heroi-foto">
        <Image
          src={fotos.fachadaEntrada.src}
          alt={fotos.fachadaEntrada.alt}
          fill
          preload
          sizes="100vw"
          placeholder="blur"
        />
      </div>

      <div className="caixa heroi-conteudo">
        <p className="heroi-rubrica entra" style={t(0)}>
          <span className="rubrica-barra" aria-hidden="true" />
          Mecânica automotiva · {e.cidade}
        </p>

        <h1 id="titulo-topo" className="heroi-h1">
          <span className="linha">
            <span style={t(80)}>Oficina</span>
          </span>{" "}
          <span className="linha">
            <span style={t(170)}>mecânica</span>
          </span>{" "}
          <span className="linha laranja-logo">
            <span style={t(260)}>no {e.bairro}</span>
          </span>
        </h1>

        <p className="heroi-texto entra" style={t(520)}>
          Mecânica geral, suspensão e troca de óleo na {e.rua}. Quem atende é o próprio dono.
        </p>

        <div className="heroi-acoes entra" style={t(640)}>
          <BotaoWhatsApp comNumero />
          <a className="heroi-fixo" href={linkFixo()}>
            <Icone nome="telefone" />
            <span>
              Fixo <strong>{contato.fixoExibicao}</strong>
            </span>
          </a>
        </div>

        <a
          className="heroi-nota entra"
          style={t(780)}
          href={linkFichaGoogle()}
          target="_blank"
          rel="noopener noreferrer"
        >
          <strong>{notaFormatada()}</strong>
          <Estrelas nota={google.avaliacoes.nota} className="estrelas--carga" />
          <span>{google.avaliacoes.total} avaliações no Google</span>
        </a>
      </div>
    </section>
  );
}
