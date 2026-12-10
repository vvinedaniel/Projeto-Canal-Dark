import { Cabecalho, MarcaNumero } from "@/components/Cabecalho";
import { CtaButton } from "@/components/CtaButton";
import { MitoOuVerdade } from "@/components/MitoOuVerdade";
import { Revelar } from "@/components/Revelar";
import { Servicos } from "@/components/Servicos";
import { Videos } from "@/components/Videos";
import { NumeroGigante } from "@/components/hero/NumeroGigante";
import { cta, negocio } from "@/config/negocio";
import { checklistViagem, passos, pilares } from "@/content/textos";

function IconeRede({ rede }: { rede: "instagram" | "tiktok" | "youtube" }) {
  if (rede === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M16.6 3c.4 2.2 1.8 3.7 4 4v3.1a7.3 7.3 0 0 1-4-1.3v6.6a6.1 6.1 0 1 1-6.1-6.1h.6v3.2a3 3 0 1 0 2.4 2.9V3z" />
      </svg>
    );
  }
  if (rede === "youtube") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8c1.6.4 7.8.4 7.8.4s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Redes({ className = "" }: { className?: string }) {
  const { instagram, tiktok, youtube } = negocio.redes;
  return (
    <ul className={`redes ${className}`} role="list">
      <li>
        <a href={instagram.url} target="_blank" rel="noopener noreferrer" className="rede">
          <IconeRede rede="instagram" />
          <span>
            <small>Instagram</small>@{instagram.usuario}
          </span>
        </a>
      </li>
      <li>
        <a href={tiktok.url} target="_blank" rel="noopener noreferrer" className="rede">
          <IconeRede rede="tiktok" />
          <span>
            <small>TikTok</small>@{tiktok.usuario}
          </span>
        </a>
      </li>
      {youtube && (
        <li>
          <a href={youtube.url} target="_blank" rel="noopener noreferrer" className="rede">
            <IconeRede rede="youtube" />
            <span>
              <small>YouTube</small>@{youtube.usuario}
            </span>
          </a>
        </li>
      )}
    </ul>
  );
}

