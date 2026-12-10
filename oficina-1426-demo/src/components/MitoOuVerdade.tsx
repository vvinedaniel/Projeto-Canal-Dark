"use client";

import { useState } from "react";
import { cta } from "@/config/negocio";
import { mitos } from "@/content/textos";

function Cartao({ indice }: { indice: number }) {
  const m = mitos[indice];
  const [virado, setVirado] = useState(false);
  const numero = String(indice + 1).padStart(2, "0");
  const whats = cta(m.mensagem);
  return (
    <li className="ficha-wrap revelar" style={{ ["--d" as string]: `${(indice % 3) * 90}ms` }}>
      <div className={`ficha ${virado ? "is-virada" : ""}`}>
        <div className="ficha__giro">
          <div className="ficha__face ficha__frente">
            <span className="ficha__topo">
              <span className="ficha__num">Nº {numero}</span>
              <span className="ficha__pergunta">Mito ou verdade?</span>
            </span>
            <span className="ficha__afirmacao">“{m.afirmacao}”</span>
            {/* botão que cobre a face inteira: tocar em qualquer lugar vira a ficha */}
            <button type="button" className="ficha__virar" aria-pressed={virado} onClick={() => setVirado(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 12a8 8 0 1 1-2.3-5.7" />
                <path d="M20 4v4.5h-4.5" />
              </svg>
              <span className="ficha__dica-toque">Toque para ver a resposta</span>
              <span className="ficha__dica-mouse">Passe o mouse para ver a resposta</span>
            </button>
          </div>
          <div className="ficha__face ficha__verso" data-veredito={m.veredito}>
            <button type="button" className="ficha__voltar" onClick={() => setVirado(false)} tabIndex={virado ? 0 : -1}>
              <span className="sr-only">Voltar para a pergunta</span>
            </button>
            <span className="ficha__carimbo">{m.veredito === "mito" ? "Mito" : "Verdade"}</span>
            <span className="ficha__resposta">{m.resposta}</span>
            <a className="ficha__whats" href={whats.href} target="_blank" rel="noopener noreferrer">
              Quer conferir o seu? Chama a gente <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </li>
  );
}

export function MitoOuVerdade() {
  return (
    <ul className="fichas" role="list">
      {mitos.map((_, i) => (
        <Cartao key={i} indice={i} />
      ))}
    </ul>
  );
}
