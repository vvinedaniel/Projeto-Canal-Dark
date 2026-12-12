"""Gera a imagem de compartilhamento (src/app/opengraph-image.jpg, 1200×630).

É a imagem que aparece quando o link da demo é enviado no WhatsApp. Feita só com tipografia e
véus (Fraunces + Manrope, cores do site), sem foto: quando os retratos chegarem, dá para trocar
o fundo pelo retrato do topo (--retrato caminho/da/foto.jpg).

    pip install pillow numpy
    python tools/gerar_capa.py [--retrato src/fotos/retrato.jpg]
"""

from __future__ import annotations

import argparse
import re
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
FONTES = RAIZ / "tools" / ".fontes"
SAIDA = RAIZ / "src" / "app" / "opengraph-image.jpg"
L, A = 1200, 630

CAFE = (34, 19, 14)
MARFIM = (246, 239, 230)
PESSEGO = (228, 181, 163)
OURO = (179, 143, 90)

# API de CSS do Google Fonts: com um navegador antigo ela devolve .ttf (o Pillow lê direto)
CSS = "https://fonts.googleapis.com/css2?family={}&display=swap"
UA_ANTIGO = "Mozilla/5.0 (Windows NT 6.1) AppleWebKit/534.30 (KHTML, like Gecko) Safari/534.30"
FAMILIAS = {
    "fraunces-300.ttf": "Fraunces:opsz,wght@144,300",
    "fraunces-300-italico.ttf": "Fraunces:ital,opsz,wght@1,144,300",
    "manrope-600.ttf": "Manrope:wght@600",
}


def fonte(nome: str, tamanho: int) -> ImageFont.FreeTypeFont:
    FONTES.mkdir(parents=True, exist_ok=True)
    arq = FONTES / nome
    if not arq.exists():
        req = urllib.request.Request(CSS.format(FAMILIAS[nome]), headers={"User-Agent": UA_ANTIGO})
        css = urllib.request.urlopen(req, timeout=30).read().decode()
        # a API divide a fonte por alfabeto; o bloco "/* latin */" tem os acentos do português
        blocos = re.findall(r"/\*\s*([\w-]+)\s*\*/\s*@font-face\s*{([^}]*)}", css)
        corpo = next((c for n, c in blocos if n == "latin"), css)
        url = re.search(r"url\((https://[^)]+)\)", corpo).group(1)
        arq.write_bytes(urllib.request.urlopen(url, timeout=30).read())
    return ImageFont.truetype(str(arq), tamanho)


def fundo(retrato: Path | None) -> Image.Image:
    if retrato:
        im = Image.open(retrato).convert("RGB")
        esc = max(L / im.width, A / im.height)
        im = im.resize((round(im.width * esc), round(im.height * esc)), Image.LANCZOS)
        x = (im.width - L) // 2
        im = im.crop((x, 0, x + L, A))
    else:
        y, x = np.mgrid[0:A, 0:L].astype(np.float32)
        base = np.zeros((A, L, 3), np.float32) + np.array(CAFE, np.float32)
        luz = np.exp(-(((x - 860) / 300) ** 2 + ((y - 230) / 230) ** 2))[..., None]
        base += luz * (np.array(PESSEGO) - np.array(CAFE)) * 0.32
        mogno = np.exp(-(((x - 1000) / 380) ** 2 + ((y - 560) / 260) ** 2))[..., None]
        base += mogno * (np.array((111, 62, 50)) - np.array(CAFE)) * 0.5
        im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8))
    # sombra à esquerda para o texto
    y, x = np.mgrid[0:A, 0:L].astype(np.float32)
    sombra = np.clip(1 - x / 760, 0, 1)[..., None] * 0.78
    arr = np.asarray(im).astype(np.float32)
    arr = arr * (1 - sombra) + np.array((23, 12, 8)) * sombra
    return Image.fromarray(arr.astype(np.uint8))


def veus(im: Image.Image) -> Image.Image:
    camada = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    d.rectangle((700, -20, 930, A + 20), fill=(*PESSEGO, 46))
    d.rectangle((640, -20, 760, A + 20), fill=(234, 223, 208, 26))
    camada = camada.filter(ImageFilter.GaussianBlur(28))
    linhas = ImageDraw.Draw(camada)
    linhas.line((930, 40, 930, A - 40), fill=(*OURO, 150), width=1)
    linhas.line((0, 452, L, 452), fill=(*OURO, 70), width=1)
    return Image.alpha_composite(im.convert("RGBA"), camada).convert("RGB")


def grao(im: Image.Image) -> Image.Image:
    rng = np.random.default_rng(7)
    ruido = rng.normal(0, 5, (A, L, 1))
    arr = np.clip(np.asarray(im).astype(np.float32) + ruido, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--retrato", type=Path)
    args = ap.parse_args()

    im = veus(fundo(args.retrato))
    d = ImageDraw.Draw(im)
    x = 72
    sobre = fonte("manrope-600.ttf", 19)
    d.text((x, 118), "DRA. IVONY SOUZA  ·  ARACAJU", font=sobre, fill=OURO, spacing=0)
    d.text((x, 160), "Estética", font=fonte("fraunces-300.ttf", 112), fill=MARFIM)
    d.text((x, 270), "regenerativa", font=fonte("fraunces-300-italico.ttf", 112), fill=PESSEGO)
    d.text((x, 470), "Rejuvenescimento natural e planejado.", font=fonte("fraunces-300.ttf", 36), fill=MARFIM)
    d.text((x, 536), "Agenda online · atendimento somente com hora marcada", font=fonte("manrope-600.ttf", 20), fill=(246, 239, 230))
    grao(im).save(SAIDA, quality=86, optimize=True, progressive=True)
    print("gravado:", SAIDA.relative_to(RAIZ))


if __name__ == "__main__":
    main()
