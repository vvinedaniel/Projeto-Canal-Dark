#!/usr/bin/env python3
"""
Gera os traços de caneta da assinatura (e do "4,9") e o logo em vetor.

Saída:
  src/content/tracos.ts   contorno de cada texto manuscrito + "pinceladas" na ordem da escrita
  src/content/logo.ts     contornos do logo redesenhado (Open Sans Bold, como o logo enviado)
  public/marca/logo-dlamarques.svg

Como funciona a escrita (só opacidade, sem stroke-dashoffset):
  1. o texto é composto com HarfBuzz na fonte manuscrita (ligações entre letras);
  2. cada letra é rasterizada e reduzida ao esqueleto (linha central do traço);
  3. o esqueleto vira um grafo, que é percorrido como uma caneta: começa pela ponta
     mais à esquerda, segue sempre a saída mais reta e só levanta a caneta quando acaba;
  4. o percurso é cortado em pinceladas curtas, cada uma com espessura que cobre o traço
     da letra. No navegador, elas formam a máscara do contorno e acendem (opacity 0 → 1)
     uma depois da outra.

Uso (Python 3.11+):
  pip install fonttools uharfbuzz scikit-image scipy numpy
  python3 tools/gerar_tracos.py
As fontes (OFL, Google Fonts) são baixadas para tools/.fontes/ (fora do git).
"""
from __future__ import annotations

import json
import math
import os
import re
import urllib.request
from pathlib import Path

import numpy as np
import uharfbuzz as hb
from fontTools.pens.basePen import BasePen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from scipy import ndimage
from skimage.draw import polygon as sk_polygon
from skimage.morphology import skeletonize

RAIZ = Path(__file__).resolve().parent.parent
FONTES = RAIZ / "tools" / ".fontes"

FAMILIAS = {
    "assinatura": "Birthstone+Bounce:wght@500",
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


# ───────────────────────── esqueleto → percurso de caneta ─────────────────────────

VIZ = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]


def rasterizar(contornos, forma):
    """Preenchimento nonzero (contornos de fontes manuscritas se sobrepõem)."""
    soma = np.zeros(forma, dtype=np.int16)
    for c in contornos:
        arr = np.array(c)
        area = 0.5 * np.sum(arr[:-1, 0] * arr[1:, 1] - arr[1:, 0] * arr[:-1, 1])
        rr, cc = sk_polygon(arr[:, 1], arr[:, 0], forma)
        m = np.zeros(forma, dtype=np.int16)
        m[rr, cc] = 1
        soma += m if area > 0 else -m
    return soma != 0


def arestas_do_esqueleto(esq: np.ndarray):
    pts = set(zip(*np.nonzero(esq)))

    def viz(p):
        return [(p[0] + dy, p[1] + dx) for dy, dx in VIZ if (p[0] + dy, p[1] + dx) in pts]

    grau = {p: len(viz(p)) for p in pts}
    nos = {p for p in pts if grau[p] != 2}
    # junta pixels de nó vizinhos num só nó (aglomerados de cruzamento)
    grupo: dict = {}
    gid = 0
    for p in nos:
        if p in grupo:
            continue
        pilha = [p]
        grupo[p] = gid
        while pilha:
            q = pilha.pop()
            for r in viz(q):
                if r in nos and r not in grupo:
                    grupo[r] = gid
                    pilha.append(r)
        gid += 1

    arestas = []
    visitado = set()
    for p in nos:
        for r in viz(p):
            if r in nos:
                continue
            if (p, r) in visitado:
                continue
            caminho = [p, r]
            anterior, atual = p, r
            while atual not in nos:
                prox = [q for q in viz(atual) if q != anterior and q not in caminho[-3:]]
                if not prox:
                    break
                anterior, atual = atual, prox[0]
                caminho.append(atual)
            visitado.add((p, r))
            if len(caminho) > 1:
                visitado.add((caminho[-1], caminho[-2]))
            arestas.append(caminho)
    # laços fechados sem nó (ex.: um "o" isolado)
    usados = {q for a in arestas for q in a}
    resto = [p for p in pts if p not in usados and grau[p] == 2]
    while resto:
        inicio = resto[0]
        caminho = [inicio]
        anterior, atual = None, inicio
        while True:
            prox = [q for q in viz(atual) if q != anterior and q not in caminho[1:]]
            if not prox or (len(caminho) > 2 and inicio in viz(atual)):
                caminho.append(inicio)
                break
            anterior, atual = atual, prox[0]
            caminho.append(atual)
        usados.update(caminho)
        resto = [p for p in resto if p not in usados]
        arestas.append(caminho)
    return arestas, grupo


