import { Moldes } from "@/components/Moldes";
import { Revelador } from "@/components/Revelador";
import { Avaliacoes } from "@/components/secoes/Avaliacoes";
import { BarraMovel } from "@/components/secoes/BarraMovel";
import { Cabecalho } from "@/components/secoes/Cabecalho";
import { ChamadaFinal } from "@/components/secoes/ChamadaFinal";
import { ComoFunciona } from "@/components/secoes/ComoFunciona";
import { Heroi } from "@/components/secoes/Heroi";
import { LinhaTinta } from "@/components/secoes/LinhaTinta";
import { OndeFica } from "@/components/secoes/OndeFica";
import { PorQue } from "@/components/secoes/PorQue";
import { Rodape } from "@/components/secoes/Rodape";
import { Servicos } from "@/components/secoes/Servicos";

export default function Pagina() {
  return (
    <>
      <Moldes />
      <LinhaTinta />
      <Cabecalho />
      <main>
        <Heroi />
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
