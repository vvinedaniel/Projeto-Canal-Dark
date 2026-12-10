import type { ReactNode } from "react";
import type { Video } from "@/content/textos";

/**
 * Capas ilustradas dos cartões de vídeo (traço próprio, 270×480, formato 9:16).
 * Mesmo vocabulário visual das cenas dentro do 1426: tinta laranja, traço escuro.
 */

function Moldura({ children, fundo = "laranja" }: { children: ReactNode; fundo?: "laranja" | "escuro" }) {
  return (
    <svg viewBox="0 0 270 480" className={`arte arte--${fundo}`} aria-hidden="true" focusable="false">
      <rect width="270" height="480" className="arte__fundo" />
      <g className="arte__grade">
        {Array.from({ length: 13 }, (_, i) => (
          <line key={`v${i}`} x1={i * 22 + 3} y1="0" x2={i * 22 + 3} y2="480" />
        ))}
        {Array.from({ length: 22 }, (_, i) => (
          <line key={`h${i}`} x1="0" y1={i * 22 + 7} x2="270" y2={i * 22 + 7} />
        ))}
      </g>
      {children}
    </svg>
  );
}

export function ArteVideo({ tipo }: { tipo: Video["arte"] }) {
  switch (tipo) {
    case "oleo":
      return (
        <Moldura>
          <g className="a-linha">
            {/* frasco de óleo */}
            <path className="a-sombra" d="M70 196h110l22 30v160q0 14-14 14H62q-14 0-14-14V226z" />
            <path d="M70 196h110l22 30v160q0 14-14 14H62q-14 0-14-14V226z" />
            <path d="M96 196v-26h42v26M104 170v-14h26v14" />
            <rect x="72" y="262" width="106" height="74" rx="6" />
            <path className="a-fina" d="M84 286h82M84 304h60M84 320h70" />
            {/* gota */}
            <path className="a-sombra" d="M206 92c-18 26-30 42-30 58a30 30 0 0 0 60 0c0-16-12-32-30-58z" />
            <path d="M206 92c-18 26-30 42-30 58a30 30 0 0 0 60 0c0-16-12-32-30-58z" />
            <path className="a-luz" d="M192 150a14 14 0 0 0 10 14" />
          </g>
          <text x="125" y="440" className="arte__rotulo" textAnchor="middle">5W30 · 10W40 · 0W20</text>
        </Moldura>
      );
    case "mito":
      return (
        <Moldura fundo="escuro">
          <g className="a-carimbo" transform="rotate(-10 135 190)">
            <rect x="40" y="140" width="190" height="90" rx="10" />
            <text x="135" y="203" textAnchor="middle" className="arte__carimbo-texto">MITO</text>
          </g>
          <g className="a-carimbo a-carimbo--claro" transform="rotate(6 135 320)">
            <rect x="26" y="280" width="218" height="80" rx="10" />
            <text x="135" y="336" textAnchor="middle" className="arte__carimbo-texto arte__carimbo-texto--menor">VERDADE</text>
          </g>
          <text x="135" y="100" textAnchor="middle" className="arte__pergunta">?</text>
        </Moldura>
      );
    case "correia":
      return (
        <Moldura>
          <g className="a-linha">
            <path className="a-correia" d="M78.5 122A62 62 0 1 1 191.5 122L166 362A34 34 0 0 1 104 362Z" />
            <circle cx="135" cy="148" r="54" className="a-sombra" />
            <circle cx="135" cy="148" r="54" />
            <circle cx="135" cy="148" r="14" />
            <circle cx="135" cy="370" r="26" className="a-sombra" />
            <circle cx="135" cy="370" r="26" />
            <circle cx="135" cy="370" r="8" />
            <path className="a-marca" d="M135 84l-7-12h14z" />
            <path className="a-marca" d="M135 334l-6-10h12z" />
          </g>
          <text x="135" y="448" className="arte__rotulo" textAnchor="middle">2 : 1</text>
        </Moldura>
      );
    case "bico":
      return (
        <Moldura>
          <g className="a-linha">
            <rect x="95" y="40" width="80" height="54" rx="8" className="a-sombra" />
            <rect x="95" y="40" width="80" height="54" rx="8" />
            <path d="M99 100h72" />
            <rect x="105" y="106" width="60" height="120" rx="7" />
            <path d="M99 232h72" />
            <path className="a-sombra" d="M119 238h32l-8 60h-16z" />
            <path d="M119 238h32l-8 60h-16z" />
            <path className="a-fina a-tracejada" d="M135 300L70 450M135 300L200 450" />
          </g>
          <g className="a-gotas">
            {[
              [128, 330, 5], [142, 344, 4], [120, 360, 6], [150, 372, 5], [112, 392, 4], [160, 400, 6],
              [134, 384, 4], [100, 420, 5], [172, 428, 4], [126, 412, 6], [146, 438, 5], [92, 446, 4],
            ].map(([x, y, r], i) => (
              <circle key={i} cx={x} cy={y} r={r} />
            ))}
          </g>
        </Moldura>
      );
    case "junta":
      return (
        <Moldura>
          <g className="a-linha">
            <rect x="40" y="70" width="190" height="340" rx="22" className="a-sombra" />
            <rect x="40" y="70" width="190" height="340" rx="22" />
            {[130, 240, 350].map((y) => (
              <circle key={y} cx="135" cy={y} r="40" />
            ))}
            {[
              [64, 96], [206, 96], [64, 185], [206, 185], [64, 295], [206, 295], [64, 384], [206, 384],
            ].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="8" />
            ))}
            <path className="a-fina" d="M52 82l18 18M218 82l-18 18" />
          </g>
        </Moldura>
      );
    case "viagem":
      return (
        <Moldura fundo="escuro">
          <g className="a-estrada">
            <path d="M60 480L118 150M210 480L152 150" />
            <path className="a-faixa" d="M135 470v-40M135 400v-34M135 340v-28M135 288v-22M135 246v-16M135 214v-12" />
          </g>
          <g className="a-check">
            {["Freios", "Pneus", "Óleo", "Luzes"].map((t, i) => (
              <g key={t} transform={`translate(30 ${40 + i * 26})`}>
                <rect width="16" height="16" rx="3" />
                <path d="M3.5 8.5l3.5 3.5 6-7" />
                <text x="24" y="13">{t}</text>
              </g>
            ))}
          </g>
        </Moldura>
      );
  }
}
