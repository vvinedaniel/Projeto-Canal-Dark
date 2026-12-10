import { Avaliacoes } from "@/components/Avaliacoes";
import { BarraWhats } from "@/components/BarraWhats";
import { Cabecalho } from "@/components/Cabecalho";
import { ChamadaFinal } from "@/components/ChamadaFinal";
import { ComoFunciona } from "@/components/ComoFunciona";
import { Galeria } from "@/components/Galeria";
import { Movimento } from "@/components/Movimento";
import { OndeFica } from "@/components/OndeFica";
import { PorQue } from "@/components/PorQue";
import { Rodape } from "@/components/Rodape";
import { Servicos } from "@/components/Servicos";
import { Topo } from "@/components/Topo";

export default function Pagina() {
  return (
    <>
      <a className="pular" href="#conteudo">
        Pular para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo">
        <Topo />
        <Servicos />
        <Avaliacoes />
        <PorQue />
        <ComoFunciona />
        <Galeria />
        <OndeFica />
        <ChamadaFinal />
      </main>
      <Rodape />
      <BarraWhats />
      <Movimento />
    </>
  );
}
