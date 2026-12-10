import { negocio } from "@/config/negocio";
import { ORDEM, grade, linha } from "./hero/arranjo";
import { glifos } from "./hero/glifos";
import { CtaButton } from "./CtaButton";

/** O número 1426 em vetor, no mesmo arranjo do topo (fileira ou 2×2). */
export function MarcaNumero({ arranjo, className }: { arranjo: "linha" | "grade"; className?: string }) {
  const a = arranjo === "linha" ? linha : grade;
  return (
    <svg viewBox={`0 0 ${a.W} ${a.H}`} className={className} fill="currentColor" aria-hidden="true" focusable="false">
      {ORDEM.map((d) => (
        <path key={d} d={glifos[d].d} transform={`translate(${a.pos[d].x} ${a.pos[d].y})`} />
      ))}
    </svg>
  );
}

const links = [
  { href: "#servicos", rotulo: "Serviços" },
  { href: "#mito-ou-verdade", rotulo: "Mito ou verdade" },
  { href: "#avaliacoes", rotulo: "Avaliações" },
  { href: "#onde-fica", rotulo: "Onde fica" },
];

export function Cabecalho() {
  return (
    <header className="cabecalho">
      <div className="cabecalho__fundo" aria-hidden="true" />
      <div className="cabecalho__barra">
        <a href="#topo" className="cabecalho__marca" aria-label={`${negocio.nome}, voltar ao topo`}>
          <span className="marca marca--grade" data-marca>
            <MarcaNumero arranjo="grade" />
          </span>
          <span className="marca marca--linha" data-marca>
            <MarcaNumero arranjo="linha" />
          </span>
          <span className="cabecalho__nome" aria-hidden="true">
            Oficina
            <br />
            Mecânica
          </span>
        </a>
        <nav className="cabecalho__nav" aria-label="Seções">
          {links.map((l) => (
            <a key={l.href} href={l.href}>
              {l.rotulo}
            </a>
          ))}
        </nav>
        <CtaButton variante="compacto" className="cabecalho__cta" />
      </div>
    </header>
  );
}
