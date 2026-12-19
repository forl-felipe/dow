# Filtro espelho: a essência (pré-resumo para alinhamento)

**Em uma frase:** o filtro espelho é um filtro instrumentado que define, com dados, o momento certo de limpar. A decisão tomada nele é replicada para os demais filtros.

## 1. O problema que ele resolve

- Hoje, ninguém sabe responder qual é o melhor momento para limpar um filtro.
- **Limpar tarde:** a produtividade cai, e o filtro passa horas produzindo abaixo do seu potencial.
- **Limpar toda hora:** cada limpeza deixa o filtro de 20 a 30 minutos parado, e isso se repete em vários filtros, todos os dias.

## 2. O que é

- Um filtro da fileira transformado em filtro de referência. Serão dois:
  - o **Filtro 9**, na Usina 3;
  - o **Filtro 19**, na Usina 4.
- Ele é instrumentado para medir o que hoje não se mede no filtro:
  - produção (balança);
  - temperatura e densidade da polpa;
  - pressão e vazão de vácuo.
- O tempo de limpeza definido nele vale para todos os outros filtros.

## 3. Como ele decide a limpeza: quem manda é a produtividade

1. Limpo, o filtro produz **100 t/h**.
2. Ele é acompanhado continuamente. Quando chega a **70 t/h**, é hora de limpar.
3. Depois da limpeza, a balança mostra se a produtividade voltou ou não.
4. Se a limpeza já não recupera a produtividade, não adianta mais limpar: é hora da **troca geral**.

## 4. O que ele tem

| Item | Onde fica | Para que serve |
|---|---|---|
| **Balança** | Na correia, logo abaixo do filtro | Mede a produção em t/h. Fecha o circuito: controla a limpeza e permite avaliar a produtividade em função da densidade e da mudança de superfície. |
| **Bomba de vácuo própria** | Andar de baixo | O vácuo dos filtros hoje é interligado. No espelho, a interligação é fechada e a bomba fica isolada. Assim dá para rastrear a eficiência da bomba e ver o efeito da mudança de superfície na pressão de vácuo. |
| **PT (pressão) e FT (vazão)** | Na linha de vácuo que sobe da bomba até o filtro | Mostram, por exemplo, quando há pressão mas a vazão é menor, situação que hoje ninguém sabe explicar e que agora vamos poder simular. |
| **Água aquecida da bomba de vácuo** | Sobe direto até o andar dos filtros (não alimenta a torre) | Tem dois usos:<br>• **Diluição** da polpa na saída do mangote que desce da DS. A vazão é controlada pelo medidor de densidade. Reduz a produtividade.<br>• **Spray**. Não reduz a produtividade e serve principalmente para eliminar as trincas da torta. |
| **Medidores de temperatura e densidade** | Na polpa | Acompanham a alimentação do filtro. |
| **Sensor de umidade** (futuro) | No filtro | Fecha o conjunto: produtividade, temperatura, densidade, pressão e vazão de vácuo, e umidade. "A gente cerca tudo." |

## 5. O ganho esperado

O ganho vem de uma **simulação ilustrativa, não de uma medição**. Na simulação, limpar no ponto certo (70 t/h) rende:

- cerca de **7% a mais** do que limpar tarde (em 50 t/h);
- cerca de **8% a mais** do que limpar toda hora.

Isso dá **mais de 100 t/dia por filtro** (+111 e +124 t/dia).

Premissas da simulação:
- 100 t/h com o filtro limpo;
- limpeza de 25 minutos;
- queda de produtividade exponencial.

Os números reais virão do próprio filtro espelho.

## 6. A mensagem central

> Limpeza no momento certo, mais produção e decisões baseadas em dados, e não em tentativa.

## 7. Pontos para validar o alinhamento

1. **Gatilho de 70 t/h:** é a regra definida ou um ponto de partida que o espelho vai ajustar?
2. **Replicação:** o tempo de limpeza do Filtro 9 vale igual para todos os filtros da Usina 3 (e o do Filtro 19 para a Usina 4)?
3. **Controle da diluição:** o medidor de densidade comanda a vazão da água aquecida no mangote, como está hoje no vídeo?
4. **Diluição × spray:** quem decide quando usar cada um, e com base em quê?
5. **Ganho de 7 a 8%:** pode ser apresentado como estimativa ou fica só como ilustração?
