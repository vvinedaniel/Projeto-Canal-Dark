import { GEO, pose } from "./pistoes-geo";

/**
 * Dois pistões lado a lado em corte. O A (amarelo, 1º olhar) e o B (vermelho, 2º olhar)
 * se alternam: a rolagem gira o virabrequim (Movimento.tsx). Só transform e opacity mudam.
 */
export function Pistoes({ className = "" }: { className?: string }) {
  const a = pose(GEO.xA, 0);
  const b = pose(GEO.xB, Math.PI);
  const lados = [
    { id: "a", x: GEO.xA, p: a, cor: "var(--amarelo)" },
    { id: "b", x: GEO.xB, p: b, cor: "var(--vermelho)" },
  ];
  return (
    <svg
      className={`pistoes ${className}`}
      viewBox="0 0 360 470"
      role="img"
      aria-label="Ilustração: dois pistões lado a lado; quando um sobe, o outro desce."
      data-pistoes
    >
      <defs>
        <linearGradient id="pist-metal" x1="0" x2="1">
          <stop offset="0" stopColor="#c9d1d8" />
          <stop offset=".45" stopColor="#f3f6f8" />
          <stop offset="1" stopColor="#9aa4ad" />
        </linearGradient>
        <linearGradient id="pist-biela" x1="0" x2="1">
          <stop offset="0" stopColor="#6f7882" />
          <stop offset=".5" stopColor="#a9b2ba" />
          <stop offset="1" stopColor="#5f6872" />
        </linearGradient>
        <linearGradient id="pist-camisa" x1="0" x2="1">
          <stop offset="0" stopColor="#06080b" />
          <stop offset=".5" stopColor="#131a22" />
          <stop offset="1" stopColor="#06080b" />
        </linearGradient>
        <linearGradient id="pist-brilho-a" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFF3A6" />
          <stop offset=".35" stopColor="#F6D911" stopOpacity=".9" />
          <stop offset="1" stopColor="#F6D911" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pist-brilho-b" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FFC2BC" />
          <stop offset=".35" stopColor="#FF5A4F" stopOpacity=".9" />
          <stop offset="1" stopColor="#FF5A4F" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* bloco, cabeçote e cárter */}
      <path
        className="pist-bloco"
        d="M24 30h312a8 8 0 0 1 8 8v40h-12v222h18l-10 140a16 16 0 0 1-16 14H40a16 16 0 0 1-16-14L14 300h18V78H16V38a8 8 0 0 1 8-8z"
      />
      <rect className="pist-junta" x="16" y="74" width="328" height="5" />
      {/* velas no cabeçote */}
      {lados.map((l) => (
        <g key={`vela-${l.id}`} transform={`translate(${l.x} 0)`}>
          <rect className="pist-vela-iso" x="-9" y="4" width="18" height="18" rx="3" />
          <rect className="pist-vela-sext" x="-12" y="20" width="24" height="12" rx="2" />
          <rect className="pist-vela-iso" x="-4" y="32" width="8" height="40" />
        </g>
      ))}
      {/* camisas dos cilindros e cárter em corte */}
      {lados.map((l) => (
        <rect key={`cam-${l.id}`} x={l.x - 47} y="79" width="94" height="226" fill="url(#pist-camisa)" />
      ))}
      <path className="pist-carter" d="M40 305h280l-8 124a10 10 0 0 1-10 9H58a10 10 0 0 1-10-9z" />

      {/* combustão no alto de cada cilindro */}
      {lados.map((l) => (
        <rect
          key={`br-${l.id}`}
          data-brilho={l.id}
          x={l.x - 47}
          y="79"
          width="94"
          height="44"
          fill={`url(#pist-brilho-${l.id})`}
          style={{ opacity: l.p.brilho }}
        />
      ))}

      {/* virabrequim */}
      <rect className="pist-eixo" x="52" y="373" width="256" height="14" rx="7" />
      {lados.map((l) => (
        <g key={`man-${l.id}`} data-manivela={l.id} style={{ transform: l.p.manivela }}>
          <path className="pist-contrapeso" d="M-46 8a46 46 0 0 0 92 0l-16-6h-60z" />
          <path className="pist-braco" d="M-14 0a14 14 0 0 0 28 0l-2-55h-24z" />
          <circle className="pist-moente" cx="0" cy={-GEO.r} r="12" />
          <circle className="pist-munhao" r="9" />
        </g>
      ))}

      {/* bielas */}
      {lados.map((l) => (
        <g key={`bie-${l.id}`} data-biela={l.id} style={{ transform: l.p.biela }}>
          <path d={`M-9 8 L-13 ${GEO.L - 18} L13 ${GEO.L - 18} L9 8z`} fill="url(#pist-biela)" />
          <circle cx="0" cy="0" r="14" fill="url(#pist-biela)" />
          <circle cx="0" cy={GEO.L} r="21" fill="url(#pist-biela)" />
          <circle className="pist-furo" cx="0" cy={GEO.L} r="12" />
          <rect className="pist-capa" x="-24" y={GEO.L + 4} width="48" height="6" rx="2" />
        </g>
      ))}

      {/* pistões */}
      {lados.map((l) => (
        <g key={`pis-${l.id}`} data-pistao={l.id} style={{ transform: l.p.pistao }}>
          <path d="M-42 -40a5 5 0 0 1 5-5h74a5 5 0 0 1 5 5v62l-4 4h-76l-4-4z" fill="url(#pist-metal)" />
          <rect x="-42" y="-45" width="84" height="7" rx="3" fill={l.cor} />
          <path className="pist-anel" d="M-42 -31h84M-42 -25h84M-42 -19h84" />
          <circle className="pist-pino" r="10" />
          <circle cx="0" cy="0" r="4" fill="#5f6872" />
        </g>
      ))}

      {/* bordas das camisas por cima do pistão */}
      {lados.map((l) => (
        <path key={`bor-${l.id}`} className="pist-borda" d={`M${l.x - 47} 79v226M${l.x + 47} 79v226`} />
      ))}
    </svg>
  );
}
