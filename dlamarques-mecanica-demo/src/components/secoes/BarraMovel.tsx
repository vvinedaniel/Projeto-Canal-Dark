import { linkFixo, negocio } from "@/config/negocio";
import { BotaoWhatsApp } from "../BotaoWhatsApp";
import { Icone } from "../Icones";

/** Celular: WhatsApp sempre à mão (o corpo da página reserva o espaço da barra). */
export function BarraMovel() {
  return (
    <div className="barra-movel">
      <BotaoWhatsApp tamanho="medio" comNumero />
      <a className="barra-ligar" href={linkFixo()} aria-label={`Ligar para o fixo ${negocio.contato.fixoExibicao}`}>
        <Icone nome="telefone" />
      </a>
    </div>
  );
}
