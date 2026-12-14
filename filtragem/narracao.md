# Roteiros de narração – Área de Filtragem

## Vídeo 1 – Aquecimento da Polpa (Hoje × Proposta)

**Abertura**
Aquecimento da polpa na Área de Filtragem: aproveitamento da água quente da bomba de vácuo.

**Hoje – bomba de vácuo**
A água fria que sai por baixo da torre de resfriamento alimenta a bomba de vácuo. A bomba de vácuo gera calor, e essa água sai de 10 a 15 graus mais quente.

**Hoje – recalque e recirculação**
A bomba elétrica recalca essa água quente de volta para o topo da torre. No processo tradicional, a água apenas recircula.

**Hoje – circuito fechado**
Na torre, a água que sobrou perde de 5 a 7 graus e volta para a bomba de vácuo. É um circuito fechado: as perdas são compensadas pela água de reposição, adicionada aqui embaixo, antes da alimentação da bomba de vácuo.

**Transição**
A partir do próximo ano, o processo muda: o circuito fechado deixa de existir.

**01 – Caixa d'água → torre → bomba de vácuo**
A água vem da caixa d'água e alimenta o topo da torre de resfriamento. Da torre, ela desce e passa pela bomba de vácuo, onde aquece de 10 a 15 graus.
Essa água aquecida forma um novo fluxo, com duas aplicações: aquecimento por diluição e aquecimento por aspersão.

**02 – Aquecimento por diluição**
A primeira é o aquecimento por diluição: a água quente entra no mangote abaixo da caixa, com um medidor de vazão. Nesse momento, o foco é a vazão, porque a densidade da polpa é mais importante que a temperatura.

**03 – Aquecimento por aspersão**
A segunda é o aquecimento por aspersão: um barrilete de água quente passa sobre os Filtros 8, 9 e 10, e alimenta sprays que aplicam a água diretamente sobre os discos.

**04 – Sobra → espessador**
E a água que sobra não volta mais para a torre: ela segue direto para o espessador.

---

## Vídeo 2 – Filtro Espelho (Filtros 9 e 19) · versão 3

Arquivo: `filtro-espelho.mp4` (219,4 s). Cena: `espelho/` (`node espelho/render.js video saida.mp4 30`).
Falas: `tools/narracao-espelho-v3.txt`. Mudanças da v3 e pontos a confirmar: `espelho/roteiro-v3.md`. A análise do primeiro comentário e o roteiro v2 estão em `espelho/roteiro-v2.md`.
Novidades da v3:
- visão do prédio inteiro, em corte: filtros em cima, correias no meio, bombas de vácuo embaixo;
- PT e FT na linha de vácuo que sobe da bomba até o filtro (e não na água aquecida);
- pressão × vazão no vácuo: situações que hoje ninguém sabe e que vão ser simuladas.

Itens que vêm da v2:
- bomba de vácuo dedicada e isolada;
- água aquecida da bomba que não vai para a torre;
- diluição na saída do mangote, com vazão controlada pelo DT;
- spray;
- balança fechando o circuito;
- ganhos no final.

### Ganhos (simulação ilustrativa – `tools/ganhos_espelho.py`)

Premissas: 100 t/h com telas limpas; queda exponencial da produtividade (100 → 70 t/h em ~2 h);
25 min por limpeza; com essa curva, limpar em 70 t/h é o ponto ótimo.

| Estratégia | Ciclo | Média | Por dia | Limpezas/dia | Parado/dia |
|---|---|---|---|---|---|
| Limpeza tardia (em 50 t/h) | 241 min | 65,4 t/h | 1.569 t | 5,4 | 2,3 h |
| Limpeza toda hora | 60 min | 64,8 t/h | 1.556 t | 16,9 | 7,1 h |
| Filtro espelho (em 70 t/h) | 124 min | 70,0 t/h | 1.680 t | 9,7 | 4,0 h |

Ganho: +7,1% (+111 t/dia por filtro) sobre a limpeza tardia; +8,0% (+124 t/dia por filtro) sobre limpar toda hora.
Os valores reais (curva de queda, tempo de limpeza, ponto ótimo) serão medidos pelo próprio filtro espelho.
