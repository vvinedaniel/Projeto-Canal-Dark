"use client";

import { useEffect } from "react";

/**
 * Marca com .is-visivel cada elemento .revelar quando ele entra na tela
 * (uma vez só). O <head> marca <html class="js"> antes da primeira pintura;
 * o CSS decide o que acontece: entrada com opacity/transform
 * e traços dos ícones em sequência. Sem JS ou com movimento reduzido, tudo
 * já aparece no estado final (ver globals.css).
 */
export function Revelar() {
  useEffect(() => {
    const alvos = Array.from(document.querySelectorAll<HTMLElement>(".revelar"));
    if (!("IntersectionObserver" in window)) {
      alvos.forEach((el) => el.classList.add("is-visivel"));
      return;
    }
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visivel");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    alvos.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
