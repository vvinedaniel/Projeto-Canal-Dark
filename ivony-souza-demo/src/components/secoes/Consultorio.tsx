import Image from "next/image";
import { Mapa } from "@/components/Mapa";
import { Titulo } from "@/components/Titulo";
import { fotos } from "@/content/fotos";
import { linkComoChegar, linkMapaIncorporado, negocio } from "@/config/negocio";

/** Endereço, mapa com o ponto que pulsa sobre o consultório e a foto do espaço (quando chegar). */
export function Consultorio() {
  const e = negocio.contato.endereco;
  const f = fotos.consultorio;
  return (
    <section className="secao consultorio" id="consultorio" aria-labelledby="consultorio-titulo">
      <div className="cons-texto">
        <p className="sobretitulo">O consultório</p>
        <Titulo id="consultorio-titulo" linhas={["No Treze", <em key="e">de Julho</em>]} />
        <address className="cons-endereco" data-revela="">
          <span>{e.rua}</span>
          <span>{e.complemento}</span>
          <span>
            {e.bairro}, {e.cidade} – {e.uf}
          </span>
          {negocio.contato.cep && <span>CEP {negocio.contato.cep}</span>}
        </address>
        {negocio.contato.horario && (
          <dl className="cons-horario" data-revela="">
            {negocio.contato.horario.map((h) => (
              <div key={h.dias}>
                <dt>{h.dias}</dt>
                <dd>{h.horas}</dd>
              </div>
            ))}
          </dl>
        )}
        <p className="cons-nota" data-revela="">
          Atendimento somente com hora marcada. Escolha o horário na agenda e a Dra. Ivony confirma pelo WhatsApp.
        </p>
        <div className="cons-acoes" data-revela="">
          <a href="#agenda" className="botao botao-escuro">
            Agendar horário
          </a>
          <a href={linkComoChegar()} className="link-fino link-fino-escuro" target="_blank" rel="noopener noreferrer">
            Como chegar
          </a>
        </div>
      </div>

      <div className="cons-mapa" data-revela="">
        <span className="cons-mapa-veu" aria-hidden="true" />
        <Mapa src={linkMapaIncorporado()} titulo={`Mapa: ${e.rua}, ${e.bairro}, ${e.cidade}`} />
        <span className="pulso" aria-hidden="true">
          <span className="pulso-anel" />
          <span className="pulso-anel pulso-anel-2" />
          <span className="pulso-ponto" />
        </span>
        <span className="cons-mapa-rotulo" aria-hidden="true">
          Sala 12 · 1º andar
        </span>
      </div>

      {f && (
        <div className="cons-foto" data-revela="">
          <Image src={f.src} alt={f.alt} fill sizes="(min-width: 960px) 45vw, 90vw" style={{ objectFit: "cover" }} />
        </div>
      )}
    </section>
  );
}
