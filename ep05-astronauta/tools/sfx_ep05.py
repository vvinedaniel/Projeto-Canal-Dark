#!/usr/bin/env python3
"""Efeitos sonoros + trilha do ep. 05 ("Para onde vai o cocô dos astronautas?").

Reaproveita a biblioteca de síntese do ep. 01 (tools/sfx.py) e sons do ep. 03 (tools/sfx_ep03.py: plástico, gotejar,
borbulha, rebobinar) e acrescenta os sons deste episódio: cabine da estação (ventilação + bipes), vaso a vácuo
(ventilador que sobe de giro), sucção, fita adesiva, saco plástico amassando, estalo, tique-taque acelerando, ding,
bipe de sensor, pistão de prensa, travas, zumbido do espaço, reentrada (rugido de plasma + crepitar) e riscos de fogo.
Tudo sintetizado (numpy/scipy), determinístico. Gera audio/sfx.wav (estéreo, 48 kHz).
Os tempos são os mesmos da tela (deixas dos cenários em src/sets/*.js).

Uso:  python3 tools/sfx_ep05.py [-q]      (tools/mix.sh chama este arquivo)
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sfx as S  # noqa: E402
import sfx_ep03 as E3  # noqa: E402  (registra plastico, gotejar, borbulha, rebobinar...)
from sfx import (C, SR, bp, lp, hp, unit_rms, colored, wobble, tt, damped, bubble_field,  # noqa: E402
                 mono_to_st, smoothstep, envpts)

DUR = 94.0
S.DUR = DUR
S.N = int(round(DUR * SR))
S.SEED = 20261214
_ticks = E3._ticks


# =====================================================================================
# sons novos
# =====================================================================================

def cabine(n, rng, bipes=True):
    """Ambiente da estação: ventiladores (harmônicos de 120 Hz + ar), zumbido elétrico e bipes distantes."""
    t = tt(n)
    air = unit_rms(bp(colored(n, rng, 1.3), 120, 2400)) * 0.6
    hum = sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f, a in ((120, 0.5), (240, 0.25), (360, 0.12), (61, 0.3)))
    hum = hum * (0.85 + 0.15 * wobble(n, rng, 0.3))
    out = mono_to_st(0.8 * air + 0.35 * hum, 0) * 0.9
    out[1] = np.roll(out[1], int(0.011 * SR))
    if bipes:
        for t0 in np.arange(rng.uniform(0.5, 2.0), n / SR - 0.3, rng.uniform(2.6, 3.8)):
            f = rng.choice([1320, 1760, 2093])
            out += 0.12 * mono_to_st(damped(n, [f, 2 * f], [0.05, 0.03], [1, 0.25], t0=t0), rng.uniform(-0.6, 0.6))
    return lp(out, 6000)


def ventilador(n, rng, sobe=0.8, f_rot=95.0):
    """Ventilador do vaso a vácuo: rotor sobe de giro (lâminas → tom), ar sugado, motor elétrico."""
    t = tt(n)
    k = smoothstep(np.clip(t / max(sobe, 1e-3), 0, 1))
    f = f_rot * (0.15 + 0.85 * k)
    ph = 2 * np.pi * np.cumsum(f) / SR
    blades = 0.35 * np.sin(7 * ph) + 0.15 * np.sin(14 * ph) + 0.25 * np.sin(ph)
    air = unit_rms(bp(colored(n, rng, 0.8), 300, 5000)) * (0.25 + 0.75 * k)
    out = mono_to_st(0.55 * blades * (0.3 + 0.7 * k) + 0.8 * air, 0)
    return lp(out, 7000)


def succao(n, rng):
    """'Fwoop' de sucção: ar rápido para dentro do bocal (whoosh ascendente curto e abafado)."""
    return S.whoosh(n, rng, f0=250, f1=1500, f2=600, peak=0.35, bw=1.0, sub=0.25, curve=1.5)


def fita(n, rng):
    """Fita adesiva puxada: crepitar denso (adesivo descolando) com rasgo agudo no fim."""
    t = tt(n)
    rate = 900 * (0.4 + 0.6 * np.clip(t / (n / SR), 0, 1))
    out = 0.7 * _ticks(n, rng, float(rate.mean()), 1500, 9000, dec=(0.0003, 0.0009))
    out += 0.25 * mono_to_st(unit_rms(bp(colored(n, rng, 0.5), 2500, 8000)) * smoothstep(np.clip(t / (n / SR) * 1.3, 0, 1)), 0.1)
    return out


def saco(n, rng, ciclos=1.0):
    """Saco plástico amassado (fino, farfalhante), em ciclos."""
    t = tt(n)
    env = 0.35 + 0.65 * np.abs(np.sin(np.pi * ciclos * t))
    out = 0.8 * _ticks(n, rng, 420, 2500, 11000, dec=(0.0004, 0.0012))
    out += 0.3 * mono_to_st(unit_rms(bp(colored(n, rng, 0.6), 1800, 9000)), 0)
    return out * env


def estalo(n, rng, f=1900.0):
    """Estalo curto (cápsula rompendo, elástico, trava)."""
    out = mono_to_st(damped(n, [f, f * 1.7, f * 2.6], [0.012, 0.008, 0.005], [1, 0.6, 0.3]), 0)
    out += 0.3 * mono_to_st(unit_rms(hp(colored(n, rng, 0.0), 3000)) * np.exp(-tt(n) / 0.006), 0)
    return out


def tique(n, rng, r0=2.0, r1=9.0):
    """Tique-taque de relógio acelerando (tempo passando)."""
    t = tt(n)
    rate = r0 + (r1 - r0) * (t / (n / SR)) ** 1.5
    ph = np.cumsum(rate) / SR
    idx = np.nonzero(np.diff(np.floor(ph)) > 0)[0]
    out = np.zeros((2, n))
    for j, i in enumerate(idx):
        f = 3200 if j % 2 else 2600
        out += 0.6 * mono_to_st(damped(n, [f, f * 1.5], [0.008, 0.004], [1, 0.4], t0=i / SR), 0)
    return out


def ding(n, rng, f=1568.0):
    """Sino curto (confirmação / número na tela)."""
    return mono_to_st(damped(n, [f, f * 2.0, f * 2.76, f * 5.4], [0.9, 0.45, 0.3, 0.12], [1, 0.4, 0.25, 0.1]), 0)


def bipe(n, rng, f=1760.0, k=2, gap=0.12):
    """Bipe eletrônico do sensor (k toques)."""
    t = tt(n)
    out = np.zeros(n)
    for i in range(k):
        a = i * gap
        g = ((t >= a) & (t < a + gap * 0.6)).astype(float)
        out += g * np.sin(2 * np.pi * f * t)
    return mono_to_st(lp(out, 6000) * 0.5, 0)


def pistao(n, rng):
    """Pistão da prensa: chiado pneumático + gemido grave de pressão + batida no fim."""
    t = tt(n)
    T = n / SR
    hiss = unit_rms(bp(colored(n, rng, 0.3), 2000, 9000)) * np.exp(-t / (0.6 * T))
    groan = np.sin(2 * np.pi * np.cumsum(70 + 30 * t / T) / SR) * smoothstep(np.clip(t / (0.3 * T), 0, 1))
    out = mono_to_st(0.5 * hiss + 0.4 * groan, 0)
    out += 0.7 * mono_to_st(S.baque(n, rng, f=80, decay=0.2, hollow=260, lpf=700), 0) * (t > 0.85 * T)
    return out


def espaco(n, rng):
    """Zumbido do espaço (não há som no vácuo: tom grave cinematográfico, quase subliminar, com brilho lento)."""
    t = tt(n)
    base = sum(a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) for f, a in ((55, 0.5), (82.4, 0.3), (110.3, 0.18), (164.8, 0.08)))
    air = unit_rms(bp(colored(n, rng, 1.6), 80, 900)) * 0.35
    shim = unit_rms(bp(colored(n, rng, 1.0), 3000, 8000)) * 0.05 * (0.5 + 0.5 * wobble(n, rng, 0.15))
    out = mono_to_st(base * (0.8 + 0.2 * wobble(n, rng, 0.1)) + air, 0) + mono_to_st(shim, 0.3)
    return lp(out, 8000)


def propulsor(n, rng):
    """Jato de controle (soltura do cargueiro): sopro curto de gás + destravar."""
    t = tt(n)
    puff = unit_rms(bp(colored(n, rng, 0.4), 400, 6000)) * np.exp(-t / 0.35) * smoothstep(np.clip(t / 0.03, 0, 1))
    out = mono_to_st(puff, 0)
    out += 0.6 * mono_to_st(S.clank(n, rng, f0=520), 0)
    return out


def reentrada(n, rng, pico=0.7):
    """Rugido de reentrada: plasma (ruído grave a médio crescendo), tremor, crepitar de pedaços se soltando."""
    t = tt(n)
    T = n / SR
    k = smoothstep(np.clip(t / (pico * T), 0, 1)) * (1 - 0.5 * smoothstep(np.clip((t - pico * T) / ((1 - pico) * T + 1e-3), 0, 1)))
    roar = unit_rms(lp(colored(n, rng, 1.6), 900)) * (0.9 + 0.3 * wobble(n, rng, 7.0))
    hiss = unit_rms(bp(colored(n, rng, 0.6), 1500, 7000)) * 0.35
    rumble = np.sin(2 * np.pi * np.cumsum(38 + 10 * wobble(n, rng, 2.0)) / SR) * 0.4
    out = mono_to_st((roar + hiss + rumble) * k, 0)
    out[1] = 0.9 * out[1] + 0.1 * np.roll(out[0], int(0.013 * SR))
    out += 0.6 * _ticks(n, rng, 45, 300, 4500, dec=(0.003, 0.012)) * k
    return lp(out, 9000)


def risco(n, rng, f0=1200, f1=300):
    """Risco de fogo cruzando o céu: assobio descendente com chiado (doppler)."""
    t = tt(n)
    T = n / SR
    f = f0 * (f1 / f0) ** (t / T)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.2
    sh = unit_rms(bp(colored(n, rng, 0.5), 800, 6000)) * 0.6
    env = np.sin(np.pi * np.clip(t / T, 0, 1)) ** 1.5
    out = mono_to_st((tone + sh) * env, 0)
    return out + 0.3 * _ticks(n, rng, 60, 1000, 6000) * env


def mar(n, rng):
    """Oceano calmo ao crepúsculo: ondas largas + brisa."""
    t = tt(n)
    sw = 0.55 + 0.45 * np.sin(2 * np.pi * t / 5.5 + rng.uniform(0, 6)) ** 2
    out = np.vstack([unit_rms(lp(colored(n, rng, 1.2), 1500)) * sw for _ in (0, 1)])
    return out * 0.8 + 0.2 * mono_to_st(unit_rms(bp(colored(n, rng, 1.0), 300, 3000)) * wobble(n, rng, 0.3), 0)


for fn in (cabine, ventilador, succao, fita, saco, estalo, tique, ding, bipe, pistao, espaco, propulsor, reentrada, risco, mar):
    S.SYNTHS[fn.__name__] = fn

ZOOM = dict(f0=650, f1=2000, f2=850, bw=0.95, sub=0.0)      # troca com dissolve
JANELA = dict(f0=400, f1=1500, f2=250, bw=1.1, sub=0.35)     # câmera saindo pela janela / recuo grande
PERTO = dict(f0=300, f1=1400, f2=500, bw=1.0, sub=0.2)       # objeto passando perto da lente

# =====================================================================================
# LISTA DE DEIXAS (tempo s, duração s, tipo, ganho dB, ...) — mesmos tempos da tela
# Narração sempre em primeiro plano: ganhos relativos; o mix.sh faz o ducking sob a voz.
# =====================================================================================
S.CUES = [
    C(0.00, DUR, 'pad', -12, bus='trilha', fi=0.4, fo=1.0),
    # ---- orbita (0–9,0): laboratório, cocô flutuando, câmera sai pela janela, estação sobre a Terra ----
    C(0.00, 4.6, 'cabine', -15, bus='amb', fi=0.0, fo=0.8),
    C(0.00, 1.40, 'impacto', -6, bus='hero', fi=0.0, fo=0.4, rev=('hall', -14), f_hi=75, f_lo=38, decay=0.5, bright=1800, body=0.7),
    C(0.15, 1.20, 'plop', -16, pan=0.2),
    C(1.60, 1.00, 'shimmer', -18, fi=0.2, fo=0.5),
    C(3.60, 1.80, 'whoosh', -10, peak=0.5, **JANELA),
    C(4.40, 4.80, 'espaco', -12, bus='amb', fi=0.8, fo=0.4),
    C(5.40, 3.00, 'subida', -16, fi=0.4, fo=0.6),
    C(6.80, 0.60, 'clique', -16),
    C(8.75, 0.70, 'whoosh', -13, pan=(-0.3, 0.3), peak=0.5, **ZOOM),
    # ---- apollo (9,0–29,6): cápsula, saco, fita, germicida, 45 min, cocô escapa ---------------------
    C(9.00, 20.6, 'cabine', -20, bus='amb', fi=0.4, fo=0.4, bipes=True),
    C(9.10, 1.40, 'acorde', -16, fi=0.1, fo=0.6, fc0=900, fc1=300, tau=1.0),
    C(11.40, 0.90, 'saco', -15, fi=0.05, fo=0.2, ciclos=2.0),
    C(12.10, 0.30, 'estalo', -18, f=900.0),
    C(13.00, 0.45, 'fita', -14, fi=0.02, fo=0.1),
    C(13.80, 0.55, 'fita', -12, fi=0.02, fo=0.1),
    C(15.50, 0.70, 'saco', -15, ciclos=1.5),
    C(16.00, 4.30, 'saco', -17, fi=0.2, fo=0.3, ciclos=1.6),
    C(18.20, 0.25, 'estalo', -12, f=2300.0),
    C(18.30, 1.40, 'borbulha', -22, fi=0.1, fo=0.4, rate=30),
    C(21.60, 2.60, 'tique', -13, fi=0.05, fo=0.2, r0=2.0, r1=10.0),
    C(23.10, 1.60, 'ding', -12),
    C(26.90, 0.60, 'plop', -10, pan=-0.1),
    C(27.45, 0.50, 'whoosh', -15, pan=(0.4, -0.2), peak=0.4, **PERTO),
    C(28.15, 0.40, 'whoosh', -16, pan=(-0.3, 0.3), peak=0.4, f0=900, f1=2600, f2=1200, bw=0.8),
    C(29.30, 0.80, 'whoosh', -12, peak=0.5, **PERTO),
    # ---- banheiro (29,6–47,7): vaso a vácuo, ventilador, fluxo de ar, xixi pela mangueira -------------
    C(29.60, 18.1, 'cabine', -16, bus='amb', fi=0.3, fo=0.4),
    C(29.70, 1.60, 'acorde', -17, fi=0.1, fo=0.6, fc0=1100, fc1=350, tau=1.0),
    C(31.90, 0.30, 'clique', -12),
    C(34.40, 7.80, 'ventilador', -11, fi=0.05, fo=0.6, sobe=0.8),
    C(35.10, 1.00, 'succao', -13),
    C(37.70, 0.90, 'succao', -10),
    C(39.70, 0.70, 'plop', -12),
    C(41.50, 2.20, 'gotejar', -16, rate=10),
    C(41.60, 2.00, 'borbulha', -20, fi=0.2, fo=0.3, rate=40),
    C(44.40, 0.80, 'whoosh', -15, peak=0.5, f0=1200, f1=3000, f2=1500, bw=0.7),
    C(45.10, 0.70, 'clique', -15),
    C(45.50, 2.20, 'borbulha', -17, fi=0.2, fo=0.4, rate=50),
    C(46.10, 1.60, 'motor_eletrico', -18, fi=0.2, fo=0.3, f_rot=18.0, spin=0.5),
    C(47.40, 0.70, 'whoosh', -13, peak=0.5, **ZOOM),
    # ---- agua (47,7–59,8): reciclagem, destilador, filtros, reator, água de beber, 98% ----------------
    C(47.70, 12.1, 'cabine', -18, bus='amb', fi=0.3, fo=0.4, bipes=False),
    C(47.70, 1.30, 'borbulha', -17, fi=0.1, fo=0.3, rate=45),
    C(48.60, 0.40, 'clique', -15),
    C(49.90, 3.10, 'ventilador', -20, fi=0.2, fo=0.4, sobe=0.4, f_rot=60.0),
    C(50.20, 2.40, 'gotejar', -17, rate=7),
    C(51.00, 1.60, 'motor_eletrico', -15, fi=0.1, fo=0.3, f_rot=22.0, spin=0.6),
    C(51.20, 1.00, 'jato', -22, fi=0.1, fo=0.3),
    C(52.00, 0.60, 'gorgolejo', -16),
    C(52.75, 1.20, 'shimmer', -18, fi=0.1, fo=0.4),
    C(53.20, 0.40, 'bipe', -16, f=1760.0, k=2),
    C(53.60, 0.60, 'gluglu', -15, rate=8.0),
    C(54.90, 0.40, 'saco', -18, ciclos=1.0),
    C(55.00, 0.40, 'plop', -14),
    C(55.38, 0.50, 'gluglu', -10, rate=5.0, fmin=120, fmax=200),
    C(55.50, 1.40, 'ding', -15, f=2093.0),
    C(56.10, 0.40, 'plop', -18, pan=-0.3),
    C(56.60, 0.40, 'plop', -18, pan=0.3),
    C(56.60, 1.50, 'subida', -16, fi=0.2, fo=0.3),
    C(58.00, 1.60, 'ding', -12),
    C(59.30, 0.70, 'whoosh', -13, peak=0.5, **ZOOM),
    # ---- lixo (59,8–74,3): saquinho, recipiente, prensa, dias depois, pilha, nave de carga -------------
    C(59.80, 10.3, 'cabine', -17, bus='amb', fi=0.3, fo=0.3),
    C(60.20, 1.80, 'ventilador', -15, fi=0.1, fo=0.3, sobe=0.3),
    C(61.10, 0.40, 'plop', -12),
    C(61.65, 0.20, 'estalo', -15, f=1400.0),
    C(62.00, 0.70, 'saco', -17, ciclos=1.0),
    C(63.30, 0.50, 'clank', -13, f0=300),
    C(63.95, 0.60, 'pistao', -11),
    C(64.75, 0.60, 'rebobinar', -14, fi=0.02, fo=0.2),
    C(64.80, 0.25, 'pistao', -17),
    C(65.00, 0.25, 'pistao', -17),
    C(65.20, 0.25, 'pistao', -17),
    C(65.50, 0.40, 'clank', -14, f0=420),
    C(66.60, 0.30, 'clique', -12),
    C(67.00, 0.80, 'whoosh', -17, peak=0.4, **PERTO),
    C(68.50, 0.60, 'baque', -12, f=80, decay=0.2, hollow=200),
    C(68.60, 1.30, 'plastico', -16, fi=0.1, fo=0.2),
    C(69.85, 0.60, 'whoosh', -10, peak=0.5, f0=140, f1=520, f2=85, bw=1.35, sub=0.55),
    C(70.10, 4.20, 'espaco', -13, bus='amb', fi=0.3, fo=0.4),
    C(70.20, 1.40, 'baque', -18, f=60, decay=0.3, hollow=150),
    C(70.80, 0.60, 'baque', -20, f=55, decay=0.3, hollow=140),
    C(71.95, 1.60, 'shimmer', -18, fi=0.2, fo=0.5),
    # ---- reentrada (74,3–94): solta, perde altura, atmosfera, plasma, se desfaz, estrelas cadentes -----
    C(74.30, 10.9, 'espaco', -13, bus='amb', fi=0.2, fo=0.8),
    C(74.95, 0.90, 'propulsor', -11),
    C(75.70, 0.90, 'propulsor', -15),
    C(76.45, 1.30, 'jato', -13, fi=0.1, fo=0.3),
    C(77.00, 2.40, 'drone_tensao', -15, fi=0.4, fo=0.6),
    C(78.60, 6.00, 'reentrada', -7, fi=0.6, fo=0.6, pico=0.7),
    C(81.90, 0.40, 'estalo', -10, f=700.0),
    C(82.20, 2.60, 'impacto_escuro', -9, bus='hero', fi=0.0, fo=0.8, rev=('hall', -12)),
    C(82.80, 1.50, 'fita', -18, fi=0.1, fo=0.3),
    C(84.75, 1.00, 'whoosh', -12, peak=0.5, f0=2000, f1=700, f2=150, bw=1.2, sub=0.3),
    C(85.15, 8.40, 'mar', -18, bus='amb', fi=0.6, fo=0.8),
    C(85.40, 2.20, 'risco', -14, pan=(-0.6, 0.4)),
    C(86.80, 1.80, 'risco', -17, pan=(0.5, -0.3), f0=1500, f1=500),
    C(87.90, 2.40, 'risco', -13, pan=(-0.4, 0.5), f0=1000, f1=260),
    C(88.50, 3.60, 'shimmer', -16, fi=0.4, fo=0.6),
    C(90.30, 2.00, 'risco', -11, pan=(0.6, -0.2), f0=1300, f1=280),
    C(90.80, 1.40, 'ding', -11, f=1760.0),
    C(91.60, 1.20, 'acorde', -12, fi=0.1, fo=0.8),
    C(92.70, 1.30, 'final', -2, bus='hero', fi=0.0, fo=0.6, rev=('hall', -8)),
]

if __name__ == '__main__':
    S.main()
