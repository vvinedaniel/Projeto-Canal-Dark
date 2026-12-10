import { linkTelefone, negocio } from "@/config/negocio";
import { BotaoWhats } from "./BotaoWhats";
import { IconeTelefone } from "./Icones";

const links = [
  { href: "#servicos", rotulo: "Serviços" },
  { href: "#avaliacoes", rotulo: "Avaliações" },
  { href: "#como-funciona", rotulo: "Como funciona" },
  { href: "#onde-fica", rotulo: "Onde fica" },
];

export function Cabecalho() {
  return (
    <header className="cabecalho">
      <div className="conteiner cabecalho-in">
        <a href="#topo" className="cabecalho-marca" aria-label={`${negocio.nome}, voltar ao topo`}>
          {/* logo redesenhado em vetor a partir da placa da fachada */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-twins-placa.svg" alt="" width={66} height={44} />
        </a>
        <nav aria-label="Seções" className="cabecalho-nav">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.rotulo}
            </a>
          ))}
        </nav>
        <div className="cabecalho-acoes">
          <a className="cabecalho-tel" href={linkTelefone()} aria-label={`Ligar para ${negocio.contato.telefoneExibicao}`}>
            <IconeTelefone className="w-5 h-5" />
            <span>{negocio.contato.telefoneExibicao}</span>
          </a>
          <BotaoWhats rotulo="WhatsApp" variante="compacto" className="cabecalho-whats" />
        </div>
      </div>
    </header>
  );
}
