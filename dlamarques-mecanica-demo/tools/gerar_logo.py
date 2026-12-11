#!/usr/bin/env python3
"""
Gera o logo da D’Lamarques em vetor e o ícone da aba.

Saída:
  src/content/logo.ts              contornos do logo redesenhado (Open Sans Bold, como o logo enviado)
  public/marca/logo-dlamarques.svg logo sobre fundo preto
  src/app/icon.svg                 ícone da aba ("D’L" com o fio laranja)

Uso (Python 3.11+):
  pip install fonttools uharfbuzz
  python3 tools/gerar_logo.py
A fonte (Open Sans, OFL, Google Fonts) é baixada para tools/.fontes/ (fora do git).
"""
from __future__ import annotations

import json
import math
import re
import urllib.request
from pathlib import Path

import uharfbuzz as hb
from fontTools.pens.basePen import BasePen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

RAIZ = Path(__file__).resolve().parent.parent
FONTES = RAIZ / "tools" / ".fontes"

FAMILIAS = {
    "logo": "Open+Sans:wght@700",
}


def baixar_fonte(chave: str) -> Path:
    FONTES.mkdir(parents=True, exist_ok=True)
    destino = FONTES / f"{chave}.ttf"
    if destino.exists():
        return destino
    req = urllib.request.Request(
        f"https://fonts.googleapis.com/css2?family={FAMILIAS[chave]}",
        headers={"User-Agent": "Mozilla/4.0"},  # agente antigo → o CSS aponta para .ttf
    )
    css = urllib.request.urlopen(req).read().decode()
    url = re.search(r"url\((https://[^)]+\.ttf)\)", css).group(1)
    destino.write_bytes(urllib.request.urlopen(url).read())
    return destino


# ───────────────────────── composição e contornos ─────────────────────────


def compor(caminho: Path, texto: str):
    """Glifos posicionados (gid, x, y) em unidades da fonte, com ligações contextuais."""
    blob = hb.Blob.from_file_path(str(caminho))
    face = hb.Face(blob)
    fonte = hb.Font(face)
    buf = hb.Buffer()
    buf.add_str(texto)
    buf.guess_segment_properties()
    hb.shape(fonte, buf, {"kern": True, "liga": True, "calt": True, "clig": True})
    x = 0
    saida = []
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        saida.append((info.codepoint, x + pos.x_offset, pos.y_offset))
        x += pos.x_advance
    return saida, x


class PenAchatada(BasePen):
    """Achata curvas em polilinhas (um contorno por lista)."""

    def __init__(self, glyphset, passo=8):
        super().__init__(glyphset)
        self.contornos: list[list[tuple[float, float]]] = []
        self.atual: list[tuple[float, float]] = []
        self.passo = passo

    def _moveTo(self, p):
        self.atual = [p]

    def _lineTo(self, p):
        self.atual.append(p)

    def _curveToOne(self, p1, p2, p3):
        p0 = self.atual[-1]
        n = max(4, int(math.dist(p0, p3) / self.passo))
        for i in range(1, n + 1):
            t = i / n
            mt = 1 - t
            self.atual.append(
                (
                    mt**3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t**3 * p3[0],
                    mt**3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t**3 * p3[1],
                )
            )

    def _qCurveToOne(self, p1, p2):
        p0 = self.atual[-1]
        n = max(4, int(math.dist(p0, p2) / self.passo))
        for i in range(1, n + 1):
            t = i / n
            mt = 1 - t
            self.atual.append(
                (
                    mt * mt * p0[0] + 2 * mt * t * p1[0] + t * t * p2[0],
                    mt * mt * p0[1] + 2 * mt * t * p1[1] + t * t * p2[1],
                )
            )

    def _closePath(self):
        if len(self.atual) > 2:
            self.contornos.append(self.atual)
        self.atual = []

    _endPath = _closePath


