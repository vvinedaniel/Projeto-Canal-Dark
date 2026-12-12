#!/usr/bin/env python3
"""Prepara as fotos reais da Dra. Ivony para o site.

Lê fotos-originais/, grava as versões tratadas em src/fotos/ e reescreve src/content/fotos.ts.

Nomes esperados em fotos-originais/ (qualquer extensão .jpg, .jpeg, .png ou .webp):

    retrato.*      topo, tela cheia (vertical, 1600 px de altura ou mais)
    sobre.*        segundo retrato, seção "Sobre" (vertical)
    consultorio.*  recepção, sala ou porta da Sala 12 (horizontal)
    detalhe.*      mãos, aparelho, bancada; nenhuma cliente identificável (horizontal)
    bem-estar.*    maca, pedras quentes, ambiente (horizontal)

Legendas e enquadramento opcionais em fotos-originais/legendas.json:

    {"retrato": {"alt": "Dra. Ivony Souza sorrindo no consultório", "posicao": "50% 20%"}}

O que o script faz com cada foto:
- gira conforme o EXIF e apaga TODOS os metadados (inclusive localização GPS);
- converte para sRGB e limita o lado maior (2400 px no retrato do topo, 2000 px nas outras);
- não recorta: as molduras do site usam object-fit: cover e mudam de proporção com a tela,
  então o ajuste fino é o "posicao" (object-position) da legenda;
- grava JPEG progressivo, qualidade 84 (o Next gera AVIF/WebP a partir dele).

Uso:  python3 tools/preparar_fotos.py           (trata e reescreve fotos.ts)
      python3 tools/preparar_fotos.py --conferir (só lista o que encontrou e os avisos)
HEIC do iPhone: exporte como JPEG antes (o Pillow não lê HEIC sem plugin).
"""

from __future__ import annotations

import argparse
import io
import json
import sys
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
ORIGINAIS = RAIZ / "fotos-originais"
DESTINO = RAIZ / "src" / "fotos"
FOTOS_TS = RAIZ / "src" / "content" / "fotos.ts"
EXTENSOES = (".jpg", ".jpeg", ".png", ".webp")

# chave em fotos.ts -> (nome do arquivo, lado maior, mínimo recomendado do lado maior, orientação, alt padrão)
ESPACOS = {
    "retrato": ("retrato", 2400, 1600, "vertical", "Dra. Ivony Souza, esteticista, em retrato"),
    "retratoSobre": ("sobre", 2000, 1200, "vertical", "Dra. Ivony Souza no consultório"),
    "consultorio": ("consultorio", 2000, 1400, "horizontal", "Consultório da Dra. Ivony Souza no Treze de Julho, em Aracaju"),
    "detalhe": ("detalhe", 2000, 1400, "horizontal", "Detalhe de atendimento no consultório"),
    "bemEstar": ("bem-estar", 2000, 1200, "horizontal", "Ambiente de cuidados e bem-estar no consultório"),
}

CABECALHO = '''import type { StaticImageData } from "next/image";
__IMPORTACOES__
/**
 * Fotos reais da Dra. Ivony e do consultório. Chegam salvas pela responsável pela demo em
 * fotos-originais/ e são tratadas por tools/preparar_fotos.py, que grava em src/fotos/.
 * ESTE ARQUIVO É REESCRITO PELO SCRIPT: para mudar legenda ou enquadramento, edite
 * fotos-originais/legendas.json e rode o script de novo.
 *
 * Enquanto uma foto não chega, a entrada fica `null` e a seção mostra uma composição de espera
 * (véus e textura, sem rosto). Nenhuma foto de banco de imagem, nenhuma com interface do Instagram.
 */
export type Foto = {
  src: StaticImageData;
  alt: string;
  /** object-position para manter o rosto no quadro (ex.: "50% 30%"). */
  posicao?: string;
};

export const fotos: {
  /** Topo, tela cheia: retrato vertical. */
  retrato: Foto | null;
  /** Sobre: segundo retrato, diferente do primeiro. */
  retratoSobre: Foto | null;
  /** O consultório: recepção, sala ou porta da Sala 12. */
  consultorio: Foto | null;
  /** Detalhe de atendimento (mãos, aparelho), sem cliente identificável. */
  detalhe: Foto | null;
  /** Cuidados e bem-estar: maca, pedras quentes. */
  bemEstar: Foto | null;
} = {
__ENTRADAS__
};
'''


