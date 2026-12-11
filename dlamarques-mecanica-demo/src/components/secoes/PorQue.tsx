import type { CSSProperties } from "react";
import { negocio } from "@/config/negocio";
import { Titulo } from "../Titulo";

export function PorQue() {
  const a = negocio.google.avaliacoes;
  const maior = Math.max(...a.temas.map((t) => t.mencoes));
  return (
    <section id="por-que" className="secao chapa" aria-labelledby="t-porque">
      <div className="caixa porque-grade">
        <div>
          <Titulo rubrica={`Por que a ${negocio.nomeCurto}`} id="t-porque" destaque="é o próprio dono.">
            Quem atende
          </Titulo>
          <p className="secao-intro" data-revela>
            Você explica o problema direto para o dono da oficina. E nas avaliações do Google, os assuntos que mais
            aparecem são preço, honestidade e confiança.
          </p>
        </div>

        <div className="painel" data-revela>
          <h3 className="painel-titulo">Assuntos mais citados nas avaliações</h3>
          <ul>
            {a.temas.map((t, i) => (
              <li key={t.tema} style={{ "--i": i } as CSSProperties}>
                <span className="painel-n">{t.mencoes}</span>
                <span className="painel-tema">
                  {t.tema}
                  <span className="sr-only">: {t.mencoes} avaliações</span>
                </span>
                <span className="painel-barra" aria-hidden="true">
                  <span style={{ "--p": t.mencoes / maior } as CSSProperties} />
                </span>
              </li>
            ))}
          </ul>
          <p className="nota-fonte">
            Número de avaliações que citam cada assunto, segundo os filtros da ficha no Google, em{" "}
            {a.temasConferidosEm}.
          </p>
        </div>
      </div>
    </section>
  );
}
