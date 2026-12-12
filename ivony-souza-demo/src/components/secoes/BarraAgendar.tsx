"use client";

import { useEffect, useState } from "react";
import { linkWhatsApp } from "@/config/negocio";

/**
 * Botão flutuante de agendar. Aparece depois do topo e some quando a agenda (ou o rodapé) está
 * na tela. No celular vira uma barra com o WhatsApp ao lado; a página reserva o espaço dela no fim.
 */
export function BarraAgendar() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const topo = document.getElementById("inicio");
    const agenda = document.getElementById("agenda");
    const rodape = document.querySelector("footer");
    const estado = { topo: true, agenda: false, rodape: false };
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.target === topo) estado.topo = e.isIntersecting;
        if (e.target === agenda) estado.agenda = e.isIntersecting;
        if (e.target === rodape) estado.rodape = e.isIntersecting;
      }
      setVisivel(!estado.topo && !estado.agenda && !estado.rodape);
    });
    [topo, agenda, rodape].forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="barra" data-visivel={visivel}>
      <a href="#agenda" className="barra-agendar" tabIndex={visivel ? undefined : -1}>
        Agendar horário
      </a>
      <a
        href={linkWhatsApp()}
        className="barra-wa"
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={visivel ? undefined : -1}
      >
        WhatsApp
      </a>
    </div>
  );
}
