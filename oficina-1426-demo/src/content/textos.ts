/**
 * Textos da página. Dados do negócio (nome, redes, contato) ficam em
 * src/config/negocio.ts; aqui fica só o conteúdo editorial.
 *
 * Regras: nada de número inventado (anos, avaliações, garantia em meses),
 * nada de preço, e respostas técnicas gerais e seguras.
 */

export type Mito = {
  afirmacao: string;
  veredito: "mito" | "verdade";
  resposta: string;
  /** Mensagem do link "Quer conferir o seu?" no verso do cartão. */
  mensagem: string;
};

export const mitos: Mito[] = [
  {
    afirmacao: "Óleo escureceu, então já passou da hora de trocar.",
    veredito: "mito",
    resposta:
      "Escurecer é o óleo trabalhando: ele segura a sujeira da queima. Quem manda na troca é o prazo ou a quilometragem do manual, o que vier primeiro.",
    mensagem: "Olá! Vim pelo site e queria conferir se está na hora de trocar o óleo do meu carro.",
  },
  {
    afirmacao: "A correia dentada pode arrebentar sem dar aviso.",
    veredito: "verdade",
    resposta:
      "Muitas vezes ela não faz barulho antes de romper. Em vários motores a quebra danifica peças internas. Por isso a troca segue o prazo do fabricante, não o ouvido.",
    mensagem: "Olá! Vim pelo site e queria saber se está na hora de trocar a correia dentada do meu carro.",
  },
  {
    afirmacao: "Se a viscosidade é a mesma, qualquer óleo serve.",
    veredito: "mito",
    resposta:
      "O 5W30 é só parte da conta. O manual também pede uma especificação (API, ACEA ou a da montadora). Óleo certo é o que cumpre as duas coisas.",
    mensagem: "Olá! Vim pelo site e queria saber qual é o óleo certo para o meu carro.",
  },
  {
    afirmacao: "Pedal de freio baixo ou ‘esponjoso’ é motivo para olhar já.",
    veredito: "verdade",
    resposta:
      "Pode ser ar no sistema, fluido vencido ou vazamento. Freio é item de segurança: não dá para deixar para a próxima revisão.",
    mensagem: "Olá! Vim pelo site e queria que olhassem o freio do meu carro.",
  },
  {
    afirmacao: "Bico injetor sujo pode aumentar o consumo.",
    veredito: "verdade",
    resposta:
      "Bico sujo pulveriza mal o combustível. A queima piora, o motor pode falhar na marcha lenta e gastar mais. A limpeza vem depois de avaliar o bico.",
    mensagem: "Olá! Vim pelo site e queria avaliar os bicos injetores do meu carro.",
  },
  {
    afirmacao: "Superaqueceu, mas o ponteiro voltou ao normal? Então está tudo certo.",
    veredito: "mito",
    resposta:
      "Um superaquecimento pode empenar o cabeçote e comprometer a junta. Se o ponteiro subiu, pare em local seguro e peça uma avaliação antes de seguir rodando.",
    mensagem: "Olá! Vim pelo site, meu carro esquentou e queria uma avaliação.",
  },
];

export type IconeServico = "revisao" | "oleo" | "correia" | "bico" | "cabecote" | "freio";

export type Servico = {
  id: string;
  icone: IconeServico;
  nome: string;
  resumo: string;
  oQueE: string;
  quando: string;
  sinal: string;
  /** Mensagem do botão de WhatsApp do serviço. */
  mensagem: string;
};

