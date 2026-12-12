/**
 * Agenda real (ex.: Setmore) dentro da mesma folha da agenda de demonstração.
 * Código de incorporação oficial da Setmore: iframe com a página de reserva (docs/agenda-real.md).
 */
export function AgendaExterna({ url, ferramenta }: { url: string; ferramenta: string }) {
  return (
    <div className="agenda">
      <div className="agenda-folha agenda-externa">
        <span className="agenda-folha-fundo" aria-hidden="true" />
        <iframe
          src={url}
          title={`Agenda online (${ferramenta})`}
          loading="lazy"
          allow="web-share"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <p className="agenda-aviso">
          Não carregou?{" "}
          <a href={url} target="_blank" rel="noopener noreferrer">
            Abrir a agenda em outra aba
          </a>
        </p>
      </div>
    </div>
  );
}
