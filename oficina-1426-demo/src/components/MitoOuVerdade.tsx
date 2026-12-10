"use client";

import { useState } from "react";
import { mitos } from "@/content/textos";

function Cartao({ indice }: { indice: number }) {
  const m = mitos[indice];
  const [virado, setVirado] = useState(false);
  const numero = String(indice + 1).padStart(2, "0");
  return (
    <li className="ficha-wrap revelar" style={{ ["--d" as string]: `${(indice % 3) * 90}ms` }}>
      <button
        type="button"
        className="ficha"
        aria-pressed={virado}
        onClick={() => setVirado((v) => !v)}
      >
        <span className="ficha__giro">
          <span className="ficha__face ficha__frente">
            <span className="ficha__topo">
              <span className="ficha__num">Nº {numero}</span>
              <span className="ficha__pergunta">Mito ou verdade?</span>
            </span>
            <span className="ficha__afirmacao">“{m.afirmacao}”</span>
            <span className="ficha__dica" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 12a8 8 0 1 1-2.3-5.7" />
                <path d="M20 4v4.5h-4.5" />
              </svg>
              <span className="ficha__dica-toque">Toque para virar</span>
              <span className="ficha__dica-mouse">Passe o mouse</span>
            </span>
          </span>
          <span className={`ficha__face ficha__verso ficha__verso--${m.veredito}`}>
            <span className="ficha__carimbo">{m.veredito === "mito" ? "Mito" : "Verdade"}</span>
            <span className="ficha__resposta">{m.resposta}</span>
          </span>
        </span>
      </button>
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
