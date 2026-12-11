import type { CSSProperties } from "react";
import { negocio } from "@/config/negocio";
import { assinatura } from "@/content/tracos";
import { Titulo } from "../Titulo";
import { MOLDE_ASSINATURA } from "../Moldes";
import { Traco } from "../Traco";

const e = negocio.contato.endereco;
const PASSOS = [
  { forte: "Você chama no WhatsApp", resto: "e conta o que o carro está fazendo: barulho, luz no painel, o que for." },
  { forte: "Traz o carro até a oficina,", resto: `na ${e.rua}, no ${e.bairro}.` },
  { forte: "Fica sabendo o que precisa", resto: "ser feito e quanto custa antes de o serviço começar." },
  { forte: "Retira o carro", resto: "com o serviço feito e garantido." },
];

/** Tique feito à mão na margem da folha. */
function Tique() {
  return (
    <span className="tique" aria-hidden="true">
      <span className="tique-dentro">
        <svg viewBox="0 0 48 34" preserveAspectRatio="xMidYMid meet">
          <path
            d="M6 18.5c2.8 1.3 6.1 4.3 9.4 9.2.8 1.2 2.4 1.2 3.1-.1C24.6 15.9 32 7.8 42.6 3.2c1.4-.6.8-2.6-.7-2.2C30.8 4.2 22.6 11.5 16.6 22.5c-2.7-3.4-5.6-5.6-8.7-6.6-1.7-.5-3.4 1.8-1.9 2.6Z"
            fill="currentColor"
          />
        </svg>
      </span>
    </span>
  );
}

export function ComoFunciona() {
  const fimDosTiques = 500 + PASSOS.length * 480 + 200;
  return (
    <section id="como-funciona" className="secao concreto" aria-labelledby="t-como">
      <div className="caixa como-grade">
        <div>
          <Titulo rubrica="Como funciona" id="t-como">
            Do WhatsApp à entrega do carro.
          </Titulo>
        </div>

        <div className="folha" data-revela>
          <ol className="folha-lista">
            {PASSOS.map((p, i) => (
              <li key={p.forte} style={{ "--i": i } as CSSProperties}>
                <Tique />
                <strong>{p.forte}</strong> {p.resto}
              </li>
            ))}
          </ol>
          <div className="folha-assina">
            <Traco
              traco={assinatura}
              molde={MOLDE_ASSINATURA}
              id="assinatura-folha"
              rotulo={`Assinado, ${negocio.nomeCurto}`}
              escrita="rolagem"
              velocidade={0.55}
              atraso={fimDosTiques}
            />
            <p>{negocio.nome}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
