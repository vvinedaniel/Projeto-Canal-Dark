import { cta } from "@/config/negocio";

function IconeCanal({ canal }: { canal: "whatsapp" | "instagram" }) {
  if (canal === "whatsapp") {
    return (
      <svg viewBox="0 0 24 24" className="size-[1.15em] shrink-0" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3 1 2.6 1.1 2.7.1.2 1.9 2.9 4.6 4.1 1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-[1.15em] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

type Props = {
  /**
   * principal: grande, com pulso · compacto: cabeçalho · claro/escuro: secundários
   * pequeno: dentro de serviços · barra: barra fixa do celular
   */
  variante?: "principal" | "compacto" | "claro" | "escuro" | "pequeno" | "barra";
  /** Mensagem pré-preenchida no WhatsApp (sem ela, vale a padrão). */
  mensagem?: string;
  className?: string;
};

/** Botão de contato. Destino, rótulo e mensagem padrão vêm de src/config/negocio.ts. */
export function CtaButton({ variante = "principal", mensagem, className = "" }: Props) {
  const c = cta(mensagem);
  return (
    <a
      href={c.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`cta cta--${variante} ${className}`}
      data-canal={c.canal}
    >
      <span className="cta__pulso" aria-hidden="true" />
      <span className="cta__corpo">
        <IconeCanal canal={c.canal} />
        {variante === "compacto" ? (
          <>
            <span className="cta__curto">{c.rotuloCurto}</span>
            <span className="cta__longo">{c.rotulo}</span>
          </>
        ) : (
          <span>{c.rotulo}</span>
        )}
      </span>
    </a>
  );
}
