# TML — vídeo institucional do Laboratório Samarco

Vídeo narrado (~7 min 32 s, 1920×1080, 30 fps) para visitantes do laboratório: do embarque no porto ao risco de liquefação no mar, o controle de umidade do pátio ao navio (ISO 3082 e ISO 3087) e a determinação do TML pelo ensaio Proctor-Fagerberg C70.

## Como gerar

```bash
# narração (Piper, voz pt_BR-faber-medium) → s{key}.wav em uma pasta
python3 tools/tempos.py <pasta_wav>        # recalcula tempos.js
node render.js snap 25,90,140 <pasta>     # quadros de conferência
node render.js video tml.mp4 30           # vídeo sem áudio
```

## Roteiro

| Início (s) | Fala |
|---:|---|
| 1.0 | Seja bem-vindo ao laboratório da Samarco. Vamos mostrar como garantimos a segurança do nosso minério no transporte marítimo. |
| 9.4 | Além das pelotas, a Samarco também vende finos de minério, o pellet feed. E, com os finos, o cuidado é ainda maior. |
| 17.6 | No porto de Ubu, no Espírito Santo, o shiploader embarca o minério nos porões do navio, porão por porão. |
| 23.6 | Os finos têm um pouco de água entre os grãos. No porto, eles parecem sólidos e estáveis. |
| 30.6 | Mas o Código IMSBC classifica esses finos como carga do Grupo A: uma carga que pode se liquefazer. |
| 37.0 | Por isso existe o TML, o limite de umidade transportável: a umidade máxima para a carga viajar com segurança. |
| 44.6 | No mar, as ondas e a vibração do motor sacodem e compactam a carga. |
| 49.7 | Com a umidade abaixo do TML, os grãos continuam em contato, e a carga se mantém firme. |
| 55.8 | Mas, acima do TML, a compactação expulsa a água para cima, a pressão entre os grãos aumenta, e eles perdem o contato. |
| 63.6 | A carga se liquefaz e passa a correr dentro do porão, como um fluido. |
| 68.3 | O navio ganha uma inclinação permanente, perde a estabilidade e pode emborcar. |
| 73.4 | Por isso, na Samarco, a regra é clara: a umidade da carga no embarque precisa estar abaixo do TML. |
| 80.9 | E esse controle começa no pátio. Um amostrador automático na correia retira uma amostra a cada trinta minutos, que chega ao laboratório a cada duas horas. |
| 90.6 | Assim, conhecemos a umidade e a qualidade de cada pilha, antes de o material chegar ao navio. |
| 97.3 | No embarque, a amostragem segue a ISO três mil e oitenta e dois, e a umidade é medida pela ISO três mil e oitenta e sete, em estufa a cento e cinco graus. |
| 108.7 | A umidade média da carga, e a de cada porão, precisa ficar pelo menos zero vírgula dois por cento abaixo do TML. Se essa folga diminuir, o embarque é interrompido. |
| 119.2 | Tudo isso é comprovado com dois certificados: o de TML, válido por seis meses, e o de umidade, assinado pelo comandante do navio. |
| 127.6 | Cada certificado é a garantia de que o navio pode partir com segurança. |
| 133.0 | Aqui no laboratório, nós determinamos o TML pelo ensaio Proctor Fagerberg, conforme o Código IMSBC, o Guia TML do Ibram e o nosso procedimento. |
| 141.9 | Como o nosso minério é concentrado, usamos o método C setenta: um martelo de trezentos e cinquenta gramas, em queda livre de vinte centímetros. |
| 150.4 | A amostra, de no mínimo sessenta quilos, é dividida, peneirada em cinco milímetros e separada em pelo menos oito alíquotas de cinco quilos. Uma delas vai para a medida de densidade, no picnômetro. |
| 162.5 | Cada alíquota recebe uma umidade diferente. No cilindro, o material entra em cinco camadas, e cada camada recebe vinte e cinco golpes, das bordas para o centro. |
| 178.4 | O excesso acima do molde não pode passar de dez milímetros. Depois, o corpo de prova é pesado e seco em estufa. |
| 186.3 | Com a densidade dos sólidos, calculamos o índice de vazios e o grau de saturação de cada ponto. |
| 192.6 | Os pontos formam a curva de compactação. No cruzamento com a linha de setenta por cento de saturação está o teor crítico de umidade: esse é o TML. |
| 202.2 | Abaixo do TML, com a folga exigida, a carga é liberada para o embarque. Acima, ela não embarca. |
| 210.3 | Para garantir a confiabilidade, o aparato é verificado todo mês, a curva é atualizada em até seis meses, e os nossos analistas passam por prova de proficiência. |
| 220.7 | Por trás de cada navio que parte do nosso porto com segurança, existe o trabalho rigoroso do nosso laboratório. |
| 229.2 | E esse trabalho tem reconhecimento oficial. Além dos certificados de cada embarque, a Samarco é certificada pela Marinha do Brasil em dois certificados: o de controle de umidade e o de teste de TML, com validade de cinco anos. |
| 243.9 | Essa certificação segue requisitos rigorosos, regidos pela NORMAM trezentos e vinte e um, da Diretoria de Portos e Costas da Marinha do Brasil. |
| 253.7 | Nós, do laboratório da Samarco, agradecemos a sua compreensão. Para mais esclarecimentos, procure a equipe dos nossos laboratórios. |

Versão enxuta (4min24s, com a certificação pela Marinha no final): foco no ensaio de TML; o controle de umidade (pátio e embarque) fica resumido. A versão longa (7min32s) está no histórico do git (commit anterior).

