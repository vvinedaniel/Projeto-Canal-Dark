import { garantido } from "@/content/tracos";
import { MOLDE_GARANTIDO } from "./Moldes";

const ESTRELA = "M0-5.2l1.5 3.1 3.4.5-2.5 2.4.6 3.4L0 2.6l-3 1.6.6-3.4-2.5-2.4 3.4-.5Z";

/**
 * Carimbo redondo "Garantido". Bate (impacto + giro) quando o bloco com data-revela
 * entra na tela; parado, fica inclinado no mesmo ângulo final.
 */
export function Carimbo({ id, className, style }: { id: string; className?: string; style?: React.CSSProperties }) {
  const [, , gw, gh] = garantido.vb;
  const largura = 124;
  const s = largura / gw;
  const altura = gh * s;

  return (
    <span className={`carimbo ${className ?? ""}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="carimbo-svg">
        <defs>
          {/* arco de cima (lido por fora) e arco de baixo (lido em pé), fora da faixa do meio */}
          <path id={`${id}-cima`} d="M37.5 70.8A69 69 0 0 1 162.5 70.8" />
          <path id={`${id}-baixo`} d="M28.4 133.4A79 79 0 0 0 171.6 133.4" />
          <mask id={`${id}-faixa`} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
            <rect width="200" height="200" fill="#fff" />
            <rect x="12" y="74" width="176" height="52" fill="#000" />
          </mask>
        </defs>
        <g fill="none" stroke="currentColor" mask={`url(#${id}-faixa)`}>
          <circle cx="100" cy="100" r="94" strokeWidth="4.5" />
          <circle cx="100" cy="100" r="88" strokeWidth="1.6" />
          <circle cx="100" cy="100" r="57" strokeWidth="2.2" />
        </g>
        <text className="carimbo-texto" fill="currentColor" textAnchor="middle">
          <textPath href={`#${id}-cima`} startOffset="50%">
            SERVIÇO ASSINADO
          </textPath>
        </text>
        <text className="carimbo-texto carimbo-texto--baixo" fill="currentColor" textAnchor="middle">
          <textPath href={`#${id}-baixo`} startOffset="50%">
            D’LAMARQUES
          </textPath>
        </text>
        <rect x="16" y="78" width="168" height="44" fill="none" stroke="currentColor" strokeWidth="3" />
        <rect x="21" y="83" width="158" height="34" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <use
          href={`#${MOLDE_GARANTIDO}`}
          fill="currentColor"
          transform={`translate(${100 - largura / 2} ${100 - altura / 2 + 2}) scale(${s})`}
        />
        <path d={ESTRELA} fill="currentColor" transform="translate(29 100) scale(.8)" />
        <path d={ESTRELA} fill="currentColor" transform="translate(171 100) scale(.8)" />
      </svg>
    </span>
  );
}
