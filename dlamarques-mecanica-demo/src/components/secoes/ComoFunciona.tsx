import type { CSSProperties } from "react";
import { negocio } from "@/config/negocio";
import { Titulo } from "../Titulo";

const e = negocio.contato.endereco;
const PASSOS = [
  {
    titulo: "Chama no WhatsApp",
    texto: "Conta o modelo do carro e o que ele está fazendo: barulho, luz no painel, o que for.",
  },
  {
    titulo: "Combina o dia",
    texto: "Pela própria conversa, vocês combinam quando levar o carro.",
  },
  {
    titulo: "Leva até a oficina",
    texto: `${e.rua}, no ${e.bairro}. O letreiro é preto e laranja.`,
  },
];

export function ComoFunciona() {
  return (
    <section id="como-funciona" className="secao secao--grafite" aria-labelledby="t-como">
      <div className="caixa">
        <Titulo rubrica="Como funciona" id="t-como" destaque="até a oficina.">
          Do WhatsApp
        </Titulo>

        <ol className="passos" data-revela>
          <span className="passos-trilho" aria-hidden="true">
            <span />
          </span>
          {PASSOS.map((p, i) => (
            <li key={p.titulo} className="passo" style={{ "--i": i } as CSSProperties}>
              {/* número laranja na marca vazia; ao acender, a placa laranja cobre com o número em preto */}
              <span className="passo-marca" aria-hidden="true">
                <span className="passo-marca-n">{i + 1}</span>
                <span className="passo-marca-cheia">
                  <span className="passo-marca-n">{i + 1}</span>
                </span>
              </span>
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
