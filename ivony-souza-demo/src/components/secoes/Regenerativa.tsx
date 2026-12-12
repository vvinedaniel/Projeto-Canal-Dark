import { Titulo } from "@/components/Titulo";

const ETAPAS = [
  {
    nome: "Avaliação",
    texto:
      "Uma conversa sem pressa e um olhar atento à sua pele, à sua rotina e ao que você deseja. Nenhum protocolo é indicado antes dela.",
  },
  {
    nome: "Protocolo",
    texto: "O plano feito para você: os tratamentos e as tecnologias indicados na avaliação, na ordem e no ritmo da sua pele.",
  },
  {
    nome: "Manutenção",
    texto: "Retornos combinados para acompanhar a pele e manter o cuidado ao longo do tempo.",
  },
];

/* Faixas da rolagem (cover %, do bloco .plano): o ponto de cada etapa acende e a linha desce até
   o próximo. Os mesmos números estão no CSS (animation-range) e valem para o plano B (Rolagem.tsx). */
const FAIXAS = [
  { ponto: "8 12", linha: "12 34" },
  { ponto: "34 38", linha: "38 58" },
  { ponto: "58 62", linha: null },
];

/** O que é estética regenerativa, em linguagem de cliente, e a linha do plano em 3 etapas. */
export function Regenerativa() {
  return (
    <section className="secao regenerativa" id="regenerativa" aria-labelledby="regenerativa-titulo">
      <div className="regen-texto">
        <p className="sobretitulo">O que é estética regenerativa</p>
        <Titulo
          id="regenerativa-titulo"
          linhas={[
            "Cuidar da pele",
            <>
              <em>em camadas</em>,
            </>,
            "no tempo dela.",
          ]}
        />
        <div className="regen-corpo" data-revela="">
          <p className="regen-abre">
            É um jeito de rejuvenescer sem pressa e sem exageros: em vez de uma mudança de uma vez, um cuidado
            planejado, em que cada etapa prepara a seguinte.
          </p>
          <p>
            O resultado é construído em camadas, no tempo da pele e respeitando os seus traços. E tudo começa do
            mesmo jeito: com uma avaliação.
          </p>
        </div>
      </div>

      <div className="plano" data-linha-tempo="">
        <p className="plano-rotulo">
          O plano, em três etapas
        </p>
        <ol className="plano-etapas">
          {ETAPAS.map((e, i) => (
            <li key={e.nome} className="plano-etapa">
              <span className="plano-ponto" data-faixa={FAIXAS[i].ponto} aria-hidden="true" />
              {FAIXAS[i].linha && <span className="plano-seg" data-faixa={FAIXAS[i].linha} aria-hidden="true" />}
              <div className="plano-corpo" data-revela="">
                <span className="plano-numero" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{e.nome}</h3>
                <p>{e.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
