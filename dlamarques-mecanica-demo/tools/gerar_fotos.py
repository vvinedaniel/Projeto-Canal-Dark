"""Baixa, trata e grava as fotos da demo em src/fotos/.

Duas origens, registradas em docs/a-confirmar.md e no rodapé:
- Fachada: as duas fotos públicas da ficha da oficina no Google Maps (consultadas em 11/12/2026).
  Placas dos carros e o rosto do pedestre são borrados aqui.
- Serviços: fotos ilustrativas do Unsplash (Licença Unsplash: uso comercial livre, sem pedir
  autorização). Sem pessoas reconhecíveis: só mãos, peças e motores.

Tratamento: corte, um tom comum (menos saturação, contraste leve, sombras quentes) para as fotos
conversarem com o preto/laranja do logo, e JPEG progressivo. O next/image gera os tamanhos.

    pip install pillow numpy
    python tools/gerar_fotos.py
"""

from __future__ import annotations

import io
import urllib.request
from pathlib import Path

import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "src" / "fotos"
CACHE = RAIZ / "tools" / ".fotos"

GOOGLE = "https://lh3.googleusercontent.com/grass-cs/"
UNSPLASH = "https://images.unsplash.com/"

# caixas em coordenadas de uma foto de 1200 px de largura: (x0, y0, x1, y1)
FOTOS = {
    "fachada-entrada": {
        "url": GOOGLE
        + "AABkmLcG0UAGFKimi3_pLK0i8gf9b-ei3VuMdjIIWSgz-YvJxZxjwapOiG88ubOl5qSVFiUe1UYzOxTUeddSLUO2aAiPI20lpJQvfKpaijmgEFR_GhiuxA8eaegbAvrJ7v6g3NQiGMs=w1280-h960-k-no",
        "borrar": [(116, 606, 202, 646), (809, 677, 895, 718), (138, 517, 186, 547), (962, 632, 1008, 674)],
        "saturacao": 0.85,
        "largura": 1280,
    },
    "fachada-rua": {
        "url": GOOGLE
        + "AABkmLdxGiwA5SxtoW8rzs576N18yNZR8jWyumQHlLx3jzJKqqACQPBxvJtIxNKZg6BbV-xl-Lpducp3ggXY9W65WexAsAApAbcgGnLcqAE-lxQD_WziTBwewOSG689j6Ohq3k_Hzbjj0Q=w1280-h960-k-no",
        "borrar": [(919, 519, 950, 537), (514, 534, 543, 552), (874, 480, 906, 504)],
        "saturacao": 0.85,
        "largura": 1280,
    },
    "servico-revisao": {"url": UNSPLASH + "photo-1487754180451-c456f719a1fc", "foco": (0.5, 0.55)},
    "servico-freios": {"url": UNSPLASH + "photo-1696494561430-de087dd0bd69", "foco": (0.5, 0.5)},
    "servico-suspensao": {"url": UNSPLASH + "photo-1769218402167-b0ef15eaf7cc", "foco": (0.5, 0.5)},
    "servico-embreagem": {"url": UNSPLASH + "photo-1774977866250-89aec8731911", "foco": (0.5, 0.55)},
    "servico-motor": {"url": UNSPLASH + "photo-1619642751034-765dfdf7c58e", "foco": (0.45, 0.5)},
    "servico-arrefecimento": {"url": UNSPLASH + "photo-1795575634160-1306791fc891", "foco": (0.45, 0.5)},
    "servico-outro": {"url": UNSPLASH + "photo-1792793195955-215d901ef9fc", "foco": (0.55, 0.5)},
}


def baixar(nome: str, url: str) -> Image.Image:
    CACHE.mkdir(parents=True, exist_ok=True)
    arq = CACHE / f"{nome}.jpg"
    if not arq.exists():
        if url.startswith(UNSPLASH):
            url += "?w=1600&q=90&fm=jpg"
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        arq.write_bytes(urllib.request.urlopen(req, timeout=60).read())
    return Image.open(io.BytesIO(arq.read_bytes())).convert("RGB")


def borrar(img: Image.Image, caixas) -> Image.Image:
    """Pixeliza e desfoca cada caixa: placa ou rosto ficam ilegíveis em qualquer ampliação."""
    k = img.width / 1200
    for x0, y0, x1, y1 in caixas:
        caixa = tuple(round(v * k) for v in (x0, y0, x1, y1))
        trecho = img.crop(caixa)
        w, h = trecho.size
        trecho = trecho.resize((max(1, w // 9), max(1, h // 9)), Image.BILINEAR).resize((w, h), Image.BILINEAR)
        img.paste(trecho.filter(ImageFilter.GaussianBlur(2)), caixa[:2])
    return img


def cortar(img: Image.Image, proporcao: float, foco: tuple[float, float]) -> Image.Image:
    w, h = img.size
    if w / h > proporcao:
        nw, nh = round(h * proporcao), h
    else:
        nw, nh = w, round(w / proporcao)
    x = min(max(0, round(foco[0] * w - nw / 2)), w - nw)
    y = min(max(0, round(foco[1] * h - nh / 2)), h - nh)
    return img.crop((x, y, x + nw, y + nh))


def tom(img: Image.Image, saturacao: float) -> Image.Image:
    """Tom comum: menos saturação, contraste leve e sombras puxadas para o marrom do logo."""
    img = ImageEnhance.Color(img).enhance(saturacao)
    img = ImageEnhance.Contrast(img).enhance(1.06)
    a = np.asarray(img).astype(np.float32) / 255
    lum = a.mean(axis=2, keepdims=True)
    sombra = np.clip(1 - lum * 1.6, 0, 1) * 0.10  # só nas partes escuras
    quente = np.array([0.478, 0.231, 0.090], dtype=np.float32)  # #7a3b17
    a = a * (1 - sombra) + quente * sombra
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def main():
    SAIDA.mkdir(parents=True, exist_ok=True)
    for nome, f in FOTOS.items():
        img = baixar(nome, f["url"])
        if "borrar" in f:
            img = borrar(img, f["borrar"])
        else:
            img = cortar(img, 3 / 2, f["foco"])
        img = tom(img, f.get("saturacao", 0.6))
        largura = f.get("largura", 1200)
        if img.width > largura:
            img = img.resize((largura, round(img.height * largura / img.width)), Image.LANCZOS)
        destino = SAIDA / f"{nome}.jpg"
        img.save(destino, quality=84, optimize=True, progressive=True)
        print(f"{destino.relative_to(RAIZ)}  {img.width}x{img.height}  {destino.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
