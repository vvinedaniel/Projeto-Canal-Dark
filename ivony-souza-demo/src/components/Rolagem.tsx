"use client";

import { useEffect } from "react";

/**
 * Plano B das animações presas à rolagem (véus do topo, linha do plano).
 *
 * Onde o navegador tem `animation-timeline`, o CSS faz tudo sozinho e este componente não age.
 * Nos outros (a classe .sem-linha-tempo é posta no <head>), as mesmas animações CSS ficam
 * pausadas e aqui o tempo delas acompanha a posição da página, com as mesmas faixas do CSS:
 *   data-faixa="topo"   → do topo da página até 70% da altura da tela (scroll(root), 0px 70vh)
 *   data-faixa="12 58"  → cover 12% … cover 58% do elemento [data-linha-tempo] mais próximo
 * Com movimento reduzido nada disso existe: tudo fica parado no estado final.
 */
export function Rolagem() {
  useEffect(() => {
    const raiz = document.documentElement;
    if (!raiz.classList.contains("sem-linha-tempo")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const alvos = Array.from(document.querySelectorAll<HTMLElement>("[data-faixa]"));
    if (alvos.length === 0) return;

    let pedido = 0;
    const atualizar = () => {
      pedido = 0;
      const vh = window.innerHeight;
      for (const el of alvos) {
        const faixa = el.dataset.faixa ?? "";
        let p: number;
        if (faixa === "topo") {
          p = window.scrollY / (0.7 * vh);
        } else {
          const [a, b] = faixa.split(" ").map(Number);
          const sujeito = el.closest<HTMLElement>("[data-linha-tempo]") ?? el;
          const r = sujeito.getBoundingClientRect();
          const coberto = ((vh - r.top) / (vh + r.height)) * 100;
          p = (coberto - a) / (b - a);
        }
        p = Math.min(1, Math.max(0, p));
        for (const animacao of el.getAnimations()) {
          if (animacao instanceof CSSAnimation) animacao.currentTime = p * 1000;
        }
      }
    };
    const agendar = () => {
      if (!pedido) pedido = requestAnimationFrame(atualizar);
    };

    atualizar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      cancelAnimationFrame(pedido);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
    };
  }, []);
  return null;
}
