# Filtro prensa MATEC — rota de limpeza e troca geral dos tecidos

Vídeo narrado (3min30s, 1920×1080, 30 fps), no mesmo padrão visual dos vídeos do filtro espelho e do TML: cena 3D do filtro prensa (100 placas, cilindro hidráulico, bomba de alimentação, saídas de filtrado, correia das tortas) com painéis e cartões de etapa.

## Como gerar

```bash
python3 tools/voz.py <modelo.onnx> <pasta_wav>   # narração (Piper, voz pt_BR-faber-medium)
python3 tools/tempos.py <pasta_wav>              # recalcula tempos.js
node render.js snap 30,90,150 <pasta>            # quadros de conferência
node render.js video prensa.mp4 30               # vídeo sem áudio
```

## Roteiro

| Início (s) | Fala |
|---:|---|
| 1.4 | Filtro prensa MATEC. Vamos mostrar como uma rota de limpeza e uma parada para troca geral dos tecidos trouxeram mais produção e menos umidade. |
| 12.2 | Os materiais ultrafinos são difíceis de desaguar: as partículas são tão finas que a água fica presa entre elas. |
| 19.4 | Por isso, para os ultrafinos, nós usamos o filtro prensa. Nele, a filtração é feita sob alta pressão, em ciclos. |
| 28.9 | O filtro é formado por um pacote de placas, cada uma revestida por um tecido filtrante. Um cilindro hidráulico fecha e aperta esse pacote. |
| 38.8 | A bomba envia a polpa para as câmaras entre as placas. Sob pressão, a água atravessa os tecidos e sai pelas saídas de filtrado. |
| 49.0 | Os sólidos ficam retidos e formam a torta. Com as câmaras cheias, o filtro abre, as placas se separam, e as tortas caem. |
| 58.5 | Cada ciclo completo é uma batelada. E é o tecido que decide quanta água passa: com o tecido limpo, a água sai com mais facilidade. |
| 69.8 | Este filtro veio para produzir com umidade de quinze por cento ou menos. |
| 74.7 | Mas ele chegou até nós depois de muito tempo trabalhando sem parada de manutenção preventiva, com tecidos velhos e sem constância de limpeza. |
| 82.9 | O resultado foi uma umidade muito alta: sempre acima de dezessete por cento. |
| 89.1 | A primeira ação foi criar uma rota de limpeza, que não existia. Agora, o filtro é limpo uma vez por semana. |
| 96.4 | Com a rota de limpeza, a umidade, que estava em dezessete vírgula cinco, dezessete vírgula seis, caiu para a faixa de dezesseis a dezesseis e meio por cento. |
| 107.0 | No acompanhamento mensal, a umidade ficou acima de dezessete por cento de janeiro a maio, e abaixo de dezessete em todos os meses de junho a novembro. |
| 117.0 | A segunda ação foi a manutenção preventiva. No dia trinta de novembro, paramos o filtro e retiramos todas as placas. |
| 125.7 | Saíram todos os tecidos velhos, e todas as placas foram lavadas. Em dois dias, sessenta placas já estavam lavadas, e quarenta com tecido novo. |
| 136.6 | No dia dois de dezembro, as cem placas estavam com tecido novo. O filtro foi montado, testado, comissionado e liberado para operar. |
| 147.0 | Logo nas primeiras tortas, a torta saiu mais bem formada. E a umidade, que estava em dezesseis, passou para quinze vírgula dois a quinze vírgula seis por cento, chegando a quatorze. |
| 159.0 | E veio um aumento expressivo de produtividade. Antes, o filtro fazia quatro bateladas a cada duas horas. |
| 167.7 | Com os tecidos novos e as placas lavadas, ele passou a fazer de seis a sete bateladas a cada duas horas, com pico de até oito. |
| 176.5 | Na produção diária de dezembro, a meta é de mil toneladas. A partir do dia dez, o filtro ficou acima de mil e trezentas toneladas por dia. |
| 186.7 | Resumindo: com a rota de limpeza e a troca geral dos tecidos, a umidade saiu de mais de dezessete para a faixa de quinze por cento, e as bateladas passaram de quatro para até sete a cada duas horas. |
| 199.8 | Limpeza em dia e tecidos em bom estado: é assim que o filtro prensa MATEC produz mais, com menos umidade. |

## Fontes e números usados

| No vídeo | Fonte |
|---|---|
| Funcionamento do filtro prensa (placas com tecido, fechamento hidráulico, polpa bombeada para as câmaras, filtrado pelos tecidos, torta, abertura e descarga, operação em ciclos) | Material didático e de fabricantes (pesquisa na internet): aula de filtração da EEL/USP; catálogos de filtro prensa; artigos MATEC/ACG (pressão de filtração e uso em ultrafinos de minério de ferro) |
| Filtro prensa como tecnologia indicada para ultrafinos | Estudo de caso Vale (ACG, Salvate/Vilela) |
| Filtro veio para produzir com umidade ≤ 15%; chegou sem parada de manutenção preventiva, com tecidos velhos e sem constância de limpeza; umidade sempre > 17% | Relato da equipe de operação |
| Rota de limpeza semanal (não existia); umidade de 17,5–17,6% para 16,0–16,5% | Relato da equipe de operação |
| Umidade média mensal jan–nov/2026: 17,16 · 17,23 · 17,64 · 17,28 · 17,51 · 16,90 · 16,63 · 16,93 · 16,17 · 15,80 · 16,38% | MES Samarco · PF Elutriação · H2O · média aritmética (foto da tela) |
| Parada em 30/11; 01/12: 60 placas lavadas e 40 com tecido novo; 02/12: 100 placas com tecido novo; montagem, testes, comissionamento e liberação; torta mais bem formada | PU em andamento (01/12/2026) e PU concluída (06/12/2026) |
| Após a troca: umidade de 15,2 a 15,6%, chegando a 14% | Relato da equipe de operação |
| Bateladas a cada 2 h: 4 antes; 6 a 7 depois, pico de 8 (+50% a +75% = 6÷4 e 7÷4) | Relato da equipe de operação |
| Produção diária dez/2026 (TMS): 438 · 472 · 477 · 571 · 437 · 684 · 1.057 · 781 · 891 · 1.334 · 1.546 · 1.518 · 1.524 · 1.408; meta 1.000 t/dia; acumulado 13.138 t | Planilha "Filtro prensa dezembro/2026" (foto da tela) |

## Pontos a confirmar

- **Produto do filtro:** o gráfico de umidade é do item "PF Elutriação" no MES (pátio). Confirmar se ele representa a torta do filtro prensa MATEC.
- **Umidade de dezembro no MES:** a média de dezembro (parcial, até 10/12) aparece como 16,28%, e o dia 09/12 como 16,96%. O vídeo usa, para depois da troca, a faixa informada pela operação (15,2 a 15,6%, chegando a 14%) e não mostra a série diária de dezembro.
- **Produção de 01 e 02/12:** a planilha mostra 438 e 472 t nesses dias, durante a parada (PU). Confirmar se a produção diária é só do filtro MATEC.
- **Início da rota de limpeza:** não foi informado o mês; o vídeo não marca a data no gráfico mensal.
- **Proporções do filtro** (tamanho das placas, curso do cilindro, posição da bomba e da correia) são ilustrativas; o número de placas (100) vem dos PUs.
- Curvas, tramas e partículas dos painéis são ilustrativas (sem valores).
