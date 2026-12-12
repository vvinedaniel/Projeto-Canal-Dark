import { negocio } from "@/config/negocio";

const ITENS = [
  { href: "#regenerativa", nome: "Estética regenerativa" },
  { href: "#tratamentos", nome: "Tratamentos" },
  { href: "#sobre", nome: "Sobre" },
  { href: "#consultorio", nome: "Consultório" },
];

/** Cabeçalho sobre o topo (não fica preso na tela: quem acompanha a rolagem é o botão de agendar). */
export function Cabecalho() {
  return (
    <header className="cabecalho">
      <a href="#inicio" className="marca" aria-label={`${negocio.nome}, início`}>
        <span className="marca-nome">Ivony Souza</span>
        <span className="marca-area">{negocio.especialidade}</span>
      </a>
      <nav aria-label="Seções" className="cabecalho-nav">
        <ul>
          {ITENS.map((i) => (
            <li key={i.href}>
              <a href={i.href}>{i.nome}</a>
            </li>
          ))}
        </ul>
      </nav>
      <a href="#agenda" className="cabecalho-agendar">
        Agendar horário
      </a>
    </header>
  );
}
