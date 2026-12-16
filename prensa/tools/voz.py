# gera um WAV por fala (s<chave>.wav) com o Piper, aplicando grafias fonéticas só na voz
import re, subprocess, sys
modelo, saida = sys.argv[1], sys.argv[2]
so = set(sys.argv[3].split(',')) if len(sys.argv) > 3 else None
PRONUNCIA = [
    (r'\bMATEC\b', 'Matéc'),
]
for l in open('tools/narracao.txt', encoding='utf-8'):
    if '|' not in l: continue
    k, txt = l.rstrip('\n').split('|', 1)
    if so and k not in so: continue
    for a, b in PRONUNCIA: txt = re.sub(a, b, txt)
    subprocess.run(['piper', '-m', modelo, '--length_scale', '1.05', '--sentence_silence', '0.35',
                    '-f', f'{saida}/s{k}.wav'], input=txt.encode(), check=True, capture_output=True)
    print(k, txt)
