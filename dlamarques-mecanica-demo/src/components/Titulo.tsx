import type { ReactNode } from "react";

type Props = {
  rubrica: string;
  id: string;
  children: ReactNode;
  /** Parte final do título em laranja, com a sombra do logo. */
  destaque?: ReactNode;
  className?: string;
};

/** Título de seção: rubrica com a barra laranja e o título em caixa alta condensada. */
export function Titulo({ rubrica, id, children, destaque, className }: Props) {
  return (
    <div className={`titulo ${className ?? ""}`} data-revela>
      <p className="rubrica">
        <span className="rubrica-barra" aria-hidden="true" />
        {rubrica}
      </p>
      <h2 id={id} className="titulo-h2">
        <span className="titulo-linha">{children}</span>
        {destaque && (
          <>
            {" "}
            <span className="titulo-linha laranja-logo">{destaque}</span>
          </>
        )}
      </h2>
    </div>
  );
}