## Fontes

- **SMIN-POP-GEA-237 rev. 06** — Procedimento Proctor Fagerberg (Laboratório de Controle de Embarque / Controle da Produção).
- **Workshop Ibram Conim (maio/2026)** — "Controle de umidade · Finos de minério Ponta Ubu" (GEA).
- Código IMSBC (IMO); NBR/ISO 3082 (amostragem e preparação); NBR/ISO 3087 (teor de umidade de um lote); Guia TML Ibram.

- **Certificação pela Marinha do Brasil** — informação do colega do laboratório: dois certificados (controle de umidade e teste de TML), validade de 5 anos, requisitos da NORMAM-321 da Diretoria de Portos e Costas (DPC). O PDF da norma (link enviado) não pôde ser aberto neste ambiente; o texto do vídeo segue exatamente a informação recebida.

## Números usados (todos das fontes acima)

| No vídeo | Fonte |
|---|---|
| Método Proctor-Fagerberg C70 (Método 1 do IMSBC, minérios concentrados), adotado porque o minério Samarco passa por concentração | POP 237, 7.4.1 |
| Martelo de 350 g, queda livre de 20,0 cm; 5 camadas × 25 golpes, das bordas para o centro | POP 237, 5 / 8.6 / 8.7 |
| TML no cruzamento da curva com a linha de 70% de saturação; TML = 100·eᵥ/(100·d + eᵥ) | POP 237, 8.8 |
| Fórmulas D = C·(100 − U)/100; eᵥ = E/D·100·d; e = (1000·d − D)/D; S = eᵥ/e | POP 237, 8.8 |
| Amostra ≥ 20 L (≥ 60 kg); divisor rotativo para 40–60 kg; peneira de 5,0 mm; ≥ 8 alíquotas de 5,0–5,1 kg; 1 alíquota para caracterização e picnômetro | POP 237, 8.3 / 8.4 |
| Início em ~50% de saturação | POP 237, 8.3 / 8.4 |
| Excesso acima do molde ≤ 10,0 mm (senão o ensaio é invalidado) | POP 237, 8.6 / 8.7 |
| Curva atualizada em até 6 meses ou com mudança no material/processo | POP 237, 8.2 |
| Proficiência: diferença absoluta média ≤ 0,2 p.p. no TML | POP 237, 8.12 |
| Compactador Proctor automático (rev. 06) | POP 237, 8.7 e tabela de revisão |
| 3 minerodutos, 395 km; remessa monitorada a cada 2 h; ~3 dias até Ubu | Workshop, slides 2–3 |
| Amostrador automático cross-belt na saída da filtragem: amostra a cada 30 min; ao laboratório a cada 2 h (físicos, químicos, composto TML) | Workshop, slide 4 |
| Torres de amostragem, cortadores primários e secundários, supervisório com cortes, ritmo e massa por porão | Workshop, slide 6 |
| Plano amostral pela ISO 3082, ajustado para no mínimo 8 análises de umidade | Workshop, slide 7 |
| Umidade oficial: compostos parciais, 1 kg por bandeja, estufa com circulação de ar a 105 ± 5 °C (ISO 3087); análises intermediárias com analisador; analisador × estufa estatisticamente iguais (p > 0,05) | Workshop, slides 8–9 |
| Umidade média da carga e de cada porão ≥ 0,2% abaixo do TML; folga menor → embarque interrompido; chuva: demais porões fechados; camada de fundo de 0,5 a 1,5 m; filtros nos pocetos | Workshop, slide 12 |
| Certificado de TML válido por 6 meses; certificado de umidade com média por porão, assinado pelo comandante | Workshop, slide 13 |
| Aparato verificado 1× por mês (pesos e medidas) | Workshop, slide 5 |
| Sensor infravermelho e medição robotizada em campo (em desenvolvimento/validação) | Workshop, slide 14 |

## Pontos a confirmar

- **Certificação Marinha:** o vídeo diz que os **dois** certificados (umidade e TML) têm validade de 5 anos. Se os 5 anos valerem só para o de TML, ajustar a fala. A validade de 5 anos é da certificação da Samarco pela Marinha; não confundir com o certificado de TML de cada embarque (6 meses), que o vídeo continua citando — por isso a fala diz "além dos certificados de cada embarque".

- **Correção em relação à v2:** a v2 citava o Proctor-Fagerberg *modificado* (martelo de 150 g, 80% de saturação). O procedimento da Samarco usa o **C70** (350 g, 70%) — corrigido nesta versão.
- "No mínimo oito análises": o slide não diz se é por porão ou por embarque; o vídeo não especifica.
- A folga de 0,2% está escrita como "%" no slide; o vídeo mantém "0,2%".
- Curva de compactação, barras por porão, lotes e pilhas são **ilustrativos** (sem valores).
- Classificação das pelotas no Código IMSBC e menção ao pellet feed como oportunidade de mercado (mantidas da v2).
- Cenários do porto e do pátio são representações simplificadas (Terminal de Ubu, filtragem, empilhadeira, pilhas).


## Pronúncia na narração

O áudio é gerado por `tools/voz.py`, que troca siglas e termos em inglês por grafias fonéticas só na voz (o texto na tela não muda): shiploader → "xíp lôuder", pellet feed → "pélet fíd", ISO → "ízo" (lida como palavra), IMSBC → soletrada "I M S B C", Proctor Fagerberg → "Próctor Fáguerbérg", Ibram → "Íbram", C70 → "cê setenta".