export const servicos: Servico[] = [
  {
    id: "revisao-preventiva",
    icone: "revisao",
    nome: "Revisão preventiva",
    resumo: "Achar o problema antes que ele te ache na estrada.",
    oQueE:
      "Uma checagem completa dos itens que mais dão dor de cabeça: fluidos, freios, correias, suspensão, arrefecimento e parte elétrica.",
    quando: "No prazo do manual e antes de viagens longas.",
    sinal: "Luz acesa no painel, barulho novo ou aquele “o carro está diferente”.",
    mensagem: "Olá! Vim pelo site e queria um orçamento de revisão preventiva.",
  },
  {
    id: "troca-de-oleo",
    icone: "oleo",
    nome: "Troca de óleo",
    resumo: "O óleo certo para o seu motor, com o filtro junto.",
    oQueE:
      "Troca do óleo do motor e do filtro, com a viscosidade e a especificação que o fabricante pede para o seu carro.",
    quando: "Pelo prazo ou pela quilometragem do manual, o que vier primeiro.",
    sinal: "Nível baixo na vareta, luz do óleo ou prazo vencido.",
    mensagem: "Olá! Vim pelo site e queria um orçamento de troca de óleo.",
  },
  {
    id: "correia-dentada",
    icone: "correia",
    nome: "Correia dentada",
    resumo: "A peça pequena que mantém o motor no compasso.",
    oQueE:
      "A correia sincroniza o virabrequim com o comando de válvulas. Na troca, o tensionador e as polias também são avaliados.",
    quando: "Na quilometragem ou no tempo indicado pelo fabricante.",
    sinal: "Muitas vezes não há sinal. Por isso o prazo vale mais que o barulho.",
    mensagem: "Olá! Vim pelo site e queria um orçamento de troca de correia dentada.",
  },
  {
    id: "bicos-injetores",
    icone: "bico",
    nome: "Limpeza de bicos injetores",
    resumo: "Combustível bem pulverizado, motor redondo.",
    oQueE:
      "Avaliação e limpeza dos bicos para que eles voltem a pulverizar o combustível do jeito certo.",
    quando: "Quando o motor perde rendimento ou conforme a avaliação.",
    sinal: "Marcha lenta irregular, falhas, partida difícil ou consumo maior.",
    mensagem: "Olá! Vim pelo site e queria um orçamento de limpeza de bicos injetores.",
  },
  {
    id: "cabecote",
    icone: "cabecote",
    nome: "Retífica e junta do cabeçote",
    resumo: "Quando o motor esquentou demais, olhar com calma.",
    oQueE:
      "Diagnóstico do cabeçote e da junta, que vedam a câmara de combustão e os canais de óleo e de água.",
    quando: "Depois de superaquecimento ou com sinais de vazamento interno.",
    sinal: "Fumaça branca, água sumindo do reservatório ou óleo com aspecto de “maionese”.",
    mensagem: "Olá! Vim pelo site e queria um orçamento de retífica e junta do cabeçote.",
  },
  {
    id: "freios",
    icone: "freio",
    nome: "Sistema de freios",
    resumo: "Pastilha, disco, fluido: tudo no ponto.",
    oQueE:
      "Revisão de pastilhas, discos, fluido e mangueiras, com a explicação do que está gasto e do que ainda aguenta.",
    quando: "Nas revisões e sempre que o pedal ou o barulho mudarem.",
    sinal: "Chiado, pedal baixo, carro puxando para um lado ao frear.",
    mensagem: "Olá! Vim pelo site e queria um orçamento de revisão dos freios.",
  },
];

export type Video = {
  tema: string;
  chamada: string;
  arte: "oleo" | "mito" | "correia" | "bico" | "junta" | "viagem";
  rede: "instagram" | "tiktok";
};

/** Assuntos que o dono já explicou nos vídeos (os cartões levam aos perfis). */
export const videos: Video[] = [
  { tema: "Tipos de óleo", chamada: "Mineral, semissintético, sintético: qual vai no seu?", arte: "oleo", rede: "instagram" },
  { tema: "Mito ou verdade", chamada: "As dúvidas de oficina, respondidas sem enrolação.", arte: "mito", rede: "tiktok" },
  { tema: "Correia dentada", chamada: "Por que ela não pode passar do prazo.", arte: "correia", rede: "instagram" },
  { tema: "Bicos injetores", chamada: "O que muda quando eles estão sujos.", arte: "bico", rede: "tiktok" },
  { tema: "Junta do cabeçote", chamada: "O que acontece quando o motor esquenta demais.", arte: "junta", rede: "instagram" },
  { tema: "Revisão antes de viajar", chamada: "O que olhar antes de pegar a estrada.", arte: "viagem", rede: "tiktok" },
];

export const pilares = [
  { palavra: "Confiança", texto: "Você entende o que vai ser feito e por quê, antes de decidir." },
  { palavra: "Atenção", texto: "Cada carro é olhado com calma, do barulho estranho à revisão completa." },
  { palavra: "Rapidez", texto: "Diagnóstico direto ao ponto, para o carro não ficar parado à toa." },
  { palavra: "Garantia", texto: "Serviço com garantia. As condições a gente combina antes de começar." },
  { palavra: "Eficiência", texto: "Fazer certo da primeira vez é o jeito mais barato de cuidar do carro." },
];

export const passos = [
  {
    titulo: "Conta o que o carro está fazendo",
    texto: "Manda uma mensagem com o modelo, o ano e o que você percebeu: barulho, luz no painel, vazamento, prazo de revisão.",
  },
  {
    titulo: "A gente combina o horário",
    texto: "Você recebe a resposta e combina o melhor dia para trazer o carro.",
  },
  {
    titulo: "Avaliação explicada",
    texto: "A gente mostra o que encontrou, explica o que precisa e o que pode esperar. Você decide com clareza.",
  },
];

export const checklistViagem = [
  "Freios",
  "Pneus e estepe",
  "Óleo e fluidos",
  "Arrefecimento",
  "Correias",
  "Luzes e palhetas",
];
