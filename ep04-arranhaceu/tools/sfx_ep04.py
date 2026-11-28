#!/usr/bin/env python3
"""Efeitos sonoros + trilha do ep. 04 ("Por que os arranha-céus não afundam?").

Reaproveita a biblioteca de síntese do ep. 01 (tools/sfx.py) e os sons de obra do ep. 03 (tools/sfx_ep03.py: diesel,
escavação, obra, rebobinar, vibro) e acrescenta os sons novos deste episódio: perfuratriz rotativa, martelo do SPT,
guincho/grua com cabo, betoneira (tambor girando), bomba de concreto (pistões), concreto escorrendo, fluido estabilizante
borbulhando, vergalhões, martelete (arrasamento), vento no alto do prédio, rangido/fissuras do prédio da simulação e
alarme de movimento da grua. Tudo sintetizado (numpy/scipy), determinístico. Gera audio/sfx.wav (estéreo, 48 kHz).
Os tempos são os mesmos da tela (src/sets/obra/state.js).

Uso:  python3 tools/sfx_ep04.py [-q]      (tools/mix.sh chama este arquivo)
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfx as S  # noqa: E402
import sfx_ep03 as E3  # noqa: E402  (registra diesel, escavacao, obra, rebobinar, vibro...)
from sfx import (C, SR, bp, lp, hp, unit_rms, colored, wobble, tt, damped, bubble_field,  # noqa: E402
                 mono_to_st, smoothstep, envpts, sec)

DUR = 121.0
S.DUR = DUR
S.N = int(round(DUR * SR))
S.SEED = 20261128
_ticks = E3._ticks


# =====================================================================================
# sons novos
# =====================================================================================

def perfuratriz(n, rng, giro=1.6, carga=0.7):
    """Perfuratriz rotativa: diesel pesado sob carga + mesa rotativa (engrenagens) + kelly raspando o solo."""
    t = tt(n)
    eng = E3.diesel(n, rng, rpm=1500, cil=6, hid=0.9, accel=[(0, 0.9), (0.6, 1.15), (n / SR, 1.1)])
    gear = np.sin(2 * np.pi * np.cumsum(np.full(n, 23 * giro * 7)) / SR)
    gear = unit_rms(bp(gear * (0.6 + 0.4 * np.sin(2 * np.pi * giro * t) ** 2), 120, 1800))
    scrape = unit_rms(bp(colored(n, rng, 1.0), 180, 2600)) * (0.55 + 0.45 * np.abs(np.sin(np.pi * giro * t)))
    grit = 0.5 * _ticks(n, rng, 70 * carga, 500, 3500, dec=(0.002, 0.006))
    out = 0.9 * eng + mono_to_st(0.35 * gear + carga * 0.55 * scrape, -0.1) + grit
    return lp(out, 5500)


def despejo_solo(n, rng):
    """Caçamba da perfuratriz despejando solo úmido: chiado grosso + pedras + baque."""
    t = tt(n)
    e = smoothstep(t / 0.06) * np.exp(-t / 0.7)
    out = np.zeros((2, n))
    for ch in (0, 1):
        out[ch] = e * unit_rms(lp(colored(n, rng, 1.2), 1400))
    out += 0.5 * _ticks(n, rng, 50, 300, 2500) * e
    out += 0.8 * mono_to_st(S.baque(n, rng, f=62, decay=0.3, hollow=150, lpf=420), 0)
    return out


def martelo_spt(n, rng, rate=1.1):
    """SPT: martelo de 65 kg caindo na cabeça de bater (batida seca de aço + baque grave), corda e roldana."""
    out = np.zeros((2, n))
    for t0 in np.arange(0.08, n / SR - 0.1, 1 / rate):
        i = sec(t0)
        m = n - i
        hit = damped(m, [210, 640, 1460, 2890], [0.12, 0.06, 0.03, 0.015], [1, 0.6, 0.35, 0.2])
        thud = lp(rng.standard_normal(m) * np.exp(-np.arange(m) / (0.03 * SR)), 300)
        out[:, i:] += mono_to_st(unit_rms(hit) * 0.9 + 0.8 * unit_rms(thud) * np.exp(-np.arange(m) / (0.15 * SR)), -0.15)
        # roldana/corda subindo o martelo até o próximo golpe
        j, mm = sec(t0 + 0.25), sec(min(1 / rate - 0.3, 0.6))
        if j + mm < n and mm > 100:
            sq = np.sin(2 * np.pi * np.cumsum(np.linspace(700, 950, mm)) / SR) * np.hanning(mm)
            out[:, j:j + mm] += mono_to_st(0.18 * sq, 0.1)
    return out


def guincho(n, rng, f=180.0, sobe=1.0):
    """Guincho de guindaste/grua: motor elétrico/hidráulico com tom subindo + cabo rangendo + tilintar de corrente."""
    t = tt(n)
    k = t / max(t[-1], 1e-6)
    fm = f * (1 + 0.35 * sobe * smoothstep(np.clip(k * 3, 0, 1))) * (1 + 0.01 * wobble(n, rng, 3, -1, 1))
    ph = 2 * np.pi * np.cumsum(fm) / SR
    whine = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    cable = unit_rms(bp(colored(n, rng, 0.4), 1800, 5000)) * (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 0.9 * t)))
    out = mono_to_st(unit_rms(lp(whine, 1600)) * 0.7 + 0.25 * cable, 0.2)
    out += 0.25 * _ticks(n, rng, 6, 2000, 6000, dec=(0.004, 0.01))
    return out


def betoneira(n, rng, giro=0.25):
    """Caminhão betoneira: diesel em marcha lenta + tambor girando com concreto (rumor + cascalho rolando)."""
    t = tt(n)
    eng = E3.diesel(n, rng, rpm=1100, cil=6, hid=0.4)
    churn = unit_rms(lp(colored(n, rng, 1.4), 700)) * (0.6 + 0.4 * np.sin(2 * np.pi * giro * t) ** 2)
    gravel = 0.6 * _ticks(n, rng, 140, 400, 2600, dec=(0.003, 0.01)) * (0.5 + 0.5 * np.sin(2 * np.pi * giro * 2 * t) ** 2)
    return 0.7 * eng + mono_to_st(0.8 * churn, -0.2) + gravel


def bomba_concreto(n, rng, ciclo=1.1):
    """Bomba de concreto (lança ou estacionária): pistões alternando (baques ritmados + chiado hidráulico) sobre diesel."""
    out = 0.65 * E3.diesel(n, rng, rpm=1700, cil=6, hid=1.0)
    for t0 in np.arange(0.1, n / SR - 0.2, ciclo):
        i = sec(t0)
        m = n - i
        b = S.baque(m, rng, f=58, decay=0.22, hollow=140, lpf=380)
        swish = bp(rng.standard_normal(m), 400, 2400) * np.exp(-np.arange(m) / (0.12 * SR))
        out[:, i:] += mono_to_st(0.9 * np.asarray(b if np.ndim(b) == 1 else np.mean(b, 0)) + 0.3 * unit_rms(swish), 0.15)
    return out


def concreto(n, rng, visc=1.0):
    """Concreto fresco escorrendo/lançado: massa pesada e úmida (ruído grave pulsante + glops)."""
    t = tt(n)
    mass = unit_rms(lp(colored(n, rng, 1.6), 600)) * (0.6 + 0.4 * wobble(n, rng, 1.6, 0.3, 1.0))
    glop = unit_rms(bubble_field(n, rng, 14 * visc, 70, 240, width=0.5, xi=(0.15, 0.35)))
    slap = 0.4 * _ticks(n, rng, 20, 200, 1500, dec=(0.004, 0.012))
    return mono_to_st(mass, 0) * 0.8 + 0.5 * glop + slap


def lama(n, rng, rate=30):
    """Fluido estabilizante: lama borbulhando e circulando (bolhas graves e viscosas + fluxo)."""
    b = unit_rms(bubble_field(n, rng, rate, 90, 380, width=0.6, xi=(0.12, 0.3), dmul=1.4))
    f = S.agua_corrente(n, rng, lo=90, hi=900, bubbles=10, bfmin=120, bfmax=400, lp_f=800)
    return 0.7 * b + 0.5 * f


def vergalhao(n, rng, batidas=10):
    """Vergalhões sendo assentados e amarrados: tilintar de barras longas, arame torcido."""
    out = np.zeros((2, n))
    for k in range(batidas):
        t0 = (k + rng.uniform(0.0, 0.8)) * n / SR / batidas
        i = sec(t0)
        m = n - i
        if m < 200:
            continue
        f0 = rng.uniform(900, 1700)
        ring = damped(m, [f0, f0 * 2.76, f0 * 5.4], [0.25, 0.12, 0.05], [1, 0.5, 0.25])
        out[:, i:] += mono_to_st(unit_rms(ring) * rng.uniform(0.4, 1.0), rng.uniform(-0.6, 0.6))
    out += 0.2 * _ticks(n, rng, 25, 3000, 8000, dec=(0.001, 0.003))
    return out


def martelete(n, rng, rate=22.0):
    """Martelete pneumático (arrasamento das cabeças): golpes rápidos + compressor + concreto lascando."""
    t = tt(n)
    on = (np.mod(t, 1.4) < 0.95).astype(float)
    imp = np.maximum(0, np.sin(2 * np.pi * rate * t)) ** 12 * on
    body = unit_rms(bp(imp + 0.2 * rng.standard_normal(n) * imp, 300, 4500))
    chips = 0.5 * _ticks(n, rng, 40, 1500, 6000) * on
    comp = 0.35 * E3.diesel(n, rng, rpm=1800, cil=4)
    return mono_to_st(body, -0.2) + chips + comp


def vento_alto(n, rng, forca=1.0):
    """Vento no alto do prédio: rajadas largas, assobio em quinas, ruído grave de pressão."""
    t = tt(n)
    gust = 0.45 + 0.55 * wobble(n, rng, 0.22, 0, 1) ** 1.5
    out = np.zeros((2, n))
    for ch in (0, 1):
        air = unit_rms(bp(colored(n, rng, 0.9), 150, 2600)) * gust
        whistle = np.sin(2 * np.pi * np.cumsum(620 + 180 * wobble(n, rng, 0.3, -1, 1)) / SR) * smoothstep(np.clip(gust - 0.55, 0, 1) * 2.2)
        low = unit_rms(lp(colored(n, rng, 2.0), 90)) * gust
        out[ch] = air + 0.08 * forca * whistle + 0.6 * low
    return out * forca


def rangido_predio(n, rng):
    """Simulação: estrutura rangendo, estalos de fissura e solo cedendo (grave)."""
    t = tt(n)
    cre = E3.rangido(n, rng, f=95.0)
    cracks = np.zeros((2, n))
    for t0 in (0.35, 0.9, 1.25, 1.7):
        if t0 < n / SR - 0.1:
            i = sec(t0)
            m = n - i
            c = bp(rng.standard_normal(m), 1200, 7000) * np.exp(-np.arange(m) / (0.02 * SR))
            cracks[:, i:] += mono_to_st(unit_rms(c), rng.uniform(-0.5, 0.5))
    sink = mono_to_st(unit_rms(lp(colored(n, rng, 2.0), 110)) * smoothstep(np.clip(t / 0.8, 0, 1)), 0)
    return 0.7 * cre + 0.5 * cracks + 0.8 * sink


def alarme_grua(n, rng):
    """Bipe intermitente de movimento de máquina/grua (ao longe)."""
    t = tt(n)
    beep = np.sin(2 * np.pi * 1350 * t) * (np.mod(t, 0.9) < 0.35)
    return mono_to_st(0.5 * lp(beep, 3000), 0.4)


def nivel(n, rng):
    """Leitura topográfica: cliques do nível óptico e bipe suave de registro."""
    t = tt(n)
    out = 0.6 * mono_to_st(np.asarray(S.clique(n, rng) if np.ndim(S.clique(n, rng)) == 1 else np.mean(S.clique(n, rng), 0)), 0.2)
    i = sec(min(0.6, n / SR * 0.5))
    m = min(n - i, sec(0.18))
    if m > 0:
        out[:, i:i + m] += mono_to_st(0.25 * np.sin(2 * np.pi * 1760 * np.arange(m) / SR) * np.hanning(m), 0.2)
    return out


for fn in (perfuratriz, despejo_solo, martelo_spt, guincho, betoneira, bomba_concreto, concreto, lama, vergalhao,
           martelete, vento_alto, rangido_predio, alarme_grua, nivel):
    S.SYNTHS[fn.__name__] = fn

ZOOM = dict(f0=650, f1=2000, f2=850, bw=0.95, sub=0.0)
DESCE = dict(f0=1800, f1=500, f2=90, bw=1.2, sub=0.5)     # câmera mergulhando para o subsolo

# =====================================================================================
# LISTA DE DEIXAS (tempo s, duração s, tipo, ganho dB, ...) — mesmos tempos da tela (src/sets/obra/state.js)
# Narração sempre em primeiro plano: os ganhos aqui são relativos e o mix.sh faz o ducking sob a voz.
# =====================================================================================
S.CUES = [
    C(0.00, DUR, 'pad', -10, bus='trilha', fi=0.6, fo=1.2),
    # ---- 1–3 presente: prédio pronto, revelação, simulação (0–10,8) -----------------------------
    C(0.00, 1.80, 'impacto', -2, bus='hero', fi=0.0, fo=0.4, rev=('hall', -12), f_hi=70, f_lo=34, decay=0.55, bright=2200, body=0.9),
    C(0.00, 10.6, 'vento_alto', -20, bus='amb', fi=0.3, fo=0.8, forca=0.6),
    C(0.20, 8.00, 'carro', -22, bus='amb', fi=0.6, fo=0.8),
    C(3.40, 1.60, 'whoosh', -9, peak=0.5, **DESCE),
    C(4.40, 3.40, 'rumor_profundo', -10, fi=0.4, fo=0.6),
    C(5.20, 2.40, 'shimmer', -14, fi=0.3, fo=0.6),
    C(8.40, 2.30, 'rangido_predio', -9, fi=0.1, fo=0.4),
    C(10.70, 1.80, 'rebobinar', -7, fi=0.05, fo=0.35, rev=('hall', -14)),
    # ---- 5–7 sondagem (12,4–28,4) ---------------------------------------------------------------
    C(12.40, 16.0, 'carro', -24, bus='amb', fi=0.8, fo=0.8),
    C(13.40, 2.40, 'diesel', -13, fi=0.3, fo=0.5, rpm=900, cil=6, re=0.6),
    C(15.40, 1.80, 'obra', -15, batidas=5, f0=620),
    C(17.90, 3.60, 'martelo_spt', -10, fi=0.02, fo=0.2, rate=1.25),
    C(20.20, 1.20, 'vergalhao', -18, batidas=3),
    C(21.00, 1.00, 'perfuratriz', -18, fi=0.2, fo=0.3, giro=3.0, carga=0.4),
    C(21.40, 1.90, 'martelo_spt', -15, fi=0.1, fo=0.3, rate=2.2),
    C(23.80, 2.80, 'shimmer', -13, fi=0.3, fo=0.5),
    C(25.40, 2.60, 'subida', -16, fi=0.4, fo=0.6),
    C(28.00, 1.20, 'diesel', -15, fi=0.2, fo=0.4, rpm=950),
    # ---- 8 preparação: parede diafragma e escavação (28,9–32,2) --------------------------------------
    C(28.80, 3.60, 'diesel', -11, bus='amb', fi=0.3, fo=0.4, rpm=980, hid=0.9, re=0.3),
    C(29.00, 1.50, 'guincho', -14, f=150),
    C(29.40, 2.40, 'escavacao', -10, golpes=(0.1, 0.9, 1.7), despejos=(0.6, 1.4, 2.2)),
    C(30.40, 1.60, 'lama', -17, fi=0.2, fo=0.4),
    C(31.20, 1.00, 'diesel', -16, rpm=1100, re=0.5),
    # ---- 9–12 estaca da frente (32,2–45,5) -------------------------------------------------------
    C(32.20, 1.30, 'diesel', -11, fi=0.2, fo=0.2, rpm=1000, hid=0.8, accel=[(0, 1.0), (0.8, 1.2), (1.3, 1.0)]),
    C(33.40, 0.90, 'guincho', -14, f=210),
    C(33.50, 0.80, 'clank', -12),
    C(34.30, 4.30, 'perfuratriz', -8, fi=0.2, fo=0.3, giro=1.5, carga=0.8),
    C(35.60, 0.90, 'despejo_solo', -10),
    C(37.20, 0.90, 'despejo_solo', -11),
    C(34.60, 4.40, 'lama', -17, bus='amb', fi=0.4, fo=0.4),
    C(38.60, 0.60, 'clank', -14),
    C(39.00, 4.30, 'guincho', -10, fi=0.1, fo=0.3, f=165, sobe=1.0),
    C(39.10, 4.00, 'diesel', -15, bus='amb', fi=0.3, fo=0.4, rpm=850, hid=0.7),
    C(39.40, 2.40, 'vergalhao', -15, batidas=6),
    C(43.30, 0.60, 'clank', -12),
    C(43.50, 2.00, 'betoneira', -10, fi=0.2, fo=0.3),
    C(43.70, 1.60, 'concreto', -9, fi=0.15, fo=0.3),
    C(43.80, 1.50, 'lama', -14, fi=0.2, fo=0.3, rate=55),
    # ---- 13 time-lapse das estacas + arrasamento (45–47,6) ------------------------------------------
    C(45.00, 2.00, 'perfuratriz', -14, fi=0.1, fo=0.3, giro=3.2, carga=0.5),
    C(45.20, 1.60, 'obra', -14, batidas=7, f0=480),
    C(46.30, 1.20, 'martelete', -12, fi=0.05, fo=0.2),
    # ---- 15 cargas na estaca (47,6–59,5) ---------------------------------------------------------
    C(47.80, 2.60, 'drone_tensao', -12, fi=0.4, fo=0.5),
    C(48.20, 1.60, 'whoosh', -12, peak=0.5, **DESCE),
    C(52.90, 1.60, 'impacto', -9, bus='hero', fi=0.0, fo=0.5, rev=('hall', -14), f_hi=62, f_lo=40, decay=0.5, bright=1600, body=0.8),
    C(53.10, 2.40, 'shimmer', -15, fi=0.2, fo=0.6),
    C(56.30, 3.00, 'subida', -15, fi=0.3, fo=0.6),
    C(57.40, 2.00, 'shimmer', -14, fi=0.3, fo=0.5),
    # ---- 14 radier (59,9–70,4) ------------------------------------------------------------------
    C(59.90, 0.90, 'concreto', -14, fi=0.1, fo=0.2),
    C(60.60, 3.00, 'vergalhao', -10, batidas=12),
    C(62.20, 1.40, 'vergalhao', -12, batidas=6),
    C(63.60, 0.70, 'clank', -13),
    C(64.00, 2.40, 'bomba_concreto', -10, fi=0.2, fo=0.3, ciclo=0.9),
    C(64.20, 2.30, 'betoneira', -15, bus='amb', fi=0.2, fo=0.3),
    C(64.40, 2.00, 'concreto', -10, fi=0.2, fo=0.3),
    C(64.80, 1.40, 'vibro', -18, fi=0.1, fo=0.3, f=48),
    C(66.40, 1.20, 'gotejar', -18, rate=5),
    C(66.90, 3.20, 'drone_tensao', -15, fi=0.4, fo=0.5),
    C(67.10, 2.20, 'shimmer', -15, fi=0.3, fo=0.6),
    # ---- 16–19 estrutura (69,4–84,6) ------------------------------------------------------------
    C(69.40, 1.60, 'guincho', -13, f=140),
    C(69.60, 1.40, 'obra', -14, batidas=6, f0=380),
    C(70.50, 14.0, 'carro', -24, bus='amb', fi=0.6, fo=0.6),
    C(70.80, 2.20, 'concreto', -15, fi=0.2, fo=0.3),
    C(73.30, 2.30, 'guincho', -11, f=175, sobe=1.0),
    C(73.80, 1.80, 'alarme_grua', -22),
    C(74.40, 2.20, 'vergalhao', -14, batidas=7),
    C(75.60, 1.40, 'obra', -14, batidas=5, f0=520),
    C(76.80, 2.40, 'bomba_concreto', -14, fi=0.2, fo=0.3, ciclo=1.0),
    C(78.00, 1.60, 'guincho', -14, f=190),
    C(79.70, 4.80, 'obra', -16, batidas=14, f0=600),
    C(79.80, 4.60, 'subida', -14, fi=0.4, fo=0.6),
    C(80.60, 1.20, 'whoosh', -13, pan=(-0.3, 0.3), peak=0.5, **ZOOM),
    # ---- 20–21 vento e oscilação (83,6–95) -------------------------------------------------------
    C(83.40, 11.6, 'vento_alto', -9, bus='amb', fi=1.0, fo=1.0, forca=1.0),
    C(86.80, 1.20, 'whoosh', -12, pan=(0.4, -0.4), peak=0.45, **ZOOM),
    C(88.00, 6.80, 'drone_tensao', -16, fi=0.6, fo=0.8),
    C(90.20, 2.40, 'shimmer', -16, fi=0.3, fo=0.6),
    # ---- recalque (95–105,8) -----------------------------------------------------------------------
    C(95.00, 1.40, 'whoosh', -12, peak=0.5, **DESCE),
    C(95.60, 5.20, 'rumor_profundo', -13, fi=0.6, fo=0.8),
    C(96.30, 0.50, 'clank', -16),
    C(98.30, 1.20, 'nivel', -12),
    C(99.60, 1.00, 'nivel', -14),
    C(101.50, 3.80, 'shimmer', -14, fi=0.4, fo=0.8),
    C(102.20, 0.80, 'clique', -14),
    # ---- 22–23 pronto (105,9–112,5) ----------------------------------------------------------------
    C(105.90, 4.20, 'guincho', -16, fi=0.3, fo=0.5, f=150, sobe=-0.4),
    C(106.20, 2.40, 'obra', -17, batidas=6, f0=700),
    C(106.00, 7.00, 'carro', -20, bus='amb', fi=0.6, fo=0.8),
    C(106.00, 7.00, 'vento_alto', -22, bus='amb', fi=0.6, fo=0.8, forca=0.5),
    C(109.40, 3.40, 'acorde', -9, fi=0.4, fo=0.8),
    # ---- 24 do topo à fundação (112,9–121) ---------------------------------------------------------
    C(113.00, 2.00, 'whoosh', -10, peak=0.5, **DESCE),
    C(115.40, 1.80, 'whoosh', -11, peak=0.5, **DESCE),
    C(116.20, 3.80, 'rumor_profundo', -11, fi=0.4, fo=0.6),
    C(116.60, 2.60, 'shimmer', -13, fi=0.3, fo=0.6),
    C(118.80, 2.20, 'impacto_escuro', -4, bus='hero', fi=0.0, fo=0.6, rev=('hall', -10)),
    C(119.70, 1.30, 'final', 0, bus='hero', fi=0.0, fo=0.6, rev=('hall', -8)),
]

if __name__ == '__main__':
    S.main()
