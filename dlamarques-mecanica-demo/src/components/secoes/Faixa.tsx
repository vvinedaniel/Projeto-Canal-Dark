import { negocio } from "@/config/negocio";
import { Icone } from "../Icones";

/**
 * Faixa laranja que corre com os serviços (os mesmos da seção Serviços).
 * A primeira lista é a que vale para leitores de tela; as cópias só completam a volta.
 * Com movimento reduzido, fica parada e quebra em linhas.
 */
export function Faixa() {
  const itens = negocio.servicos.map((s) => s.titulo);
  const lista = (copia: boolean, k: number) => (
    <ul key={k} className={`faixa-lista ${copia ? "faixa-copia" : ""}`} aria-hidden={copia || undefined}>
      {itens.map((item) => (
        <li key={item}>
          <Icone nome="porca" className="faixa-porca" />
          {item}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="faixa" aria-label="Serviços da oficina" role="region">
      <div className="faixa-trilho">{[0, 1, 2, 3].map((k) => lista(k > 0, k))}</div>
    </div>
  );
}
