import { servicos } from "@/content/textos";
import { BotaoWhats } from "./BotaoWhats";
import { IconeServico } from "./Icones";
import { Olho, TituloGemeo } from "./TituloGemeo";

function emPares<T>(lista: T[]): T[][] {
  const pares: T[][] = [];
  for (let i = 0; i < lista.length; i += 2) pares.push(lista.slice(i, i + 2));
  return pares;
}

export function Servicos() {
  return (
    <section id="servicos" className="secao servicos" aria-labelledby="servicos-titulo">
      <div className="conteiner">
        <header className="secao-cabeca">
          <Olho>Serviços</Olho>
          <TituloGemeo id="servicos-titulo" linhas={["Dois olhares", "em cada serviço"]} />
          <p className="secao-lide">
            Os serviços que mais aparecem nas avaliações da oficina no Google. Cada botão abre o WhatsApp já com o assunto.
          </p>
        </header>

        <div className="pares">
          {emPares(servicos).map((par, i) => (
            <div className="par" data-par key={i}>
              {par.map((s, j) => (
                <article className={`cartao lado-${j === 0 ? "a" : "b"}`} key={s.id}>
                  <div className="cartao-topo">
                    <IconeServico tipo={s.icone} className="cartao-icone" />
                    <span className="cartao-num">{String(i * 2 + j + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="cartao-titulo">{s.titulo}</h3>
                  <p className="cartao-texto">{s.texto}</p>
                  <BotaoWhats mensagem={s.mensagem} rotulo="WhatsApp" variante="compacto" descricao={s.titulo} />
                </article>
              ))}
              <span className="par-costura" aria-hidden="true" />
            </div>
          ))}
        </div>

        <div className="servicos-outro">
          <p>
            <strong>Outro problema no carro?</strong> Conte o que ele está fazendo e a oficina responde pelo WhatsApp.
          </p>
          <BotaoWhats mensagem="outro" variante="compacto" descricao="outro serviço" />
        </div>
      </div>
    </section>
  );
}
