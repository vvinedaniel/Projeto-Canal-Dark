import type { CSSProperties } from "react";
import { linkWhatsApp, negocio } from "@/config/negocio";
import { Carimbo } from "../Carimbo";
import { Icone } from "../Icones";
import { Titulo } from "../Titulo";

export function Servicos() {
  return (
    <section id="servicos" className="secao papel" aria-labelledby="t-servicos">
      <div className="caixa">
        <Titulo rubrica="Serviços" id="t-servicos">
          Mecânica geral, do óleo ao motor.
        </Titulo>
        <p className="secao-intro">
          Cada serviço sai daqui com garantia e com quem fez assinando embaixo. Toque no serviço e a mensagem
          já vai pronta para o WhatsApp.
        </p>

        <ul className="servicos-grade">
          {negocio.servicos.map((s, i) => (
            <li key={s.id} className="servico" data-revela style={{ "--i": i % 3 } as CSSProperties}>
              <Carimbo id={`carimbo-${s.id}`} className="servico-carimbo" />
              <div className="servico-topo">
                <Icone nome={s.icone} className="servico-icone" />
                <span className="servico-num">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3>{s.titulo}</h3>
              <p>{s.texto}</p>
              <a className="servico-link" href={linkWhatsApp(s.mensagem)} target="_blank" rel="noopener noreferrer">
                <Icone nome="whatsapp" />
                <span>
                  Chamar no WhatsApp<span className="sr-only"> sobre {s.titulo.toLowerCase()}</span>
                </span>
                <Icone nome="seta" className="seta" />
              </a>
            </li>
          ))}
          <li className="servico servico--outro" data-revela style={{ "--i": 0 } as CSSProperties}>
            <div className="servico-topo">
              <Icone nome="outro" className="servico-icone" />
            </div>
            <h3>Não achou o seu caso?</h3>
            <p>
              Barulho novo, luz acesa no painel, cheiro estranho: conta o que o carro está fazendo e a oficina diz
              se dá para resolver.
            </p>
            <a
              className="servico-link"
              href={linkWhatsApp(negocio.mensagens.outro)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icone nome="whatsapp" />
              <span>Chamar no WhatsApp</span>
              <Icone nome="seta" className="seta" />
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
