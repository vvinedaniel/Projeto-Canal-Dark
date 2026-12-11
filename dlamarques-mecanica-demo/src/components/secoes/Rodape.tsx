import { linkComoChegar, linkFichaGoogle, linkFixo, linkWhatsApp, negocio } from "@/config/negocio";
import { fotosServicos } from "@/content/fotos";
import { Logo } from "../Logo";

export function Rodape() {
  const { contato, google } = negocio;
  const e = contato.endereco;
  return (
    <footer className="rodape chapa">
      <div className="caixa">
        <div className="rodape-grade">
          <div>
            <Logo className="rodape-logo" />
            <p className="rodape-sobre">Oficina de mecânica geral no {e.bairro}, em {e.cidade}.</p>
          </div>
          <div>
            <h3>Contato</h3>
            <ul>
              <li>
                <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
                  WhatsApp {contato.whatsappExibicao}
                </a>
              </li>
              <li>
                <a href={linkFixo()}>Fixo {contato.fixoExibicao}</a>
              </li>
            </ul>
          </div>
          <div>
            <h3>Endereço</h3>
            <ul>
              <li>
                {e.rua} – {e.bairro}
              </li>
              <li>
                {e.cidade} – {e.uf}
              </li>
              <li>
                <a href={linkComoChegar()} target="_blank" rel="noopener noreferrer">
                  Como chegar
                </a>
                {" · "}
                <a href={linkFichaGoogle()} target="_blank" rel="noopener noreferrer">
                  Ficha no Google
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="rodape-aviso">
          <p>
            Site demonstrativo: uma proposta de site para a {negocio.nome}. Ainda não é o site oficial da oficina.
          </p>
          <p>
            Nota e número de avaliações conferidos na ficha da oficina no Google em {google.avaliacoes.conferidoEm};
            depoimentos e assuntos citados, em {google.avaliacoes.temasConferidosEm}. Serviços: os do letreiro da
            fachada e os citados por clientes.
          </p>
          <p>
            Fotos da fachada: ficha da oficina no Google (placas borradas). Fotos dos serviços, ilustrativas:{" "}
            {Object.values(fotosServicos).map((f, i, todas) => (
              <span key={f.origem}>
                <a href={f.origem} target="_blank" rel="noopener noreferrer">
                  {f.credito.replace(" / Unsplash", "")}
                </a>
                {i < todas.length - 1 ? ", " : " (Unsplash)."}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
