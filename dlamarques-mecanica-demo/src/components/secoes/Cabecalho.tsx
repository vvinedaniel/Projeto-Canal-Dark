import { linkWhatsApp, negocio } from "@/config/negocio";
import { Icone } from "../Icones";
import { Logo } from "../Logo";

export function Cabecalho() {
  return (
    <header className="cabecalho chapa">
      <div className="caixa cabecalho-linha">
        <a href="#topo" className="cabecalho-marca" aria-label={`${negocio.nome}: início`}>
          <Logo className="cabecalho-logo" titulo={false} />
        </a>
        <nav className="cabecalho-nav" aria-label="Seções">
          <a href="#servicos">Serviços</a>
          <a href="#avaliacoes">Avaliações</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#onde-fica">Onde fica</a>
        </nav>
        <a
          className="cabecalho-zap"
          href={linkWhatsApp()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp ${negocio.contato.whatsappExibicao}`}
        >
          <Icone nome="whatsapp" />
          <span className="rotulo">WhatsApp</span>
          <span className="numero">{negocio.contato.whatsappExibicao}</span>
        </a>
      </div>
    </header>
  );
}
