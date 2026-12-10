import { Fragment } from "react";

type Props = {
  as?: "h1" | "h2" | "p";
  /** Uma linha por item (pode ter <em> para a linha em destaque). */
  linhas: React.ReactNode[];
  className?: string;
  id?: string;
};

/**
 * Título com o "gêmeo" em contorno. O gêmeo fica atrás, deslocado, e se alinha ao
 * título quando ele chega ao centro da tela (animation-timeline: view(), com
 * alternativa em JS em Movimento.tsx). O gêmeo é aria-hidden: leitores de tela leem uma vez só.
 */
export function TituloGemeo({ as: Tag = "h2", linhas, className = "", id }: Props) {
  const conteudo = linhas.map((l, i) => (
    <Fragment key={i}>
      {i > 0 ? <br /> : null}
      {l}
    </Fragment>
  ));
  return (
    <Tag className={`gemeo ${className}`} id={id}>
      <span className="gemeo-texto">{conteudo}</span>
      <span className="gemeo-sombra" aria-hidden="true">
        <span className="gemeo-sombra-in">{conteudo}</span>
      </span>
    </Tag>
  );
}

/** Sobretítulo com o par de quadradinhos (amarelo e vermelho) da marca. */
export function Olho({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`olho ${className}`}>
      <span className="olho-par" aria-hidden="true">
        <i />
        <i />
      </span>
      {children}
    </p>
  );
}
