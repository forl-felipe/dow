# Filtro espelho — simulação ilustrativa de ganhos (uso: python3 ganhos_espelho.py)
# Premissas do texto técnico: filtro limpo produz 100 t/h; limpeza ao chegar a 70 t/h;
# cada limpeza leva de 20 a 30 min (usado 25 min).
# Premissa adotada: a produtividade cai de forma exponencial (colmatação das telas).
# A taxa de queda é escolhida de modo que 70 t/h seja exatamente o ponto ótimo
# (ponto em que a produção instantânea iguala a média do ciclo) — ou seja, a regra
# "limpar em 70 t/h" do texto técnico é a melhor regra possível nessa simulação.
import math, json, sys

P0, PLIM, C = 100.0, 70.0, 25 / 60          # t/h, t/h, h

def k_for_optimum(p0=P0, plim=PLIM, c=C):
    # ótimo: P(T) = média(T)  ->  plim*(T+c) = (p0-plim)/k ;  T = ln(p0/plim)/k
    x = math.log(p0 / plim)                    # k*T
    # plim*(x/k + c) = (p0-plim)/k  ->  k = (p0 - plim - plim*x) / (plim*c)
    return (p0 - plim - plim * x) / (plim * c)

K = k_for_optimum()
D70 = math.log(P0 / PLIM) / K                  # horas para cair de 100 a 70 t/h

def cycle(T, k=K, c=C, p0=P0):
    prod = p0 / k * (1 - math.exp(-k * T))     # t produzidas no ciclo
    return prod, prod / (T + c)                # t/ciclo, média t/h

def T_at(p, k=K):  return math.log(P0 / p) / k

strat = {
    'tardia':   T_at(50.0),                    # espera cair a 50 t/h
    'frequente': 1.0,                          # limpa "toda hora" (a cada 1 h)
    'espelho':  T_at(PLIM),                    # regra do filtro espelho (70 t/h)
}
res = {}
for n, T in strat.items():
    _, avg = cycle(T)
    res[n] = dict(T=T, avg=avg, dia=avg * 24, pfim=P0 * math.exp(-K * T), limpezas_dia=24 / (T + C), parado_h=24 / (T + C) * C)

# curva "U invertido": produção média x produtividade no momento da limpeza
curva = []
for p in range(40, 100):
    _, avg = cycle(T_at(p)); curva.append((p, round(avg, 2)))

out = dict(k=K, D70_h=D70, C_h=C, strat=res, curva=curva,
           ganho_vs_tardia=res['espelho']['avg'] / res['tardia']['avg'] - 1,
           ganho_vs_frequente=res['espelho']['avg'] / res['frequente']['avg'] - 1)
if __name__ == '__main__':
    print(f"k = {K:.4f} /h ; 100→70 t/h em {D70*60:.0f} min ; limpeza {C*60:.0f} min")
    for n, r in res.items():
        print(f"{n:10s} ciclo {r['T']*60:5.0f} min  limpa em {r['pfim']:5.1f} t/h  média {r['avg']:5.1f} t/h  24 h: {r['dia']:6.0f} t  limpezas/dia {r['limpezas_dia']:4.1f}  parado {r['parado_h']:.1f} h")
    print(f"ganho vs tardia   : {out['ganho_vs_tardia']*100:+.1f}%  ({res['espelho']['dia']-res['tardia']['dia']:+.0f} t/dia por filtro)")
    print(f"ganho vs frequente: {out['ganho_vs_frequente']*100:+.1f}%  ({res['espelho']['dia']-res['frequente']['dia']:+.0f} t/dia por filtro)")
    best = max(curva, key=lambda c: c[1]); print('ótimo da curva:', best)
    if len(sys.argv) > 1: json.dump(out, open(sys.argv[1], 'w'), indent=1)
