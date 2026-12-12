import { Agenda } from "@/components/agenda/Agenda";
import { AgendaExterna } from "@/components/agenda/AgendaExterna";
import { Titulo } from "@/components/Titulo";
import { negocio } from "@/config/negocio";

/** A peça central: a visitante escolhe serviço, dia e horário sozinha e sai com o pedido pronto no WhatsApp. */
export function AgendaSecao() {
  const real = negocio.agendaReal;
  return (
    <section className="secao agenda-secao" id="agenda" aria-labelledby="agenda-titulo">
      <div className="agenda-lado">
        <p className="sobretitulo">Agenda online</p>
        <Titulo id="agenda-titulo" linhas={["Marque o seu", <em key="e">horário</em>, "por aqui."]} />
        <p className="agenda-destaque" data-revela="">
          <strong>Atendimento somente com hora marcada.</strong> Escolha o seu horário a qualquer hora do dia.
        </p>
        <ol className="agenda-como" data-revela="">
          <li>Escolha o serviço</li>
          <li>Escolha o dia e o horário</li>
          <li>Envie o pedido pronto pelo WhatsApp</li>
        </ol>
      </div>
      {real ? <AgendaExterna url={real.url} ferramenta={real.ferramenta} /> : <Agenda />}
    </section>
  );
}
