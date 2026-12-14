# Filtro espelho: análise do comentário e roteiro v2 do vídeo

## 1. O comentário, ponto a ponto

| # | O que o colega disse | Como entendi | Como entrou no vídeo |
|---|---|---|---|
| 1 | "A gente tem uma DS lá em cima, aí desce um mangote" | A polpa do Filtro 9 vem de cima, da DS, e desce por um mangote (mangueira) até o filtro. | DS no alto, sobre o mezanino, com mangote preto descendo até o tanque do Filtro 9. |
| 2 | "A água aquecida que sobe deve diluir na saída desse mangote que vai pro filtro nove" | A diluição com água aquecida é feita na saída do mangote, já na entrada do filtro. Não é feita na DS. | Ramal de água aquecida chegando ao carretel de saída do mangote, com a etiqueta "Diluição na saída do mangote". |
| 3 | "Medidor de invasão controlado pelo medidor de densidade do filtro abaixo" | Trata-se de um **medidor de vazão** ("invasão" foi erro de transcrição). A vazão de água de diluição é controlada pelo **DT do Filtro 9**. Isso forma uma malha de controle. | FT na tubulação, válvula de controle (FV) no ramal de diluição e uma linha de sinal animada DT → FV ("densidade comanda a vazão"). |
| 4 | "A mesma água que sai da torre… na verdade ela nem alimenta a torre" | No filtro espelho, a água aquecida que sai da bomba de vácuo **não vai para a torre**. Ela sobe direto para o uso no filtro. | Fala e cartão: "Não alimenta a torre: sobe por uma tubulação…". |
| 5 | "Ela também pode ser direcionada pro spray" | A mesma água aquecida tem um segundo destino: o spray. | Ramal para o barrilete do spray, com válvula de bloqueio. Os sprays ligam nessa cena. |
| 6 | "Mangote: redução da produtividade. Spray: não tem redução da produtividade, usado mais pra eliminar trinca" | A diluição no mangote reduz a produtividade. O spray não reduz e serve principalmente para eliminar trincas da torta. | Quadro "Mangote × Spray", que repete exatamente essas duas afirmações. |
| 7 | "No Filtro 9 um medidor de temperatura e outro de densidade" | TT e DT na polpa do filtro. | Já existiam (seção Instrumentação). Mantidos. |
| 8 | "A balança: controle da limpeza e avaliar produtividade em função da densidade e da mudança de superfície" | A balança serve a três coisas: decidir a limpeza, relacionar produtividade com densidade e relacionar produtividade com mudança de superfície. | Nova seção "A balança fecha o circuito", com três itens. |
| 9 | "Vai fechar e deixar uma bomba isolada pra cada filtro… se aumentou a superfície, o que acontece com a pressão de vácuo… rastrear a eficiência da bomba" | A interligação de vácuo é fechada e cada filtro espelho (9 e 19) fica com sua própria bomba. Com isso dá para ver o efeito da superfície na pressão de vácuo e acompanhar a eficiência da bomba. | Nova seção "Bomba de vácuo dedicada": bomba sob o filtro, esquema hoje × espelho com interligação fechada, PT de vácuo e quadro "O que a bomba isolada mostra". |
| 10 | "Medidor de pressão e de vazão na tubulação que sobe da bomba de vácuo" | PT e FT instalados no tubo de água aquecida que sobe da bomba. | PT e FT no tubo vertical, com etiquetas. |

## 2. Pontos para confirmar com o colega

No vídeo, esses pontos estão do jeito que ele falou, sem detalhar além disso.

1. **"Superfície"**: entendi como a superfície específica do material (mudança de minério ou de moagem). O vídeo diz apenas "mudança de superfície", como no comentário.
2. **DS**: o vídeo usa a sigla como ele falou ("D S"), sem expandir. Se for "caixa de distribuição", basta trocar o rótulo e a fala.
3. **Sentido do efeito**: o comentário não diz se a pressão de vácuo sobe ou desce quando a superfície muda. O vídeo mostra só que **vamos ver** o efeito, sem indicar direção nem número.
4. **Mangote × spray**: a afirmação "a diluição no mangote reduz a produtividade" foi mantida como ele falou. Se a ideia for "reduz a densidade", vale ajustar.
5. **Válvulas**: o comentário fala só do medidor de vazão controlado pelo DT. A válvula de controle (FV) e a válvula de bloqueio do ramal do spray foram desenhadas porque o controle precisa de um elemento final, mas não foram citadas por ele.

Nenhum número novo foi criado. Os únicos números do vídeo são os do roteiro anterior: 100 → 70 t/h e a simulação de +7 % / +8 % (premissas em `tools/ganhos_espelho.py`).