export default function Pagina() {
  const c = cta();
  const { contato } = negocio;
  const temDadosDeContato = Boolean(contato.endereco || contato.horario);
  const canal = c.canal === "whatsapp" ? "pelo WhatsApp" : "por mensagem direta no Instagram";

  return (
    <>
      <a href="#conteudo" className="pular">
        Pular para o conteúdo
      </a>
      <Cabecalho />

      <main id="conteudo">
        {/* ───────────── Topo ───────────── */}
        <section className="topo" id="topo" aria-labelledby="titulo-topo">
          <div className="topo__portao" aria-hidden="true">
            <span className="topo__luz" />
          </div>
          <div className="topo__conteudo moldura">
            <p className="topo__selo">
              <span>Oficina mecânica</span>
              <span aria-hidden="true">·</span>
              <span>
                {negocio.cidade} – {negocio.uf}
              </span>
            </p>
            <NumeroGigante />
            <div className="topo__texto">
              <h1 id="titulo-topo" className="topo__titulo">
                <span className="sr-only">{negocio.nome}: </span>A oficina que <em>explica</em>.
              </h1>
              <p className="topo__sub">
                Cuidamos do seu carro com confiança e atenção. E explicamos cada serviço sem enrolação, do jeito que o dono
                mostra nos vídeos toda semana.
              </p>
              <div className="topo__acoes">
                <CtaButton />
                <a href="#mito-ou-verdade" className="link-seta">
                  Mito ou verdade? <span aria-hidden="true">↓</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────── Mito ou verdade ───────────── */}
        <section className="secao secao--bancada" id="mito-ou-verdade" aria-labelledby="titulo-mito">
          <div className="moldura">
            <header className="secao__topo revelar">
              <p className="sobretitulo">Do jeito que aparece nos vídeos</p>
              <h2 id="titulo-mito" className="titulo">
                Mito ou <span className="destaque">verdade?</span>
              </h2>
              <p className="secao__intro">
                Seis dúvidas que todo motorista já ouviu na fila da oficina. Vira a ficha para ver a resposta.
              </p>
            </header>
            <MitoOuVerdade />
            <p className="nota">Respostas gerais. Cada carro tem suas regras: confira sempre o manual do fabricante.</p>
          </div>
        </section>

        {/* ───────────── Serviços ───────────── */}
        <section className="secao secao--servicos" id="servicos" aria-labelledby="titulo-servicos">
          <div className="moldura servicos-grade">
            <header className="secao__topo secao__topo--lateral revelar">
              <p className="sobretitulo">Serviços explicados</p>
              <h2 id="titulo-servicos" className="titulo">
                O que a gente faz <span className="destaque">e por quê.</span>
              </h2>
              <p className="secao__intro">
                Toque em cada serviço para ver o que é, quando fazer e o sinal de alerta. Não achou o seu? Pergunta pra
                gente.
              </p>
            </header>
            <Servicos />
          </div>
        </section>

        {/* ───────────── Por que a 1426 ───────────── */}
        <section className="secao secao--porque" id="por-que" aria-labelledby="titulo-porque">
          <div className="moldura">
            <header className="secao__topo revelar">
              <p className="sobretitulo">Por que a {negocio.numero}</p>
              <h2 id="titulo-porque" className="titulo">
                Palavras que a gente <span className="destaque">leva a sério.</span>
              </h2>
            </header>
            <blockquote className="citacao revelar">
              <p>“{negocio.bio}”</p>
              <footer>Do perfil da {negocio.nome} no Instagram</footer>
            </blockquote>
            <ol className="pilares" role="list">
              {pilares.map((p, i) => (
                <li key={p.palavra} className="pilar revelar" style={{ ["--d" as string]: `${i * 80}ms` }}>
                  <span className="pilar__num" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="pilar__palavra">{p.palavra}</h3>
                  <p className="pilar__texto">{p.texto}</p>
                </li>
              ))}
            </ol>
            <div className="quem-explica revelar">
              <p className="quem-explica__titulo">Quem explica é quem faz.</p>
              <p>
                O dono da {negocio.numero} aparece nos vídeos mostrando, sem mistério, como funciona o seu carro: tipos de
                óleo, correia dentada, bicos injetores, junta do cabeçote, mito ou verdade.
              </p>
            </div>
          </div>
        </section>

        {/* ───────────── Vídeos ───────────── */}
        <section className="secao secao--videos" id="videos" aria-labelledby="titulo-videos">
          <div className="moldura">
            <header className="secao__topo secao__topo--linha revelar">
              <div>
                <p className="sobretitulo">Vídeo novo toda semana</p>
                <h2 id="titulo-videos" className="titulo">
                  Assuntos que o dono <span className="destaque">já explicou.</span>
                </h2>
              </div>
              <p className="secao__intro">Arraste para o lado. Cada cartão abre o perfil onde os vídeos estão.</p>
            </header>
          </div>
          <Videos />
          <div className="moldura">
            <Redes className="revelar" />
          </div>
        </section>

        {/* ───────────── Como agendar ───────────── */}
        <section className="secao secao--agendar" id="como-agendar" aria-labelledby="titulo-agendar">
          <div className="moldura agendar-grade">
            <div>
              <header className="secao__topo revelar">
                <p className="sobretitulo">Como agendar</p>
                <h2 id="titulo-agendar" className="titulo">
                  Três passos, <span className="destaque">sem enrolação.</span>
                </h2>
              </header>
              <ol className="passos" role="list">
                {passos.map((p, i) => (
                  <li key={p.titulo} className="passo revelar" style={{ ["--d" as string]: `${i * 100}ms` }}>
                    <span className="passo__num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="passo__titulo">{p.titulo}</h3>
                      <p>{p.texto}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <CtaButton className="revelar" />
            </div>

            <aside className="viagem revelar" aria-labelledby="titulo-viagem">
              <p className="viagem__selo">Campanha</p>
              <h3 id="titulo-viagem" className="viagem__titulo">Vai pegar a estrada?</h3>
              <p>
                A {negocio.numero} faz campanhas de revisão preventiva antes de viagens. Itens que vale checar antes de sair:
              </p>
              <ul className="viagem__lista" role="list">
                {checklistViagem.map((item) => (
                  <li key={item}>
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M3 8.5l3 3 7-7" />
                    </svg>
                    {item}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </section>

        {/* ───────────── Contato ───────────── */}
        <section className="secao secao--contato" id="contato" aria-labelledby="titulo-contato">
          <div className="moldura contato">
            <div className="contato__marca revelar" aria-hidden="true">
              <MarcaNumero arranjo="grade" />
            </div>
            <div className="contato__texto revelar">
              <p className="sobretitulo">Contato</p>
              <h2 id="titulo-contato" className="titulo">
                Conta pra gente o que o carro <span className="destaque">está fazendo.</span>
              </h2>
              <p className="secao__intro">
                Manda o modelo, o ano e o que você percebeu, {canal}. A conversa começa por aí.
              </p>
              <CtaButton />
              {temDadosDeContato && (
                <dl className="contato__dados">
                  {contato.endereco && (
                    <div>
                      <dt>Endereço</dt>
                      <dd>
                        {contato.mapa ? (
                          <a href={contato.mapa} target="_blank" rel="noopener noreferrer">
                            {contato.endereco}
                          </a>
                        ) : (
                          contato.endereco
                        )}
                      </dd>
                    </div>
                  )}
                  {contato.horario && (
                    <div>
                      <dt>Horário</dt>
                      <dd>
                        {contato.horario.map((h) => (
                          <span key={h} className="contato__linha">
                            {h}
                          </span>
                        ))}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
              <Redes />
            </div>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <div className="moldura rodape__grade">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-1426.svg" alt={negocio.nome} className="rodape__logo" width={2088} height={890} />
          <p className="rodape__local">
            {negocio.nome} · {negocio.cidade} – {negocio.uf}
          </p>
          <p className="rodape__aviso">
            Site demonstrativo, criado como proposta para a {negocio.nome}. Não é o site oficial da oficina. Imagens
            ilustrativas.
          </p>
        </div>
      </footer>
      <Revelar />
    </>
  );
}
