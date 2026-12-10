import { glifos } from "./glifos";

/**
 * Posição de cada dígito em dois arranjos:
 *  - linha: 1 4 2 6 numa fileira (telas largas)
 *  - grade: 14 em cima, 26 embaixo (celular), centralizados
 * Unidades da fonte (1000/em). A linha de base de cada fileira fica em y = 648.
 */

export type D = "1" | "4" | "2" | "6";
export const ORDEM: D[] = ["1", "4", "2", "6"];

const VAO = 60; // espaço entre dígitos
const ENTRE_LINHAS = 70;
const BASE = 648;
const ALTURA_LINHA = 648;

type Pos = { x: number; y: number };
type Arranjo = { W: number; H: number; pos: Record<D, Pos> };

function montarLinha(): Arranjo {
  const pos = {} as Record<D, Pos>;
  let x = 0;
  for (const d of ORDEM) {
    pos[d] = { x, y: BASE + glifos[d].topo };
    x += glifos[d].w + VAO;
  }
  return { W: x - VAO, H: ALTURA_LINHA, pos };
}

function montarGrade(): Arranjo {
  const pos = {} as Record<D, Pos>;
  const fileiras: D[][] = [
    ["1", "4"],
    ["2", "6"],
  ];
  const larguras = fileiras.map((f) => f.reduce((s, d) => s + glifos[d].w, 0) + VAO * (f.length - 1));
  const W = Math.max(...larguras);
  fileiras.forEach((f, i) => {
    let x = (W - larguras[i]) / 2;
    const y0 = i * (ALTURA_LINHA + ENTRE_LINHAS);
    for (const d of f) {
      pos[d] = { x, y: y0 + BASE + glifos[d].topo };
      x += glifos[d].w + VAO;
    }
  });
  return { W, H: ALTURA_LINHA * 2 + ENTRE_LINHAS, pos };
}

export const linha = montarLinha();
export const grade = montarGrade();

const pct = (v: number, t: number) => `${((v / t) * 100).toFixed(4)}%`;

/** Variáveis CSS de posição/tamanho de um dígito nos dois arranjos. */
export function varsDigito(d: D): Record<string, string> {
  const g = glifos[d];
  return {
    "--lx": pct(linha.pos[d].x, linha.W),
    "--ly": pct(linha.pos[d].y, linha.H),
    "--lw": pct(g.w, linha.W),
    "--lh": pct(g.h, linha.H),
    "--gx": pct(grade.pos[d].x, grade.W),
    "--gy": pct(grade.pos[d].y, grade.H),
    "--gw": pct(g.w, grade.W),
    "--gh": pct(g.h, grade.H),
  };
}

/** Máscara do glifo como data URI (para mask-image). */
export function mascara(d: D): string {
  const g = glifos[d];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g.w} ${g.h}" preserveAspectRatio="none"><path d="${g.d}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