def comprimento(c):
    return sum(math.dist(c[i], c[i + 1]) for i in range(len(c) - 1))


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    a, b = np.array(pts[0], float), np.array(pts[-1], float)
    ab = b - a
    n = np.linalg.norm(ab)
    d = [
        abs(ab[0] * (p[1] - a[1]) - ab[1] * (p[0] - a[0])) / n if n else math.dist(p, pts[0])
        for p in pts[1:-1]
    ]
    i = int(np.argmax(d)) + 1
    if d[i - 1] > eps:
        return rdp(pts[: i + 1], eps)[:-1] + rdp(pts[i:], eps)
    return [pts[0], pts[-1]]


def percurso_da_caneta(arestas, grupo, raio):
    """Ordena as arestas como uma caneta: da ponta mais à esquerda, seguindo a saída mais reta."""

    def no(p):
        return grupo.get(p, ("livre", p))

    # poda de rebarbas curtas do esqueleto (pontas de grau 1 menores que a espessura)
    grau_no: dict = {}
    for a in arestas:
        for extremo in (a[0], a[-1]):
            grau_no[no(extremo)] = grau_no.get(no(extremo), 0) + 1
    limpas = []
    for a in arestas:
        ponta = grau_no[no(a[0])] == 1 or grau_no[no(a[-1])] == 1
        ambas = grau_no[no(a[0])] == 1 and grau_no[no(a[-1])] == 1
        lim = 1.6 * max(raio[a[len(a) // 2]], 1.5)
        if ponta and not ambas and comprimento(a) < lim:
            continue
        if comprimento(a) < 1.5:
            continue
        limpas.append(a)

    restantes = list(range(len(limpas)))
    ordem = []  # (lista de pontos (y,x), caneta levantada antes?)
    pos = None
    direcao = None
    while restantes:
        candidatas = []
        if pos is not None:
            for i in restantes:
                a = limpas[i]
                for inv in (False, True):
                    pa = a[-1] if inv else a[0]
                    if no(pa) == no(pos):
                        b = a[::-1] if inv else a
                        k = min(6, len(b) - 1)
                        d = (b[k][0] - b[0][0], b[k][1] - b[0][1])
                        ang = 0.0
                        if direcao is not None:
                            n1 = math.hypot(*d) or 1
                            n2 = math.hypot(*direcao) or 1
                            ang = math.acos(max(-1, min(1, (d[0] * direcao[0] + d[1] * direcao[1]) / (n1 * n2))))
                        candidatas.append((ang, i, inv))
        if candidatas:
            candidatas.sort()
            _, i, inv = candidatas[0]
            levantou = False
        else:
            # caneta levantada: recomeça pela ponta livre mais à esquerda
            melhor = None
            for i in restantes:
                a = limpas[i]
                for inv in (False, True):
                    pa = a[-1] if inv else a[0]
                    grau = grau_no[no(pa)]
                    chave = (0 if grau == 1 else 1, pa[1] - (0 if pos is None else 0), pa[0])
                    if melhor is None or chave < melhor[0]:
                        melhor = (chave, i, inv)
            _, i, inv = melhor
            levantou = True
        a = limpas[i][::-1] if inv else limpas[i]
        restantes.remove(i)
        ordem.append((a, levantou))
        pos = a[-1]
        k = min(6, len(a) - 1)
        direcao = (a[-1][0] - a[-1 - k][0], a[-1][1] - a[-1 - k][1])
    return ordem


def gerar_traco(chave_fonte: str, texto: str, altura_px=420, duracao_ms=1900, pausa_ms=70, pincelada=None):
    caminho = baixar_fonte(chave_fonte)
    tt = TTFont(caminho)
    glifos, _ = compor(caminho, texto)
    x0, y0, x1, y1 = caixa_do_texto(tt, glifos)
    pad = 24
    s = altura_px / (y1 - y0)
    W = int(math.ceil((x1 - x0) * s + 2 * pad))
    H = int(math.ceil((y1 - y0) * s + 2 * pad))
    mat = (s, 0, 0, -s, -x0 * s + pad, y1 * s + pad)

    gs = tt.getGlyphSet()
    ordem_g = tt.getGlyphOrder()
    # inteiros bastam: 1 unidade fica abaixo de meio pixel na tela, e o HTML encolhe um terço
    svg = SVGPathPen(gs, ntos=lambda v: str(round(v)))
    traco_total = []
    for gid, gx, gy in glifos:
        nome = ordem_g[gid]
        tp = TransformPen(svg, (mat[0], 0, 0, mat[3], mat[4] + gx * s, mat[5] - gy * s))
        gs[nome].draw(tp)
        pen = PenAchatada(gs, passo=6)
        gs[nome].draw(TransformPen(pen, (mat[0], 0, 0, mat[3], mat[4] + gx * s, mat[5] - gy * s)))
        if not pen.contornos:
            continue
        cheio = rasterizar(pen.contornos, (H, W))
        if cheio.sum() < 10:
            continue
        raio = ndimage.distance_transform_edt(cheio)
        esq = skeletonize(cheio)
        arestas, grupo = arestas_do_esqueleto(esq)
        rmap = {p: raio[p] for a in arestas for p in a}
        for a, levantou in percurso_da_caneta(arestas, grupo, rmap):
            r = max(rmap[p] for p in a)
            pts = rdp([(float(p[1]), float(p[0])) for p in a], 0.7)
            traco_total.append({"pts": pts, "w": float(2 * r + 3.0), "levantou": levantou or not traco_total})

    # recorte em pinceladas curtas e tempos
    comp_total = sum(comprimento(t["pts"]) for t in traco_total)
    pausas = sum(1 for t in traco_total if t["levantou"]) * pausa_ms
    vel = comp_total / max(300, duracao_ms - pausas)  # px por ms
    segs = []
    tempo = 0.0
    for t in traco_total:
        if t["levantou"] and segs:
            tempo += pausa_ms
        passo = pincelada or max(6.0, t["w"] * 0.9)
        pts = t["pts"]
        # reamostra a polilinha a cada `passo`
        amostras = [pts[0]]
        resto = 0.0
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]
            d = math.dist(a, b)
            pos = passo - resto
            while pos <= d:
                f = pos / d
                amostras.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
                pos += passo
            resto = (resto + d) % passo if d else resto
        if math.dist(amostras[-1], pts[-1]) > 0.5:
            amostras.append(pts[-1])
        for i in range(len(amostras) - 1):
            a, b = amostras[i], amostras[i + 1]
            segs.append([round(a[0]), round(a[1]), round(b[0]), round(b[1]), round(t["w"]), round(tempo)])
            tempo += math.dist(a, b) / vel
    return {"vb": [0, 0, W, H], "d": svg.getCommands(), "segs": segs, "dur": round(tempo)}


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
    tracos = {
        "assinatura": gerar_traco("assinatura", "D’Lamarques", altura_px=420, duracao_ms=2100),
        "nota": gerar_traco("assinatura", "4,9", altura_px=360, duracao_ms=1100, pausa_ms=120),
        "garantido": gerar_traco("assinatura", "Garantido", altura_px=300, duracao_ms=900),
    }
    # o carimbo não é escrito, só bate: guarda apenas o contorno
    tracos["garantido"]["segs"] = []
    tracos["garantido"]["dur"] = 0

    cab = (
        "// Gerado por tools/gerar_tracos.py — não edite à mão.\n"
        "// d: contorno do texto manuscrito (Birthstone Bounce, OFL).\n"
        "// segs: pinceladas na ordem da escrita [x1, y1, x2, y2, espessura, atraso em ms].\n\n"
        "export type Traco = {\n  vb: [number, number, number, number];\n  d: string;\n"
        "  segs: [number, number, number, number, number, number][];\n  dur: number;\n};\n\n"
    )
    corpo = "".join(
        f"export const {k}: Traco = {json.dumps(v, separators=(',', ':'))};\n\n" for k, v in tracos.items()
    )
    (RAIZ / "src" / "content").mkdir(parents=True, exist_ok=True)
    (RAIZ / "src" / "content" / "tracos.ts").write_text(cab + corpo)

    logo = gerar_logo()
    (RAIZ / "src" / "content" / "logo.ts").write_text(
        "// Gerado por tools/gerar_tracos.py — logo redesenhado em vetor (Open Sans Bold, OFL)\n"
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
    for k, v in tracos.items():
        print(k, "viewBox", v["vb"], "pinceladas", len(v["segs"]), "duração", v["dur"], "ms")


if __name__ == "__main__":
    main()
