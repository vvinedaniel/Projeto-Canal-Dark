import type { CSSProperties } from "react";
import { negocio } from "@/config/negocio";
import { Titulo } from "../Titulo";

const MOTIVOS = [
  {
    titulo: "Quem atende é o dono",
    texto: "Você explica o problema direto para quem vai fazer e responder pelo serviço.",
  },
  {
    titulo: "Só o que precisa",
    texto: "Sem enrolação: faz o serviço que o carro pede e cobra só o que foi feito.",
  },
  {
    titulo: "Preço justo",
    texto: "Preço é o assunto que mais aparece nas avaliações da oficina no Google.",
  },
  {
    titulo: "Com garantia",
    texto: "O serviço sai garantido, e quem fez é quem responde por ele.",
  },
];

export function PorQue() {
  const a = negocio.google.avaliacoes;
  const maior = Math.max(...a.temas.map((t) => t.mencoes));
  return (
    <section id="por-que" className="secao concreto" aria-labelledby="t-porque">
      <div className="caixa">
        <Titulo rubrica={`Por que a ${negocio.nomeCurto}`} id="t-porque">
          O que os clientes mais repetem.
        </Titulo>

        <div className="porque-grade">
          <ol className="motivos">
            {MOTIVOS.map((m, i) => (
              <li key={m.titulo} className="motivo" data-revela style={{ "--i": i % 2 } as CSSProperties}>
                <span className="motivo-num" aria-hidden="true">
                  {i + 1}.
                </span>
                <h3>{m.titulo}</h3>
                <p>{m.texto}</p>
              </li>
            ))}
          </ol>

          <aside className="temas" data-revela aria-labelledby="t-temas">
            <h3 id="t-temas">Assuntos mais citados nas avaliações do Google</h3>
            <ul>
              {a.temas.map((t, i) => (
                <li key={t.tema} style={{ "--i": i } as CSSProperties}>
                  <span>{t.tema}</span>
                  <span className="tema-barra" aria-hidden="true">
                    <span style={{ "--p": t.mencoes / maior } as CSSProperties} />
                  </span>
                  <span className="tema-n">
                    {t.mencoes}
                    <span className="sr-only"> avaliações</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="temas-fonte">
              Número de avaliações que citam cada assunto, segundo o Google, em {a.conferidoEm}.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
