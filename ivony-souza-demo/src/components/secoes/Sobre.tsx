import Image from "next/image";
import { Titulo } from "@/components/Titulo";
import { fotos } from "@/content/fotos";
import { negocio } from "@/config/negocio";

/** Quem atende: formação conferida e o jeito de trabalhar, nas palavras da própria Dra. Ivony. */
export function Sobre() {
  const r = fotos.retratoSobre;
  return (
    <section className="secao sobre" id="sobre" aria-labelledby="sobre-titulo">
      <figure className="sobre-retrato" data-revela="">
        <span className="sobre-veu" aria-hidden="true" />
        <span className="sobre-moldura" aria-hidden="true" />
        <div className="sobre-foto">
          {r ? (
            <Image
              src={r.src}
              alt={r.alt}
              fill
              sizes="(min-width: 960px) 40vw, 90vw"
              style={{ objectFit: "cover", objectPosition: r.posicao ?? "50% 30%" }}
            />
          ) : (
            <div className="retrato-espera retrato-espera-claro" aria-hidden="true">
              <span className="espera-monograma">IS</span>
            </div>
          )}
        </div>
      </figure>

      <div className="sobre-texto">
        <p className="sobretitulo">Quem atende</p>
        <Titulo id="sobre-titulo" linhas={["Dra. Ivony", <em key="e">Souza</em>]} />
        <ul className="sobre-formacao" data-revela="">
          {negocio.formacao.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
        <div className="sobre-corpo" data-revela="">
          <p>
            Trabalha com estética regenerativa e resume o seu jeito de cuidar numa frase:{" "}
            <em>{negocio.frase.toLowerCase()}</em>. Para ela, o resultado é construído em camadas, no tempo da pele.
          </p>
          <p>
            Por isso, nada é indicado antes de uma avaliação. Atende no novo consultório do Treze de Julho, em Aracaju,
            inaugurado em {negocio.inauguracao}.
          </p>
        </div>
        <a href="#agenda" className="link-fino link-fino-escuro" data-revela="">
          Agendar horário
        </a>
      </div>
    </section>
  );
}
