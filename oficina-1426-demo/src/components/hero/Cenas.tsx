import type { CSSProperties, ReactNode } from "react";
import { glifos } from "./glifos";

/**
 * Ilustrações próprias (traço técnico) que vivem dentro de cada dígito.
 * Cada cena é um conjunto de camadas SVG do tamanho da caixa do glifo:
 * as peças que se movem ficam em camadas próprias e giram/deslizam só com
 * transform (compositor), sem repintar o desenho.
 *
 *   1 → pistão, biela e virabrequim     4 → correia dentada (comando gira na metade)
 *   2 → bico injetor pulverizando       6 → disco de freio e pinça
 *
 * Coordenadas nas unidades dos glifos da Black Ops One (ver glifos.ts).
 */

type Digito = "1" | "4" | "2" | "6";

function Camada({ d, className, style, children }: { d: Digito; className?: string; style?: CSSProperties; children: ReactNode }) {
  const g = glifos[d];
  return (
    <svg className={`cena__camada ${className ?? ""}`} style={style} viewBox={`0 0 ${g.w} ${g.h}`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

/** Hachura de "corte" de desenho técnico, limitada a um retângulo. */
function Hachura({ id, x, y, w, h, passo = 24 }: { id: string; x: number; y: number; w: number; h: number; passo?: number }) {
  const linhas: ReactNode[] = [];
  for (let i = -h; i < w; i += passo) {
    linhas.push(<line key={i} x1={x + i} y1={y + h} x2={x + i + h} y2={y} />);
  }
  return (
    <g className="c-hachura">
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{linhas}</g>
    </g>
  );
}

function dentes(cx: number, cy: number, r: number, n: number, alt: number) {
  const out: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push(
      <line
        key={i}
        x1={(cx + Math.cos(a) * r).toFixed(1)}
        y1={(cy + Math.sin(a) * r).toFixed(1)}
        x2={(cx + Math.cos(a) * (r + alt)).toFixed(1)}
        y2={(cy + Math.sin(a) * (r + alt)).toFixed(1)}
      />,
    );
  }
  return out;
}

function furosEmAnel(cx: number, cy: number, raio: number, n: number, r: number, giro = 0) {
  const out: ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = giro + (i / n) * Math.PI * 2;
    out.push(<circle key={i} cx={(cx + Math.cos(a) * raio).toFixed(1)} cy={(cy + Math.sin(a) * raio).toFixed(1)} r={r} />);
  }
  return out;
}

/* ───────────────────────── 1: pistão ─────────────────────────
   Haste do 1: x 108–324, y 0–489. Base: y 519–648.
   Virabrequim em (216, 583), manivela de 40; biela de 393; pino do pistão em (216, 150) no PMS. */
function CenaUm() {
  return (
    <>
      <Camada d="1" className="cena__fixa">
        <Hachura id="h1-base-e" x={0} y={519} w={140} h={129} />
        <Hachura id="h1-base-d" x={292} y={519} w={140} h={129} />
        <Hachura id="h1-bandeira" x={0} y={60} w={108} h={70} passo={18} />
        <g className="c-linha c-fina">
          <path d="M118 16V470M314 16V470" />
        </g>
        <g className="c-linha">
          <path d="M150 640a70 70 0 0 1 132 0" className="c-fina" />
        </g>
      </Camada>
      <Camada d="1" className="cena__peca peca--biela">
        <g className="c-linha">
          <path className="c-sombra" d="M198 172L186 520h60L234 172z" />
          <path d="M198 172L186 520M234 172L246 520" />
          <circle cx="216" cy="150" r="28" />
          <circle cx="216" cy="543" r="38" className="c-sombra" />
          <circle cx="216" cy="543" r="38" />
          <circle cx="216" cy="543" r="19" />
        </g>
      </Camada>
      <Camada d="1" className="cena__peca peca--pistao">
        <g className="c-linha">
          <path className="c-sombra" d="M126 212V62q0-24 24-24h132q24 0 24 24v150z" />
          <path d="M126 212V62q0-24 24-24h132q24 0 24 24v150z" />
          <path className="c-fina" d="M126 64h180M126 80h180M126 96h180" />
          <circle cx="216" cy="150" r="18" />
          <path className="c-fina" d="M146 212v-40M286 212v-40" />
          <path className="c-luz" d="M146 54q10-8 30-8" />
        </g>
      </Camada>
      <Camada d="1" className="cena__peca peca--manivela">
        <g className="c-linha">
          <circle cx="216" cy="583" r="60" className="c-sombra" />
          <path d="M160 608a60 60 0 0 0 112 0" />
          <circle cx="216" cy="543" r="20" />
          <circle cx="216" cy="583" r="14" />
          <path className="c-luz" d="M170 566q10-24 34-30" />
        </g>
      </Camada>
    </>
  );
}

/* ─────────────────────── 4: correia dentada ───────────────────────
   Haste do 4: x 366–573. Polia do comando (maior) em (470, 150), do virabrequim (menor) em (470, 500):
   relação 2:1, como no motor de verdade. */
function CenaQuatro() {
  const correia = "M370.9 163.1A100 100 0 1 1 569.1 163.1L523.5 507.1A54 54 0 0 1 416.5 507.1Z";
  return (
    <>
      <Camada d="4" className="cena__fixa">
        <Hachura id="h4-barra" x={60} y={431} w={272} h={127} />
        <Hachura id="h4-diagonal" x={140} y={150} w={192} h={150} passo={26} />
        <Hachura id="h4-ponta" x={573} y={431} w={74} h={127} />
        <path d={correia} className="c-correia" />
        <path d={correia} className="c-correia-dentes" />
        {/* ponteiro fixo da marca de sincronismo */}
        <path className="c-marca" d="M470 46l-12-22h24z" />
      </Camada>
      <Camada d="4" className="cena__peca peca--comando">
        <g className="c-linha">
          <circle cx="470" cy="150" r="90" className="c-sombra" />
          <circle cx="470" cy="150" r="90" />
          <g className="c-fina">{dentes(470, 150, 90, 32, 8)}</g>
          <circle cx="470" cy="150" r="24" />
          <g className="c-furo">{furosEmAnel(470, 150, 56, 4, 13, Math.PI / 4)}</g>
          <path className="c-marca" d="M470 66l-9 16h18z" />
        </g>
      </Camada>
      <Camada d="4" className="cena__peca peca--virabrequim">
        <g className="c-linha">
          <circle cx="470" cy="500" r="45" className="c-sombra" />
          <circle cx="470" cy="500" r="45" />
          <g className="c-fina">{dentes(470, 500, 45, 16, 7)}</g>
          <circle cx="470" cy="500" r="13" />
          <path className="c-marca" d="M470 460l-7 13h14z" />
        </g>
      </Camada>
    </>
  );
}

/* ─────────────────────── 2: bico injetor ───────────────────────
   Bloco direito do 2: x 394–609, y 0–290. Bico inclinado 21°, ponta em (440, 330);
   o jato atravessa a faixa do meio e chega à barra de baixo. */
const EIXO = { x: -0.358, y: 0.934 };
const PONTA = { x: 440.4, y: 329.7 };

function gotas(semente: number) {
  const out: ReactNode[] = [];
  let s = semente;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  for (let i = 0; i < 40; i++) {
    const t = 24 + rnd() * 320;
    const larg = t * 0.3;
    const o = (rnd() * 2 - 1) * larg;
    const x = PONTA.x + EIXO.x * t - EIXO.y * o;
    const y = PONTA.y + EIXO.y * t + EIXO.x * o;
    out.push(<circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={(3.5 + rnd() * 6).toFixed(1)} />);
  }
  return out;
}

function CenaDois() {
  return (
    <>
      <Camada d="2" className="cena__fixa">
        <Hachura id="h2-perna" x={0} y={430} w={216} h={218} />
        {/* galeria de combustível atravessando o topo do 2 */}
        <g className="c-linha">
          <rect x="10" y="36" width="590" height="50" rx="18" className="c-sombra" />
          <rect x="10" y="36" width="590" height="50" rx="18" />
          <path className="c-fina" d="M28 61h560" />
        </g>
        {/* bico: desenhado em pé e girado 21° em torno do topo (540, 70) */}
        <g className="c-linha" transform="translate(540 70) rotate(21)">
          <rect x="-46" y="0" width="92" height="58" rx="9" className="c-sombra" />
          <rect x="-46" y="0" width="92" height="58" rx="9" />
          <path className="c-fina" d="M-30 14h60" />
          <path d="M-38 64h76" />
          <rect x="-34" y="70" width="68" height="128" rx="8" />
          <path d="M-38 204h76" />
          <path className="c-sombra" d="M-18 210h36l-10 68h-16z" />
          <path d="M-18 210h36l-10 68h-16z" />
          <path className="c-luz" d="M-22 84v100" />
        </g>
        {/* contorno do cone do jato */}
        <path className="c-linha c-fina c-tracejada" d="M440 330L423 659M440 330L233 586" />
      </Camada>
      <Camada d="2" className="cena__peca peca--jato-a">
        <g className="c-gotas">{gotas(7)}</g>
      </Camada>
      <Camada d="2" className="cena__peca peca--jato-b">
        <g className="c-gotas">{gotas(19)}</g>
      </Camada>
    </>
  );
}

/* ─────────────────────── 6: disco de freio ───────────────────────
   Disco centrado no miolo do 6, (317, 443), raio 285; pinça no alto à direita. */
function CenaSeis() {
  const cx = 317;
  const cy = 443;
  const p = (r: number, ang: number) => `${(cx + Math.cos(ang) * r).toFixed(1)} ${(cy + Math.sin(ang) * r).toFixed(1)}`;
  return (
    <>
      <Camada d="6" className="cena__fixa">
        <Hachura id="h6-haste" x={0} y={130} w={216} h={140} />
        <path className="c-linha c-mangueira" d="M560 262C610 210 570 150 530 112S470 30 500 -12" />
      </Camada>
      <Camada d="6" className="cena__peca peca--disco">
        <g className="c-linha">
          <circle cx={cx} cy={cy} r="285" className="c-sombra" />
          <circle cx={cx} cy={cy} r="285" />
          <circle cx={cx} cy={cy} r="165" />
          <g className="c-furo">
            {furosEmAnel(cx, cy, 200, 16, 11)}
            {furosEmAnel(cx, cy, 246, 16, 11, Math.PI / 16)}
          </g>
          <g className="c-fina">
            {Array.from({ length: 8 }, (_, i) => {
              const a = (i / 8) * Math.PI * 2 + 0.2;
              return <path key={i} d={`M${p(172, a)}Q${p(222, a + 0.22)} ${p(276, a + 0.34)}`} />;
            })}
          </g>
          <circle cx={cx} cy={cy} r="118" className="c-sombra" />
          <circle cx={cx} cy={cy} r="118" />
          <g className="c-furo">{furosEmAnel(cx, cy, 78, 5, 15, -Math.PI / 2)}</g>
          <circle cx={cx} cy={cy} r="40" />
          <path className="c-luz" d="M110 360q46-110 150-150" />
        </g>
      </Camada>
      <Camada d="6" className="cena__fixa">
        <g className="c-linha" transform={`translate(${cx} ${cy}) rotate(-32)`}>
          <path className="c-pinca" d="M226-90h70q26 0 26 26v128q0 26-26 26h-70q14-90 0-180z" />
          <path className="c-fina" d="M250-80q12 80 0 160" />
          <circle cx="292" cy="-54" r="12" />
          <circle cx="292" cy="54" r="12" />
        </g>
      </Camada>
    </>
  );
}

export function Cena({ digito }: { digito: Digito }) {
  switch (digito) {
    case "1":
      return <CenaUm />;
    case "4":
      return <CenaQuatro />;
    case "2":
      return <CenaDois />;
    case "6":
      return <CenaSeis />;
  }
}
