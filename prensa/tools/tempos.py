# calcula os instantes de início de cada fala (tempos.js) a partir das durações dos WAV
import wave, sys, json
d = sys.argv[1]
keys = [l.split('|')[0] for l in open('tools/narracao.txt', encoding='utf-8') if '|' in l]
dur = {}
for k in keys:
    w = wave.open(f'{d}/s{k}.wav'); dur[k] = w.getnframes() / w.getframerate()
GAP = 0.6; EXTRA = {'00': 1.4, 'u1': 1.2, 'c1': 1.0, 'c2': 0.8, 'c3': 1.6, 'c4': 1.0, 'p1': 2.4, 'a1': 1.0, 'a3': 0.6, 'm1': 1.0, 'm2': 0.8, 'm3': 1.0, 'm4': 1.6, 'g1': 1.0, 'g2': 1.4, 'g3': 0.6, 'r1': 1.0, 'fim': 1.0}
t = 0.0; N = {}
for k in keys:
    t += EXTRA.get(k, 0); N[k] = round(t, 2); t += dur[k] + GAP
TOTAL = round(t + 4.0, 1)
open('tempos.js', 'w').write('// gerado por tools/tempos.py — início (s) e duração de cada fala\nexport const N = ' + json.dumps(N) + ';\nexport const D = ' + json.dumps({k: round(v, 2) for k, v in dur.items()}) + ';\nexport const TOTAL = ' + str(TOTAL) + ';\n')
print(N, TOTAL)
