import { Revelador } from "@/components/Revelador";
import { Rolagem } from "@/components/Rolagem";
import { AgendaSecao } from "@/components/secoes/AgendaSecao";
import { BarraAgendar } from "@/components/secoes/BarraAgendar";
import { BemEstar } from "@/components/secoes/BemEstar";
import { Cabecalho } from "@/components/secoes/Cabecalho";
import { Consultorio } from "@/components/secoes/Consultorio";
import { EmBreve } from "@/components/secoes/EmBreve";
import { Regenerativa } from "@/components/secoes/Regenerativa";
import { Rodape } from "@/components/secoes/Rodape";
import { Sobre } from "@/components/secoes/Sobre";
import { Topo } from "@/components/secoes/Topo";
import { Tratamentos } from "@/components/secoes/Tratamentos";

/* A seção de avaliações do Google fica de fora: não existe ficha comercial da Dra. Ivony
   no Google (conferido em 12/12/2026, ver docs/a-confirmar.md). */
export default function Pagina() {
  return (
    <>
      <a href="#agenda" className="pular">
        Ir direto para a agenda
      </a>
      <Cabecalho />
      <main>
        <Topo />
        <Regenerativa />
        <Tratamentos />
        <AgendaSecao />
        <Sobre />
        <BemEstar />
        <Consultorio />
        <EmBreve />
      </main>
      <Rodape />
      <BarraAgendar />
      <Revelador />
      <Rolagem />
    </>
  );
}
