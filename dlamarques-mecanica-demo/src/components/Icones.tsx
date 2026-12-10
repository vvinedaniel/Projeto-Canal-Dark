import type { Servico } from "@/config/negocio";

/** Ícones de traço, como desenhados a caneta (24×24, traço 1,6). */
const desenhos: Record<Servico["icone"] | "whatsapp" | "telefone" | "pino" | "seta" | "outro", React.ReactNode> = {
  oleo: (
    <>
      <path d="M12 3.2c-2.6 3.4-5.6 7.3-5.6 10.6a5.6 5.6 0 0 0 11.2 0c0-3.3-3-7.2-5.6-10.6Z" />
      <path d="M9.4 14.6a2.7 2.7 0 0 0 2.4 2.6" />
    </>
  ),
  freio: (
    <>
      <circle cx="11" cy="13" r="7.6" />
      <circle cx="11" cy="13" r="2.4" />
      <path d="M11 6.9v.01M16.4 10.6v.01M15.2 17.2v.01M6.8 17.2v.01M5.6 10.6v.01" strokeWidth="2.2" />
      <path d="M15.6 4.1a10.4 10.4 0 0 1 4.6 5.4l-2.6 1a7.8 7.8 0 0 0-3.3-4Z" />
    </>
  ),
  suspensao: (
    <>
      <path d="M6 3.5h12M6 20.5h12" />
      <path d="M12 3.5v3M12 17.5v3" />
      <path d="M7.5 6.5 16.5 8.5 7.5 10.5 16.5 12.5 7.5 14.5 16.5 16.5 12 17.5" />
    </>
  ),
  embreagem: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <circle cx="12" cy="12" r="5.6" strokeDasharray="2.2 1.6" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2.4v2.2M12 19.4v2.2M2.4 12h2.2M19.4 12h2.2" />
    </>
  ),
  motor: (
    <>
      <path d="M4 10.5h2.2V8h4V6.2h4.4V8h3l2 2.5h2v6h-2l-2 2.3H9l-2.6-2.3H4Z" />
      <path d="M2.2 12v3M10.4 11.2h4.6M10.4 14.2h4.6" />
    </>
  ),
  arrefecimento: (
    <>
      <path d="M12 3.4a1.9 1.9 0 0 0-1.9 1.9v8.4a3.6 3.6 0 1 0 3.8 0V5.3A1.9 1.9 0 0 0 12 3.4Z" />
      <path d="M12 10v5.4" />
      <path d="M15.8 6.6h2.6M15.8 9.6h2" />
      <path d="M3 20.6c1.2-.9 2.4-.9 3.6 0s2.4.9 3.6 0M13.8 20.6c1.2-.9 2.4-.9 3.6 0s2.4.9 3.6 0" />
    </>
  ),
  outro: (
    <>
      <path d="M4.5 5.5h15v10h-8.2L7 19.2v-3.7H4.5Z" />
      <path d="M10 9.2a2 2 0 1 1 2.6 1.9c-.4.2-.6.5-.6.9v.4M12 13.6v.01" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2Z" />
      <path d="M8.9 8.3c.3-.6.8-.6 1.1-.1l.8 1.6c.1.3 0 .6-.2.8l-.5.5c.6 1.2 1.6 2.2 2.8 2.8l.5-.5c.2-.2.5-.3.8-.2l1.6.8c.5.3.5.8-.1 1.1-.8.6-1.8.8-2.7.4a8.3 8.3 0 0 1-4.5-4.5c-.4-.9-.2-1.9.4-2.7Z" />
    </>
  ),
  telefone: (
    <path d="M6.6 3.6 9 3.3l1.5 3.9-1.8 1.4a11 11 0 0 0 6.7 6.7l1.4-1.8 3.9 1.5-.3 2.4a2.2 2.2 0 0 1-2.4 1.9A15.6 15.6 0 0 1 4.7 6a2.2 2.2 0 0 1 1.9-2.4Z" />
  ),
  pino: (
    <>
      <path d="M12 21s-6.6-6-6.6-11a6.6 6.6 0 0 1 13.2 0c0 5-6.6 11-6.6 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  seta: <path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" />,
};

export type NomeIcone = keyof typeof desenhos;

export function Icone({ nome, className }: { nome: NomeIcone; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {desenhos[nome]}
    </svg>
  );
}
