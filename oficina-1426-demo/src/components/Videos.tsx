"use client";

import { useEffect, useRef, useState } from "react";
import { negocio } from "@/config/negocio";
import { videos } from "@/content/textos";
import { ArteVideo } from "./ArteVideo";

/**
 * Faixa de vídeos: rolagem horizontal nativa com scroll-snap (desliza com o
 * dedo), arrasto com o mouse no computador e botões anterior/próximo.
 * Os cartões levam aos perfis (Instagram ou TikTok).
 */
export function Videos() {
  const trilho = useRef<HTMLUListElement>(null);
  const barra = useRef<HTMLSpanElement>(null);
  const [pos, setPos] = useState({ inicio: true, fim: false });

  useEffect(() => {
    const el = trilho.current;
    if (!el) return;

    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const max = el.scrollWidth - el.clientWidth;
      const progresso = max > 0 ? el.scrollLeft / max : 0;
      // A barra é escrita direto no estilo (só transform), sem re-renderizar a lista.
      if (barra.current) barra.current.style.transform = `scaleX(${0.18 + progresso * 0.82})`;
      const inicio = el.scrollLeft < 8;
      const fim = el.scrollLeft > max - 8;
      setPos((p) => (p.inicio === inicio && p.fim === fim ? p : { inicio, fim }));
    };
    const aoRolar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    el.addEventListener("scroll", aoRolar, { passive: true });
    window.addEventListener("resize", aoRolar);

    // Arrasto com mouse (no toque, a rolagem nativa já resolve).
    let arrastando = false;
    let moveu = false;
    let x0 = 0;
    let s0 = 0;
    const baixo = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      arrastando = true;
      moveu = false;
      x0 = e.clientX;
      s0 = el.scrollLeft;
    };
    const mover = (e: PointerEvent) => {
      if (!arrastando) return;
      const dx = e.clientX - x0;
      if (!moveu && Math.abs(dx) > 6) {
        moveu = true;
        el.classList.add("is-arrastando");
        el.setPointerCapture(e.pointerId);
      }
      if (moveu) el.scrollLeft = s0 - dx;
    };
    const soltar = (e: PointerEvent) => {
      if (!arrastando) return;
      arrastando = false;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      el.classList.remove("is-arrastando");
    };
    const clique = (e: MouseEvent) => {
      if (moveu) {
        e.preventDefault();
        e.stopPropagation();
        moveu = false;
      }
    };
    el.addEventListener("pointerdown", baixo);
    el.addEventListener("pointermove", mover);
    el.addEventListener("pointerup", soltar);
    el.addEventListener("pointercancel", soltar);
    el.addEventListener("click", clique, true);
    return () => {
      el.removeEventListener("scroll", aoRolar);
      window.removeEventListener("resize", aoRolar);
      el.removeEventListener("pointerdown", baixo);
      el.removeEventListener("pointermove", mover);
      el.removeEventListener("pointerup", soltar);
      el.removeEventListener("pointercancel", soltar);
      el.removeEventListener("click", clique, true);
      if (quadro) cancelAnimationFrame(quadro);
    };
  }, []);

  function passo(direcao: 1 | -1) {
    const el = trilho.current;
    if (!el) return;
    const cartao = el.querySelector("li");
    const largura = cartao ? cartao.getBoundingClientRect().width + 16 : el.clientWidth * 0.8;
    const suave = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direcao * largura, behavior: suave ? "smooth" : "auto" });
  }

  return (
    <div className="videos">
      <ul className="videos__trilho" ref={trilho} role="list" aria-label="Vídeos da 1426 Oficina Mecânica">
        {videos.map((v, i) => {
          const rede = negocio.redes[v.rede];
          const nomeRede = v.rede === "instagram" ? "Instagram" : "TikTok";
          return (
            <li key={v.tema} className="video" style={{ ["--i" as string]: i }}>
              <a href={rede.url} target="_blank" rel="noopener noreferrer" className="video__link" draggable={false}>
                <span className="video__arte">
                  <ArteVideo tipo={v.arte} />
                  <span className="video__rede">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                    {nomeRede}
                  </span>
                </span>
                <span className="video__textos">
                  <span className="video__tema">{v.tema}</span>
                  <span className="video__chamada">{v.chamada}</span>
                  <span className="video__ver">
                    Ver no {nomeRede} <span aria-hidden="true">→</span>
                  </span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
      <div className="videos__controles">
        <div className="videos__barra" aria-hidden="true">
          <span ref={barra} style={{ transform: "scaleX(0.18)" }} />
        </div>
        <button type="button" className="videos__seta" onClick={() => passo(-1)} disabled={pos.inicio} aria-label="Vídeos anteriores">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <button type="button" className="videos__seta" onClick={() => passo(1)} disabled={pos.fim} aria-label="Próximos vídeos">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
}
