import { negocio } from "@/config/negocio";

/** Aviso discreto: sobrancelhas chegam em breve (sem nome nem serviços até a confirmação). */
export function EmBreve() {
  const p = negocio.profissionais.find((x) => x.emBreve);
  if (!p) return null;
  return (
    <section className="em-breve" aria-labelledby="em-breve-titulo">
      <p className="em-breve-selo">Em breve</p>
      <h2 id="em-breve-titulo" className="em-breve-titulo">
        {p.area}
      </h2>
      <p className="em-breve-texto">Os horários vão aparecer na agenda, ao lado dos da Dra. Ivony.</p>
    </section>
  );
}
