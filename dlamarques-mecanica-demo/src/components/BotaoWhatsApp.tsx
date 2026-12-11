import { linkWhatsApp, negocio } from "@/config/negocio";
import { Icone } from "./Icones";

type Props = {
  mensagem?: string;
  rotulo?: "Chamar no WhatsApp" | "WhatsApp";
  /** laranja: sobre o preto. preto: sobre o laranja. */
  cor?: "laranja" | "preto";
  tamanho?: "grande" | "medio";
  className?: string;
  /** Mostra o número ao lado do rótulo, como no letreiro. */
  comNumero?: boolean;
};

/**
 * Botão principal: placa laranja com a sombra marrom dura do logo. Ao passar o mouse a placa
 * sobe; ao tocar, afunda até a sombra (só transform).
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
      <span className="botao-sombra" aria-hidden="true" />
      <span className="botao-face">
        <Icone nome="whatsapp" className="botao-icone" />
        <span className="botao-texto">
          <span className="botao-rotulo">{rotulo}</span>
          {comNumero && <span className="botao-numero">{negocio.contato.whatsappExibicao}</span>}
        </span>
        <Icone nome="seta" className="botao-seta" />
      </span>
    </a>
  );
}
