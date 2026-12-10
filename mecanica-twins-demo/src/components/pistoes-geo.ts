/**
 * Geometria do par de pistões (unidades do viewBox 0 0 360 470).
 * Usada pelo SVG no servidor (pose inicial) e pelo Movimento no navegador (rolagem).
 * Biela e manivela de verdade: o pistão B anda meia volta atrás do A, então um sobe enquanto o outro desce.
 */
export const GEO = {
  xA: 110,
  xB: 250,
  /** centro do virabrequim */
  yC: 380,
  /** raio da manivela (curso = 2r) */
  r: 55,
  /** comprimento da biela */
  L: 170,
};

export type Pose = {
  pistao: string;
  biela: string;
  manivela: string;
  /** brilho da combustão no alto do cilindro (0..1) */
  brilho: number;
};

/** Pose de um pistão com a manivela no ângulo `teta` (rad; 0 = ponto morto superior). */
export function pose(x: number, teta: number): Pose {
  const { yC, r, L } = GEO;
  const s = Math.sin(teta);
  const c = Math.cos(teta);
  const yPino = yC - (r * c + Math.sqrt(L * L - r * r * s * s));
  const phi = (Math.asin((r * s) / L) * 180) / Math.PI;
  const graus = ((teta * 180) / Math.PI) % 360;
  return {
    pistao: `translate(${x}px, ${yPino.toFixed(2)}px)`,
    biela: `translate(${x}px, ${yPino.toFixed(2)}px) rotate(${(-phi).toFixed(2)}deg)`,
    manivela: `translate(${x}px, ${yC}px) rotate(${graus.toFixed(2)}deg)`,
    brilho: Math.pow(Math.max(0, c), 10),
  };
}
