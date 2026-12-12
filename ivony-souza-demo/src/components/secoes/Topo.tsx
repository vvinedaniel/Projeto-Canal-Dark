import Image from "next/image";
import { fotos } from "@/content/fotos";
import { linkWhatsApp, negocio } from "@/config/negocio";

/**
 * Topo em tela cheia: o retrato da Dra. Ivony coberto por três véus translúcidos que se afastam
 * conforme a página rola, revelando o título, a frase e o botão de agendar.
 * Os véus andam só com transform/opacity (animação presa à rolagem; plano B em Rolagem.tsx).
 */
export function Topo() {
  const r = fotos.retrato;
  return (
    <section className="topo" id="inicio" aria-labelledby="topo-titulo">
      <div className="topo-palco">
        <div className="topo-retrato" data-faixa="topo">
          {r ? (
            <Image
              src={r.src}
              alt={r.alt}
              fill
              priority
              sizes="100vw"
              style={{ objectFit: "cover", objectPosition: r.posicao ?? "50% 25%" }}
            />
          ) : (
            <div className="retrato-espera" aria-hidden="true">
              <span className="espera-luz" />
              <span className="espera-luz espera-luz-2" />
            </div>
          )}
        </div>
        <div className="topo-sombra" aria-hidden="true" />

        <div className="veu veu-1" data-faixa="topo" aria-hidden="true" />
        <div className="veu veu-2" data-faixa="topo" aria-hidden="true" />

        <div className="topo-conteudo">
          <p className="topo-assinatura">
            {negocio.nome}
            <span aria-hidden="true"> · </span>
            <span>{negocio.cidade}</span>
          </p>
          <h1 id="topo-titulo" className="topo-titulo">
            <span className="linha">
              <span>Estética</span>
            </span>
            <span className="linha">
              <span>
                <em>regenerativa</em>
              </span>
            </span>
          </h1>
          <p className="topo-frase">{negocio.frase}.</p>
          <div className="topo-acoes">
            <a href="#agenda" className="botao botao-claro">
              Agendar horário
            </a>
            <a href={linkWhatsApp()} className="link-fino" target="_blank" rel="noopener noreferrer">
              Chamar no WhatsApp
            </a>
          </div>
          <p className="topo-nota">Atendimento somente com hora marcada</p>
        </div>

        <div className="veu veu-3" data-faixa="topo" aria-hidden="true" />
        <span className="topo-dica" data-faixa="topo" aria-hidden="true">
          role
        </span>
      </div>
    </section>
  );
}
