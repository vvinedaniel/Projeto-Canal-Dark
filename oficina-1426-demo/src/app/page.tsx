import { SecaoAvaliacoes, NotaGoogle } from "@/components/Avaliacoes";
import { Cabecalho, MarcaNumero } from "@/components/Cabecalho";
import { CtaButton } from "@/components/CtaButton";
import { MitoOuVerdade } from "@/components/MitoOuVerdade";
import { OndeFica } from "@/components/OndeFica";
import { Revelar } from "@/components/Revelar";
import { Servicos } from "@/components/Servicos";
import { Videos } from "@/components/Videos";
import { NumeroGigante } from "@/components/hero/NumeroGigante";
import { cta, enderecoEmLinha, negocio } from "@/config/negocio";
import { checklistViagem, passos, pilares } from "@/content/textos";

/** Dados estruturados para quando o site for oficial (a demo segue com noindex). */
function DadosEstruturados() {
  const e = negocio.contato.endereco;
  const dados = {
    "@context": "https://schema.org",
    "@type": "AutoRepair",
    name: negocio.nome,
    telephone: negocio.contato.whatsapp ? `+${negocio.contato.whatsapp}` : undefined,
    address: e
      ? {
          "@type": "PostalAddress",
          streetAddress: e.rua,
          addressLocality: e.cidade,
          addressRegion: e.uf,
          addressCountry: "BR",
        }
      : undefined,
    geo: { "@type": "GeoCoordinates", latitude: negocio.google.latitude, longitude: negocio.google.longitude },
    areaServed: e ? `${e.bairro}, ${e.cidade}` : negocio.cidade,
    sameAs: [negocio.redes.instagram.url, negocio.redes.tiktok.url],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, "\\u003c") }} />;
}

