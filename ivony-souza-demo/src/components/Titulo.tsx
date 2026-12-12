import type { CSSProperties, ReactNode } from "react";

/**
 * Título que entra linha a linha, devagar. Cada linha é escrita à mão (sem depender de onde o
 * navegador quebra o texto) e sobe de dentro da própria faixa quando o título chega na tela.
 */
export function Titulo({
  como: Tag = "h2",
  linhas,
  id,
  className,
}: {
  como?: "h1" | "h2" | "h3";
  linhas: ReactNode[];
  id?: string;
  className?: string;
}) {
  return (
    <Tag id={id} className={["titulo", className].filter(Boolean).join(" ")} data-revela="">
      {linhas.map((linha, i) => (
        <span key={i} className="linha" style={{ "--i": i } as CSSProperties}>
          <span>{linha}</span>
        </span>
      ))}
    </Tag>
  );
}
