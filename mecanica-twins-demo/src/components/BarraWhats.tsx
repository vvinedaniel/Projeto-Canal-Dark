import { linkTelefone, negocio } from "@/config/negocio";
import { BotaoWhats } from "./BotaoWhats";
import { IconeTelefone } from "./Icones";

/** Barra fixa no celular: WhatsApp sempre à mão (o corpo reserva o espaço dela). */
export function BarraWhats() {
  return (
    <div className="barra-whats">
      <BotaoWhats className="barra-whats-botao" />
      <a className="barra-whats-tel" href={linkTelefone()} aria-label={`Ligar para ${negocio.contato.telefoneExibicao}`}>
        <IconeTelefone className="w-6 h-6" />
      </a>
    </div>
  );
}