export default function Pagina() {
  const e = negocio.contato.endereco;
  const bairro = e?.bairro ?? negocio.cidade;
  const { instagram, tiktok } = negocio.redes;

  return (
    <>
      <DadosEstruturados />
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
              <span>{bairro}</span>
              <span aria-hidden="true" className="topo__selo-cidade">
                ·
              </span>
              <span className="topo__selo-cidade">
                {negocio.cidade} – {negocio.uf}
              </span>
            </p>
            <div className="topo__nota-celular">
              <NotaGoogle />
            </div>
            <NumeroGigante />
            <div className="topo__texto">
              <h1 id="titulo-topo" className="topo__titulo">
                <span className="sr-only">{negocio.nome}, oficina mecânica no {bairro}: </span>A oficina que{" "}
                <em>explica</em>.
              </h1>
              <p className="topo__sub">
                Oficina de confiança no {bairro}, em {negocio.cidade}. A gente explica antes de mexer no seu carro, e o
                serviço tem garantia.
              </p>
              <div className="topo__acoes">
                <CtaButton className="topo__cta" />
                <NotaGoogle />
              </div>
            </div>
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
                Toque em cada serviço para ver o que é, quando fazer e o sinal de alerta. Cada um tem o próprio botão de
                WhatsApp, com a mensagem já escrita.
              </p>
            </header>
            <Servicos />
          </div>
        </section>

        {/* ───────────── Campanha: revisão para viagem ───────────── */}
        <section className="secao secao--viagem" id="viagem" aria-labelledby="titulo-viagem">
          <div className="moldura viagem-grade">
            <div className="revelar">
              <p className="viagem__selo">Campanha de dezembro</p>
              <h2 id="titulo-viagem" className="viagem__titulo">
                Vai viajar em dezembro? <span>Revise antes.</span>
              </h2>
              <p className="viagem__texto">
                Antes de pegar a estrada, a {negocio.numero} confere os itens que mais dão problema longe de casa. Chama no
                WhatsApp e agenda a revisão antes da viagem.
              </p>
              <CtaButton variante="escuro" mensagem={negocio.mensagens.viagem} />
            </div>
            <div className="viagem__ficha revelar" aria-label="Itens da revisão antes de viajar">
              <p className="viagem__ficha-titulo">Checklist antes da estrada</p>
              <ul className="viagem__lista" role="list">
                {checklistViagem.map((item, i) => (
                  <li key={item} style={{ ["--i" as string]: i }}>
                    <span className="viagem__caixa" aria-hidden="true">
                      <svg viewBox="0 0 16 16">
                        <path d="M3 8.5l3 3 7-7" />
                      </svg>
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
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
            <p className="nota-rodape">Respostas gerais. Cada carro tem suas regras: confira sempre o manual do fabricante.</p>
          </div>
        </section>

        {/* ───────────── Avaliações do Google ───────────── */}
        <SecaoAvaliacoes />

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
          </div>
        </section>

        {/* ───────────── Como agendar ───────────── */}
        <section className="secao secao--agendar" id="como-agendar" aria-labelledby="titulo-agendar">
          <div className="moldura">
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
            <CtaButton className="revelar" mensagem={negocio.mensagens.agendar} />
          </div>
        </section>

        {/* ───────────── Vídeos (prova de que o dono explica) ───────────── */}
        <section className="secao secao--videos" id="videos" aria-labelledby="titulo-videos">
          <div className="moldura">
            <header className="secao__topo secao__topo--linha revelar">
              <div>
                <p className="sobretitulo">Vídeos do dono</p>
                <h2 id="titulo-videos" className="titulo titulo--menor">
                  Antes de mexer, <span className="destaque">a gente explica.</span>
                </h2>
              </div>
              <p className="secao__intro">
                Óleo, correia, bicos, junta do cabeçote: o dono mostra em vídeo como funciona o que vai no seu carro.
              </p>
            </header>
          </div>
          <Videos />
          <div className="moldura">
            <div className="duvida revelar">
              <p className="duvida__texto">Ficou com dúvida no seu carro? Chama a gente.</p>
              <CtaButton mensagem={negocio.mensagens.duvida} />
            </div>
            <p className="redes-texto">
              Mais vídeos no{" "}
              <a href={instagram.url} target="_blank" rel="noopener noreferrer">
                Instagram @{instagram.usuario}
              </a>{" "}
              e no{" "}
              <a href={tiktok.url} target="_blank" rel="noopener noreferrer">
                TikTok @{tiktok.usuario}
              </a>
              .
            </p>
          </div>
        </section>

        {/* ───────────── Onde fica ───────────── */}
        <OndeFica />

        {/* ───────────── Chamada final ───────────── */}
        <section className="secao secao--final" id="agendar" aria-labelledby="titulo-final">
          <div className="moldura final">
            <div className="final__marca revelar" aria-hidden="true">
              <MarcaNumero arranjo="grade" />
            </div>
            <div className="final__texto revelar">
              <p className="sobretitulo">Agende pelo WhatsApp</p>
              <h2 id="titulo-final" className="titulo">
                Conta o que o carro está fazendo. <span className="destaque">A gente marca o horário.</span>
              </h2>
              <p className="secao__intro">
                Manda o modelo, o ano e o que você percebeu. A conversa começa por aí, e o carro chega na oficina com hora
                marcada.
              </p>
              <CtaButton mensagem={negocio.mensagens.agendar} />
            </div>
          </div>
        </section>
      </main>

      <footer className="rodape">
        <div className="moldura rodape__grade">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/marca/logo-1426.svg" alt={negocio.nome} className="rodape__logo" width={2088} height={890} />
            <p className="rodape__local">{negocio.nome}</p>
            {enderecoEmLinha() && <p className="rodape__linha">{enderecoEmLinha()}</p>}
            <p className="rodape__linha">
              WhatsApp:{" "}
              <a href={cta().href} target="_blank" rel="noopener noreferrer">
                {negocio.contato.telefoneExibicao}
              </a>
            </p>
          </div>
          <ul className="rodape__redes" role="list">
            <li>
              <a href={instagram.url} target="_blank" rel="noopener noreferrer">
                Instagram @{instagram.usuario}
              </a>
            </li>
            <li>
              <a href={tiktok.url} target="_blank" rel="noopener noreferrer">
                TikTok @{tiktok.usuario}
              </a>
            </li>
          </ul>
          <p className="rodape__aviso">
            Site demonstrativo, criado como proposta para a {negocio.nome}. Não é o site oficial da oficina. Ilustrações
            próprias; avaliações reproduzidas da ficha pública do Google.
          </p>
        </div>
      </footer>

      {/* Celular: WhatsApp sempre à mão, sem cobrir conteúdo (o body reserva o espaço). */}
      <div className="barra-whats">
        <CtaButton variante="barra" />
      </div>
      <Revelar />
    </>
  );
}
