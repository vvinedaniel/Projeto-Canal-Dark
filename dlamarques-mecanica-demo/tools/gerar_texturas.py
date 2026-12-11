#!/usr/bin/env python3
"""Texturas geradas por código (nenhuma foto): papel marfim, papel preto, falhas de tinta do carimbo
e concreto claro (piso/parede de oficina)."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent / "public" / "textura"
RAIZ.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(944)


def ruido_tileavel(n, escala):
    """Ruído suave e repetível (soma de senos com fases aleatórias)."""
    y, x = np.mgrid[0:n, 0:n] / n * 2 * np.pi
    acc = np.zeros((n, n))
    for k in range(1, escala + 1):
        for _ in range(3):
            fx, fy = rng.integers(-k, k + 1, 2)
            acc += np.sin(fx * x + fy * y + rng.uniform(0, 6.28)) / k
    return (acc - acc.min()) / (acc.max() - acc.min())


def fibras(n, qtd, comp):
    img = Image.new("L", (n, n), 0)
    px = img.load()
    for _ in range(qtd):
        x, y = rng.uniform(0, n, 2)
        ang = rng.uniform(0, np.pi)
        for t in range(int(rng.uniform(comp * 0.4, comp))):
            xi, yi = int(x + np.cos(ang) * t) % n, int(y + np.sin(ang) * t) % n
            px[xi, yi] = min(255, px[xi, yi] + int(rng.uniform(40, 110)))
    return np.asarray(img.filter(ImageFilter.GaussianBlur(0.6)), dtype=float) / 255


def salvar_alpha(nome, alpha, cor):
    a = np.clip(alpha * 255, 0, 255).astype(np.uint8)
    rgba = np.zeros((*a.shape, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = cor
    rgba[..., 3] = a
    Image.fromarray(rgba, "RGBA").save(RAIZ / nome.replace(".png", ".webp"), quality=82, method=6)


n = 320
grao = rng.random((n, n))
nuvem = ruido_tileavel(n, 5)
# papel marfim: manchas suaves + grão + fibras escuras (aplicado em multiply por cima do fundo)
salvar_alpha("papel.png", 0.05 * nuvem + 0.045 * grao + 0.12 * fibras(n, 70, 26), (70, 52, 30))
# papel preto: grão claro bem leve + fibras
salvar_alpha("papel-preto.png", 0.035 * grao + 0.03 * nuvem + 0.07 * fibras(n, 50, 22), (255, 240, 220))

# carimbo: máscara com falhas de tinta (branco = tinta, transparente = falha)
m = 400
base = ruido_tileavel(m, 9)
pont = rng.random((m, m))
falha = (base > 0.78) | (pont > 0.94)
tinta = np.where(falha, 0.0, 1.0) * (0.82 + 0.18 * rng.random((m, m)))
tinta_img = Image.fromarray((tinta * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
salvar_alpha("carimbo.png", np.asarray(tinta_img, dtype=float) / 255, (255, 255, 255))
# concreto claro: manchas largas + grão + poros escuros e alguns pontos de agregado claro.
# Fica por último para não mudar a sequência aleatória das texturas acima.
c = 400
manchas = ruido_tileavel(c, 4)
miudo = ruido_tileavel(c, 14)
grao_c = np.asarray(Image.fromarray((rng.random((c, c)) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.5)), dtype=float) / 255
poros = np.zeros((c, c))
for _ in range(900):
    x, y = rng.integers(0, c, 2)
    r = rng.choice([1, 1, 1, 2])
    poros[max(0, y - r + 1):y + r, max(0, x - r + 1):x + r] = rng.uniform(0.35, 0.8)
poros = np.asarray(Image.fromarray((poros * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), dtype=float) / 255
salvar_alpha("concreto.png", 0.10 * manchas + 0.05 * miudo + 0.07 * grao_c + 0.32 * poros, (38, 34, 30))

for f in sorted(RAIZ.iterdir()):
    print(f.name, f.stat().st_size)
