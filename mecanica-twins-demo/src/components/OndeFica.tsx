import { enderecoEmLinha, linkComoChegar, linkMapaIncorporado, linkTelefone, negocio } from "@/config/negocio";
import { BotaoWhats } from "./BotaoWhats";
import { IconePino, IconeRelogio, IconeTelefone } from "./Icones";
import { MapaPreguicoso } from "./MapaPreguicoso";
import { Olho, TituloGemeo } from "./TituloGemeo";

export function OndeFica() {
  const { endereco, horario, telefoneExibicao } = negocio.contato;
  return (
    <section id="onde-fica" className="secao onde" aria-labelledby="onde-titulo">
      <div className="conteiner onde-grade">
        <div className="onde-info">
          <header className="secao-cabeca">
            <Olho>Onde fica</Olho>
            <TituloGemeo id="onde-titulo" linhas={["Na Boa Vista,", "em Curitiba"]} />
          </header>

          <dl className="onde-dados">
            <div className="onde-item">
              <dt>
                <IconePino className="onde-icone" /> Endereço
              </dt>
              <dd>
                {endereco.rua}
                <br />
                {endereco.bairro}, {endereco.cidade} – {endereco.uf} · CEP {endereco.cep}
              </dd>
            </div>
            {horario ? (
              <div className="onde-item">
                <dt>
                  <IconeRelogio className="onde-icone" /> Horário
                </dt>
                <dd>
                  {horario.map((h) => (
                    <span className="onde-horario" key={h.dias}>
                      <span>{h.dias}</span> <span>{h.horas}</span>
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
            <div className="onde-item">
              <dt>
                <IconeTelefone className="onde-icone" /> Telefone
              </dt>
              <dd>
                <a href={linkTelefone()}>{telefoneExibicao}</a>
              </dd>
            </div>
          </dl>

          <div className="onde-acoes">
            <a className="botao-linha" href={linkComoChegar()} target="_blank" rel="noopener noreferrer">
              <IconePino className="botao-linha-icone" /> Como chegar
            </a>
            <BotaoWhats mensagem="visita" />
          </div>
        </div>

        <div className="onde-mapa">
          <MapaPreguicoso src={linkMapaIncorporado()} titulo={`Mapa: ${negocio.nome}, ${enderecoEmLinha()}`} />
        </div>
      </div>
    </section>
  );
}
