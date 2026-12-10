import { motivos } from "@/content/textos";
import { Pistoes } from "./Pistoes";
import { Olho, TituloGemeo } from "./TituloGemeo";

/** Grade: no celular, título → pistões → motivos; no computador, pistões fixos à esquerda. */
export function PorQue() {
  return (
    <section id="por-que" className="secao porque" aria-labelledby="porque-titulo">
      <div className="conteiner porque-grade">
        <header className="secao-cabeca porque-cabeca">
          <Olho>Por que a Twins</Olho>
          <TituloGemeo id="porque-titulo" linhas={["Um olha.", "O outro confere."]} />
          <p className="secao-lide">
            Como num motor, o trabalho anda em dupla: um olhar encontra o problema, o segundo confere antes de o carro sair.
          </p>
        </header>

        <div className="porque-motor" data-motor>
          <Pistoes />
          <div className="porque-legenda" aria-hidden="true">
            <span className="leg leg--a">
              <i /> 1º olhar · diagnóstico
            </span>
            <span className="leg leg--b">
              <i /> 2º olhar · conferência
            </span>
          </div>
        </div>

        <div className="pares pares--compactos porque-motivos">
          {[0, 2].map((i) => (
            <div className="par" data-par key={i}>
              {motivos.slice(i, i + 2).map((m, j) => (
                <div className={`motivo lado-${j === 0 ? "a" : "b"}`} key={m.titulo}>
                  <h3 className="motivo-titulo">{m.titulo}</h3>
                  <p>{m.texto}</p>
                </div>
              ))}
              <span className="par-costura" aria-hidden="true" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
