import type { CSSProperties } from "react";
import Image from "next/image";
import { Titulo } from "@/components/Titulo";
import { grupo } from "@/config/negocio";
import { fotos } from "@/content/fotos";

/**
 * Tratamentos e tecnologias: duas folhas translúcidas sobrepostas que se abrem quando chegam
 * na tela (a de tecnologias desliza de cima da de tratamentos, e cada linha desce da anterior).
 * Só os nomes, exatamente como a Dra. Ivony usa: sem explicar técnica nem prometer resultado.
 */
export function Tratamentos() {
  const folhas = [grupo("tratamentos"), grupo("tecnologias")];
  const d = fotos.detalhe;
  return (
    <section className="secao tratamentos" id="tratamentos" aria-labelledby="tratamentos-titulo">
      <div className="trat-cabeca">
        <div>
          <p className="sobretitulo">Tratamentos e tecnologias</p>
          <Titulo id="tratamentos-titulo" linhas={["O que pode", <em key="e">entrar no seu plano</em>]} />
        </div>
        <p className="trat-intro" data-revela="">
          Esta é a lista completa do consultório. Qual combinação faz sentido para você, e em que ordem, quem define é
          a avaliação.
        </p>
      </div>

      <div className="camadas" data-revela="">
        {folhas.map((g, f) => (
          <article key={g.id} className={`folha folha-${g.id}`} aria-labelledby={`folha-${g.id}`}>
            <header className="folha-cabeca">
              <h3 id={`folha-${g.id}`}>{g.titulo}</h3>
              <span className="folha-conta" aria-hidden="true">
                {String(g.itens.length).padStart(2, "0")}
              </span>
            </header>
            <ol className="folha-lista">
              {g.itens.map((s, i) => (
                <li key={s.id} style={{ "--i": i, "--f": f } as CSSProperties}>
                  <span className="folha-n" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="folha-nome">{s.nome}</span>
                </li>
              ))}
            </ol>
          </article>
        ))}
      </div>

      {d && (
        <figure className="trat-foto" data-revela="">
          <Image
            src={d.src}
            alt={d.alt}
            fill
            sizes="(min-width: 1320px) 1320px, 100vw"
            style={{ objectFit: "cover", objectPosition: d.posicao ?? "50% 50%" }}
          />
        </figure>
      )}

      <div className="trat-fim" data-revela="">
        <a href="#agenda" className="botao botao-escuro">
          Agendar horário
        </a>
        <p>Toda indicação começa por uma avaliação.</p>
      </div>
    </section>
  );
}
