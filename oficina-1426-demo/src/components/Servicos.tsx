"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { servicos } from "@/content/textos";
import { IconeServico } from "./IconeServico";
import { CtaButton } from "./CtaButton";

/**
 * Lista de serviços que se abre com a explicação de cada um.
 * A abertura muda a altura do item (inevitável), mas nada é animado por
 * altura: os itens de baixo deslizam com FLIP (só transform) e o conteúdo
 * aberto entra com opacidade + translate.
 */
export function Servicos() {
  const [aberto, setAberto] = useState<string | null>(servicos[0].id);
  const lista = useRef<HTMLOListElement>(null);
  const antes = useRef<Map<Element, number> | null>(null);

  function alternar(id: string) {
    const el = lista.current;
    if (el) {
      const mapa = new Map<Element, number>();
      el.querySelectorAll(":scope > li").forEach((li) => mapa.set(li, li.getBoundingClientRect().top));
      antes.current = mapa;
    }
    setAberto((atual) => (atual === id ? null : id));
  }

  useLayoutEffect(() => {
    const mapa = antes.current;
    antes.current = null;
    if (!mapa || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    mapa.forEach((topoAntes, li) => {
      const el = li as HTMLElement;
      const delta = topoAntes - el.getBoundingClientRect().top;
      if (Math.abs(delta) < 1) return;
      el.style.transition = "none";
      el.style.transform = `translateY(${delta}px)`;
      requestAnimationFrame(() => {
        el.style.transition = "transform 420ms cubic-bezier(.2,.8,.2,1)";
        el.style.transform = "";
      });
    });
  }, [aberto]);

  return (
    <ol className="servicos" ref={lista} role="list">
      {servicos.map((s, i) => {
        const estaAberto = aberto === s.id;
        return (
          <li key={s.id} className={`servico revelar ${estaAberto ? "is-aberto" : ""}`} style={{ ["--d" as string]: `${i * 60}ms` }}>
            <h3 className="servico__titulo">
              <button
                type="button"
                className="servico__botao"
                aria-expanded={estaAberto}
                aria-controls={`painel-${s.id}`}
                id={`botao-${s.id}`}
                onClick={() => alternar(s.id)}
              >
                <IconeServico tipo={s.icone} className="servico__icone" />
                <span className="servico__textos">
                  <span className="servico__nome">{s.nome}</span>
                  <span className="servico__resumo">{s.resumo}</span>
                </span>
                <span className="servico__mais" aria-hidden="true" />
              </button>
            </h3>
            <div
              id={`painel-${s.id}`}
              role="region"
              aria-labelledby={`botao-${s.id}`}
              className="servico__painel"
              hidden={!estaAberto}
            >
              <dl className="servico__explica">
                <div>
                  <dt>O que é</dt>
                  <dd>{s.oQueE}</dd>
                </div>
                <div>
                  <dt>Quando fazer</dt>
                  <dd>{s.quando}</dd>
                </div>
                <div>
                  <dt>Sinal de alerta</dt>
                  <dd>{s.sinal}</dd>
                </div>
              </dl>
              <CtaButton variante="pequeno" mensagem={s.mensagem} className="servico__cta" />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
