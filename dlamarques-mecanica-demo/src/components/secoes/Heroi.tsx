import Image from "next/image";
import type { CSSProperties } from "react";
import { linkFichaGoogle, linkFixo, linkWhatsApp, negocio, notaFormatada } from "@/config/negocio";
import { fotos } from "@/content/fotos";
import { assinatura } from "@/content/tracos";
import { BotaoWhatsApp } from "../BotaoWhatsApp";
import { Carimbo } from "../Carimbo";
import { Estrelas } from "../Estrelas";
import { Icone } from "../Icones";
import { MOLDE_ASSINATURA } from "../Moldes";
import { Traco } from "../Traco";

/* Tempos da entrada (ms): a assinatura escreve de 250 a ~1850 e o carimbo bate em seguida. */
const VEL = 0.6;
const INICIO = 250;
const FIM_ASSINATURA = INICIO + assinatura.dur * VEL;
const t = (ms: number) => ({ "--t": `${Math.round(ms)}ms` }) as CSSProperties;

export function Heroi() {
  const { contato, google } = negocio;
  return (
    <section id="topo" className="heroi tinta" aria-labelledby="titulo-topo">
      {/* a oficina de verdade, atrás da assinatura (foto da ficha no Google, placas borradas) */}
      <div className="heroi-foto">
        <Image
          src={fotos.fachadaEntrada.src}
          alt={fotos.fachadaEntrada.alt}
          fill
          preload
          sizes="(min-width: 1024px) 66vw, 100vw"
          placeholder="blur"
        />
      </div>
      <div className="caixa heroi-grade">
        <p className="heroi-rubrica entra" style={t(0)}>
          Oficina mecânica no {contato.endereco.bairro} · {contato.endereco.cidade}
        </p>

        <div className="heroi-assinatura-caixa">
          <Traco
            traco={assinatura}
            molde={MOLDE_ASSINATURA}
            id="assinatura-topo"
            rotulo={negocio.nomeCurto}
            escrita="carga"
            velocidade={VEL}
            atraso={INICIO}
            pena
            className="heroi-assinatura"
          />
          <Carimbo
            id="carimbo-topo"
            className="heroi-carimbo carimbo--carga"
          />
        </div>
        <span className="heroi-fio" style={t(FIM_ASSINATURA - 450)} aria-hidden="true" />

        <h1 id="titulo-topo" className="heroi-h1 entra" style={t(FIM_ASSINATURA - 500)}>
          Quem atende é o dono. <em>Quem garante, também.</em>
        </h1>
        <p className="heroi-texto entra" style={t(FIM_ASSINATURA - 300)}>
          Mecânica geral no {contato.endereco.bairro}, em {contato.endereco.cidade}: só o que o carro precisa,
          com preço justo e serviço garantido.
        </p>

        <div className="heroi-acoes entra" style={t(FIM_ASSINATURA - 150)}>
          <BotaoWhatsApp tamanho="grande" />
          <div className="heroi-numeros">
            <a href={linkWhatsApp()} target="_blank" rel="noopener noreferrer">
              <Icone nome="whatsapp" />
              WhatsApp <strong>{contato.whatsappExibicao}</strong>
            </a>
            <a href={linkFixo()}>
              <Icone nome="telefone" />
              Fixo <strong>{contato.fixoExibicao}</strong>
            </a>
          </div>
        </div>

        <a
          className="heroi-nota entra"
          style={t(FIM_ASSINATURA)}
          href={linkFichaGoogle()}
          target="_blank"
          rel="noopener noreferrer"
        >
          <strong>{notaFormatada()}</strong>
          <Estrelas
            nota={google.avaliacoes.nota}
            className="estrelas--carga"
          />
          <span>{google.avaliacoes.total} avaliações no Google</span>
        </a>
      </div>
    </section>
  );
}
