# calcula os instantes de início de cada fala (tempos.js) a partir das durações dos WAV
import wave, sys, json
d = sys.argv[1]
keys = [l.split('|')[0] for l in open('tools/narracao.txt', encoding='utf-8') if '|' in l]
dur = {}
for k in keys:
    w = wave.open(f'{d}/s{k}.wav'); dur[k] = w.getnframes() / w.getframerate()
GAP = 0.9; EXTRA = {'pf': 0.6, '05': 0.8, 'y1': 1.0, 'u1': 1.0, '12': 1.0, '15': 4.0, 'q': 1.0, 'rig': 1.0, 'fim': 1.2}
t = 1.0; N = {}
for k in keys:
    t += EXTRA.get(k, 0); N[k] = round(t, 2); t += dur[k] + GAP
TOTAL = round(t + 2.6, 1)
open('tempos.js', 'w').write('// gerado por tools/tempos.py — início (s) e duração de cada fala\nexport const N = ' + json.dumps(N) + ';\nexport const D = ' + json.dumps({k: round(v, 2) for k, v in dur.items()}) + ';\nexport const TOTAL = ' + str(TOTAL) + ';\n')
print(N, TOTAL)