def achar(nome: str) -> Path | None:
    for ext in EXTENSOES:
        for p in (ORIGINAIS / f"{nome}{ext}", ORIGINAIS / f"{nome}{ext.upper()}"):
            if p.exists():
                return p
    return None


def para_srgb(img: Image.Image) -> Image.Image:
    perfil = img.info.get("icc_profile")
    if perfil:
        try:
            origem = ImageCms.ImageCmsProfile(io.BytesIO(perfil))
            img = ImageCms.profileToProfile(img, origem, ImageCms.createProfile("sRGB"), outputMode="RGB")
        except (ImageCms.PyCMSError, OSError):
            pass
    if img.mode != "RGB":
        fundo = Image.new("RGB", img.size, (34, 19, 14))
        if img.mode in ("RGBA", "LA", "P"):
            img = img.convert("RGBA")
            fundo.paste(img, mask=img.split()[-1])
            img = fundo
        else:
            img = img.convert("RGB")
    return img


def ts_texto(s: str) -> str:
    return json.dumps(s, ensure_ascii=False)


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--conferir", action="store_true", help="só lista o que encontrou, sem gravar nada")
    args = ap.parse_args()

    legendas: dict = {}
    arq_legendas = ORIGINAIS / "legendas.json"
    if arq_legendas.exists():
        legendas = json.loads(arq_legendas.read_text(encoding="utf-8"))

    importacoes, entradas, avisos = [], [], []
    for chave, (nome, lado, minimo, orientacao, alt_padrao) in ESPACOS.items():
        origem = achar(nome)
        if not origem:
            entradas.append(f"  {chave}: null,")
            print(f"  {chave:<13} —  (sem {nome}.jpg em fotos-originais/)")
            continue
        img = Image.open(origem)
        img = ImageOps.exif_transpose(img)
        w, h = img.size
        if max(w, h) < minimo:
            avisos.append(f"{origem.name}: {w}×{h} px é pequena; o ideal é {minimo} px ou mais no lado maior.")
        if orientacao == "vertical" and w > h:
            avisos.append(f"{origem.name}: é horizontal, mas o espaço pede foto vertical.")
        if orientacao == "horizontal" and h > w * 1.05:
            avisos.append(f"{origem.name}: é vertical; vai funcionar, mas o espaço fica melhor com foto horizontal.")
        print(f"  {chave:<13} ←  {origem.name} ({w}×{h})")
        if args.conferir:
            continue

        img = para_srgb(img)
        img.thumbnail((lado, lado), Image.LANCZOS)
        DESTINO.mkdir(parents=True, exist_ok=True)
        saida = DESTINO / f"{nome}.jpg"
        # sem exif= nem icc_profile=: o arquivo sai sem metadados (nada de GPS, aparelho ou data)
        img.save(saida, "JPEG", quality=84, progressive=True, optimize=True, subsampling="4:2:0")

        meta = legendas.get(chave) or legendas.get(nome) or {}
        variavel = "foto" + chave[0].upper() + chave[1:]
        importacoes.append(f'import {variavel} from "@/fotos/{nome}.jpg";')
        partes = [f"src: {variavel}", f"alt: {ts_texto(meta.get('alt') or alt_padrao)}"]
        if meta.get("posicao"):
            partes.append(f"posicao: {ts_texto(meta['posicao'])}")
        entradas.append(f"  {chave}: {{ {', '.join(partes)} }},")

    for a in avisos:
        print(f"  aviso: {a}")
    if args.conferir:
        return 0

    texto = CABECALHO.replace(
        "__IMPORTACOES__", ("\n".join(importacoes) + "\n") if importacoes else ""
    ).replace("__ENTRADAS__", "\n".join(entradas))
    FOTOS_TS.write_text(texto, encoding="utf-8")
    print(f"gravado: {FOTOS_TS.relative_to(RAIZ)} ({len(importacoes)} foto(s))")
    return 0


if __name__ == "__main__":
    sys.exit(main())