def caixa_do_texto(tt: TTFont, glifos):
    gs = tt.getGlyphSet()
    ordem = tt.getGlyphOrder()
    xs, ys = [], []
    for gid, gx, gy in glifos:
        pen = PenAchatada(gs)
        gs[ordem[gid]].draw(TransformPen(pen, (1, 0, 0, 1, gx, gy)))
        for c in pen.contornos:
            for x, y in c:
                xs.append(x)
                ys.append(y)
    return min(xs), min(ys), max(xs), max(ys)


# ───────────────────────── logo ─────────────────────────


def contorno_texto(chave_fonte: str, texto: str, largura_alvo: float, x: float, y_base: float, espaco=0):
    caminho = baixar_fonte(chave_fonte)
    tt = TTFont(caminho)
    glifos, avanco = compor(caminho, texto)
    glifos = [(g, gx + i * espaco, gy) for i, (g, gx, gy) in enumerate(glifos)]
    x0, y0, x1, y1 = caixa_do_texto(tt, glifos)
    s = largura_alvo / (x1 - x0)
    gs = tt.getGlyphSet()
    ordem = tt.getGlyphOrder()
    svg = SVGPathPen(gs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    for gid, gx, gy in glifos:
        gs[ordem[gid]].draw(TransformPen(svg, (s, 0, 0, -s, x - x0 * s + gx * s, y_base - gy * s)))
    return svg.getCommands(), (y1 - y0) * s, (y1) * s


def gerar_logo():
    # Proporções medidas no logo enviado (597×598): nome em 535 px de largura, fio de 3 px,
    # "MECÂNICA AUTOMOTIVA" em 538 px, com sombra laranja-escura deslocada.
    W, H = 600, 170
    nome, _, _ = contorno_texto("logo", "D’LAMARQUES", 536, 32, 70)
    sub, _, _ = contorno_texto("logo", "MECÂNICA AUTOMOTIVA", 538, 31, 152)
    return {"vb": [0, 0, W, H], "nome": nome, "fio": [32, 96, 536, 3], "sub": sub}


def main():
    logo = gerar_logo()
    (RAIZ / "src" / "content" / "logo.ts").write_text(
        "// Gerado por tools/gerar_logo.py — logo redesenhado em vetor (Open Sans Bold, OFL)\n"
        "// a partir da imagem enviada pela oficina. Substituir pelo arquivo original quando chegar.\n\n"
        f"export const logo = {json.dumps(logo, ensure_ascii=False, separators=(',', ':'))} as const;\n"
    )
    vb = logo["vb"]
    fx, fy, fw, fh = logo["fio"]
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb[0]} {vb[1]} {vb[2]} {vb[3]}" width="{vb[2]}" height="{vb[3]}">'
        f'<title>D’Lamarques Mecânica Automotiva</title>'
        f'<rect width="100%" height="100%" fill="#000"/>'
        f'<path d="{logo["nome"]}" fill="#fff"/>'
        f'<rect x="{fx}" y="{fy}" width="{fw}" height="{fh}" fill="#fff"/>'
        f'<path d="{logo["sub"]}" fill="#7a3b17" transform="translate(2.5 3)"/>'
        f'<path d="{logo["sub"]}" fill="#f08a4b"/>'
        "</svg>\n"
    )
    (RAIZ / "public" / "marca").mkdir(parents=True, exist_ok=True)
    (RAIZ / "public" / "marca" / "logo-dlamarques.svg").write_text(svg)

    # ícone da aba: "D’L" do logo, com o fio laranja embaixo
    sigla, _, _ = contorno_texto("logo", "D’L", 40, 12, 40)
    icone = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
        '<rect width="64" height="64" rx="14" fill="#0b0b0b"/>'
        f'<path d="{sigla}" fill="#fff"/>'
        '<rect x="12" y="47" width="40" height="5" rx="2.5" fill="#f08a4b"/>'
        "</svg>\n"
    )
    (RAIZ / "src" / "app" / "icon.svg").write_text(icone)


if __name__ == "__main__":
    main()
