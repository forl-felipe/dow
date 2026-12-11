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

## Vídeo 2 – Filtro Espelho (Filtro 9)

Arquivo: `filtro-espelho.mp4` (122 s). Cena: `espelho/` (`node espelho/render.js video saida.mp4 30`).
Voz: Piper TTS, `pt_BR-faber-medium`. Entre parênteses, o início de cada fala (s).

| # | Início | Fala |
|---|---|---|
| 00 | 1,2 | Filtro espelho: o filtro que vai ditar o momento certo da limpeza. |
| 01 | 7,0 | Hoje, se alguém perguntar qual é o melhor momento para limpar um filtro, nós não sabemos responder. |
| 02 | 13,0 | Se a limpeza demora, a produtividade cai, e o filtro passa horas produzindo abaixo do seu potencial. |
| 03 | 19,2 | Se limpamos toda hora, cada limpeza deixa o filtro de vinte a trinta minutos parado. E isso se repete em vários filtros, todos os dias. |
| 04 | 28,6 | O filtro espelho resolve esse dilema. É um filtro instrumentado, e o tempo de limpeza definido nele será replicado para todos os outros. Serão dois: um na Usina três e outro na Usina quatro. |
| 05 | 41,2 | Logo abaixo do filtro, uma balança mede a produção em toneladas por hora. E medidores de temperatura e de densidade acompanham a polpa. |
| 06 | 50,2 | Quem dita a limpeza é a produtividade. O filtro limpo produz cem toneladas por hora. Ele é acompanhado continuamente e, quando chega a setenta, é hora de limpar. |
| 07 | 60,6 | Depois da limpeza, ele volta a produzir, e a balança mostra se a limpeza foi boa: se a produtividade voltou, ou não. |
| 08 | 68,0 | Quando a limpeza já não recupera a produtividade, o recado é claro: não adianta mais limpar. É hora da troca geral. |
| 09 | 76,2 | A decisão tomada no filtro espelho é replicada para os demais filtros. Com base em dados, e não em tentativa. |
| 10 | 84,6 | Numa simulação com esses números, limpar no ponto certo rende cerca de sete por cento a mais do que limpar tarde, e oito por cento a mais do que limpar toda hora. São mais de cem toneladas por dia, em cada filtro. |
| 11 | 97,4 | E, com a balança, vamos saber também o que acontece com a produtividade, diluindo ou não a polpa. |
| 12 | 103,8 | No futuro, um sensor de umidade completa o conjunto: produtividade, temperatura, densidade e umidade. Assim, a gente cerca tudo. |
| 13 | 113,4 | Filtro espelho: limpeza no momento certo, mais produção e decisões baseadas em dados. |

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
