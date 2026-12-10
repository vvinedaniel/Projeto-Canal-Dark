import { linkTelefone, negocio } from "@/config/negocio";
import { BotaoWhats } from "./BotaoWhats";
import { IconeTelefone } from "./Icones";
import { TituloGemeo } from "./TituloGemeo";

export function ChamadaFinal() {
  return (
    <section className="secao final" aria-labelledby="final-titulo" data-par>
      <div className="final-metades" aria-hidden="true">
        <span className="lado-a" />
        <span className="lado-b" />
        <span className="final-costura" />
      </div>
      <div className="conteiner final-in">
        <TituloGemeo id="final-titulo" linhas={["Seu carro,", <em key="e">conferido em dobro.</em>]} className="final-titulo" />
        <p className="final-texto">Conte pelo WhatsApp o que o carro está fazendo e combine o melhor horário para levar à oficina.</p>
        <div className="final-acoes">
          <BotaoWhats />
          <a className="final-tel" href={linkTelefone()}>
            <IconeTelefone className="w-5 h-5" /> ou ligue {negocio.contato.telefoneExibicao}
          </a>
        </div>
      </div>
    </section>
  );
}
