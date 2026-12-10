"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mapa do Google que só é carregado quando a seção chega perto da tela
 * (nada de iframe do Google no carregamento inicial da página).
 */
export function MapaPreguicoso({ src, titulo }: { src: string; titulo: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ativo, setAtivo] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setAtivo(true);
          io.disconnect();
        }
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`mapa${ativo ? " mapa--ativo" : ""}`}>
      {ativo ? (
        <iframe src={src} title={titulo} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
      ) : (
        <div className="mapa-espera" aria-hidden="true">
          <span className="mapa-pino" />
        </div>
      )}
    </div>
  );
}
