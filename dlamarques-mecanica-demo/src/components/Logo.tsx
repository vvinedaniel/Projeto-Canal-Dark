import { logo } from "@/content/logo";

/**
 * Logo da oficina redesenhado em vetor a partir da imagem enviada
 * (nome e fio na cor do texto, "MECÂNICA AUTOMOTIVA" em laranja com a sombra do original).
 */
export function Logo({ className, titulo = true }: { className?: string; titulo?: boolean }) {
  const [x, y, w, h] = logo.fio;
  return (
    <svg
      viewBox={logo.vb.join(" ")}
      className={className}
      role={titulo ? "img" : undefined}
      aria-label={titulo ? "D’Lamarques Mecânica Automotiva" : undefined}
      aria-hidden={titulo ? undefined : true}
    >
      <path d={logo.nome} fill="currentColor" />
      <rect x={x} y={y} width={w} height={h} fill="currentColor" />
      <path d={logo.sub} fill="#7a3b17" transform="translate(2.5 3)" />
      <path d={logo.sub} fill="#f08a4b" />
    </svg>
  );
}
