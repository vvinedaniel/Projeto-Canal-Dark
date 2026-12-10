/** Ícones em SVG próprios (traço), sem biblioteca externa. Todos decorativos (aria-hidden). */

type P = { className?: string };

export function IconeWhats({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.98L2 22l5.17-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.13a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.07.9.92-2.99-.2-.31a8.22 8.22 0 1 1 6.85 3.73Zm4.5-6.15c-.25-.12-1.46-.72-1.69-.8-.23-.08-.39-.12-.56.12-.16.25-.64.8-.78.97-.14.16-.29.18-.54.06a6.73 6.73 0 0 1-3.36-2.93c-.25-.44.25-.41.72-1.36.08-.16.04-.3-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.41-.56-.42h-.48a.92.92 0 0 0-.66.31 2.78 2.78 0 0 0-.87 2.07 4.83 4.83 0 0 0 1.01 2.57 11.03 11.03 0 0 0 4.23 3.74c1.57.68 2.19.74 2.98.62.48-.07 1.46-.6 1.67-1.18.2-.58.2-1.08.14-1.18-.06-.1-.22-.16-.47-.28Z" />
    </svg>
  );
}

export function IconeTelefone({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 3.5h3.2l1.6 4.3-2.1 1.4a11.5 11.5 0 0 0 7.1 7.1l1.4-2.1 4.3 1.6V19a1.6 1.6 0 0 1-1.7 1.6A16.2 16.2 0 0 1 3.4 5.2 1.6 1.6 0 0 1 5 3.5Z" />
    </svg>
  );
}

export function IconePino({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export function IconeRelogio({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function IconeSeta({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

/** "O que a gente olha". */
export function IconeOlho({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** "O que a gente confere de novo": visto duplo. */
export function IconeVistoDuplo({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 12.5 7 17l9-10" />
      <path d="M11.5 15.5 13 17l9-10" />
    </svg>
  );
}

export function Estrela({ className }: P) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
    </svg>
  );
}

/* ── ícones dos serviços ── */

export function IconeServico({ tipo, className }: P & { tipo: "revisao" | "painel" | "vela" | "correia" }) {
  const comum = {
    className,
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (tipo) {
    case "revisao":
      return (
        <svg {...comum}>
          <rect x="10" y="8" width="28" height="34" rx="3" />
          <path d="M18 8V5h12v3" />
          <path d="m16 20 3 3 6-6M16 32l3 3 6-6M29 21h4M29 33h4" />
        </svg>
      );
    case "painel":
      // luz de injeção (silhueta de motor) no painel
      return (
        <svg {...comum}>
          <path d="M8 22v10M8 27h4M12 20h6l2-3h8l2 3h4v4h4v-3h3v14h-3v-3h-4v4l-3 3H17l-5-5v-9z" />
          <path d="M22 14h6" />
        </svg>
      );
    case "vela":
      return (
        <svg {...comum}>
          <path d="M21 4h6v6h-6zM19 10h10l-1 8h-8zM18 18h12v5H18zM20 23h8v8h-8zM24 31v6M24 37l-3 4M24 37h5" />
          <path d="M33 38l3-2M34 42l3 1" />
        </svg>
      );
    case "correia":
      return (
        <svg {...comum}>
          <circle cx="14" cy="32" r="7" />
          <circle cx="34" cy="16" r="8" />
          <circle cx="14" cy="32" r="2" />
          <circle cx="34" cy="16" r="2.4" />
          <path d="M8.2 28.1 27.6 11M19.6 36.4 39.7 21.8" />
        </svg>
      );
  }
}
