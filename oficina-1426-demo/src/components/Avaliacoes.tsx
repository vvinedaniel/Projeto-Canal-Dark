import type { CSSProperties } from "react";
import { linkFichaGoogle, negocio } from "@/config/negocio";

const ESTRELA = "M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z";

/** Nota no formato brasileiro, com uma casa: 5 → "5,0". */
export function notaFormatada(nota: number): string {
  return nota.toFixed(1).replace(".", ",");
}

/**
 * Cinco estrelas. Cada uma tem o contorno e um preenchimento que cresce da
 * esquerda (scaleX) até a fração certa da nota. O preenchimento só anima quando
 * o bloco pai ganha .is-visivel (ver Revelar.tsx).
 */
export function Estrelas({ nota, className = "" }: { nota: number; className?: string }) {
  return (
    <span className={`estrelas ${className}`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => {
        const fracao = Math.max(0, Math.min(1, nota - i));
        return (
          <span key={i} className="estrela" style={{ "--f": fracao, "--i": i } as CSSProperties}>
            <svg viewBox="0 0 24 24" className="estrela__contorno">
              <path d={ESTRELA} />
            </svg>
            {/* a máscara fica parada; só o preenchimento dentro dela escala */}
            <span className="estrela__mascara">
              <span className="estrela__preenche" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

/** Selo curto do topo: estrelas, nota e contagem, levando à seção de avaliações. */
export function NotaGoogle() {
  const a = negocio.google.avaliacoes;
  if (!a) return null;
  return (
    <a href="#avaliacoes" className="selo-google">
      <Estrelas nota={a.nota} className="estrelas--selo" />
      <span className="selo-google__texto">
        <strong>{notaFormatada(a.nota)}</strong> no Google · {a.total} avaliações
      </span>
    </a>
  );
}

/** Um caractere da nota pintado em estêncil: quatro passadas de spray e a névoa em volta. */
function CaractereNota({ c, i }: { c: string; i: number }) {
  return (
    <span className={`nota__c ${c === "," ? "nota__c--virgula" : ""}`} style={{ "--i": i } as CSSProperties}>
      <span className="nota__molde">{c}</span>
      <span className="nota__nevoa">{c}</span>
      {[0, 1, 2, 3].map((k) => (
        <span key={k} className="nota__faixa" style={{ "--k": k } as CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  );
}

export function SecaoAvaliacoes() {
  const a = negocio.google.avaliacoes;
  if (!a) return null;
  const nota = notaFormatada(a.nota);
  return (
    <section className="secao secao--avaliacoes" id="avaliacoes" aria-labelledby="titulo-avaliacoes">
      <div className="moldura avaliacoes">
        <div className="avaliacoes__placar revelar">
          <p className="sobretitulo">Avaliações no Google</p>
          <h2 id="titulo-avaliacoes" className="sr-only">
            Nota {nota} de 5 no Google, com {a.total} avaliações
          </h2>
          <p className="nota" aria-hidden="true">
            {[...nota].map((c, i) => (
              <CaractereNota key={i} c={c} i={i} />
            ))}
          </p>
          <Estrelas nota={a.nota} className="estrelas--grande" />
          <p className="avaliacoes__total">
            <strong>{a.total} avaliações</strong> na ficha da {negocio.nome} no Google
          </p>
          <a href={linkFichaGoogle()} target="_blank" rel="noopener noreferrer" className="botao-sec">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" />
              <circle cx="12" cy="9.5" r="2.5" />
            </svg>
            Ver avaliações no Google
          </a>
        </div>

        {a.depoimentos.length > 0 && (
          <ul className="depoimentos" role="list">
            {a.depoimentos.map((d, i) => (
              <li key={d.nome} className="depoimento revelar" style={{ ["--d" as string]: `${i * 110}ms` }}>
                <figure>
                  <Estrelas nota={5} className="estrelas--mini" />
                  <blockquote>
                    <p>“{d.texto}”</p>
                  </blockquote>
                  <figcaption>
                    <strong>{d.nome}</strong> · avaliação no Google, {d.data}
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
