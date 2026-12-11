import Image from "next/image";
import type { CSSProperties } from "react";
import { fotosServicos } from "@/content/fotos";
import { linkWhatsApp, negocio } from "@/config/negocio";
import { BotaoWhatsApp } from "../BotaoWhatsApp";
import { Icone } from "../Icones";
import { Titulo } from "../Titulo";

/* 3 colunas no computador, 2 no tablet, 1 no celular */
const TAMANHOS = "(min-width: 1100px) 370px, (min-width: 640px) 46vw, 92vw";

export function Servicos() {
  return (
    <section id="servicos" className="secao secao--grafite" aria-labelledby="t-servicos">
      <div className="caixa">
        <div className="secao-topo">
          <Titulo rubrica="Serviços" id="t-servicos" destaque="do óleo ao motor.">
            Mecânica geral,
          </Titulo>
          <p className="secao-intro" data-revela>
            No letreiro da oficina: mecânica, suspensão e troca de óleo. Nas avaliações, os clientes citam motor,
            radiador, ventoinha e embreagem. Toque no serviço e a mensagem já vai pronta para o WhatsApp.
          </p>
        </div>

        <ul className="servicos-grade">
          {negocio.servicos.map((s, i) => (
            <li key={s.id} className="servico" data-revela style={{ "--i": i % 3 } as CSSProperties}>
              <div className="servico-foto">
                <Image
                  src={fotosServicos[s.id].src}
                  alt={fotosServicos[s.id].alt}
                  sizes={TAMANHOS}
                  placeholder="blur"
                />
                <span className="servico-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="servico-corpo">
                <h3>{s.titulo}</h3>
                <p>{s.texto}</p>
                <a
                  className="servico-link"
                  href={linkWhatsApp(s.mensagem)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icone nome="whatsapp" />
                  <span>
                    Chamar no WhatsApp<span className="sr-only"> sobre {s.titulo.toLowerCase()}</span>
                  </span>
                  <Icone nome="seta" className="seta" />
                </a>
              </div>
            </li>
          ))}
        </ul>

        <div className="servico-outro" data-revela>
          <Icone nome="chave" className="servico-outro-icone" />
          <div>
            <h3>Não achou o seu caso?</h3>
            <p>Conta o que o carro está fazendo e pergunta se a oficina resolve.</p>
          </div>
          <BotaoWhatsApp mensagem={negocio.mensagens.outro} tamanho="medio" />
        </div>
      </div>
    </section>
  );
}
