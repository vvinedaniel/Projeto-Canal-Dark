/** Ícones de traço (24×24), traço firme e cantos retos, como placa de oficina. */
const desenhos = {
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
  /** Porca sextavada: separador da faixa de serviços. */
  porca: (
    <>
      <path d="M12 2.8 20 7.4v9.2l-8 4.6-8-4.6V7.4Z" />
      <circle cx="12" cy="12" r="3.4" />
    </>
  ),
  /** Chave de boca: "não achou o seu caso?". */
  chave: (
    <path d="M14.6 3.4a5 5 0 0 0-4.7 6.7L3.6 16.4a1.9 1.9 0 0 0 0 2.7l1.3 1.3a1.9 1.9 0 0 0 2.7 0l6.3-6.3a5 5 0 0 0 6.7-4.7l-3 3-3.1-.6-.6-3.1 3-3a5 5 0 0 0-2.3-.3Z" />
  ),
  certo: <path d="M5 12.5 10 17.5 19.5 7" />,
};

export type NomeIcone = keyof typeof desenhos;

export function Icone({ nome, className }: { nome: NomeIcone; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {desenhos[nome]}
    </svg>
  );
}
