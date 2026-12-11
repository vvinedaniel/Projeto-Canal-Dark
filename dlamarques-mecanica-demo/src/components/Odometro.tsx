import type { CSSProperties } from "react";

/**
 * Número que gira como um odômetro até o valor (cada dígito é uma coluna 0…n que desliza
 * na vertical). O valor final é o estado padrão: sem JS ou com movimento reduzido, já aparece pronto.
 */
export function Odometro({ valor, className }: { valor: string; className?: string }) {
  return (
    <span className={`odometro ${className ?? ""}`}>
      <span className="sr-only">{valor}</span>
      <span className="odometro-visivel" aria-hidden="true">
        {[...valor].map((c, i) => {
          if (!/\d/.test(c)) {
            return (
              <span key={i} className="odometro-sinal">
                {c}
              </span>
            );
          }
          const n = Number(c);
          return (
            <span key={i} className="odometro-janela">
              <span className="odometro-coluna" style={{ "--n": n, "--i": i } as CSSProperties}>
                {Array.from({ length: n + 1 }, (_, d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}
