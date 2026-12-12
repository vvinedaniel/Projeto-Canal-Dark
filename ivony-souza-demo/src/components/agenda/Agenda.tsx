"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { negocio, type Profissional, type Servico } from "@/config/negocio";
import { agoraNoConsultorio, horaFalada, provedorIlustrativo } from "./ilustrativo";
import type { Agora, Dia, ProvedorAgenda } from "./provedor";

/** Troque aqui pelo provedor da ferramenta real (docs/agenda-real.md). */
const provedor: ProvedorAgenda = provedorIlustrativo;

const DIAS_VISIVEIS = 14;

type Etapa = 1 | 2 | 3 | 4;
const ETAPAS: { n: Etapa; nome: string }[] = [
  { n: 1, nome: "Serviço" },
  { n: 2, nome: "Dia" },
  { n: 3, nome: "Horário" },
  { n: 4, nome: "Pedido pronto" },
];

const profissionais = negocio.profissionais as readonly Profissional[];
const todosServicos: Servico[] = [negocio.avaliacao, ...negocio.grupos.flatMap((g) => g.itens)];

/* "Agora" só existe no navegador: no servidor a agenda nasce na etapa 1, que não depende da data.
   A chave muda a cada 5 minutos, o suficiente para tirar horários que já passaram. */
const semAssinatura = () => () => {};
function useAgora(fuso: string): Agora | null {
  const chave = useSyncExternalStore(
    semAssinatura,
    () => {
      const a = agoraNoConsultorio(fuso);
      return `${a.hoje}|${a.minutos - (a.minutos % 5)}`;
    },
    () => null,
  );
  if (!chave) return null;
  const [hoje, minutos] = chave.split("|");
  return { hoje, minutos: Number(minutos) };
}

