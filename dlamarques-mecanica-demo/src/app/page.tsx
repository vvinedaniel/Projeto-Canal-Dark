import { Revelador } from "@/components/Revelador";
import { Avaliacoes } from "@/components/secoes/Avaliacoes";
import { BarraMovel } from "@/components/secoes/BarraMovel";
import { Cabecalho } from "@/components/secoes/Cabecalho";
import { ChamadaFinal } from "@/components/secoes/ChamadaFinal";
import { ComoFunciona } from "@/components/secoes/ComoFunciona";
import { Faixa } from "@/components/secoes/Faixa";
import { Heroi } from "@/components/secoes/Heroi";
import { OndeFica } from "@/components/secoes/OndeFica";
import { PorQue } from "@/components/secoes/PorQue";
import { Progresso } from "@/components/secoes/Progresso";
import { Rodape } from "@/components/secoes/Rodape";
import { Servicos } from "@/components/secoes/Servicos";

export default function Pagina() {
  return (
    <>
      <Progresso />
      <Cabecalho />
      <main>
        <Heroi />
        <Faixa />
        <Servicos />
        <Avaliacoes />
        <PorQue />
        <ComoFunciona />
        <OndeFica />
        <ChamadaFinal />
      </main>
      <Rodape />
      <BarraMovel />
      <Revelador />
    </>
  );
}
