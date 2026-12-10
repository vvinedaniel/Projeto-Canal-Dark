import type { CSSProperties } from "react";

const ESTRELA =
  "M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9l-5.8 3.2 1.4-6.4-4.9-4.4 6.5-.7Z";

/** Cinco estrelas que se preenchem em sequência; a última só até a fração da nota. */
export function Estrelas({ nota, className }: { nota: number; className?: string }) {
  return (
    <span className={`estrelas ${className ?? ""}`} role="img" aria-label={`Nota ${String(nota).replace(".", ",")} de 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const cheio = Math.max(0, Math.min(1, nota - i));
        return (
          <span key={i} className="estrela" style={{ "--i": i } as CSSProperties}>
            <svg viewBox="0 0 24 24" className="estrela-vazia" aria-hidden="true">
              <path d={ESTRELA} />
            </svg>
            <span className="estrela-cheia" style={{ width: `${cheio * 100}%` }}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={ESTRELA} />
              </svg>
            </span>
          </span>
        );
      })}
    </span>
  );
}
