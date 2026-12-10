"use client";

import { useEffect } from "react";
import { GEO, pose } from "./pistoes-geo";

/**
 * Todo o movimento que depende de JS, num lugar só:
 *  1. pares ([data-par]) entram quando chegam à tela (classe .visto);
 *  2. gêmeo dos títulos: alternativa em JS onde não há animation-timeline;
 *  3. pistões girando com a rolagem;
 *  4. cabeçalho ganha fundo depois do topo.
 * Com prefers-reduced-motion tudo fica na versão estática.
 * Só transform e opacity são animados (o resto é troca de classe ou de variável).
 */
export function Movimento() {
  useEffect(() => {
    const raiz = document.documentElement;
    raiz.classList.add("pronto");
    const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const limpar: Array<() => void> = [];

    // 1. pares
    const pares = Array.from(document.querySelectorAll<HTMLElement>("[data-par]"));
    if (reduz) {
      pares.forEach((p) => p.classList.add("visto"));
    } else {
      const io = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            if (e.isIntersecting) {
              e.target.classList.add("visto");
              io.unobserve(e.target);
            }
          }
        },
        { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
      );
      pares.forEach((p) => io.observe(p));
      limpar.push(() => io.disconnect());
    }

    // 2 a 4: tudo que acompanha a rolagem, num único rAF
    const temTimeline = typeof CSS !== "undefined" && CSS.supports("animation-timeline: view()");
    if (!temTimeline) raiz.classList.add("sem-timeline");
    const gemeos = temTimeline || reduz ? [] : Array.from(document.querySelectorAll<HTMLElement>(".gemeo:not(.topo-titulo)"));

    const motor = document.querySelector<HTMLElement>("[data-motor]");
    const sel = (s: string) => motor?.querySelector<SVGGElement>(s) ?? null;
    const pecas = (id: "a" | "b") => ({
      pistao: sel(`[data-pistao="${id}"]`),
      biela: sel(`[data-biela="${id}"]`),
      manivela: sel(`[data-manivela="${id}"]`),
      brilho: sel(`[data-brilho="${id}"]`),
    });
    const pA = pecas("a");
    const pB = pecas("b");
    let motorVisivel = false;
    if (motor && !reduz) {
      const ioM = new IntersectionObserver(([e]) => {
        motorVisivel = e.isIntersecting;
        if (motorVisivel) pedir();
      });
      ioM.observe(motor);
      limpar.push(() => ioM.disconnect());
    }

    const aplicar = (p: ReturnType<typeof pecas>, x: number, teta: number) => {
      const q = pose(x, teta);
      if (p.pistao) p.pistao.style.transform = q.pistao;
      if (p.biela) p.biela.style.transform = q.biela;
      if (p.manivela) p.manivela.style.transform = q.manivela;
      if (p.brilho) p.brilho.style.opacity = q.brilho.toFixed(3);
    };

    let agendado = false;
    let rolou = false;
    const quadro = () => {
      agendado = false;
      const y = window.scrollY;
      const alto = window.innerHeight;

      const agora = y > 40;
      if (agora !== rolou) {
        rolou = agora;
        raiz.classList.toggle("rolou", agora);
      }

      for (const g of gemeos) {
        const r = g.getBoundingClientRect();
        if (r.bottom < -alto || r.top > alto * 2) continue;
        const k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - alto / 2) / (alto * 0.6)));
        g.style.setProperty("--k", k.toFixed(3));
      }

      if (motor && motorVisivel) {
        // uma volta completa do virabrequim a cada ~520 px rolados
        const teta = (y / 520) * Math.PI * 2;
        aplicar(pA, GEO.xA, teta);
        aplicar(pB, GEO.xB, teta + Math.PI);
      }
    };
    const pedir = () => {
      if (!agendado) {
        agendado = true;
        requestAnimationFrame(quadro);
      }
    };
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir, { passive: true });
    limpar.push(() => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
    });
    pedir();

    // :active no toque (iOS só aplica :active com algum ouvinte de toque)
    const toque = () => {};
    document.addEventListener("touchstart", toque, { passive: true });
    limpar.push(() => document.removeEventListener("touchstart", toque));

    return () => limpar.forEach((f) => f());
  }, []);

  return null;
}
