import type { CSSProperties } from "react";
import type { Traco as TracoDados } from "@/content/tracos";

type Props = {
  traco: TracoDados;
  /** Identificador único na página (o recorte do SVG usa esse id). */
  id: string;
  /** Texto para leitores de tela. */
  rotulo: string;
  className?: string;
  /**
   * "carga": escreve assim que a página abre.
   * "rolagem": escreve quando o bloco com data-revela entra na tela.
   * "parado": desenho pronto, sem animação.
   */
  escrita?: "carga" | "rolagem" | "parado";
  /** Multiplica os tempos da escrita (0,6 = 40% mais rápido). */
  velocidade?: number;
  /** Espera antes de começar, em ms. */
  atraso?: number;
  /** Mostra a pena acompanhando a escrita. */
  pena?: boolean;
  /** Id de um contorno em <Moldes>: o desenho cheio o reaproveita em vez de repetir o caminho. */
  molde?: string;
};

/**
 * Texto manuscrito em vetor. Na escrita, cada pincelada (um trecho curto do traço, na ordem
 * em que a caneta passa) aparece por opacidade, recortada pelo contorno das letras; no fim,
 * o contorno cheio assume. Só opacidade e transform: nada de stroke-dashoffset.
 */
export function Traco({
  traco,
  id,
  rotulo,
  className,
  escrita = "parado",
  velocidade = 1,
  atraso = 0,
  pena = false,
  molde,
}: Props) {
  const [, , w, h] = traco.vb;
  const anima = escrita !== "parado" && traco.segs.length > 0;
  const estilo = {
    "--vel": velocidade,
    "--atraso": `${atraso}ms`,
    "--dur": traco.dur,
  } as CSSProperties;

  return (
    <svg
      viewBox={traco.vb.join(" ")}
      className={`traco ${className ?? ""}`}
      data-escrita={anima ? escrita : undefined}
      style={estilo}
      role="img"
      aria-label={rotulo}
      preserveAspectRatio="xMidYMid meet"
    >
      {anima && (
        <>
          <defs>
            <clipPath id={`${id}-letras`} clipPathUnits="userSpaceOnUse">
              <path d={traco.d} />
            </clipPath>
          </defs>
          <g
            className="traco-pinceladas"
            clipPath={`url(#${id}-letras)`}
            stroke="currentColor"
            strokeLinecap="round"
            fill="none"
          >
            {traco.segs.map(([x1, y1, x2, y2, esp, d], i) => (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth={esp}
                style={{ "--d": d } as CSSProperties}
              />
            ))}
          </g>
        </>
      )}
      {molde ? (
        <use className="traco-cheio" href={`#${molde}`} fill="currentColor" />
      ) : (
        <path className="traco-cheio" d={traco.d} fill="currentColor" />
      )}
      {anima && pena && <Pena traco={traco} id={id} w={w} h={h} />}
    </svg>
  );
}

/** Pena de caneta que percorre a escrita (keyframes gerados a partir das pinceladas). */
function Pena({ traco, id, h }: { traco: TracoDados; id: string; w: number; h: number }) {
  const segs = traco.segs;
  const passo = Math.max(1, Math.floor(segs.length / 70));
  const quadros: string[] = [];
  for (let i = 0; i < segs.length; i += passo) {
    const [x1, y1, , , , d] = segs[i];
    quadros.push(`${((d / traco.dur) * 100).toFixed(2)}%{transform:translate(${x1}px,${y1}px)}`);
  }
  const ult = segs[segs.length - 1];
  quadros.push(`100%{transform:translate(${ult[2]}px,${ult[3]}px)}`);
  const nome = `${id.replace(/[^a-z0-9-]/gi, "")}-pena`;
  const escala = h / 468; // pena desenhada para a altura da assinatura principal

  return (
    <>
      <style>{`@keyframes ${nome}{${quadros.join("")}}`}</style>
      <g className="traco-pena" style={{ "--pena": nome } as CSSProperties}>
        <g transform={`scale(${escala}) rotate(28)`}>
          {/* ponta em (0,0), corpo subindo para a direita */}
          <path
            d="M0 0 L-17 -46 Q-17 -70 0 -84 Q17 -70 17 -46 Z"
            fill="#fbf8f2"
            stroke="#0b0b0b"
            strokeWidth="3"
          />
          <path d="M0 -4 L0 -44" stroke="#0b0b0b" strokeWidth="3" />
          <circle cx="0" cy="-48" r="5" fill="#0b0b0b" />
        </g>
      </g>
    </>
  );
}
