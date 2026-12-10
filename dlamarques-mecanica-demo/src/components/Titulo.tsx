/** Título de seção com o traço de tinta que se desenha embaixo ao entrar na tela. */
export function Titulo({
  rubrica,
  children,
  tom = "papel",
  className,
  id,
}: {
  rubrica: string;
  children: React.ReactNode;
  tom?: "papel" | "tinta" | "laranja";
  className?: string;
  id?: string;
}) {
  return (
    <header className={`titulo titulo--${tom} ${className ?? ""}`} data-revela>
      <p className="titulo-rubrica">{rubrica}</p>
      <h2 id={id} className="titulo-h2">
        {children}
      </h2>
      <Risco className="titulo-risco" />
    </header>
  );
}

/** Pincelada de caneta revelada por "cortina" (dois translateX opostos, nada de dashoffset). */
export function Risco({ className }: { className?: string }) {
  return (
    <span className={`risco ${className ?? ""}`} aria-hidden="true">
      <span className="risco-dentro">
        <svg viewBox="0 0 320 22" preserveAspectRatio="none">
          <path
            d="M4 13.6C52 8.4 118 5.2 205 5.4c39 .1 77 1.1 110 2.8 2.2.1 2.6 3.1.4 3.4-54 3.3-120 4.1-191 6.4-40 1.3-78 2.7-117 3.6-3.6.1-4.6-3.2-3.4-8Z"
            fill="currentColor"
          />
        </svg>
      </span>
    </span>
  );
}
