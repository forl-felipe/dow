# gera um WAV por fala (s<chave>.wav) com o Piper, aplicando grafias fonéticas
# para siglas e palavras em inglês (o texto exibido no roteiro não muda)
import re, subprocess, sys
modelo, saida = sys.argv[1], sys.argv[2]
PRONUNCIA = [
    (r'\bshiploader\b', 'xíp lôuder'),
    (r'\bpellet feed\b', 'pélet fíd'),
    (r'\bISO\b', 'ízo'),                 # sigla lida como palavra, não soletrada
    (r'\bIMSBC\b', 'I M S B C'),         # soletrada: i, eme, esse, bê, cê
    (r'\bIbram\b', 'Íbram'),
    (r'\bProctor Fagerberg\b', 'Próctor Fáguerbérg'),
    (r'\bC setenta\b', 'cê setenta'),
    (r'\bNORMAM\b', 'nórmam'),          # norma da Marinha, lida como palavra
]
for l in open('tools/narracao.txt', encoding='utf-8'):
    if '|' not in l: continue
    k, txt = l.rstrip('\n').split('|', 1)
    for a, b in PRONUNCIA: txt = re.sub(a, b, txt)
    subprocess.run(['piper', '-m', modelo, '--length_scale', '1.05', '--sentence_silence', '0.35',
                    '-f', f'{saida}/s{k}.wav'], input=txt.encode(), check=True, capture_output=True)
    print(k, txt)