## 3. Roteiro v2 (191,8 s)

Os ganhos foram para o final, como no workshop. Falas em `tools/narracao-espelho-v2.txt`, com os inícios (s) em `NARR` (`anim.js`).

| Início | Seção | Fala |
|---|---|---|
| 1,2 | Abertura | Filtro espelho: o filtro que vai ditar o momento certo da limpeza. |
| 7,0 | O problema | Hoje, se alguém perguntar qual é o melhor momento para limpar um filtro, nós não sabemos responder. |
| 13,0 | O problema | Se a limpeza demora, a produtividade cai… |
| 19,2 | O problema | Se limpamos toda hora, cada limpeza deixa o filtro de vinte a trinta minutos parado… |
| 28,6 | Filtro espelho | …Serão dois: o Filtro nove, na Usina três, e o Filtro dezenove, na Usina quatro. |
| 42,5 | Instrumentação | Balança logo abaixo do filtro; medidores de temperatura e de densidade. |
| 51,5 | Regra de limpeza | Limpo: 100 t/h; ao chegar a 70, é hora de limpar. |
| 61,9 | Regra de limpeza | A balança mostra se a limpeza foi boa. |
| 69,3 | Regra de limpeza | Quando a limpeza não recupera: troca geral. |
| 77,5 | Replicação | A decisão do filtro espelho é replicada para os demais. |
| **86,7** | **Bomba de vácuo** | No filtro espelho, a interligação de vácuo é fechada: cada filtro espelho fica com a sua própria bomba de vácuo, isolada, logo abaixo do filtro. |
| **95,6** | **Bomba de vácuo** | Com a bomba isolada, um medidor de pressão mostra o vácuo só desse filtro. Se a superfície muda, vemos o que acontece com a pressão de vácuo. E passamos a rastrear a eficiência da bomba. |
| **108,7** | **Água quente** | A água que sai da bomba de vácuo sai aquecida. E ela nem alimenta a torre: sobe por uma tubulação com medidores de pressão e de vazão. |
| **117,5** | **Água quente** | Lá em cima, na D S, a polpa desce por um mangote até o Filtro nove. A água aquecida dilui a polpa na saída desse mangote. |
| **126,3** | **Água quente** | A vazão dessa água é controlada pelo medidor de densidade do filtro: é a densidade que define quanto diluir. |
| **133,2** | **Água quente** | A mesma água aquecida também pode ir para o spray. A diferença: no mangote, a diluição reduz a produtividade. No spray, não há redução de produtividade: ele serve, principalmente, para eliminar as trincas da torta. |
| **148,5** | **Balança** | E a balança fecha o circuito. Com ela, fazemos o controle da limpeza e avaliamos a produtividade em função da densidade e da mudança de superfície. |
| 159,0 | Futuro | No futuro, um sensor de umidade completa o conjunto: produtividade, temperatura, densidade, vácuo, vazão e umidade. Assim, a gente cerca tudo. |
| 170,5 | Ganhos | Numa simulação com esses números… sete por cento… oito por cento… mais de cem toneladas por dia, em cada filtro. |
| 183,6 | Encerramento | Filtro espelho: limpeza no momento certo, mais produção e decisões baseadas em dados. |

Em negrito estão as seções novas, que saíram do comentário.

## 4. Itens novos na cena 3D (`espelho/cena.js`)

- **DS** no alto, com **mangote** até o carretel de saída sobre o tanque do Filtro 9.
- **Três andares**: filtros no mezanino (y = 4), correia na laje intermediária (y = 0) e bombas de vácuo no andar de baixo (y = −4,4).
- **Bomba de vácuo dedicada** (anel líquido, motor e separador) no andar de baixo, sob a correia, ligada ao cabeçote de vácuo do filtro, com **PT de vácuo**.
- **Linha de água aquecida** (laranja) saindo do separador. Ela sobe com **FT** e **PT** e depois se divide em dois ramais:
  - **diluição**, com válvula de controle **FV** comandada pelo DT, até a saída do mangote;
  - **spray**, com válvula de bloqueio, até o barrilete de lavagem.

## 5. Como gerar

```bash
node espelho/render.js video saida.mp4 30          # vídeo sem áudio (191,8 s)
```

Narração: Piper `pt_BR-faber-medium` (`--length_scale 1.05 --sentence_silence 0.35`), uma fala por linha de `tools/narracao-espelho-v2.txt`, com "D S" lido como "dê ésse". As falas são posicionadas nos tempos de `NARR`, e a trilha vem de `tools/trilha.py`, com ducking na voz e loudnorm de −16 LUFS.
