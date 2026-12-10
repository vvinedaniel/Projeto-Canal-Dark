import { Estrela } from "./Icones";

/**
 * Cinco estrelas com a parte acesa proporcional à nota (4,7 → a quinta acesa em 70%).
 * Na seção de avaliações elas acendem de duas em duas (CSS: .estrelas--par).
 */
export function Estrelas({ nota, className = "" }: { nota: number; className?: string }) {
  return (
    <span className={`estrelas ${className}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => {
        const f = Math.max(0, Math.min(1, nota - i));
        return (
          <span className="estrela" key={i}>
            <Estrela className="estrela-base" />
            {f > 0 ? (
              <span className="estrela-luz" style={{ width: `${Math.round(f * 100)}%` }}>
                <Estrela className="estrela-cheia" />
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
