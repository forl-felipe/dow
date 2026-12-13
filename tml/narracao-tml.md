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
| 1.0 | Seja bem-vindo ao laboratório da Samarco. Neste vídeo, vamos mostrar como nós garantimos a segurança do nosso minério no transporte marítimo. |
| 11.0 | O principal produto da Samarco são as pelotas de minério de ferro. Mas a Samarco também vem encontrando no mercado oportunidades para vender finos de minério de ferro, o pellet feed. E é com os finos que o cuidado precisa ser ainda maior. |
| 25.9 | Tudo começa no nosso porto, em Ubu, no Espírito Santo. No píer, o carregador de navios, o shiploader, embarca o minério nos porões do navio graneleiro, porão por porão. |
| 37.0 | Os finos têm um pouco de água entre os grãos. No porto, eles parecem um material sólido e estável. Mas, no mar, o comportamento pode mudar. |
| 47.5 | O Código IMSBC, da Organização Marítima Internacional, classifica os finos de minério de ferro como carga do Grupo A: uma carga que pode se liquefazer. |
| 56.8 | Por isso, existe um limite que nós acompanhamos de perto: o TML, Transportable Moisture Limit. É o teor máximo de umidade com que a carga pode ser transportada com segurança. |
| 68.8 | Durante a viagem, o navio balança com as ondas, e o motor vibra sem parar. Essas forças sacodem e compactam a carga, dia após dia. |
| 78.1 | Com a umidade abaixo do TML, os grãos continuam em contato, a carga se mantém firme e o navio segue estável. |
| 85.7 | Mas, se a carga embarcar com umidade acima do TML, a compactação expulsa a água para cima. A pressão da água entre os grãos aumenta, e os grãos perdem o contato entre si. |
| 97.4 | A carga deixa de se comportar como sólido. Ela se liquefaz, e passa a correr de um lado para o outro dentro do porão, como um fluido. |
| 106.2 | A cada balanço, a massa escorre para o lado mais baixo e não volta. O navio ganha uma inclinação permanente, perde a estabilidade e pode emborcar. |
| 115.7 | Navios graneleiros já foram perdidos dessa forma, junto com suas tripulações. É por isso que, na Samarco, a regra é clara: a umidade da carga no embarque precisa estar abaixo do TML. |
| 129.2 | E esse controle começa muito antes do navio. O nosso concentrado vem de Germano, em Minas Gerais, por minerodutos de trezentos e noventa e cinco quilômetros até Ubu. Cada remessa leva cerca de três dias para chegar, e a sua qualidade é acompanhada a cada duas horas. |
| 146.5 | Em Ubu, depois da filtragem, o pellet feed segue por correia até o pátio de estocagem. No caminho, um amostrador automático, instalado na correia, retira uma amostra a cada trinta minutos. |
| 159.1 | A cada duas horas, essa amostra chega ao nosso laboratório. Ela é homogeneizada e separada para os ensaios físicos e químicos, e também forma o composto usado no ensaio de TML. |
| 171.2 | Assim, nós conhecemos a umidade e a qualidade do material de cada pilha, e identificamos o material que está dentro da especificação, antes mesmo de ele chegar ao navio. |
| 182.9 | No embarque, a amostragem segue a norma ISO três mil e oitenta e dois. Nas torres de amostragem, cortadores automáticos retiram incrementos da carga, e a sala de controle acompanha os cortes, o ritmo e a massa embarcada em cada porão. |
| 198.8 | O nosso plano amostral segue os critérios da ISO três mil e oitenta e dois. Mas, para ter ainda mais segurança, nós controlamos a umidade dos finos embarcados com, no mínimo, oito análises. |
| 211.9 | A umidade oficial da carga é determinada conforme a ISO três mil e oitenta e sete: um quilo de amostra em cada bandeja, seco em estufa com circulação de ar, a cento e cinco graus Celsius. E, entre esses resultados, fazemos análises intermediárias, com analisador de umidade, para decidir mais rápido. |
| 231.4 | Durante o carregamento, a umidade média da carga, e também a de cada porão, precisa ficar pelo menos zero vírgula dois por cento abaixo do TML. Se essa folga diminuir, o embarque é interrompido. |
| 243.7 | Antes do embarque, inspecionamos as pilhas e os porões. Com chuva, só o porão em carregamento fica aberto. E, se for preciso, deixamos de meio metro a um metro e meio no fundo das pilhas, para não embarcar a parte mais úmida. |
| 258.5 | E nós comprovamos tudo isso com dois certificados. O certificado de TML, determinado aqui no nosso laboratório, vale por seis meses para o material com as mesmas características. E o certificado de umidade traz a umidade média de cada porão, e é assinado pelo comandante do navio. |
| 276.4 | E esse resultado não é um número qualquer. Cada certificado que emitimos é a garantia de que o navio pode partir com segurança. A vida da tripulação, o navio e a carga dependem dele. |
| 289.6 | Aqui no laboratório da Samarco, nós determinamos o TML pelo ensaio Proctor Fagerberg, seguindo o Código IMSBC, o Guia TML do Ibram e as normas ISO, de acordo com o nosso procedimento. |
| 301.6 | Como o nosso minério passa por concentração para aumentar o teor de ferro, utilizamos o método Proctor Fagerberg C setenta, o método do Código IMSBC para minérios concentrados. O martelo, de trezentos e cinquenta gramas, cai livremente de vinte centímetros por um tubo-guia. |
| 318.0 | A amostra, de no mínimo sessenta quilos, é reduzida em um divisor rotativo, desagregada em peneira de cinco milímetros e dividida em, pelo menos, oito alíquotas de cerca de cinco quilos. Uma delas vai para a caracterização e para a densidade, medida por picnômetro. |
| 334.9 | Cada alíquota é ajustada para um teor de umidade diferente, a partir de cerca de cinquenta por cento de saturação. No cilindro, o material entra em cinco camadas, e cada camada recebe vinte e cinco golpes, das bordas para o centro. |
| 353.4 | O excesso acima do molde não pode passar de dez milímetros. Se passar, o ensaio é invalidado. O corpo de prova é pesado e seco em estufa, e assim obtemos a umidade e a massa seca de cada ponto. |
| 367.4 | Com a densidade dos sólidos, calculamos o índice de vazios e o grau de saturação: quanto dos espaços entre os grãos está ocupado por água. |
| 376.1 | Os pontos formam a curva de compactação, que nós cruzamos com a linha de setenta por cento de grau de saturação. Nesse cruzamento está o teor crítico de umidade: esse é o TML. |
| 387.4 | Com o TML definido, nós comparamos a umidade de cada lote com ele. Abaixo do TML, com a folga exigida, a carga está liberada para o embarque. Acima, ela não embarca. |
| 400.7 | Para garantir resultados confiáveis, o aparato do ensaio é verificado todo mês, em pesos e medidas, e a curva é atualizada em até seis meses, ou quando o material muda. E os nossos analistas passam por prova de proficiência: a diferença no TML não pode passar de zero vírgula dois ponto percentual. |
| 421.1 | Por trás de cada navio que sai do nosso porto com segurança, existe o trabalho do nosso laboratório: ensaios feitos com rigor, cumprindo as regras e as normas internacionais. E seguimos evoluindo, com o compactador Proctor automático e com novas formas de medir a umidade, por sensor infravermelho e por robô em campo. |
| 441.1 | Esperamos que vocês tenham compreendido a importância desse ensaio. Nós, do laboratório da Samarco, agradecemos a sua visita. |

## Fontes

- **SMIN-POP-GEA-237 rev. 06** — Procedimento Proctor Fagerberg (Laboratório de Controle de Embarque / Controle da Produção).
- **Workshop Ibram Conim (maio/2026)** — "Controle de umidade · Finos de minério Ponta Ubu" (GEA).
- Código IMSBC (IMO); NBR/ISO 3082 (amostragem e preparação); NBR/ISO 3087 (teor de umidade de um lote); Guia TML Ibram.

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

- **Correção em relação à v2:** a v2 citava o Proctor-Fagerberg *modificado* (martelo de 150 g, 80% de saturação). O procedimento da Samarco usa o **C70** (350 g, 70%) — corrigido nesta versão.
- "No mínimo oito análises": o slide não diz se é por porão ou por embarque; o vídeo não especifica.
- A folga de 0,2% está escrita como "%" no slide; o vídeo mantém "0,2%".
- Curva de compactação, barras por porão, lotes e pilhas são **ilustrativos** (sem valores).
- Classificação das pelotas no Código IMSBC e menção ao pellet feed como oportunidade de mercado (mantidas da v2).
- Cenários do porto e do pátio são representações simplificadas (Terminal de Ubu, filtragem, empilhadeira, pilhas).
