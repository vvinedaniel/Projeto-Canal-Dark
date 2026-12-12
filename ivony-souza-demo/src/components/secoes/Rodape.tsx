import { linkInstagram, linkWhatsApp, negocio } from "@/config/negocio";

export function Rodape() {
  const e = negocio.contato.endereco;
  return (
    <footer className="rodape">
      <div className="rodape-marca">
        <p className="rodape-nome">
          Ivony <em>Souza</em>
        </p>
        <p className="rodape-area">
          {negocio.especialidade} · {negocio.frase.toLowerCase()}
        </p>
      </div>

      <div className="rodape-colunas">
        <div>
          <p className="rodape-rotulo">Endereço</p>
          <address>
            {e.rua}, {e.complemento}
            <br />
            {e.bairro}, {e.cidade} – {e.uf}
            {negocio.contato.cep && (
              <>
                <br />
                CEP {negocio.contato.cep}
              </>
            )}
          </address>
        </div>
        <div>
          <p className="rodape-rotulo">Agendamento</p>
          <p>Somente com hora marcada.</p>
          <a href="#agenda" className="link-fino">
            Agendar horário
          </a>
        </div>
        <div>
          <p className="rodape-rotulo">Contato</p>
          <a href={linkWhatsApp()} className="botao botao-wa botao-pequeno" target="_blank" rel="noopener noreferrer">
            Chamar no WhatsApp
          </a>
          <p className="rodape-fone">{negocio.contato.whatsappExibicao}</p>
          <a href={linkInstagram()} className="rodape-insta" target="_blank" rel="noopener noreferrer">
            @{negocio.contato.instagram}
          </a>
        </div>
      </div>

      <p className="rodape-base">
        © 2026 {negocio.nome}. Site demonstrativo.
      </p>
    </footer>
  );
}
