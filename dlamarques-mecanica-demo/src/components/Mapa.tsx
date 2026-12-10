"use client";

import { useEffect, useRef, useState } from "react";

/** Mapa do Google carregado só quando a seção se aproxima da tela. */
export function Mapa({ src, titulo }: { src: string; titulo: string }) {
  const caixa = useRef<HTMLDivElement>(null);
  const [carregar, setCarregar] = useState(false);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
          setCarregar(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={caixa} className="mapa">
      {carregar ? (
        <iframe
          src={src}
          title={titulo}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <span className="mapa-espera">Carregando o mapa…</span>
      )}
    </div>
  );
}