export function Agenda() {
  const agora = useAgora(provedor.fuso);
  const [etapa, setEtapa] = useState<Etapa>(1);
  const [profissionalId, setProfissionalId] = useState<Profissional["id"]>("ivony");
  const [servicoId, setServicoId] = useState<string | null>(null);
  const [diaIso, setDiaIso] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [outrosAbertos, setOutrosAbertos] = useState(false);

  const titulo = useRef<HTMLHeadingElement>(null);
  const primeiraVez = useRef(true);

  // A cada troca de etapa, o foco vai para o título da etapa nova (leitor de tela e teclado).
  useEffect(() => {
    if (primeiraVez.current) {
      primeiraVez.current = false;
      return;
    }
    const el = titulo.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    // No celular a folha muda de altura: se o título novo ficou fora da vista, traz ele para o alto.
    const topo = el.getBoundingClientRect().top;
    if (topo < 0 || topo > window.innerHeight * 0.55) el.scrollIntoView({ block: "start" });
  }, [etapa]);

  const profissional = profissionais.find((p) => p.id === profissionalId) ?? profissionais[0];
  const servico = todosServicos.find((s) => s.id === servicoId) ?? null;
  const dias = agora ? provedor.dias(profissional, agora, DIAS_VISIVEIS) : [];
  const dia = dias.find((d) => d.iso === diaIso) ?? null;
  const horarios = dia && agora ? provedor.horarios(profissional, dia, agora) : [];

  const pronto = servico && dia && hora ? provedor.finalizar({ profissional, servico, dia, hora }) : null;

  const ir = (n: Etapa) => setEtapa(n);
  const escolherDia = (d: Dia) => {
    setDiaIso(d.iso);
    if (d.iso !== diaIso) setHora(null);
  };
  const recomecar = () => {
    setServicoId(null);
    setDiaIso(null);
    setHora(null);
    setOutrosAbertos(false);
    setEtapa(1);
  };

  const manha = horarios.filter((h) => Number(h.hora.slice(0, 2)) < 12);
  const tarde = horarios.filter((h) => Number(h.hora.slice(0, 2)) >= 12);

  return (
    <div className="agenda" data-etapa={etapa}>
      <ol className="agenda-etapas" aria-label="Etapas do pedido de horário">
        {ETAPAS.map((e) => {
          const feita = e.n < etapa;
          const atual = e.n === etapa;
          return (
            <li key={e.n} className="agenda-etapa" data-estado={atual ? "atual" : feita ? "feita" : "depois"}>
              {feita ? (
                <button type="button" onClick={() => ir(e.n)}>
                  <span className="agenda-etapa-n" aria-hidden="true">
                    {e.n}
                  </span>
                  <span>
                    {e.nome}
                    <span className="sr-only"> (voltar e alterar)</span>
                  </span>
                </button>
              ) : (
                <span aria-current={atual ? "step" : undefined}>
                  <span className="agenda-etapa-n" aria-hidden="true">
                    {e.n}
                  </span>
                  <span>{e.nome}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div className="agenda-folha">
        <span className="agenda-folha-fundo" aria-hidden="true" />

        {etapa === 1 && (
          <div className="agenda-passo" key="servico">
            <h3 className="agenda-titulo" ref={titulo} tabIndex={-1}>
              Que cuidado você quer agendar?
            </h3>

            <fieldset className="agenda-prof">
              <legend>Com quem</legend>
              <div className="agenda-prof-lista">
                {profissionais.map((p) => (
                  <label key={p.id} className="opcao opcao-prof">
                    <input
                      type="radio"
                      name="profissional"
                      value={p.id}
                      checked={p.id === profissionalId}
                      disabled={!p.ativa}
                      onChange={() => setProfissionalId(p.id)}
                    />
                    <span className="opcao-corpo">
                      <span className="opcao-nome">{p.nome ?? p.area}</span>
                      <span className="opcao-nota">{p.emBreve ? "em breve" : p.area}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="agenda-servicos">
              <legend className="sr-only">Serviço</legend>
              <label className="opcao opcao-destaque">
                <input
                  type="radio"
                  name="servico"
                  value={negocio.avaliacao.id}
                  checked={servicoId === negocio.avaliacao.id}
                  onChange={() => setServicoId(negocio.avaliacao.id)}
                />
                <span className="opcao-corpo">
                  <span className="opcao-selo">Primeira vez? Comece por aqui</span>
                  <span className="opcao-nome">{negocio.avaliacao.nome}</span>
                  <span className="opcao-nota">É na avaliação que o seu plano é desenhado, antes de qualquer protocolo.</span>
                </span>
              </label>

              <details
                className="agenda-outros"
                open={outrosAbertos}
                onToggle={(ev) => setOutrosAbertos(ev.currentTarget.open)}
              >
                <summary>Já passei pela avaliação</summary>
                <div className="agenda-grupos">
                  {negocio.grupos.map((g) => (
                    <div key={g.id} className="agenda-grupo" role="group" aria-labelledby={`grupo-${g.id}`}>
                      <p className="agenda-grupo-titulo" id={`grupo-${g.id}`}>
                        {g.titulo}
                      </p>
                      <div className="agenda-grupo-lista">
                        {g.itens.map((s) => (
                          <label key={s.id} className="opcao opcao-simples">
                            <input
                              type="radio"
                              name="servico"
                              value={s.id}
                              checked={servicoId === s.id}
                              onChange={() => setServicoId(s.id)}
                            />
                            <span className="opcao-corpo">
                              <span className="opcao-nome">{s.nome}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            </fieldset>

            <div className="agenda-acoes">
              <button type="button" className="botao botao-escuro" disabled={!servico} onClick={() => ir(2)}>
                Escolher o dia
              </button>
              {!servico && <p className="agenda-dica">Escolha um serviço para continuar.</p>}
            </div>
          </div>
        )}

        {etapa === 2 && servico && (
          <div className="agenda-passo" key="dia">
            <h3 className="agenda-titulo" ref={titulo} tabIndex={-1}>
              Escolha o dia
            </h3>
            <p className="agenda-contexto">{servico.nome}</p>

            {agora ? (
              <fieldset className="agenda-dias">
                <legend className="sr-only">Dias disponíveis nas próximas duas semanas</legend>
                {dias.map((d) => (
                  <label key={d.iso} className="opcao opcao-dia">
                    <input
                      type="radio"
                      name="dia"
                      value={d.iso}
                      checked={diaIso === d.iso}
                      disabled={!d.livre}
                      onChange={() => escolherDia(d)}
                    />
                    <span className="opcao-corpo">
                      <span className="dia-semana">{d.semanaCurta}</span>
                      <span className="dia-numero">{d.dia}</span>
                      <span className="dia-mes">{d.mes}</span>
                      <span className="sr-only">{d.livre ? `, ${d.semana}` : `, ${d.semana}, sem horários`}</span>
                    </span>
                  </label>
                ))}
              </fieldset>
            ) : (
              <p className="agenda-dica">Carregando os próximos dias…</p>
            )}

            <div className="agenda-acoes">
              <button type="button" className="botao botao-escuro" disabled={!dia} onClick={() => ir(3)}>
                Ver horários
              </button>
              <button type="button" className="link-voltar" onClick={() => ir(1)}>
                Voltar
              </button>
            </div>
          </div>
        )}

        {etapa === 3 && servico && dia && (
          <div className="agenda-passo" key="horario">
            <h3 className="agenda-titulo" ref={titulo} tabIndex={-1}>
              Escolha o horário
            </h3>
            <p className="agenda-contexto">
              {servico.nome} · {dia.semana}, {dia.dia} de {dia.mes}
            </p>

            <fieldset className="agenda-horarios">
              <legend className="sr-only">Horários de {dia.semana}</legend>
              {[
                { nome: "Manhã", lista: manha },
                { nome: "Tarde", lista: tarde },
              ]
                .filter((p) => p.lista.length > 0)
                .map((periodo) => (
                  <div key={periodo.nome} className="agenda-periodo">
                    <p className="agenda-periodo-nome" aria-hidden="true">
                      {periodo.nome}
                    </p>
                    <div className="agenda-periodo-lista">
                      {periodo.lista.map((h) => (
                        <label key={h.hora} className="opcao opcao-hora" data-escolhido={hora === h.hora || undefined}>
                          <input
                            type="radio"
                            name="hora"
                            value={h.hora}
                            checked={hora === h.hora}
                            disabled={!h.livre}
                            onChange={() => setHora(h.hora)}
                          />
                          <span className="opcao-corpo">
                            {horaFalada(h.hora)}
                            {!h.livre && <span className="sr-only"> (ocupado)</span>}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
            </fieldset>
            {provedor.ilustrativo && <p className="agenda-aviso">Demonstração: horários ilustrativos.</p>}

            <div className="agenda-acoes">
              <button type="button" className="botao botao-escuro" disabled={!hora} onClick={() => ir(4)}>
                Ver meu pedido
              </button>
              <button type="button" className="link-voltar" onClick={() => ir(2)}>
                Voltar
              </button>
            </div>
          </div>
        )}

        {etapa === 4 && servico && dia && hora && pronto && (
          <div className="agenda-passo agenda-pronto" key="pronto">
            <h3 className="agenda-titulo" ref={titulo} tabIndex={-1}>
              Pedido de horário pronto
            </h3>

            <dl className="pedido">
              <div className="pedido-camada">
                <dt>Serviço</dt>
                <dd>{servico.nome}</dd>
              </div>
              <div className="pedido-camada">
                <dt>Com</dt>
                <dd>{profissional.nome ?? profissional.area}</dd>
              </div>
              <div className="pedido-camada">
                <dt>Quando</dt>
                <dd>
                  {dia.semana}, {dia.dia} de {dia.mes}, às {horaFalada(hora)}
                </dd>
              </div>
              <div className="pedido-camada">
                <dt>Onde</dt>
                <dd>
                  {negocio.contato.endereco.rua}, {negocio.contato.endereco.complemento} – {negocio.contato.endereco.bairro}
                </dd>
              </div>
            </dl>

            {pronto.mensagem && (
              <div className="pedido-mensagem pedido-camada">
                <p className="pedido-mensagem-rotulo">A mensagem já vai escrita:</p>
                <p className="pedido-mensagem-texto">{pronto.mensagem}</p>
              </div>
            )}

            <div className="agenda-acoes pedido-camada">
              <a href={pronto.url} className="botao botao-wa" target="_blank" rel="noopener noreferrer">
                {pronto.rotulo}
              </a>
              <button type="button" className="link-voltar" onClick={recomecar}>
                Começar de novo
              </button>
            </div>
            <p className="agenda-aviso pedido-camada">
              O horário fica confirmado quando a Dra. Ivony responder pelo WhatsApp.
              {provedor.ilustrativo && " Nesta demonstração, os horários são ilustrativos."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
