"use client";

import { useState } from "react";
import { cta, enderecoEmLinha, linkComoChegar, linkMapaIncorporado, negocio } from "@/config/negocio";
import { CtaButton } from "./CtaButton";

/**
 * Mapa do Google com loading="lazy": o navegador só baixa o mapa quando a
 * seção chega perto da tela. Até lá aparece um fundo desenhado; quando o
 * mapa termina de carregar, ele entra por opacidade.
 */
function Mapa() {
  const [pronto, setPronto] = useState(false);
  const endereco = enderecoEmLinha();
  return (
    <div className={`mapa ${pronto ? "is-pronto" : ""}`}>
      <div className="mapa__espera" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        <span>Carregando o mapa…</span>
      </div>
      <iframe
        className="mapa__iframe"
        src={linkMapaIncorporado()}
        title={`Mapa: ${negocio.nome}${endereco ? `, ${endereco}` : ""}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        onLoad={() => setPronto(true)}
      />
    </div>
  );
}

export function OndeFica() {
  const e = negocio.contato.endereco;
  const horario = negocio.contato.horario;
  const whats = cta();
  if (!e) return null;
  return (
    <section className="secao secao--onde" id="onde-fica" aria-labelledby="titulo-onde">
      <div className="moldura onde">
        <div className="onde__info revelar">
          <p className="sobretitulo">Onde fica</p>
          <h2 id="titulo-onde" className="titulo">
            No <span className="destaque">{e.bairro}</span>, em {e.cidade}.
          </h2>
          <address className="onde__endereco">
            <span className="onde__rua">{e.rua}</span>
            <span className="onde__bairro">{e.bairro}</span>
            <span className="onde__cidade">
              {e.cidade} – {e.uf}
            </span>
          </address>

          <dl className="onde__dados">
            <div>
              <dt>WhatsApp</dt>
              <dd>
                <a href={whats.href} target="_blank" rel="noopener noreferrer" className="onde__fone">
                  {negocio.contato.telefoneExibicao}
                </a>
              </dd>
            </div>
            {horario && (
              <div>
                <dt>Horário</dt>
                <dd>
                  {horario.map((h) => (
                    <span key={h.dias} className="onde__horario">
                      <span>{h.dias}</span> <span>{h.horas}</span>
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>

          <div className="onde__acoes">
            <CtaButton variante="principal" />
            <a href={linkComoChegar()} target="_blank" rel="noopener noreferrer" className="botao-sec">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 11l18-8-8 18-2-8z" />
              </svg>
              Como chegar
            </a>
          </div>
        </div>
        <div className="onde__mapa revelar">
          <Mapa />
        </div>
      </div>
    </section>
  );
}
