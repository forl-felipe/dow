# Filtro espelho: roteiro v3 (visão do prédio + medidores no vácuo)

A v3 parte da v2 (`roteiro-v2.md`) e aplica o segundo comentário do colega.

## 1. O segundo comentário, ponto a ponto

| O que ele disse | O que mudou no vídeo |
|---|---|
| "A medida de pressão [e vazão] é na formação do vácuo… não é na tubulação de água que sobe… é no vácuo que vai até o filtro." | O PT e o FT saíram da tubulação de água aquecida. Os dois ficam agora na linha de vácuo que sobe da bomba dedicada até o Filtro 9, no andar das bombas. |
| "Essa tem que ter a vazão e pressão da linha de vácuo." | Novo cartão "Pressão e vazão na linha de vácuo", com etiquetas PT e FT na linha. |
| "Às vezes eu tenho uma pressão e a vazão é menor… são coisas que eu vou simular, que ninguém sabe o que acontece hoje no processo." | Novo painel "Linha de vácuo: pressão × vazão": curvas **ilustrativas, sem valores**. A pressão se mantém e a vazão cai, com a mensagem "Hoje ninguém sabe o que acontece · vamos simular". |
| "Não tem como colocar como se fosse o prédio inteiro, em vez de vir por etapas falando sobre cada um, mas com a visão do prédio?" | A cena virou um prédio em corte (fachada aberta): três andares, cobertura, paredes, os cinco filtros sempre visíveis, cada um com a sua correia, e o andar das bombas completo. Novo trecho "O prédio da filtragem" logo depois do problema. A câmera fica na escala do prédio em todo o vídeo: planos gerais dos 3 andares e aproximações só até o vão do Filtro 9. |

## 2. O que a cena mostra agora (`espelho/cena.js`)

- **Andar de cima:** cinco filtros na fileira, com o Filtro 9 (filtro espelho) no meio, a DS e o mangote.
- **Andar do meio:** uma correia por filtro. A do Filtro 9 tem a balança.
- **Andar de baixo:**
  - "hoje": os demais filtros ligados num coletor de vácuo comum, com bombas compartilhadas;
  - Filtro 9: bomba própria, com a interligação ao coletor **fechada** (válvula vermelha);
  - na linha de vácuo do Filtro 9 ficam o **FT** (vazão) e o **PT** (pressão).
- **Água aquecida:** sai do separador da bomba, sobe direto até o andar dos filtros e vai para a diluição (válvula FV comandada pelo DT) ou para o spray. Esse trecho não tem mais PT nem FT.

## 3. Falas novas ou alteradas (`tools/narracao-espelho-v3.txt`)

- **p1 (nova):** o prédio inteiro, os três andares e o Filtro 9 no meio da fileira.
- **b1:** "hoje o vácuo é interligado"; no espelho, a interligação é fechada.
- **b2 (nova):** PT e FT na linha de vácuo; pressão com vazão menor; "hoje ninguém sabe… vamos poder simular".
- **b3:** superfície × pressão de vácuo e eficiência da bomba (restante da antiga b2).
- **h1:** a água aquecida "sobe direto até o andar dos filtros" (sem medidores).
- **f12:** "pressão e vazão de vácuo".

## 4. Linha do tempo (219,4 s)

| Trecho | Início (s) | Conteúdo |
|---|---|---|
| O problema | 0 | igual à v2 |
| O prédio | 28,6 | plano geral, etiquetas dos 3 andares, destaque do Filtro 9 |
| Filtro espelho → Replicação | 43,0 | igual à v2, com câmera na escala do prédio |
| Bomba de vácuo | 100,3 | coletor interligado × bomba própria; PT e FT no vácuo; pressão × vazão; superfície e eficiência |
| Água quente | 135,5 | igual à v2, sem PT/FT na água |
| Balança | 175,4 | igual à v2 |
| Futuro | 186,2 | cartões "Vácuo · pressão (PT)" e "Vácuo · vazão (FT)" |
| Ganhos e encerramento | 197,6 | igual à v2 |

## 5. Pontos para confirmar

1. **Controle da diluição:** no primeiro comentário, a "vazão controlada pelo medidor de densidade" ficou na água aquecida (válvula FV comandada pelo DT). O segundo comentário move só a medição de pressão e vazão para o vácuo. Se o controle pelo DT também for no vácuo, é preciso ajustar o trecho h3.
2. **Bombas compartilhadas:** a quantidade de bombas no coletor dos demais filtros (2 na cena) é só ilustrativa.
3. **Curvas pressão × vazão:** são só qualitativas, sem números. Os valores reais virão da simulação.

Continua sem nenhum número novo.
