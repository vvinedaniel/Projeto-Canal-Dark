import type { CSSProperties, ReactNode } from "react";
import type { IconeServico as Tipo } from "@/content/textos";

/**
 * Ícones em linha desenhados à mão (viewBox 48×48).
 * Cada traço é um <g> próprio: na entrada da tela eles aparecem em sequência
 * (opacidade + escala), e o ícone "se completa" sem animar nada além de
 * transform e opacity. Ver .icone-traco em globals.css.
 */

const tracos: Record<Tipo, ReactNode[]> = {
  revisao: [
    <rect key="a" x="11" y="8" width="26" height="34" rx="3" />,
    <path key="b" d="M19 8v-2.5h10V8" />,
    <path key="c" d="M17 19l2.5 2.5L24 17" />,
    <path key="d" d="M27 19.5h5" />,
    <path key="e" d="M17 28l2.5 2.5L24 26" />,
    <path key="f" d="M27 28.5h5" />,
    <path key="g" d="M17 36.5h15" />,
  ],
  oleo: [
    <path key="a" d="M24 7c-5 7.5-10 13.5-10 20a10 10 0 0 0 20 0c0-6.5-5-12.5-10-20z" />,
    <path key="b" d="M19.5 28.5a5 5 0 0 0 4.5 4.5" />,
    <path key="c" d="M8 42h32" />,
    <path key="d" d="M11 42v-3" />,
    <path key="e" d="M37 42v-3" />,
  ],
  correia: [
    <circle key="a" cx="15" cy="31" r="8" />,
    <circle key="b" cx="34" cy="15" r="9" />,
    <path key="c" d="M9.5 25.2L28.2 8.1" />,
    <path key="d" d="M20.6 36.7l19.2-16.1" />,
    <circle key="e" cx="15" cy="31" r="2" />,
    <circle key="f" cx="34" cy="15" r="2.2" />,
  ],
  bico: [
    <path key="a" d="M20 5h8v8h-8z" />,
    <path key="b" d="M18 13h12v13l-3 4h-6l-3-4z" />,
    <path key="c" d="M22.5 30v4.5h3V30" />,
    <path key="d" d="M24 37.5v6" />,
    <path key="e" d="M21 37l-4 6" />,
    <path key="f" d="M27 37l4 6" />,
  ],
  cabecote: [
    <rect key="a" x="5" y="14" width="38" height="20" rx="4" />,
    <circle key="b" cx="13" cy="24" r="4.2" />,
    <circle key="c" cx="24" cy="24" r="4.2" />,
    <circle key="d" cx="35" cy="24" r="4.2" />,
    <path key="e" d="M9 17.5h.01M39 17.5h.01M9 30.5h.01M39 30.5h.01" />,
  ],
  freio: [
    <circle key="a" cx="22" cy="26" r="15" />,
    <circle key="b" cx="22" cy="26" r="5" />,
    <path key="c" d="M22 15v.01M30 19v.01M33 26v.01M14 19v.01M11 26v.01M14 33v.01M22 37v.01M30 33v.01" />,
    <path key="d" d="M31 8.5c5 1.5 8.5 5 10 10l-5.5 2.5c-1-3.4-3.4-5.8-7-7z" />,
  ],
};

export function IconeServico({ tipo, className }: { tipo: Tipo; className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {tracos[tipo].map((t, i) => (
        <g key={i} className="icone-traco" style={{ "--i": i } as CSSProperties}>
          {t}
        </g>
      ))}
    </svg>
  );
}
