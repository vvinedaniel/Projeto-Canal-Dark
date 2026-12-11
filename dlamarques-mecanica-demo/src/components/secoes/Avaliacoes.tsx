import type { CSSProperties } from "react";
import { linkFichaGoogle, negocio, notaFormatada } from "@/config/negocio";
import { Estrelas } from "../Estrelas";
import { Icone } from "../Icones";
import { Odometro } from "../Odometro";
import { Titulo } from "../Titulo";

export function Avaliacoes() {
  const a = negocio.google.avaliacoes;
  return (
    <section id="avaliacoes" className="secao secao--preta" aria-labelledby="t-avaliacoes">
      <div className="caixa">
        <Titulo rubrica="Avaliações no Google" id="t-avaliacoes" destaque="conta como foi.">
          Quem já levou o carro
        </Titulo>

        <div className="aval-grade">
          <div className="aval-placar" data-revela>
            <Odometro valor={notaFormatada()} className="aval-numero" />
            <Estrelas nota={a.nota} className="aval-estrelas" />
            <p className="aval-total">
              <strong>{a.total} avaliações</strong> no Google
            </p>
            <a className="aval-ficha" href={linkFichaGoogle()} target="_blank" rel="noopener noreferrer">
              Ver todas no Google
              <Icone nome="seta" />
            </a>
            <p className="nota-fonte">
              Nota e número de avaliações conferidos na ficha da oficina no Google em {a.conferidoEm}. Os textos
              ao lado estão copiados da ficha, como foram escritos.
            </p>
          </div>

          <ul className="aval-lista">
            {a.depoimentos.map((d, i) => (
              <li key={d.nome} className="depo" data-revela style={{ "--i": i } as CSSProperties}>
                <figure>
                  <span className="depo-aspas" aria-hidden="true">
                    “
                  </span>
                  <blockquote>
                    <p>{d.texto}</p>
                  </blockquote>
                  <figcaption>
                    <strong>{d.nome}</strong>
                    <span>avaliação no Google</span>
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
