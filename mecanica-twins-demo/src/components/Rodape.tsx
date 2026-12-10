import { enderecoEmLinha, linkTelefone, linkWhatsApp, negocio } from "@/config/negocio";

export function Rodape() {
  const g = negocio.google;
  return (
    <footer className="rodape">
      <div className="conteiner rodape-grade">
        <div className="rodape-marca">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-twins-placa.svg" alt={negocio.nome} width={120} height={81} loading="lazy" />
          <p>{negocio.nome}</p>
        </div>
        <ul className="rodape-contato">
          <li>{enderecoEmLinha()}</li>
          <li>
            <a href={linkTelefone()}>{negocio.contato.telefoneExibicao}</a>
            {" · "}
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
              WhatsApp {negocio.contato.whatsappExibicao}
            </a>
          </li>
          {negocio.contato.horario ? (
            <li>{negocio.contato.horario.map((h) => `${h.dias}: ${h.horas}`).join(" · ")}</li>
          ) : null}
        </ul>
      </div>
      <div className="conteiner rodape-aviso">
        <p>
          Site demonstrativo, feito para apresentar uma proposta à Mecânica Twins. Não é o site oficial da oficina.
        </p>
        <p>
          Nota, avaliações, endereço e horário conferidos na ficha da oficina no Google em {g.conferidoEm}. Fotos da ficha
          da oficina, usadas com autorização.
        </p>
      </div>
    </footer>
  );
}
