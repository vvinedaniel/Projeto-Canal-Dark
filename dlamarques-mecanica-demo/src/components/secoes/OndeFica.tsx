import Image from "next/image";
import { enderecoEmLinha, linkComoChegar, linkFixo, linkMapaIncorporado, negocio } from "@/config/negocio";
import { fotos } from "@/content/fotos";
import { BotaoWhatsApp } from "../BotaoWhatsApp";
import { Icone } from "../Icones";
import { Mapa } from "../Mapa";
import { Titulo } from "../Titulo";

export function OndeFica() {
  const { contato } = negocio;
  const e = contato.endereco;
  return (
    <section id="onde-fica" className="secao tinta" aria-labelledby="t-onde">
      <div className="caixa onde-grade">
        <div>
          <Titulo tom="tinta" rubrica="Onde fica" id="t-onde">
            No {e.bairro}, em {e.cidade}.
          </Titulo>
          <div data-revela>
            <address className="onde-endereco">
              <span className="onde-rua">{e.rua}</span>
              <span className="onde-bairro">
                {e.bairro} · {e.cidade} – {e.uf}
              </span>
            </address>
            <figure className="onde-fachada">
              <Image
                src={fotos.fachadaRua.src}
                alt={fotos.fachadaRua.alt}
                sizes="(min-width: 960px) 480px, 92vw"
                placeholder="blur"
              />
              <figcaption>É aqui: fachada com o letreiro preto e laranja da D’Lamarques.</figcaption>
            </figure>
            <p className="onde-dica">Antes de vir, chama no WhatsApp para combinar o melhor horário para o seu carro.</p>
            <div className="onde-acoes">
              <a className="botao-linha" href={linkComoChegar()} target="_blank" rel="noopener noreferrer">
                <Icone nome="pino" />
                Como chegar
              </a>
              <BotaoWhatsApp tamanho="medio" />
            </div>
            <p className="onde-fixo">
              Prefere ligar? Fixo <a href={linkFixo()}>{contato.fixoExibicao}</a>
            </p>
          </div>
        </div>
        <div data-revela>
          <Mapa src={linkMapaIncorporado()} titulo={`Mapa: ${negocio.nome}, ${enderecoEmLinha()}`} />
        </div>
      </div>
    </section>
  );
}
