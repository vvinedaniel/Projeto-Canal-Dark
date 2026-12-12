import type { CSSProperties } from "react";
import Image from "next/image";
import { fotos } from "@/content/fotos";
import { grupo } from "@/config/negocio";

/** Bloco menor: os cuidados de bem-estar, como pedras sobrepostas. */
export function BemEstar() {
  const g = grupo("bem-estar");
  const f = fotos.bemEstar;
  return (
    <section className="secao bem-estar" id="bem-estar" aria-labelledby="bem-estar-titulo">
      <div className="bem-cabeca">
        <p className="sobretitulo">Além do protocolo</p>
        <h2 id="bem-estar-titulo" className="bem-titulo" data-revela="">
          Cuidados e <em className="inteiro">bem-estar</em>
        </h2>
        <p className="bem-intro" data-revela="">
          Também no consultório, para quando o cuidado é uma pausa.
        </p>
      </div>
      <ul className="pedras" data-revela="">
        {g.itens.map((s, i) => (
          <li key={s.id} className="pedra" style={{ "--i": i } as CSSProperties}>
            <span className="pedra-forma" aria-hidden="true" />
            <span className="pedra-nome">{s.nome}</span>
          </li>
        ))}
      </ul>
      {f && (
        <div className="bem-foto" data-revela="">
          <Image src={f.src} alt={f.alt} fill sizes="(min-width: 960px) 30vw, 90vw" style={{ objectFit: "cover" }} />
        </div>
      )}
    </section>
  );
}
