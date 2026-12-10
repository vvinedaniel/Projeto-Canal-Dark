import type { CSSProperties } from "react";
import { linkFichaGoogle, negocio, notaFormatada } from "@/config/negocio";
import { nota } from "@/content/tracos";
import { Carimbo } from "../Carimbo";
import { Estrelas } from "../Estrelas";
import { Icone } from "../Icones";
import { Titulo } from "../Titulo";
import { Traco } from "../Traco";

const GIROS = ["-1.2deg", "0.8deg", "-0.5deg"];

export function Avaliacoes() {
  const a = negocio.google.avaliacoes;
  return (
    <section id="avaliacoes" className="secao tinta" aria-labelledby="t-avaliacoes">
      <div className="caixa">
        <Titulo tom="tinta" rubrica="Avaliações no Google" id="t-avaliacoes">
          Quem já deixou o carro aqui assina embaixo.
        </Titulo>

        <div className="aval-grade">
          <div className="aval-nota" data-revela>
            <Traco
              traco={nota}
              id="nota-escrita"
              rotulo={`Nota ${notaFormatada()}`}
              escrita="rolagem"
              velocidade={0.95}
              atraso={250}
              className="aval-numero"
            />
            <Estrelas nota={a.nota} className="aval-estrelas" />
            <p className="aval-total">
              {notaFormatada()} de 5, em {a.total} avaliações no Google
            </p>
            <Carimbo id="carimbo-avaliacoes" className="aval-carimbo" />
            <a className="aval-ficha" href={linkFichaGoogle()} target="_blank" rel="noopener noreferrer">
              Ver todas as avaliações no Google
              <Icone nome="seta" />
            </a>
            <p className="aval-fonte">
              Nota e número de avaliações conferidos na ficha da oficina no Google em {a.conferidoEm}. Os textos ao
              lado estão copiados da ficha, como foram escritos.
            </p>
          </div>

          <ul className="aval-lista">
            {a.depoimentos.map((d, i) => (
              <li
                key={d.nome}
                className="depo"
                data-revela
                style={{ "--i": i, "--giro": GIROS[i % GIROS.length] } as CSSProperties}
              >
                <figure>
                  <blockquote>
                    <p>{d.texto}</p>
                  </blockquote>
                  <figcaption>
                    <strong>{d.nome}</strong> avaliação no Google
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
