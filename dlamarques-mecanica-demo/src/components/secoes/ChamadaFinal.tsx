import { linkFixo, negocio } from "@/config/negocio";
import { assinatura } from "@/content/tracos";
import { BotaoWhatsApp } from "../BotaoWhatsApp";
import { MOLDE_ASSINATURA } from "../Moldes";
import { Traco } from "../Traco";

export function ChamadaFinal() {
  return (
    <section id="contato" className="secao laranja" aria-labelledby="t-final">
      <div className="caixa final" data-revela>
        <Traco
          traco={assinatura}
          molde={MOLDE_ASSINATURA}
          id="assinatura-final"
          rotulo={negocio.nomeCurto}
          escrita="rolagem"
          velocidade={0.6}
          atraso={300}
          className="final-assinatura"
        />
        <h2 id="t-final">Conta o que o carro está fazendo.</h2>
        <p className="final-texto">
          Manda uma mensagem com o modelo do carro e o que está acontecendo. A conversa começa por aí, sem
          compromisso.
        </p>
        <BotaoWhatsApp cor="tinta" comNumero />
        <p className="final-fixo">
          Prefere ligar? Fixo <a href={linkFixo()}>{negocio.contato.fixoExibicao}</a>
        </p>
      </div>
    </section>
  );
}
