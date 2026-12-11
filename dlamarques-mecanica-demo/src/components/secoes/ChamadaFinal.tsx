import type { CSSProperties } from "react";
import { linkFixo, negocio } from "@/config/negocio";
import { BotaoWhatsApp } from "../BotaoWhatsApp";

const LINHAS = ["Conta o que", "o carro está", "fazendo."];

export function ChamadaFinal() {
  return (
    <section id="contato" className="secao final" aria-labelledby="t-final">
      <div className="caixa final-grade" data-revela>
        <h2 id="t-final" className="final-h2">
          {LINHAS.map((l, i) => (
            <span key={l} className="linha">
              <span style={{ "--i": i } as CSSProperties}>{l}</span>{" "}
            </span>
          ))}
        </h2>
        <div className="final-acao">
          <p className="final-texto">
            Manda uma mensagem com o modelo do carro e o que está acontecendo. A conversa começa por aí.
          </p>
          <BotaoWhatsApp cor="preto" comNumero />
          <p className="final-fixo">
            Prefere ligar? Fixo <a href={linkFixo()}>{negocio.contato.fixoExibicao}</a>
          </p>
        </div>
      </div>
    </section>
  );
}
