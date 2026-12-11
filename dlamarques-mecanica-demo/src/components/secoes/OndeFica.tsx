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
    <section id="onde-fica" className="secao secao--preta" aria-labelledby="t-onde">
      <div className="caixa onde-grade">
        <div>
          <Titulo rubrica="Onde fica" id="t-onde" destaque={`em ${e.cidade}.`}>
            No {e.bairro},
          </Titulo>
          <address className="onde-endereco" data-revela>
            <span className="onde-rua">{e.rua}</span>
            <span className="onde-bairro">
              {e.bairro} · {e.cidade} – {e.uf}
            </span>
          </address>

          <figure className="onde-fachada" data-revela>
            <div className="onde-fachada-foto">
              <Image
                src={fotos.fachadaRua.src}
                alt={fotos.fachadaRua.alt}
                sizes="(min-width: 960px) 560px, 92vw"
                placeholder="blur"
              />
              {/* marcador em cima do letreiro (posição medida na foto) */}
              <span className="onde-aqui" aria-hidden="true">
                <span className="onde-aqui-placa">É aqui</span>
                <span className="onde-aqui-ponto" />
              </span>
            </div>
            <figcaption>Fachada vista da rua: o letreiro preto com “D’Lamarques” em branco e laranja.</figcaption>
          </figure>

          <p className="onde-dica" data-revela>
            Antes de vir, chama no WhatsApp para combinar o melhor horário para o seu carro.
          </p>
          <div className="onde-acoes" data-revela>
            <BotaoWhatsApp tamanho="medio" />
            <a className="botao-linha" href={linkComoChegar()} target="_blank" rel="noopener noreferrer">
              <Icone nome="pino" />
              Como chegar
            </a>
          </div>
          <p className="onde-fixo">
            Prefere ligar? Fixo <a href={linkFixo()}>{contato.fixoExibicao}</a>
          </p>
        </div>

        <div className="onde-mapa" data-revela>
          <Mapa src={linkMapaIncorporado()} titulo={`Mapa: ${negocio.nome}, ${enderecoEmLinha()}`} />
        </div>
      </div>
    </section>
  );
}
