import { linkWhatsApp, type ChaveMensagem } from "@/config/negocio";
import { IconeWhats } from "./Icones";

type Props = {
  /** Mensagem que abre no WhatsApp (sem ela, vale a padrão). */
  mensagem?: ChaveMensagem;
  /** "Chamar no WhatsApp" ou "WhatsApp": nunca "orçamento". */
  rotulo?: "Chamar no WhatsApp" | "WhatsApp";
  /** principal: face amarela; escuro: face escura (para fundos amarelos); compacto: menor. */
  variante?: "principal" | "escuro" | "compacto";
  className?: string;
  /** Texto extra só para leitores de tela (ex.: o serviço). */
  descricao?: string;
};

/**
 * Botão de WhatsApp com sombra dupla (uma sólida em vermelho, outra em contorno)
 * que se junta numa só ao passar o mouse ou tocar. Só transform se anima.
 */
export function BotaoWhats({ mensagem = "padrao", rotulo = "Chamar no WhatsApp", variante = "principal", className = "", descricao }: Props) {
  return (
    <a
      className={`botao botao--${variante} ${className}`}
      href={linkWhatsApp(mensagem)}
      target="_blank"
      rel="noopener noreferrer"
      data-wa={mensagem}
    >
      <span className="botao-face">
        <IconeWhats className="botao-icone" />
        <span>
          {rotulo === "Chamar no WhatsApp" ? (
            <>
              <span className="botao-pre">Chamar no </span>WhatsApp
            </>
          ) : (
            rotulo
          )}
          {descricao ? <span className="sr-only"> sobre {descricao}</span> : null}
        </span>
      </span>
    </a>
  );
}
