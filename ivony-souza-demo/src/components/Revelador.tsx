"use client";

import { useEffect } from "react";

/**
 * Marca com .visto cada bloco [data-revela] quando ele entra na tela (uma vez só).
 * As animações ficam todas no CSS; sem este componente, os blocos já aparecem prontos
 * porque os estados escondidos dependem da classe .js no <html> e de movimento liberado.
 */
export function Revelador() {
  useEffect(() => {
    const blocos = document.querySelectorAll<HTMLElement>("[data-revela]");
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add("visto");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    blocos.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);
  return null;
}
