import { etapas } from "@/content/textos";
import { BotaoWhats } from "./BotaoWhats";
import { IconeOlho, IconeVistoDuplo } from "./Icones";
import { Olho, TituloGemeo } from "./TituloGemeo";

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="secao como" aria-labelledby="como-titulo">
      <div className="conteiner">
        <header className="secao-cabeca">
          <Olho>Como funciona</Olho>
          <TituloGemeo id="como-titulo" linhas={["Cada etapa,", "duas vezes"]} />
          <p className="secao-lide">Do primeiro contato à entrega do carro, cada passo tem o seu segundo olhar.</p>
        </header>

        <div className="como-legenda" aria-hidden="true">
          <span className="como-rotulo como-rotulo--a">
            <IconeOlho className="como-icone" /> O que a gente olha
          </span>
          <span className="como-rotulo como-rotulo--b">
            <IconeVistoDuplo className="como-icone" /> O que a gente confere de novo
          </span>
        </div>

        <ol className="etapas">
          {etapas.map((e, i) => (
            <li className="etapa" data-par key={e.titulo}>
              <h3 className="etapa-titulo">
                <span className="etapa-num">{String(i + 1).padStart(2, "0")}</span>
                {e.titulo}
              </h3>
              <div className="etapa-lados par">
                <div className="etapa-lado lado-a">
                  <p className="etapa-rotulo">
                    <IconeOlho className="como-icone" /> O que a gente olha
                  </p>
                  <p>{e.olha}</p>
                </div>
                <div className="etapa-lado lado-b">
                  <p className="etapa-rotulo">
                    <IconeVistoDuplo className="como-icone" /> O que a gente confere de novo
                  </p>
                  <p>{e.confere}</p>
                </div>
                <span className="par-costura" aria-hidden="true" />
              </div>
            </li>
          ))}
        </ol>

        <div className="como-fim">
          <BotaoWhats />
        </div>
      </div>
    </section>
  );
}
