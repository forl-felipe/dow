# TML — vídeo institucional do Laboratório Samarco

Vídeo narrado (~4 min 17 s, 1920×1080, 30 fps) para visitantes do laboratório: do embarque no porto ao risco de liquefação no mar, e como nós determinamos o TML pelo ensaio Proctor-Fagerberg modificado.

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
| 11.1 | O principal produto da Samarco são as pelotas de minério de ferro. Mas a Samarco também vem encontrando no mercado oportunidades para vender finos de minério de ferro, o pellet feed. E é com os finos que o cuidado precisa ser ainda maior. |
| 25.8 | Tudo começa no nosso porto, em Ubu, no Espírito Santo. No píer, o carregador de navios, o shiploader, embarca o minério nos porões do navio graneleiro, porão por porão. |
| 36.8 | Os finos têm um pouco de água entre os grãos. No porto, eles parecem um material sólido e estável. Mas, no mar, o comportamento pode mudar. |
| 47.4 | O Código IMSBC, da Organização Marítima Internacional, classifica os finos de minério de ferro como carga do Grupo A: uma carga que pode se liquefazer. |
| 56.8 | Por isso, existe um limite que nós acompanhamos de perto: o TML, Transportable Moisture Limit. É o teor máximo de umidade com que a carga pode ser transportada com segurança. |
| 68.9 | Durante a viagem, o navio balança com as ondas, e o motor vibra sem parar. Essas forças sacodem e compactam a carga, dia após dia. |
| 78.4 | Com a umidade abaixo do TML, os grãos continuam em contato, a carga se mantém firme e o navio segue estável. |
| 85.9 | Mas, se a carga embarcar com umidade acima do TML, a compactação expulsa a água para cima. A pressão da água entre os grãos aumenta, e os grãos perdem o contato entre si. |
| 97.7 | A carga deixa de se comportar como sólido. Ela se liquefaz, e passa a correr de um lado para o outro dentro do porão, como um fluido. |
| 106.3 | A cada balanço, a massa escorre para o lado mais baixo e não volta. O navio ganha uma inclinação permanente, perde a estabilidade e pode emborcar. |
| 115.8 | Navios graneleiros já foram perdidos dessa forma, junto com suas tripulações. É por isso que, na Samarco, a regra é clara: a umidade da carga no embarque precisa estar abaixo do TML. |
| 128.3 | Antes de cada embarque, nós comprovamos isso com dois certificados: o do TML, determinado aqui no nosso laboratório, e o da umidade do lote que vai ser embarcado. |
| 138.4 | E esse resultado não é um número qualquer. Cada certificado que emitimos é a garantia de que o navio pode partir com segurança. A vida da tripulação, o navio e a carga dependem dele. |
| 151.6 | Aqui no laboratório da Samarco, nós determinamos o TML pelo ensaio Proctor Fagerberg, seguindo rigorosamente o Código IMSBC e as normas ISO. |
| 161.2 | E utilizamos o método mais atual: o Proctor Fagerberg modificado, desenvolvido especialmente para os finos de minério de ferro, e obrigatório pelo Código IMSBC desde 2017. O equipamento tem um cilindro de compactação e um martelo de cento e cinquenta gramas, que cai livremente por um tubo-guia. |
| 179.1 | Nós preparamos a amostra em vários teores de umidade, do mais seco ao mais úmido. Para cada teor, colocamos o material no cilindro em camadas, e cada camada recebe golpes do martelo. |
| 191.1 | Depois de compactado, o corpo de prova é pesado e levado à estufa para secagem. Assim, obtemos a umidade e a densidade seca de cada ponto. |
| 201.3 | Com a densidade dos sólidos, calculamos o índice de vazios e o grau de saturação: quanto dos espaços entre os grãos está ocupado por água. |
| 210.0 | Os pontos formam a curva de compactação, que nós cruzamos com a linha de oitenta por cento de grau de saturação. Nesse cruzamento está o teor crítico de umidade: esse é o TML. |
| 221.2 | Com o TML definido, nós comparamos a umidade de cada lote com ele. Abaixo do TML, a carga está liberada para o embarque. Acima, ela não embarca. |
| 233.5 | Por trás de cada navio que sai do nosso porto com segurança, existe o trabalho do nosso laboratório: ensaios feitos com rigor, cumprindo as regras e as normas internacionais. |
| 245.5 | Esperamos que vocês tenham compreendido a importância desse ensaio. Nós, do laboratório da Samarco, agradecemos a sua visita. |

## Fatos usados e pontos a confirmar

- Código IMSBC (IMO): finos de minério de ferro são carga do Grupo A (podem se liquefazer se embarcadas com umidade acima do TML).
- Proctor-Fagerberg modificado para finos de minério de ferro: martelo de 150 g; TML = umidade no grau de saturação de 80%.
- **A confirmar pelo laboratório:** número da norma ISO aplicada; número de camadas e de golpes (no vídeo são ilustrativos); dimensões do cilindro.
- A curva de compactação do vídeo é **ilustrativa, sem escala** — não representa resultado de ensaio.
- **A confirmar:** a classificação das pelotas no Código IMSBC (o vídeo diz apenas que o cuidado com os finos é maior) e a menção ao pellet feed como oportunidade de mercado.
- Cenário do porto inspirado em fotos públicas do Terminal de Ubu (píer sobre o mar, correia central, shiploader em treliça laranja) — representação simplificada.
