"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { negocio } from "@/config/negocio";
import { ORDEM, mascara, varsDigito, type D } from "./arranjo";
import { Cena } from "./Cenas";

/** Escorridos de tinta: posição horizontal (% da largura do glifo) e comprimento. */
const ESCORRIDOS: Partial<Record<D, { x: number; h: number; atraso: number }[]>> = {
  "1": [{ x: 18, h: 9, atraso: 0 }],
  "4": [{ x: 78, h: 13, atraso: 0.25 }],
  "2": [
    { x: 14, h: 7, atraso: 0.1 },
    { x: 70, h: 11, atraso: 0.35 },
  ],
  "6": [{ x: 60, h: 8, atraso: 0.2 }],
};

function Digito({ d, i }: { d: D; i: number }) {
  const foto = negocio.midiaDigitos[d];
  const estilo = { ...varsDigito(d), "--glifo": mascara(d), "--i": i } as CSSProperties;
  return (
    <span className="digito" data-d={d} style={estilo}>
      <span className="digito__extras">
        <span className="digito__nevoa" aria-hidden="true">
          <span className="digito__forma" />
        </span>
      </span>
      <span className="digito__tinta" aria-hidden="true">
        <span className="digito__faixa" style={{ "--k": 0 } as CSSProperties} />
        <span className="digito__faixa" style={{ "--k": 1 } as CSSProperties} />
        <span className="digito__faixa" style={{ "--k": 2 } as CSSProperties} />
        <span className="digito__faixa" style={{ "--k": 3 } as CSSProperties} />
      </span>
      <span className="digito__extras">
        <span className="digito__cena" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {foto ? <img src={foto} alt="" className="digito__foto" /> : <Cena digito={d} />}
        </span>
        {ESCORRIDOS[d]?.map((e, k) => (
          <span
            key={k}
            className="digito__escorrido"
            aria-hidden="true"
            style={{ "--ex": `${e.x}%`, "--eh": `${e.h}%`, "--ea": `${e.atraso}s` } as CSSProperties}
          />
        ))}
      </span>
      <span className="digito__placa" aria-hidden="true" />
    </span>
  );
}

const SUPORTA_CSS = "(animation-timeline: scroll()) and (animation-range: entry)";

/**
 * O número gigante do topo. Com movimento liberado e JS ativo, ele vira uma
 * camada fixa que, ao rolar, sobe em paralaxe e encolhe até ocupar o lugar da
 * marca do cabeçalho (só transform). A borda de baixo acompanha o conteúdo,
 * então ele nunca cobre o título.
 *
 * Caminho principal: animação por rolagem em CSS (animation-timeline).
 * Alternativa: ouvinte de rolagem com rAF para navegadores sem suporte.
 */
export function NumeroGigante() {
  const lugar = useRef<HTMLDivElement>(null);
  const camada = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const raiz = document.documentElement;
    const reduz = matchMedia("(prefers-reduced-motion: reduce)");
    const el = lugar.current;
    const camOuNulo = camada.current;
    if (!el || !camOuNulo) return;
    const cam: HTMLDivElement = camOuNulo;

    let fim = 1;
    let nativo = CSS.supports(SUPORTA_CSS);
    let quadro = 0;
    let parado = false;

    const marcaVisivel = () =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-marca]")).find((m) => m.getClientRects().length > 0) ?? null;

    function desligar() {
      raiz.classList.remove("morph", "morph-js");
      cam.style.transform = "";
      cam.style.opacity = "";
    }

    function medir() {
      if (reduz.matches) {
        desligar();
        return;
      }
      const marca = marcaVisivel();
      if (!marca) return;
      // O lugar reservado (.numero) não muda de tamanho com o efeito ligado: dá para medir direto.
      const r = el!.getBoundingClientRect();
      const m = marca.getBoundingClientRect();
      const topo = r.top + window.scrollY;
      const k = m.width / r.width;
      fim = Math.max(80, topo + r.height - (m.top + m.height));
      const v: Record<string, string> = {
        "--n-top": `${topo}px`,
        "--n-left": `${r.left}px`,
        "--n-w": `${r.width}px`,
        "--n-h": `${r.height}px`,
        "--m-x": `${m.left - r.left}px`,
        "--m-y": `${m.top - topo}px`,
        "--m-k": `${k}`,
        "--m-fim": `${fim}px`,
      };
      for (const [n, val] of Object.entries(v)) raiz.style.setProperty(n, val);
      raiz.classList.add("morph");
      if (!nativo) {
        raiz.classList.add("morph-js");
        aplicar();
      }
    }

    // Alternativa em JS: mesmo efeito, escrito direto no estilo (só transform/opacity).
    function aplicar() {
      quadro = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / fim));
      const s = getComputedStyle(raiz);
      const mx = parseFloat(s.getPropertyValue("--m-x"));
      const my = parseFloat(s.getPropertyValue("--m-y"));
      const mk = parseFloat(s.getPropertyValue("--m-k"));
      cam.style.transform = `translate(${mx * p}px, ${my * p}px) scale(${1 + (mk - 1) * p})`;
      raiz.style.setProperty("--p", p.toFixed(4));
    }

    function aoRolar() {
      const passou = window.scrollY > fim * 0.5;
      if (passou !== parado) {
        parado = passou;
        raiz.classList.toggle("topo-parado", passou);
      }
      if (!nativo && raiz.classList.contains("morph-js") && !quadro) quadro = requestAnimationFrame(aplicar);
    }

    let espera = 0;
    const aoRedimensionar = () => {
      clearTimeout(espera);
      espera = window.setTimeout(medir, 120);
    };

    // A medida depende da fonte e do layout final.
    const iniciar = () => {
      medir();
      aoRolar();
    };
    if (document.readyState === "complete") iniciar();
    else window.addEventListener("load", iniciar, { once: true });
    let vivo = true;
    document.fonts?.ready.then(() => vivo && medir());

    // Remede quando o número muda de tamanho ou quando o topo (que contém o que fica acima dele) muda.
    const ro = new ResizeObserver(aoRedimensionar);
    ro.observe(el);
    const topo = el.closest(".topo");
    if (topo) ro.observe(topo);
    window.addEventListener("resize", aoRedimensionar);
    window.addEventListener("scroll", aoRolar, { passive: true });
    const mudouPreferencia = () => {
      nativo = CSS.supports(SUPORTA_CSS);
      medir();
    };
    reduz.addEventListener("change", mudouPreferencia);

    return () => {
      vivo = false;
      ro.disconnect();
      window.removeEventListener("resize", aoRedimensionar);
      window.removeEventListener("scroll", aoRolar);
      window.removeEventListener("load", iniciar);
      reduz.removeEventListener("change", mudouPreferencia);
      clearTimeout(espera);
      if (quadro) cancelAnimationFrame(quadro);
      desligar();
    };
  }, []);

  return (
    <div className="numero" ref={lugar}>
      <div className="numero__camada" ref={camada}>
        <div className="numero__arranjo" role="img" aria-label={`${negocio.numero}, pintado em estêncil`}>
          {ORDEM.map((d, i) => (
            <Digito key={d} d={d} i={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
