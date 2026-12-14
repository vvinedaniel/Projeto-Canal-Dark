#!/usr/bin/env python3
"""Ep. 05: tempos de cada palavra a partir do reconhecimento Vosk (audio/vosk-words.json, modelo vosk-model-small-pt-0.3,
gratuito, roda local). O texto exibido vem do roteiro (PHRASES); números falados por extenso aparecem como
algarismos: {400|quatrocentos} = 1 token na legenda que cobre as palavras faladas. Gera src/words.js e src/phrases.js.
    python3 -I tools/align_vosk.py
"""
import json, re, difflib, unicodedata
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
PHRASES = [
 'No espaço, nada cai. Nem o cocô.',
 'Então como um astronauta vai ao banheiro… a {400|quatrocentos} {km|quilômetros} de altura?',
 'Nas missões Apollo, a solução era um saco plástico… colado no bumbum com fita adesiva.',
 'Depois, o astronauta ainda precisava amassar o saco para misturar um germicida.',
 'Um deles contou que o processo todo levava uns {45|quarenta e cinco} minutos.',
 'E nem sempre dava certo: tinha coisa escapando e flutuando pela cápsula.',
 'Hoje, na Estação Espacial, o banheiro funciona como um aspirador.',
 'Um ventilador puxa o ar para dentro do vaso.',
 'E o fluxo de ar leva tudo para baixo, no lugar da gravidade.',
 'O xixi vai por um funil com mangueira.',
 'E aqui vem a parte estranha: ele não é jogado fora.',
 'A estação recupera a água do xixi e do suor: destila, filtra, purifica… e ela volta a ser água de beber.',
 'Cerca de {98%|noventa e oito por cento} da água é recuperada.',
 'Já o cocô cai num saquinho, que vai para um recipiente fechado e prensado.',
 'Mas ele não pode ficar lá para sempre.',
 'Então os recipientes vão para o lixo da estação… que é colocado dentro de uma nave de carga que já cumpriu sua missão.',
 'A nave se solta, perde altura e entra na atmosfera em alta velocidade.',
 'O atrito com o ar esquenta tudo até ela queimar e se desfazer, sobre o oceano.',
 'Ou seja: o cocô dos astronautas termina como um risco de fogo no céu.',
 'Uma estrela cadente… de cocô.',
]
norm0 = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn' and c.isalnum())
norm = lambda s: {'apollo':'apolo','levava':'levar','recupera':'recuperar'}.get(norm0(s), norm0(s))
V = json.load(open(ROOT / 'audio/vosk-words.json'))
vw = [norm(w['word']) for w in V]
# tokens exibidos e suas palavras faladas
toks = []  # (frase, texto exibido, [palavras faladas])
for pi, ph in enumerate(PHRASES):
    for m in re.finditer(r'\{([^|]+)\|([^}]+)\}(\S*)|(\S+)', ph):
        if m.group(1): toks.append((pi, m.group(1) + m.group(3), m.group(2).split()))
        else: toks.append((pi, m.group(4), [m.group(4)]))
spoken = [(ti, norm(w)) for ti, t in enumerate(toks) for w in t[2]]
sm = difflib.SequenceMatcher(None, [s for _, s in spoken], vw, autojunk=False)
tim = [None] * len(spoken)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): tim[a + k] = (V[b + k]['start'], V[b + k]['end'])
# preenche as que faltaram (interpolando entre vizinhas reconhecidas)
for i in range(len(tim)):
    if tim[i] is None:
        j0 = i - 1; j1 = i + 1
        while j1 < len(tim) and tim[j1] is None: j1 += 1
        a = tim[j0][1] if j0 >= 0 else 0.0
        b = tim[j1][0] if j1 < len(tim) else a + 0.4
        n = j1 - j0 - 1                      # palavras faltantes seguidas
        a = max(a, b - 0.28 * n)             # pausa longa antes: as palavras ficam coladas na seguinte
        k = i - j0 - 1
        tim[i] = (a + (b - a) * k / n, a + (b - a) * (k + 1) / n)
miss = [toks[spoken[k][0]][1] for k in range(len(spoken)) if not any(a <= k < a + n for a, b, n in sm.get_matching_blocks())]
words = []
for ti, t in enumerate(toks):
    ks = [k for k, (x, _) in enumerate(spoken) if x == ti]
    words.append({'w': t[1], 'a': round(tim[ks[0]][0], 3), 'b': round(tim[ks[-1]][1], 3), 'p': t[0] + 1})
ph = []
for pi, text in enumerate(PHRASES):
    ws = [w for w in words if w['p'] == pi + 1]
    ph.append([ws[0]['a'], ws[-1]['b'], re.sub(r'\{([^|]+)\|[^}]+\}', r'\1', text)])
(ROOT / 'src/words.js').write_text('// Gerado por tools/align_vosk.py (Vosk, local). Não edite à mão.\nexport const WORDS = ' + json.dumps(words, ensure_ascii=False) + ';\n', encoding='utf-8')
(ROOT / 'src/phrases.js').write_text('// Gerado por tools/align_vosk.py: [início, fim, texto] de cada frase (s).\nexport const RAW = ' + json.dumps(ph, ensure_ascii=False, indent=1) + ';\n', encoding='utf-8')
print(len(words), 'tokens; interpoladas:', miss, 'palavras faladas sem reconhecimento (interpoladas)')
for i, (a, b, t) in enumerate(ph, 1): print(f'PH[{i}] {a:6.2f}–{b:6.2f}  {t}')
