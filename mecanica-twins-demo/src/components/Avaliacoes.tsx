import { linkFichaGoogle, negocio, notaBR } from "@/config/negocio";
import { Estrelas } from "./Estrelas";
import { IconeSeta } from "./Icones";
import { Olho, TituloGemeo } from "./TituloGemeo";

/** Fita de algarismos do contador: rola de 0 até o dígito final (só transform). */
function Fita({ digito, voltas = 0 }: { digito: number; voltas?: number }) {
  const total = voltas * 10 + digito;
  const itens = Array.from({ length: total + 1 }, (_, k) => k % 10);
  return (
    <span className="odo-col">
      <span className="odo-fita" style={{ "--passos": total } as React.CSSProperties}>
        {itens.map((d, k) => (
          <span key={k}>{d}</span>
        ))}
      </span>
    </span>
  );
}

function mesAno(data: string): string {
  const [, m, a] = data.split("/");
  const meses = ["jan.", "fev.", "mar.", "abr.", "maio", "jun.", "jul.", "ago.", "set.", "out.", "nov.", "dez."];
  return `${meses[Number(m) - 1]} de ${a}`;
}

type Depoimento = (typeof negocio.google.depoimentos)[number];

function Depo({ d, lado }: { d: Depoimento; lado: "a" | "b" }) {
  return (
    <figure className={`depo lado-${lado}`}>
      <Estrelas nota={5} className="depo-estrelas" />
      <span className="sr-only">5 de 5 estrelas.</span>
      <blockquote className="depo-texto">
        <p>{d.texto}</p>
      </blockquote>
      <figcaption className="depo-autor">
        <span className="depo-inicial" aria-hidden="true">
          {d.nome[0]}
        </span>
        <span>
          <strong>{d.nome}</strong>
          <span className="depo-data">Avaliação no Google · {mesAno(d.data)}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export function Avaliacoes() {
  const g = negocio.google;
  const inteiro = Math.floor(g.nota);
  const decimal = Math.round((g.nota - inteiro) * 10);
  const [d1, d2, d3] = g.depoimentos;

  return (
    <section id="avaliacoes" className="secao avaliacoes" aria-labelledby="avaliacoes-titulo">
      <div className="conteiner">
        <header className="secao-cabeca">
          <Olho>Avaliações no Google</Olho>
          <TituloGemeo id="avaliacoes-titulo" linhas={["Quem já levou", "o carro conta"]} />
        </header>

        <div className="pares">
          <div className="par" data-par>
            <div className="nota lado-a">
              <p className="nota-num">
                <span className="odo" aria-hidden="true">
                  <Fita digito={inteiro} />
                  <span className="odo-virgula">,</span>
                  <Fita digito={decimal} voltas={inteiro} />
                </span>
                <span className="sr-only">Nota {notaBR()} de 5 no Google</span>
              </p>
              <Estrelas nota={g.nota} className="estrelas--par nota-estrelas" />
              <p className="nota-total">
                <strong>{g.totalAvaliacoes} avaliações</strong> na ficha da oficina no Google
              </p>
              <a className="link-seta" href={linkFichaGoogle()} target="_blank" rel="noopener noreferrer">
                Ver avaliações no Google <IconeSeta className="link-seta-icone" />
              </a>
            </div>
            <Depo d={d1} lado="b" />
            <span className="par-costura" aria-hidden="true" />
          </div>
          <div className="par" data-par>
            <Depo d={d2} lado="a" />
            <Depo d={d3} lado="b" />
            <span className="par-costura" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
