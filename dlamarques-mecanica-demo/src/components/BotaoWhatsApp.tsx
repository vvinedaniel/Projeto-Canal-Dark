import { linkWhatsApp, negocio } from "@/config/negocio";
import { Icone } from "./Icones";

type Props = {
  mensagem?: string;
  rotulo?: "Chamar no WhatsApp" | "WhatsApp";
  /** laranja: sobre o preto ou o papel. tinta: sobre o laranja. */
  cor?: "laranja" | "tinta";
  tamanho?: "grande" | "medio";
  className?: string;
  /** Mostra o número embaixo do rótulo. */
  comNumero?: boolean;
};

/**
 * Botão principal: abre o WhatsApp com a mensagem pronta. Afunda ao toque e um traço de
 * caneta passa por baixo (entra uma vez e repassa ao passar o mouse ou focar).
 */
export function BotaoWhatsApp({
  mensagem = negocio.mensagens.padrao,
  rotulo = "Chamar no WhatsApp",
  cor = "laranja",
  tamanho = "grande",
  className,
  comNumero = false,
}: Props) {
  return (
    <a
      href={linkWhatsApp(mensagem)}
      target="_blank"
      rel="noopener noreferrer"
      className={`botao botao--${cor} botao--${tamanho} ${className ?? ""}`}
    >
      <span className="botao-placa">
        <span className="botao-sombra" aria-hidden="true" />
        <span className="botao-corpo">
          <Icone nome="whatsapp" className="botao-icone" />
          <span className="botao-texto">
            <span>{rotulo}</span>
            {comNumero && <span className="botao-numero">{negocio.contato.whatsappExibicao}</span>}
          </span>
        </span>
      </span>
      <span className="botao-traco" aria-hidden="true">
        <span className="botao-traco-1">
          <span className="botao-traco-2">
            <span className="botao-traco-3">
              <svg viewBox="0 0 240 14" preserveAspectRatio="none">
                <path
                  d="M3 8.6C48 5 101 3.6 160 3.9c26 .1 51 .8 74 2 1.8.1 2 2.5.2 2.7-38 2.2-83 2.6-131 3.9-33 .9-66 1.6-99 1.8-2.6 0-3.1-2.6-1.2-3.7Z"
                  fill="currentColor"
                />
              </svg>
            </span>
          </span>
        </span>
      </span>
    </a>
  );
}
