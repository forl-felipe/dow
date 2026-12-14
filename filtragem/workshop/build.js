const pptxgen = require('pptxgenjs');
const path = require('path');
const fa = require('react-icons/fa6');
const L = require('./lib');
const F = require('./flows');
const { C, FONT, T, R, pipe, tag, box, tank, pump, chartBase, icon, IMG } = L;
const { applyTheme } = require('/root/.claude/skills/synced/85a77fd6-458e-4c31-84a2-1b989029cbfe_0d020f72-4d7c-4549-8173-2e875e0c4e9e/pptx/scripts/apply_theme.js');
const img = (f) => path.join(IMG, f);
const OUT = process.argv[2] || 'workshop.pptx';

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.title = 'Workshop Filtragem – Aquecimento de polpa e elutriação com ciclonagem';
  pres.author = 'Adilson Bernardo';
  pres.company = 'Samarco';
  L.masters(pres);
  const I = {};
  for (const [k, n, c] of [['temp', 'FaTemperatureArrowUp', C.navy], ['drop', 'FaDroplet', C.navy], ['filter', 'FaFilter', C.navy], ['chart', 'FaChartLine', C.navy],
    ['bolt', 'FaBolt', C.hot], ['warn', 'FaTriangleExclamation', C.hot], ['check', 'FaCircleCheck', C.green], ['layers', 'FaLayerGroup', C.navy], ['gauge', 'FaGaugeHigh', C.navy], ['recycle', 'FaRecycle', C.navy],
    ['tempW', 'FaTemperatureArrowUp', 'FFFFFF'], ['dropW', 'FaDroplet', 'FFFFFF'], ['layersW', 'FaLayerGroup', 'FFFFFF'], ['chartW', 'FaChartLine', 'FFFFFF'], ['play', 'FaCirclePlay', C.navy], ['up', 'FaArrowUp', 'FFFFFF'], ['down', 'FaArrowDown', 'FFFFFF'], ['scale', 'FaScaleUnbalanced', C.red], ['cog', 'FaGears', C.green], ['coins', 'FaCoins', 'FFFFFF']])
    I[k] = await icon(fa[n] || fa.FaCircle, c);

  let sec = '';
  const S = (kicker, title) => {
    const s = pres.addSlide({ masterName: 'CONTEUDO', sectionTitle: sec });
    s.addText(kicker, { placeholder: 'kicker' }); s.addText(title, { placeholder: 'title' }); return s;
  };
  const card = (s, x, y, w, h, o = {}) => { const q = Object.assign({ x, y, w, h, r: 0.06, fill: 'FFFFFF', shadow: true }, o); if (q.fill === C.light) q.fill = 'FFFFFF'; if (q.line === C.line) delete q.line; if (q.fill !== 'FFFFFF') q.shadow = false; R(s, pres, q); };
  const bul = (arr, o = {}) => arr.map((t, i) => ({ text: t, options: Object.assign({ bullet: o.num ? { type: 'number' } : { indent: 14 }, breakLine: i < arr.length - 1, paraSpaceAfter: o.sp ?? 6 }, typeof t === 'object' ? {} : {}) }));
  const iconCircle = (s, x, y, d, data, fill = 'E6EEF5') => { s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: 'none' } }); s.addImage({ data, x: x + d * 0.27, y: y + d * 0.27, w: d * 0.46, h: d * 0.46 }); };

  /* =============================== PARTE 1 =============================== */
  sec = 'Aquecimento de polpa'; pres.addSection({ title: sec });

  // 1 · Capa
  {
    const s = pres.addSlide({ masterName: 'CAPA', sectionTitle: sec });
    s.addImage({ path: img('logo-branca.png'), x: 0.8, y: 0.8, w: 2.6, h: 0.57 });
    T(s, 'WORKSHOP FILTRAGEM  ·  USINAS DE UBU', { x: 0.8, y: 2.55, w: 9, h: 0.32, fontSize: 14, bold: true, color: C.yel, charSpacing: 2 });
    T(s, 'Aquecimento de polpa', { x: 0.8, y: 2.95, w: 11.5, h: 1.05, fontSize: 56, bold: true, color: 'FFFFFF' });
    T(s, 'Reuso da água de selagem das bombas de vácuo no aquecimento da polpa', { x: 0.8, y: 4.05, w: 11, h: 0.5, fontSize: 20, color: 'CFE3F1' });
    [['PARTE 1', 'Aquecimento de polpa'], ['PARTE 2', 'Elutriação 100% com ciclonagem']].forEach(([a, b], i) => {
      const x = 0.8 + i * 3.75, w = i ? 4.35 : 3.55;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 5.0, w, h: 0.5, rectRadius: 0.25, fill: { color: '0A4A7A' }, line: { color: '2F6B98', width: 1 } });
      T(s, [{ text: a + '   ', options: { bold: true, color: C.yel } }, { text: b, options: { color: 'FFFFFF' } }], { x: x + 0.25, y: 5.0, w: w - 0.3, h: 0.5, fontSize: 13, valign: 'middle' });
    });
    T(s, 'Adilson Bernardo', { x: 0.8, y: 6.35, w: 5, h: 0.35, fontSize: 15, italic: true, color: 'CFE3F1' });
  }

  // 2 · Estrutura
  {
    const s = S('AGENDA', 'Estrutura da apresentação');
    const parts = [
      ['01', 'Aquecimento de polpa', ['Viscosidade e temperatura', 'Desafio e oportunidade', 'Fluxo atual e proposta de reuso', 'Cenários e pontos de aplicação', 'Resultados dos testes (pontos 03 e 04)', 'Próximos passos e filtro espelho']],
      ['02', 'Elutriação 100% com ciclonagem', ['Conceito de hidrociclonagem', 'Teste piloto com concentrado', 'Partição e remoção de deletérios', 'Qualidade com incorporação de lama', 'Fluxogramas de elutriação e ciclonagem']],
    ];
    parts.forEach(([n, t, items], i) => {
      const x = 0.6 + i * 6.2;
      card(s, x, 1.55, 5.93, 4.95, { fill: i ? C.light : C.navy });
      T(s, n, { x: x + 0.4, y: 1.85, w: 1.2, h: 0.8, fontSize: 44, bold: true, color: C.yel });
      T(s, t, { x: x + 0.4, y: 2.7, w: 5.2, h: 0.5, fontSize: 22, bold: true, color: i ? C.navy : 'FFFFFF' });
      T(s, bul(items, { sp: 8 }), { x: x + 0.4, y: 3.4, w: 5.1, h: 2.6, fontSize: 15, color: i ? C.text : 'E3EEF6' });
    });
    T(s, [{ text: 'Fechamento: ', options: { bold: true, color: C.gold } }, { text: 'ganhos consolidados ao final da apresentação', options: { color: C.navy } }], { x: 0.6, y: 6.72, w: 12, h: 0.28, fontSize: 12 });
  }

  // 3 · Resumo executivo
  {
    const s = S('RESUMO EXECUTIVO', 'O calor gerado pela bomba de vácuo pode aquecer a polpa');
    T(s, 'A água de selagem já sai das bombas de vácuo 10 a 15 °C mais quente. Reaproveitar esse calor na polpa melhora a filtragem sem gerar calor adicional.', { x: 0.6, y: 1.38, w: 12.1, h: 0.55, fontSize: 15, color: C.mut });
    const cols = [
      ['Problema', 'A polpa é recebida a cerca de 30 °C. Aquecer os 1.500 m³/h do mineroduto com energia elétrica custaria cerca de R$ 192 milhões por ano.'],
      ['Solução', 'Usar a água de selagem aquecida pelas bombas de vácuo na diluição da alimentação (ponto 03) e na aspersão sobre os discos (ponto 04).'],
      ['Próximo passo', 'Circuito aberto: caixa d’água → torre → bombas de vácuo → diluição e aspersão; a sobra segue para o espessador.'],
    ];
    const ic = [I.warn, I.temp, I.check];
    cols.forEach(([h, t], i) => {
      const x = 0.6 + i * 4.1;
      card(s, x, 2.2, 3.92, 3.7, i === 2 ? { fill: 'FFF6DA' } : {});
      iconCircle(s, x + 0.3, 2.45, 0.8, ic[i]);
      T(s, h, { x: x + 0.3, y: 3.45, w: 3.4, h: 0.4, fontSize: 18, bold: true, color: C.navy });
      T(s, t, { x: x + 0.3, y: 3.95, w: 3.35, h: 1.8, fontSize: 14, color: C.text });
    });
    T(s, 'Os ganhos medidos nos testes estão consolidados ao final da apresentação.', { x: 0.6, y: 6.15, w: 12.1, h: 0.4, fontSize: 13, italic: true, color: C.mut });
  }

  // 4 · Viscosidade (valores e textos fiéis ao slide original)
  {
    const s = S('FUNDAMENTOS', 'Comportamento da viscosidade da água × temperatura');
    const tC = ['0', '10', '20', '30', '40', '50', '60', '70', '80', '90', '100'];
    const mu = [1.79, 1.31, 1.00, 0.80, 0.65, 0.55, 0.47, 0.40, 0.35, 0.31, 0.28];
    card(s, 0.6, 1.5, 7.75, 5.2);
    const xs = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 20, 20, 0, 60, 60, 0, 20, 60];
    const N8 = (n) => Array(n).fill(null);
    s.addChart(pres.charts.SCATTER, [
      { name: 'X', values: xs },
      { name: 'Viscosidade da água (mPa·s)', values: mu.concat(N8(8)) },
      { name: 'Guia 20', values: N8(11).concat([0, 1.00, 1.00], N8(5)) },
      { name: 'Guia 60', values: N8(14).concat([0, 0.47, 0.47], N8(2)) },
      { name: 'Destaques', values: N8(17).concat([1.00, 0.47]) }], chartBase({
      x: 0.75, y: 1.6, w: 7.45, h: 5.0, chartColors: [C.cold, C.hot, C.green, C.hot], lineSize: 2.75, lineDataSymbol: 'circle', lineDataSymbolSize: 8, displayBlanksAs: 'gap',
      showValue: true, dataLabelPosition: 'r', dataLabelFormatCode: '0.00" mPa·s"', dataLabelFontSize: 11, dataLabelFontBold: true, dataLabelColor: C.hot,
      valAxisMinVal: 0, valAxisMaxVal: 1.8, valAxisMajorUnit: 0.45, valAxisLabelFormatCode: '0.00', catAxisMinVal: 0, catAxisMaxVal: 100, catAxisMajorUnit: 10, catAxisLabelFormatCode: '0', valGridLine: { style: 'none' },
      showValAxisTitle: true, valAxisTitle: 'Viscosidade (mPa·s)', valAxisTitleFontSize: 10, valAxisTitleColor: C.mut, showCatAxisTitle: true, catAxisTitle: 'Temperatura (°C)', catAxisTitleFontSize: 10, catAxisTitleColor: C.mut, showLegend: false,
    }));
    card(s, 8.6, 1.5, 4.13, 5.2, { fill: C.navy });
    T(s, 'Comportamento da viscosidade', { x: 8.9, y: 1.75, w: 3.6, h: 0.35, fontSize: 16, bold: true, color: C.yel });
    [['0 a 20 °C', '44,5%'], ['20 a 60 °C', '29,4%'], ['60 a 100 °C', '26,1%']].forEach(([a, b], i) => {
      const y = 2.3 + i * 0.95;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.9, y, w: 3.55, h: 0.78, rectRadius: 0.06, fill: { color: '0A4A7A' }, line: { type: 'none' } });
      T(s, a, { x: 9.1, y, w: 1.7, h: 0.78, fontSize: 14, color: 'FFFFFF', valign: 'middle' });
      T(s, [{ text: 'Redução de ', options: { fontSize: 11, color: 'CFE3F1' } }, { text: b, options: { fontSize: 22, bold: true, color: C.yel } }], { x: 10.55, y, w: 1.8, h: 0.78, align: 'right', valign: 'middle' });
    });
    T(s, [{ text: 'OBS: ', options: { bold: true, color: C.yel } }, { text: 'o maior ganho no aquecimento está concentrado entre 0 e 60 °C.', options: { color: 'FFFFFF' } }], { x: 8.9, y: 5.25, w: 3.6, h: 0.65, fontSize: 13 });
    T(s, 'A menor viscosidade reduz o atrito viscoso nos poros da torta e favorece o fluxo de filtrado.', { x: 8.9, y: 5.9, w: 3.6, h: 0.65, fontSize: 11.5, italic: true, color: 'CFE3F1' });
    s.addNotes('Valores e percentuais conforme o slide original. Atenção: pela curva, 20→60 °C equivale a 1,00→0,47 mPa·s (−53%) e 60→100 °C a 0,47→0,28 mPa·s (−40%); os percentuais 29,4% e 26,1% do texto original não batem com a curva e devem ser confirmados.');
  }

  // 5 · Mecanismo
  {
    const s = S('FUNDAMENTOS', 'Influência da temperatura na separação sólido-líquido');
    const steps = [['tempW', 'Aumento da temperatura', 'Polpa aquecida com água de selagem'], ['dropW', 'Redução da viscosidade', 'A água escoa com menos resistência'], ['layersW', 'Aumento da permeabilidade', 'Drenagem mais rápida pelos poros da torta'], ['chartW', 'Menor umidade e maior produtividade', 'Efeito direto na filtragem']];
    steps.forEach(([ic, t, d], i) => {
      const x = 0.6 + i * 3.13;
      s.addShape(pres.shapes.OVAL, { x: x + 0.95, y: 1.5, w: 1.0, h: 1.0, fill: { color: i === 3 ? C.green : C.navy }, line: { type: 'none' } });
      s.addImage({ data: I[ic], x: x + 1.2, y: 1.75, w: 0.5, h: 0.5 });
      T(s, t, { x, y: 2.62, w: 2.9, h: 0.6, fontSize: 15, bold: true, color: C.navy, align: 'center' });
      T(s, d, { x, y: 3.22, w: 2.9, h: 0.5, fontSize: 12.5, color: C.mut, align: 'center' });
      if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.32, y: 1.83, w: 0.45, h: 0.34, fill: { color: C.yel }, line: { type: 'none' } });
      const arr = [[['up', C.hot]], [['down', C.cold]], [['up', C.green]], [['down', C.cold], ['up', C.green]]][i];
      arr.forEach(([d, c], k) => { const bx = x + 1.78 + k * 0.42, by = 1.38 + k * 0.0; s.addShape(pres.shapes.OVAL, { x: bx, y: by, w: 0.4, h: 0.4, fill: { color: c }, line: { color: 'FFFFFF', width: 1.5 } }); s.addImage({ data: I[d], x: bx + 0.1, y: by + 0.1, w: 0.2, h: 0.2 }); });
    });
    card(s, 0.6, 3.95, 3.05, 2.75);
    s.addImage({ path: img('filtro-disco.gif'), x: 1.06, y: 4.05, w: 2.13, h: 2.3 });
    T(s, 'Filtro a disco a vácuo', { x: 0.6, y: 6.43, w: 3.05, h: 0.25, fontSize: 10, italic: true, color: C.mut, align: 'center' });
    card(s, 3.85, 3.95, 4.35, 2.75);
    s.addImage({ data: I.warn, x: 4.1, y: 4.18, w: 0.36, h: 0.36 });
    T(s, 'Gargalo atual', { x: 4.6, y: 4.18, w: 3.4, h: 0.36, fontSize: 16, bold: true, color: C.navy, valign: 'middle' });
    T(s, 'Na temperatura de recebimento da polpa (30 °C), a água apresenta viscosidade moderada, o que aumenta a resistência ao escoamento pelos poros da torta durante a filtragem a vácuo.', { x: 4.1, y: 4.7, w: 3.9, h: 1.9, fontSize: 13.5 });
    card(s, 8.38, 3.95, 4.35, 2.75, { fill: 'EAF5EE' });
    s.addImage({ data: I.check, x: 8.63, y: 4.18, w: 0.36, h: 0.36 });
    T(s, 'Estratégia proposta', { x: 9.13, y: 4.18, w: 3.4, h: 0.36, fontSize: 16, bold: true, color: C.navy, valign: 'middle' });
    T(s, 'O aquecimento controlado da polpa reduz a viscosidade da água e favorece a drenagem, aumentando a capacidade de filtragem, com menor umidade e maior produtividade.', { x: 8.63, y: 4.7, w: 3.9, h: 1.9, fontSize: 13.5 });
  }

  // 6 · Desafio
  {
    const s = S('DESAFIO', 'Aquecer a polpa em Ubu: a inviabilidade é financeira, não técnica');
    T(s, 'O desafio fica ainda maior pela enorme massa recebida no mineroduto. A vazão pode parecer apenas volumétrica, mas a densidade média é alta:', { x: 0.6, y: 1.38, w: 12.1, h: 0.6, fontSize: 15, color: C.mut });
    [['1.500 m³/h', 'Vazão de polpa do mineroduto'], ['2,10 g/cm³', 'Densidade média da polpa']].forEach(([v, l], i) => {
      const x = 0.6 + i * 4.1;
      card(s, x, 2.2, 3.92, 1.75);
      T(s, v, { x: x + 0.3, y: 2.4, w: 3.4, h: 0.8, fontSize: 38, bold: true, color: C.navy });
      T(s, l, { x: x + 0.3, y: 3.25, w: 3.4, h: 0.4, fontSize: 14, color: C.mut });
    });
    T(s, '×', { x: 4.52, y: 2.7, w: 0.18, h: 0.6, fontSize: 24, bold: true, color: C.gray, align: 'center' });
    card(s, 8.8, 2.2, 3.93, 1.75, { fill: C.navy });
    T(s, 'Uma enorme massa de polpa a aquecer continuamente', { x: 9.1, y: 2.2, w: 3.4, h: 1.75, fontSize: 17, bold: true, color: 'FFFFFF', valign: 'middle' });
    card(s, 0.6, 4.2, 3.6, 2.5, { fill: 'EAF5EE' });
    s.addImage({ data: I.cog, x: 0.85, y: 4.42, w: 0.45, h: 0.45 });
    T(s, 'Técnica', { x: 1.42, y: 4.42, w: 2.6, h: 0.45, fontSize: 18, bold: true, color: C.green, valign: 'middle' });
    T(s, 'Nunca foi o problema: aquecer a polpa é tecnicamente possível.', { x: 0.85, y: 5.05, w: 3.15, h: 1.4, fontSize: 14, color: C.text });
    card(s, 4.4, 4.2, 8.33, 2.5, { fill: 'FDECEC', line: C.red, lw: 2 });
    s.addImage({ data: I.scale, x: 4.65, y: 4.38, w: 0.45, h: 0.45 });
    T(s, 'FINANCEIRA · O PESO MAIOR', { x: 5.2, y: 4.38, w: 5, h: 0.45, fontSize: 15, bold: true, color: C.red, charSpacing: 1, valign: 'middle' });
    T(s, 'R$ 192 milhões / ano', { x: 4.65, y: 4.9, w: 7.8, h: 0.85, fontSize: 40, bold: true, color: C.red });
    T(s, 'custo aproximado com energia elétrica para aquecer a polpa', { x: 4.65, y: 5.72, w: 7.8, h: 0.35, fontSize: 14, color: C.text });
    T(s, 'A solução precisa aproveitar um calor que já existe no processo.', { x: 4.65, y: 6.1, w: 7.8, h: 0.4, fontSize: 14, bold: true, color: C.navy });
  }

  // 7 · Oportunidade
  {
    const s = S('OPORTUNIDADE', 'A bomba de vácuo já aquece a água de selagem');
    card(s, 0.6, 1.5, 6.0, 5.2);
    box(s, pres, 0.95, 2.25, 1.55, 0.95, 'Água de selagem\n≤ 30 °C', { fill: 'E3F0FB', line: C.cold, color: C.cold, fs: 12 });
    s.addShape(pres.shapes.OVAL, { x: 2.95, y: 1.95, w: 1.55, h: 1.55, fill: { color: C.navy }, line: { type: 'none' } });
    T(s, 'Bomba\nde vácuo', { x: 2.95, y: 1.95, w: 1.55, h: 1.55, fontSize: 13, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    box(s, pres, 4.95, 2.25, 1.4, 0.95, 'Saída\n≥ 47 °C', { fill: 'FBE5E5', line: C.hot, color: C.hot, fs: 12 });
    pipe(s, pres, [[2.5, 2.72], [2.95, 2.72]], { color: C.cold, w: 2.5 });
    pipe(s, pres, [[4.5, 2.72], [4.95, 2.72]], { color: C.hot, w: 2.5 });
    T(s, '+10 a 15 °C em operação normal  ·  até +30 °C em distúrbios', { x: 0.95, y: 3.75, w: 5.4, h: 0.35, fontSize: 13.5, bold: true, color: C.hot, align: 'center' });
    T(s, 'A bomba de vácuo forma o vácuo que atua na secagem do pellet feed. Ao fazer isso, ela aquece a água de selagem e passa a ser também um aquecedor do sistema.\n\nHoje esse calor é dissipado na torre de resfriamento: é energia que já está disponível no processo.', { x: 0.95, y: 4.3, w: 5.4, h: 2.3, fontSize: 13.5 });
    T(s, 'Quanto custaria gerar esse calor com resistências elétricas', { x: 6.95, y: 1.5, w: 5.8, h: 0.35, fontSize: 15, bold: true, color: C.navy });
    const rows = [['Vazão de água de selagem', '2.000'], ['Aquecimento da água', '17'], ['Temperatura da água', '28'], ['Tarifa de energia', '0,85'], ['Custo por hora', 'R$ 34.289'], ['Custo por dia', 'R$ 822.936']];
    const tb = rows.map(([a, b], i) => [{ text: a, options: { color: C.text } }, { text: b, options: { align: 'right', bold: i >= 4, color: C.navy } }]);
    tb.push([{ text: 'Custo por ano', options: { bold: true, color: 'FFFFFF', fill: { color: C.navy } } }, { text: 'R$ 300.371.640', options: { bold: true, align: 'right', color: C.yel, fill: { color: C.navy } } }]);
    s.addTable(tb, { x: 6.95, y: 1.95, w: 5.78, colW: [3.4, 2.38], fontFace: FONT, fontSize: 13.5, rowH: 0.48, border: { type: 'solid', pt: 0.75, color: C.line }, fill: { color: 'FFFFFF' }, valign: 'middle', margin: [0, 0.12, 0, 0.12] });
    T(s, 'Informações levantadas no monitoramento do processo.', { x: 6.95, y: 5.45, w: 5.78, h: 0.28, fontSize: 10, color: C.mut, italic: true });
    card(s, 6.95, 5.85, 5.78, 0.85, { fill: 'FFF6DA' });
    s.addNotes('Valores do slide original "Avaliação de custo evitado com aquecimento de água". O custo por hora estava R$ 2.017,00; foi corrigido para R$ 34.289 (= R$ 822.936/dia ÷ 24 h), coerente com os valores por dia e por ano.');
    T(s, 'Esse é o valor do calor que hoje é descartado na torre.', { x: 7.15, y: 5.85, w: 5.4, h: 0.85, fontSize: 14, bold: true, color: C.navy, valign: 'middle' });
  }

  // 8 · Fluxo atual
  const tower = (s, x, y, w = 1.7, h = 1.05) => { s.addShape(pres.shapes.TRAPEZOID, { x, y, w, h, fill: { color: '2E8B57' }, line: { color: '1F6B42', width: 1 } }); T(s, 'Torre de\nresfriamento', { x, y, w, h, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' }); };
  const vpump = (s, xc, yc, lab) => { s.addShape(pres.shapes.OVAL, { x: xc - 0.36, y: yc - 0.36, w: 0.72, h: 0.72, fill: { color: 'FFFFFF' }, line: { color: C.navy, width: 2 } }); s.addShape(pres.shapes.OVAL, { x: xc - 0.14, y: yc - 0.14, w: 0.28, h: 0.28, fill: { color: C.navy }, line: { type: 'none' } }); if (lab) T(s, lab, { x: xc - 0.8, y: yc + 0.42, w: 1.6, h: 0.25, fontSize: 10, color: C.mut, align: 'center' }); };
  const temp = (s, x, y, t, c) => tag(s, x, y, t, { b: true, color: c, w: 0.75, fs: 12 });
  const flowLegend = (s, x, y) => { pipe(s, pres, [[x, y + 0.13], [x + 0.45, y + 0.13]], { color: C.cold, w: 2.5, arrow: false }); T(s, 'Água fria', { x: x + 0.55, y, w: 1.0, h: 0.26, fontSize: 11, valign: 'middle' }); pipe(s, pres, [[x + 1.6, y + 0.13], [x + 2.05, y + 0.13]], { color: C.hot, w: 2.5, arrow: false }); T(s, 'Água quente', { x: x + 2.15, y, w: 1.2, h: 0.26, fontSize: 11, valign: 'middle' }); };
  {
    const s = S('HOJE · OPORTUNIDADE', 'Hoje: a água de selagem circula em circuito fechado');
    s.addImage({ path: img('vapor1.jpg'), x: 0.6, y: 1.5, w: 3.0, h: 2.32, rounding: false });
    s.addImage({ path: img('vapor2.jpg'), x: 0.6, y: 3.97, w: 3.0, h: 2.32 });
    T(s, 'Vapor no tanque de água de selagem', { x: 0.6, y: 6.38, w: 3.0, h: 0.3, fontSize: 12, bold: true, color: C.hot, align: 'center' });
    card(s, 3.85, 1.5, 8.88, 4.2);
    flowLegend(s, 7.7, 5.37);
    const X = [4.75, 7.15, 9.55];
    tower(s, 6.7, 1.75);
    pipe(s, pres, [[7.55, 2.8], [7.55, 3.15]], { color: C.cold, w: 2.5, arrow: false });
    pipe(s, pres, [[X[0], 3.15], [X[2], 3.15]], { color: C.cold, w: 2.5, arrow: false });
    temp(s, 7.65, 2.85, '30 °C', C.cold);
    [[X[0], '52 °C'], [X[1], '44 °C'], [X[2], '49 °C']].forEach(([x, t], i) => {
      const ix = x - 0.13, iy = 3.55, ox = ix + 1.3, oy = iy + 0.615;
      pipe(s, pres, [[x, 3.15], [x, iy]], { color: C.cold, w: 2.5 });
      s.addImage({ path: img('bomba-vacuo.png'), x: ix, y: iy, w: 1.3, h: 0.788 });
      if (i === 1) T(s, 'Bombas de vácuo', { x: ix, y: iy + 0.82, w: 1.3, h: 0.25, fontSize: 10, color: C.mut, align: 'center' });
      pipe(s, pres, [[ox, oy], [ox + 0.15, oy], [ox + 0.15, 5.25]], { color: C.hot, w: 2.5, arrow: false });
      temp(s, ox - 0.1, oy - 0.42, t, C.hot);
    });
    pipe(s, pres, [[X[0] + 1.32, 5.25], [11.25, 5.25]], { color: C.hot, w: 2.5 });
    const tq = tank(s, pres, 11.25, 4.25, 'Tanque de\nselagem\n45 °C', { w: 1.15, h: 1.3, fill: 'FBE5E5', line: C.hot, color: C.hot, fs: 11 });
    pipe(s, pres, [[8.4, 2.45], [11.5, 2.45], [11.5, 4.25]], { color: C.cold, w: 2.5 });
    T(s, 'Over da torre → tanque', { x: 9.15, y: 2.17, w: 2.2, h: 0.26, fontSize: 10.5, bold: true, color: C.cold });
    pipe(s, pres, [[12.05, 4.25], [12.05, 1.62], [7.3, 1.62], [7.3, 1.75]], { color: C.hot, w: 2.5 });
    T(s, 'Recalque de volta para a torre', { x: 8.75, y: 1.32, w: 3.0, h: 0.28, fontSize: 11.5, bold: true, color: C.hot });
    card(s, 3.85, 5.88, 8.88, 0.82, { fill: 'FFF6DA' });
    T(s, 'A torre fornece água a 30 °C às bombas de vácuo e dá over para o tanque; as bombas devolvem água entre 44 e 52 °C. Esse calor, visível no vapor do tanque, é dissipado na torre.', { x: 4.05, y: 5.88, w: 8.5, h: 0.82, fontSize: 13.5, bold: true, color: C.navy, valign: 'middle' });
  }

  // 9 · Novo fluxo
  {
    const s = S('PROPOSTA', 'Proposta: reusar a água de selagem no aquecimento da polpa');
    const cx = tank(s, pres, 0.7, 1.9, 'Caixa\nd’água', { w: 1.05, h: 1.3, fill: 'E3F0FB', line: C.cold, color: C.cold });
    tower(s, 2.6, 1.65);
    pipe(s, pres, [[cx.cx, 1.9], [cx.cx, 1.45], [3.45, 1.45], [3.45, 1.65]], { color: C.cold, w: 2.5 });
    pipe(s, pres, [[3.45, 2.7], [3.45, 3.15]], { color: C.cold, w: 2.5, arrow: false });
    pipe(s, pres, [[1.3, 3.15], [5.6, 3.15]], { color: C.cold, w: 2.5, arrow: false });
    temp(s, 3.55, 2.82, '30 °C', C.cold);
    [[1.3, '48 °C'], [3.45, '42 °C'], [5.6, '45 °C']].forEach(([x, t], i) => { pipe(s, pres, [[x, 3.15], [x, 3.6]], { color: C.cold, w: 2.5 }); vpump(s, x, 3.96, i === 1 ? 'Bombas de vácuo' : ''); pipe(s, pres, [[x + 0.36, 3.96], [x + 0.7, 3.96], [x + 0.7, 5.15]], { color: C.hot, w: 2.5, arrow: false }); temp(s, x + 0.76, 3.7, t, C.hot); });
    pipe(s, pres, [[2.0, 5.15], [6.85, 5.15]], { color: C.hot, w: 2.5 });
    const tq = tank(s, pres, 6.85, 4.25, 'Tanque de\nselagem\n45 °C', { w: 1.2, h: 1.4, fill: 'FBE5E5', line: C.hot, color: C.hot, fs: 11 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.55, y: 1.6, w: 4.18, h: 3.9, rectRadius: 0.06, fill: { color: C.navy }, line: { type: 'none' } });
    T(s, 'Reuso no aquecimento de polpa', { x: 8.8, y: 1.75, w: 3.7, h: 0.35, fontSize: 15, bold: true, color: C.yel });
    [['03', 'Diluição na alimentação', 'Água quente na alimentação de cada filtro, com controle pela vazão.'], ['04', 'Aspersão nos discos', 'Sprays de água quente na formação da torta.']].forEach(([n, t, d], i) => {
      const y = 2.25 + i * 1.3;
      s.addShape(pres.shapes.OVAL, { x: 8.8, y, w: 0.55, h: 0.55, fill: { color: C.yel }, line: { type: 'none' } });
      T(s, n, { x: 8.8, y, w: 0.55, h: 0.55, fontSize: 14, bold: true, color: C.navy, align: 'center', valign: 'middle' });
      T(s, t, { x: 9.5, y: y - 0.02, w: 3.1, h: 0.32, fontSize: 14, bold: true, color: 'FFFFFF' });
      T(s, d, { x: 9.5, y: y + 0.3, w: 3.1, h: 0.75, fontSize: 12, color: 'CFE3F1' });
    });
    T(s, 'A sobra segue direto para o espessador, sem retorno à torre.', { x: 8.8, y: 4.75, w: 3.75, h: 0.6, fontSize: 12, italic: true, color: 'FFFFFF' });
    pipe(s, pres, [[tq.r, 5.2], [8.25, 5.2], [8.25, 3.3], [8.55, 3.3]], { color: C.hot, w: 2.5 });
    card(s, 0.6, 5.85, 12.13, 0.85, { fill: 'FFF6DA' });
    T(s, 'A água deixa de apenas recircular: entra pela caixa d’água, aquece nas bombas de vácuo e entrega esse calor à polpa.', { x: 0.8, y: 5.85, w: 11.8, h: 0.85, fontSize: 14, bold: true, color: C.navy, valign: 'middle' });
  }

  // 10 · 3D Hoje x Proposta (animações em loop)
  {
    const s = S('VISÃO 3D', 'Hoje × proposta na área de filtragem');
    [['loop-hoje.gif', 'HOJE', 'Circuito fechado', ['A água fria sai da torre por duas saídas: alimentação da bomba de vácuo e over para a caixa.', 'A bomba de vácuo aquece a água em 10 a 15 °C; a bomba elétrica a recalca de volta à torre.', 'Na torre, a água perde 5 a 7 °C; as perdas são repostas.'], C.gray],
     ['loop-proposta.gif', 'PROPOSTA', 'Circuito aberto', ['Caixa d’água → torre → bomba de vácuo, sem o over para a caixa.', 'Aquecimento por diluição (mangote com medidor de vazão) e por aspersão nos Filtros 8, 9 e 10.', 'A sobra segue direto para o espessador.'], C.yel]].forEach(([f, k, t, b, c], i) => {
      const x = 0.6 + i * 6.2;
      card(s, x, 1.5, 5.93, 5.2);
      s.addImage({ path: img(f), x: x + 0.12, y: 1.62, w: 5.69, h: 3.2 });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: 1.8, w: 2.9, h: 0.42, rectRadius: 0.2, fill: { color: C.navy }, line: { type: 'none' } });
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.3, y: 1.8, w: 1.2, h: 0.42, rectRadius: 0.2, fill: { color: c }, line: { type: 'none' } });
      T(s, k, { x: x + 0.3, y: 1.8, w: 1.2, h: 0.42, fontSize: 12, bold: true, color: i ? C.navy : 'FFFFFF', align: 'center', valign: 'middle' });
      T(s, t, { x: x + 1.55, y: 1.8, w: 1.6, h: 0.42, fontSize: 12, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
      T(s, bul(b), { x: x + 0.3, y: 5.0, w: 5.4, h: 1.6, fontSize: 13.5 });
    });
  }

  // 11 · Cenários
  {
    const s = S('CENÁRIOS', 'Quatro pontos possíveis para aplicar a água aquecida');
    card(s, 0.6, 1.5, 5.6, 5.2, { fill: 'FFFFFF', line: C.line });
    const tp = tank(s, pres, 0.95, 3.9, 'Tanque\nde polpa', { w: 1.0, h: 1.35, fill: 'EADFD6', line: '8A6B58', color: '5E4535' });
    pump(s, pres, 2.4, 5.05, 0.18);
    pipe(s, pres, [[tp.r, 5.05], [2.22, 5.05]], { color: '8A6B58', w: 2.5, arrow: false });
    pipe(s, pres, [[2.58, 5.05], [2.95, 5.05], [2.95, 2.05], [3.5, 2.05]], { color: '8A6B58', w: 2.5 });
    box(s, pres, 3.5, 1.8, 1.4, 0.5, 'Caixa de\nalimentação (DS)', { fs: 10 });
    pipe(s, pres, [[4.2, 2.3], [4.2, 3.4]], { color: '8A6B58', w: 2.5 });
    s.addImage({ path: img('filtro-disco.gif'), x: 3.45, y: 3.4, w: 1.6, h: 1.73 });
    T(s, 'Filtro a disco', { x: 3.35, y: 5.17, w: 1.8, h: 0.28, fontSize: 10.5, bold: true, color: C.navy, align: 'center' });
    const badge = (x, y, n) => { s.addShape(pres.shapes.OVAL, { x, y, w: 0.42, h: 0.42, fill: { color: C.yel }, line: { color: 'FFFFFF', width: 1.5 } }); T(s, n, { x, y, w: 0.42, h: 0.42, fontSize: 12, bold: true, color: C.navy, align: 'center', valign: 'middle' }); };
    badge(2.74, 4.38, '01'); badge(3.05, 1.55, '02'); badge(4.3, 2.75, '03'); badge(5.05, 3.65, '04');
    pipe(s, pres, [[5.75, 4.3], [5.0, 4.3]], { color: C.hot, w: 2 }); T(s, 'Aspersão', { x: 5.15, y: 4.35, w: 0.95, h: 0.25, fontSize: 9.5, color: C.hot, bold: true });
    T(s, 'Usina 03 (adensado): DS01 e DS02 · vazão aprox. 1.000 m³/h · U03-02TQ045\nUsina 04 (mineroduto): DS06 · vazão aprox. 1.000 m³/h · U04-02TQ083', { x: 0.85, y: 5.65, w: 5.2, h: 0.9, fontSize: 11.5, color: C.mut });
    const rows = [
      ['01', 'Recalque da bomba', 'Garante homogeneidade e controle na medição de densidade.'],
      ['02', 'Caixa de alimentação dos filtros', 'Garante homogeneidade, mas não garante controle na medição de densidade.'],
      ['03', 'Alimentação de cada filtro', 'Controle da densidade com base na produtividade dos filtros.'],
      ['04', 'Aspersão na formação da torta', 'Maior performance e maior ganho de temperatura.'],
    ];
    const hdr = [['Ponto', 'Onde a água quente entra', 'Característica'].map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: C.navy } } }))];
    const tb = hdr.concat(rows.map(([a, b, c], i) => [{ text: a, options: { bold: true, align: 'center', color: C.navy, fill: { color: i >= 2 ? 'FFF6DA' : 'FFFFFF' } } }, { text: b, options: { bold: true, color: C.navy, fill: { color: i >= 2 ? 'FFF6DA' : 'FFFFFF' } } }, { text: c, options: { fill: { color: i >= 2 ? 'FFF6DA' : 'FFFFFF' } } }]));
    s.addTable(tb, { x: 6.45, y: 1.5, w: 6.28, colW: [0.75, 2.1, 3.43], fontFace: FONT, fontSize: 12.5, color: C.text, rowH: [0.45, 0.95, 0.95, 0.95, 0.95], border: { type: 'solid', pt: 0.75, color: C.line }, valign: 'middle', margin: [0.04, 0.1, 0.04, 0.1] });
    T(s, 'Em destaque: pontos 03 e 04, selecionados para teste.', { x: 6.45, y: 5.95, w: 6.28, h: 0.35, fontSize: 12, italic: true, color: C.mut });
  }

  // 12 · Pontos selecionados
  {
    const s = S('PONTOS SELECIONADOS', 'Pontos 03 e 04: aquecimento a úmido e a seco');
    const P = [['loop-diluicao.gif', '03', 'Diluição na alimentação de cada filtro', 'Aquecimento a úmido', ['Boa eficiência no aquecimento da polpa', 'Reduz a densidade de alimentação do filtro', 'Reduz a umidade', 'Mantém a produtividade', 'Sela as trincas da torta'], 'Atenção: há limite de diluição.'],
               ['loop-aspersao.gif', '04', 'Aspersão na formação da torta', 'Aquecimento a seco', ['Menor volume de polpa a aquecer', 'Maior eficiência de aquecimento', 'Sela as trincas e reduz a umidade', 'Polpa de alimentação mais densa', 'Aumenta e permite controlar a produtividade'], '']];
    P.forEach(([f, n, t, sub, b, obs], i) => {
      const x = 0.6 + i * 6.2;
      card(s, x, 1.5, 5.93, 5.2, { fill: C.light });
      s.addImage({ path: img(f), x: x + 0.2, y: 1.7, w: 5.53, h: 2.15, sizing: { type: 'cover', w: 5.53, h: 2.15 } });
      s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: 4.05, w: 0.6, h: 0.6, fill: { color: C.navy }, line: { type: 'none' } });
      T(s, n, { x: x + 0.2, y: 4.05, w: 0.6, h: 0.6, fontSize: 16, bold: true, color: C.yel, align: 'center', valign: 'middle' });
      T(s, t, { x: x + 0.95, y: 4.0, w: 4.8, h: 0.35, fontSize: 15, bold: true, color: C.navy });
      T(s, sub, { x: x + 0.95, y: 4.34, w: 4.8, h: 0.3, fontSize: 12, italic: true, color: C.gold });
      T(s, bul(b, { sp: 3 }), { x: x + 0.3, y: 4.8, w: 5.4, h: 1.5, fontSize: 12.5 });
      if (obs) T(s, obs, { x: x + 0.3, y: 6.3, w: 5.4, h: 0.3, fontSize: 11.5, italic: true, color: C.red });
    });
  }

  // 13 · Instalação ponto 03
  {
    const s = S('PONTO 03 · INSTALAÇÃO', 'Diluição com água aquecida, individual por filtro');
    s.addImage({ path: img('image53.jpg'), x: 5.0, y: 1.5, w: 7.73, h: 2.5, sizing: { type: 'cover', w: 7.73, h: 2.5 } });
    s.addImage({ path: img('image54.jpg'), x: 5.0, y: 4.15, w: 7.73, h: 2.55, sizing: { type: 'cover', w: 7.73, h: 2.55 } });
    T(s, 'Coletores de diluição 02TP001 e 02TP002', { x: 5.15, y: 3.65, w: 3.55, h: 0.28, fontSize: 11, bold: true, color: 'FFFFFF', fill: { color: '00335A' }, margin: [0, 6, 0, 6] });
    T(s, 'Linhas de água aquecida até a alimentação de cada filtro', { x: 5.15, y: 6.33, w: 4.9, h: 0.28, fontSize: 11, bold: true, color: 'FFFFFF', fill: { color: '00335A' }, margin: [0, 6, 0, 6] });
    card(s, 0.6, 1.5, 4.15, 2.6, { fill: C.navy });
    s.addImage({ data: I.tempW, x: 0.9, y: 1.8, w: 0.5, h: 0.5 });
    T(s, '+4,5 °C', { x: 1.55, y: 1.65, w: 3, h: 0.85, fontSize: 40, bold: true, color: C.yel });
    T(s, 'na temperatura da polpa com a diluição em água de selagem', { x: 0.9, y: 2.65, w: 3.6, h: 0.9, fontSize: 14, color: 'FFFFFF' });
    card(s, 0.6, 4.3, 4.15, 2.4);
    T(s, 'O que foi instalado', { x: 0.85, y: 4.45, w: 3.7, h: 0.3, fontSize: 14, bold: true, color: C.navy });
    T(s, bul(['Sistema de diluição na alimentação dos filtros (DS01 e DS02)', 'Água de selagem aquecida distribuída por filtro', 'Permite ajustar a diluição de cada filtro individualmente']), { x: 0.85, y: 4.85, w: 3.75, h: 1.75, fontSize: 12.5 });
  }

  // 14 · Limite de diluição
  {
    const s = S('PONTO 03 · RESULTADOS', 'Com água quente, o limite de diluição sobe de 1,85 para 1,96 g/cm³');
    T(s, 'Polpa recebida: SE 1.985 cm²/g  ·  umidade 9,80%  ·  DAF = diluição a frio  ·  DAQ = diluição a quente', { x: 0.6, y: 1.35, w: 12.1, h: 0.3, fontSize: 12, color: C.mut });
    const den = ['2,15', '2,10', '2,05', '2,00', '1,95', '1,90', '1,85', '1,80'];
    const base = (o) => chartBase(Object.assign({ chartColors: [C.cold, C.hot], lineSize: 2.5, lineDataSymbol: 'circle', lineDataSymbolSize: 6, showLegend: true, legendPos: 't', showTitle: true, showCatAxisTitle: true, catAxisTitle: 'Densidade da polpa (g/cm³)', catAxisTitleFontSize: 10, catAxisTitleColor: C.mut }, o));
    card(s, 0.6, 1.75, 6.0, 3.85, { fill: 'FFFFFF', line: C.line });
    s.addChart(pres.charts.LINE, [{ name: 'DAF', labels: den, values: [133.9, 121.4, 115.5, 106.5, 95.2, 88.4, 81.0, 67.4] }, { name: 'DAQ', labels: den, values: [133.9, 122.6, 108.1, 103.5, 94.1, 85.2, 74.5, 68.1] }],
      base({ x: 0.7, y: 1.85, w: 5.8, h: 3.65, title: 'Produtividade', valAxisMinVal: 60, valAxisMaxVal: 140, valAxisMajorUnit: 20, valAxisLabelFormatCode: '0' }));
    card(s, 6.73, 1.75, 6.0, 3.85, { fill: 'FFFFFF', line: C.line });
    s.addChart(pres.charts.LINE, [{ name: 'DAF', labels: den, values: [10.13, 10.07, 9.91, 9.85, 9.75, 9.64, 9.61, 9.89] }, { name: 'DAQ', labels: den, values: [10.13, 9.82, 9.72, 9.61, 9.57, 9.60, 9.70, 9.83] }],
      base({ x: 6.83, y: 1.85, w: 5.8, h: 3.65, title: 'Umidade da torta (%)', valAxisMinVal: 9.5, valAxisMaxVal: 10.2, valAxisMajorUnit: 0.1, valAxisLabelFormatCode: '0.0' }));
    [['DAF', 'Limite: 1,85 g/cm³', 'Menor umidade: 9,61%', C.cold], ['DAQ', 'Limite: 1,96 g/cm³', 'Menor umidade: 9,57%', C.hot]].forEach(([k, a, b, c], i) => {
      const x = 0.6 + i * 3.1;
      card(s, x, 5.8, 2.95, 0.9, { fill: C.light });
      T(s, k, { x: x + 0.15, y: 5.85, w: 0.75, h: 0.8, fontSize: 20, bold: true, color: c, valign: 'middle' });
      T(s, a + '\n' + b, { x: x + 0.85, y: 5.85, w: 2.05, h: 0.8, fontSize: 11.5, color: C.text, valign: 'middle' });
    });
    card(s, 6.83, 5.8, 5.9, 0.9, { fill: 'FFF6DA' });
    T(s, 'Abaixo do limite, diluir mais volta a aumentar a umidade. Com água quente, o efeito é obtido com uma polpa mais densa.', { x: 7.0, y: 5.8, w: 5.6, h: 0.9, fontSize: 12.5, color: C.navy, bold: true, valign: 'middle' });
  }

  // 16 · Ponto 04 piloto
  {
    const s = S('PONTO 04 · PILOTO', 'Aquecimento por aspersão na descarga do filtro');
    T(s, 'Temperatura da água aplicada no piloto', { x: 0.6, y: 1.4, w: 7, h: 0.3, fontSize: 14, bold: true, color: C.navy });
    [['image58.jpg', 'Água fria', '22,3 °C', C.cold], ['image59.jpg', 'Água de selagem', '35,2 °C', C.amber], ['image60.jpg', 'Água de selagem aquecida', '68,1 °C', C.hot]].forEach(([f, l, v, c], i) => {
      const x = 0.6 + i * 2.5;
      s.addImage({ path: img(f), x, y: 1.85, w: 2.3, h: 3.07, sizing: { type: 'cover', w: 2.3, h: 3.07 } });
      T(s, v, { x, y: 5.0, w: 2.3, h: 0.45, fontSize: 22, bold: true, color: c, align: 'center' });
      T(s, l, { x, y: 5.45, w: 2.3, h: 0.3, fontSize: 12, color: C.text, align: 'center' });
    });
    T(s, 'Avaliação no processo', { x: 8.3, y: 1.4, w: 4.4, h: 0.3, fontSize: 14, bold: true, color: C.navy });
    s.addImage({ path: img('image56.jpg'), x: 8.3, y: 1.85, w: 2.1, h: 2.19, sizing: { type: 'cover', w: 2.1, h: 2.19 } });
    s.addImage({ path: img('image57.jpg'), x: 10.63, y: 1.85, w: 2.1, h: 2.19, sizing: { type: 'cover', w: 2.1, h: 2.19 } });
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 10.32, y: 2.8, w: 0.38, h: 0.3, fill: { color: C.hot }, line: { type: 'none' } });
    card(s, 8.3, 4.3, 4.43, 1.45, { fill: C.navy });
    T(s, '+10 °C', { x: 8.55, y: 4.38, w: 4, h: 0.7, fontSize: 36, bold: true, color: C.yel });
    T(s, 'na temperatura da torta com a aspersão', { x: 8.55, y: 5.08, w: 4, h: 0.5, fontSize: 13, color: 'FFFFFF' });
    card(s, 0.6, 5.95, 12.13, 0.75, { fill: 'FFF6DA' });
    T(s, 'Piloto aplicado em apenas um disco, que pode ser dimensionado para o filtro inteiro.', { x: 0.8, y: 5.95, w: 11.8, h: 0.75, fontSize: 13.5, bold: true, color: C.navy, valign: 'middle' });
  }

  // 17 · Resultados aspersão
  {
    const s = S('PONTO 04 · RESULTADOS', 'Aspersão a quente: torta mais quente e com menor umidade');
    const cats = ['S/ dil.', '30', '38', '58', '74', '94'];
    const col = (x, y, w, h, title, vals, c, mn, mx, fmt) => {
      card(s, x, y, w, h, { fill: 'FFFFFF', line: C.line });
      s.addChart(pres.charts.BAR, [{ name: title, labels: cats, values: vals }], chartBase({ x: x + 0.1, y: y + 0.08, w: w - 0.2, h: h - 0.16, barDir: 'col', chartColors: [c], showTitle: true, title, showLegend: false, showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: fmt, valAxisMinVal: mn, valAxisMaxVal: mx, valAxisLabelFormatCode: fmt, barGapWidthPct: 60, showCatAxisTitle: true, catAxisTitle: 'Condição de diluição', catAxisTitleFontSize: 9.5, catAxisTitleColor: C.mut }));
    };
    col(0.6, 1.5, 4.0, 3.35, 'Umidade · tecido novo (%)', [12.37, 12.22, 12.09, 11.91, 11.88, 11.75], C.navy, 11.4, 12.6, '0.00');
    col(4.7, 1.5, 4.0, 3.35, 'Umidade · tecido com 450 h (%)', [11.73, 11.68, 11.58, 11.51, 11.19, 11.08], C.gray, 10.8, 11.9, '0.00');
    col(8.8, 1.5, 3.93, 3.35, 'Temperatura da torta (°C)', [33, 32, 36, 44, 51, 58], C.hot, 25, 62, '0');
    [['12,37% → 11,75%', 'umidade · tecido novo', C.navy], ['11,73% → 11,08%', 'umidade · tecido com 450 h de operação', C.gray], ['33 °C → 58 °C', 'temperatura da torta', C.hot]].forEach(([v, l, c], i) => {
      const x = 0.6 + i * 4.1;
      T(s, v, { x, y: 5.0, w: 3.9, h: 0.6, fontSize: 26, bold: true, color: c });
      T(s, l, { x, y: 5.55, w: 3.9, h: 0.3, fontSize: 12, color: C.mut });
    });
    card(s, 0.6, 6.0, 12.13, 0.7, { fill: 'FFF6DA' });
    T(s, 'Piloto em apenas um disco, que pode ser dimensionado para o filtro: oportunidade de reduzir a umidade e aumentar a produtividade.', { x: 0.8, y: 6.0, w: 11.8, h: 0.7, fontSize: 13.5, bold: true, color: C.navy, valign: 'middle' });
  }

  // 18 · Próximos passos
  {
    const s = S('PRÓXIMOS PASSOS', 'Próximo ano: circuito aberto e aplicação em escala');
    s.addImage({ path: img('loop-proposta.gif'), x: 0.6, y: 1.5, w: 5.2, h: 5.2, sizing: { type: 'cover', w: 5.2, h: 5.2 } });
    T(s, 'Novo circuito de água — animação 3D', { x: 0.75, y: 6.3, w: 3.4, h: 0.28, fontSize: 10.5, bold: true, color: 'FFFFFF', fill: { color: C.navy }, margin: [0, 6, 0, 6] });
    const st = [
      ['Novo circuito de água', 'Caixa d’água → topo da torre → bombas de vácuo, onde a água aquece de 10 a 15 °C.'],
      ['Aquecimento por diluição', 'Água quente no mangote abaixo da caixa, com medidor de vazão: a densidade da polpa importa mais que a temperatura.'],
      ['Aquecimento por aspersão', 'Barrilete com sprays sobre os discos dos Filtros 8, 9 e 10, ampliando o piloto de um disco para o filtro inteiro.'],
      ['Sobra para o espessador', 'A água que sobra segue direto para o espessador, sem retorno à torre.'],
    ];
    st.forEach(([t, d], i) => {
      const y = 1.5 + i * 1.32;
      s.addShape(pres.shapes.OVAL, { x: 6.15, y: y + 0.08, w: 0.6, h: 0.6, fill: { color: i === 3 ? C.gray : C.navy }, line: { type: 'none' } });
      T(s, String(i + 1), { x: 6.15, y: y + 0.08, w: 0.6, h: 0.6, fontSize: 18, bold: true, color: C.yel, align: 'center', valign: 'middle' });
      T(s, t, { x: 6.95, y, w: 5.75, h: 0.38, fontSize: 16, bold: true, color: C.navy });
      T(s, d, { x: 6.95, y: y + 0.38, w: 5.75, h: 0.8, fontSize: 13, color: C.text });
    });
  }

  // Filtro espelho (Filtro 9 · Usina 3 e Filtro 19 · Usina 4)
  {
    const s = S('PRÓXIMOS PASSOS · FILTRO ESPELHO', 'Filtro espelho: Filtro 9 na Usina 3 e Filtro 19 na Usina 4');
    s.addImage({ path: img('espelho-cols.png'), x: 0.6, y: 1.45, w: 12.13, h: 4.78 });
    card(s, 0.6, 6.35, 12.13, 0.55, { fill: 'FFF6DA' });
    T(s, 'Cada filtro espelho terá a sua própria bomba de vácuo: qualquer mudança na superfície aparece na pressão de vácuo, mais um controle.', { x: 0.8, y: 6.35, w: 11.8, h: 0.55, fontSize: 13, bold: true, color: C.navy, valign: 'middle' });
  }

  /* =============================== PARTE 2 =============================== */
  sec = 'Elutriação com ciclonagem'; pres.addSection({ title: sec });
  {
    const s = pres.addSlide({ masterName: 'CAPA', sectionTitle: sec });
    s.addImage({ path: img('logo-branca.png'), x: 0.8, y: 0.8, w: 2.6, h: 0.57 });
    T(s, '02', { x: 0.75, y: 1.6, w: 3, h: 1.3, fontSize: 80, bold: true, color: C.yel });
    T(s, 'Elutriação 100% com ciclonagem', { x: 0.75, y: 3.0, w: 9, h: 0.9, fontSize: 40, bold: true, color: 'FFFFFF' });
    T(s, 'Conceito, testes piloto, qualidade e fluxogramas de aplicação em Ubu', { x: 0.75, y: 3.95, w: 9, h: 0.5, fontSize: 18, color: 'CFE3F1' });
    T(s, 'Adilson Bernardo', { x: 0.75, y: 4.8, w: 4, h: 0.3, fontSize: 13, italic: true, color: 'CFE3F1' });
  }

  // 20 · Hidrociclone
  {
    const s = S('CONCEITO', 'Hidrociclone: separação por força centrífuga');
    card(s, 0.6, 1.5, 6.4, 5.2);
    const bx = 2.75, by = 2.6, bw = 1.7;
    s.addShape(pres.shapes.RECTANGLE, { x: 0.95, y: by + 0.12, w: bx - 0.95, h: 0.36, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
    s.addShape(pres.shapes.RECTANGLE, { x: bx, y: by, w: bw, h: 0.85, fill: { color: 'E8EEF3' }, line: { color: '7E93A2', width: 1.25 } });
    s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: bx, y: by + 0.85, w: bw, h: 2.6, flipV: true, fill: { color: 'E8EEF3' }, line: { color: '7E93A2', width: 1.25 } });
    s.addShape(pres.shapes.RECTANGLE, { x: bx + bw / 2 - 0.24, y: by - 0.6, w: 0.48, h: 1.2, fill: { color: 'C9D5DE' }, line: { color: '7E93A2', width: 1 } });
    s.addShape(pres.shapes.RECTANGLE, { x: bx + bw / 2 - 0.24, y: by - 0.95, w: 2.4, h: 0.36, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
    s.addShape(pres.shapes.RECTANGLE, { x: bx + bw / 2 - 0.1, y: by + 3.4, w: 0.2, h: 0.35, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
    const ax = bx + bw / 2;
    pipe(s, pres, [[1.0, by + 0.3], [bx - 0.05, by + 0.3]], { color: '8A6B58', w: 3 });
    [[bx + 0.22, by + 0.95, bx + 0.6, by + 2.15], [bx + bw - 0.22, by + 0.95, bx + bw - 0.6, by + 2.15], [bx + 0.6, by + 2.3, ax - 0.06, by + 3.3], [bx + bw - 0.6, by + 2.3, ax + 0.06, by + 3.3]].forEach(([x1, y1, x2, y2]) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: y1, w: Math.abs(x2 - x1), h: y2 - y1, flipH: x2 < x1, line: { color: '8A6B58', width: 2, endArrowType: 'triangle' } }));
    pipe(s, pres, [[ax, by + 2.6], [ax, by - 0.3]], { color: C.cold, w: 2.25, dash: false });
    pipe(s, pres, [[ax + 0.24, by - 0.77], [ax + 2.65, by - 0.77]], { color: C.cold, w: 2.5 });
    pipe(s, pres, [[ax, by + 3.75], [ax, by + 4.0]], { color: '8A6B58', w: 3 });
    for (let k = 0; k < 14; k++) { const t = (k * 0.618) % 1, y = by + 0.95 + t * 2.15, half = (bw / 2) * (1 - (y - by - 0.85) / 2.6); const side = k % 2 ? 1 : -1; s.addShape(pres.shapes.OVAL, { x: ax + side * (half - 0.16) - 0.04, y, w: 0.08, h: 0.08, fill: { color: '5E4535' }, line: { type: 'none' } }); }
    for (let k = 0; k < 10; k++) { const y = by + 0.3 + k * 0.22; s.addShape(pres.shapes.OVAL, { x: ax + (k % 2 ? 0.1 : -0.14), y, w: 0.04, h: 0.04, fill: { color: 'A68A75' }, line: { type: 'none' } }); }
    const lb = (x, y, t, d, al = 'left') => { T(s, t, { x, y, w: 1.9, h: 0.26, fontSize: 11.5, bold: true, color: C.navy, align: al }); if (d) T(s, d, { x, y: y + 0.25, w: 1.9, h: 0.42, fontSize: 10, color: C.mut, align: al }); };
    lb(0.85, by - 0.35, 'Alimentação', 'polpa sob pressão');
    lb(ax + 0.6, by - 0.6, 'Overflow · finos', '');
    lb(4.75, by + 0.2, 'Vortex finder', 'tubo de saída do overflow');
    lb(0.85, by + 1.5, 'Vórtice primário', 'descendente, junto às paredes');
    lb(4.75, by + 1.5, 'Vórtice secundário', 'ascendente, na região central');
    lb(ax + 0.3, by + 3.4, 'Ápex → Underflow', 'saída inferior: grossos');
    T(s, 'Princípio', { x: 7.3, y: 1.5, w: 5.4, h: 0.35, fontSize: 16, bold: true, color: C.navy });
    T(s, 'A hidrociclonagem é um processo físico de separação ou classificação de partículas em suspensão. A força centrífuga gerada pelo escoamento em vórtice, dentro de um equipamento cônico-cilíndrico sem partes móveis, separa as partículas por tamanho e densidade.', { x: 7.3, y: 1.9, w: 5.4, h: 1.9, fontSize: 14 });
    [['Overflow', 'Saída superior pelo vortex finder: partículas mais finas e maior parte da água.', C.cold], ['Underflow', 'Saída inferior pelo ápex: partículas mais grossas, polpa mais densa.', '8A6B58']].forEach(([t, d, c], i) => {
      const y = 4.05 + i * 1.35;
      card(s, 7.3, y, 5.43, 1.2, { fill: C.light });
      s.addShape(pres.shapes.RECTANGLE, { x: 7.5, y: y + 0.25, w: 0.18, h: 0.7, fill: { color: c }, line: { type: 'none' } });
      T(s, t, { x: 7.85, y: y + 0.15, w: 4.7, h: 0.32, fontSize: 15, bold: true, color: C.navy });
      T(s, d, { x: 7.85, y: y + 0.48, w: 4.7, h: 0.6, fontSize: 12.5 });
    });
  }

  // 21 · Teste piloto
  {
    const s = S('TESTE PILOTO', 'Teste de ciclonagem com concentrado: planta piloto de 10"');
    s.addImage({ path: img('piloto.jpg'), x: 0.6, y: 1.5, w: 5.4, h: 3.0, sizing: { type: 'cover', w: 5.4, h: 3.0 } });
    card(s, 0.6, 4.7, 5.4, 2.0, { fill: C.light });
    T(s, 'Parâmetros de alimentação dos ciclones', { x: 0.85, y: 4.82, w: 5, h: 0.3, fontSize: 14, bold: true, color: C.navy });
    [['1.500 m³/h', 'Polpa'], ['1.000 m³/h', 'Filtrado'], ['1,65 g/cm³', 'Densidade da polpa'], ['50%', 'Sólidos'], ['2,0 kg', 'Pressão']].forEach(([v, l], i) => {
      const x = 0.85 + (i % 3) * 1.7, y = 5.25 + Math.floor(i / 3) * 0.7;
      T(s, v, { x, y, w: 1.65, h: 0.36, fontSize: 15, bold: true, color: C.navy });
      T(s, l, { x, y: y + 0.33, w: 1.65, h: 0.26, fontSize: 11, color: C.mut });
    });
    const data = [[2, '1,5', 3], [1.5, '1,5', 3], [2, '1,5', 2.5], [1.5, '1,5', 2.5], [2, '1 3/4', 2.5], [1.5, '1 3/4', 2.5], [2, '1 3/4', 3], [1.5, '1 3/4', 3], [2, '2', 3], [1.5, '2', 3], [2, '2 1/4', 3], [1.5, '2 1/4', 3], [1.5, '2 1/4', 2.5], [2, '2 1/4', 2.5]];
    const fmt = (v) => String(v).replace('.', ',');
    const hdr = ['Teste', 'Pressão', 'Ápex', 'Vortex'].map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: C.navy }, align: 'center' } }));
    const rows = [hdr].concat(data.map((r, i) => [String(i + 1), fmt(r[0]), r[1], fmt(r[2])].map((t, j) => ({ text: t, options: { align: 'center', bold: j === 0, color: j === 0 ? C.navy : C.text, fill: { color: i % 2 ? 'FFFFFF' : C.light } } }))));
    s.addTable(rows, { x: 6.3, y: 1.5, w: 6.43, colW: [1.0, 2.0, 1.7, 1.73], fontFace: FONT, fontSize: 11.5, rowH: 0.345, border: { type: 'solid', pt: 0.5, color: C.line }, valign: 'middle', margin: 0.02 });
  }

  // 22 · Partição
  {
    const s = S('TESTE PILOTO · RESULTADOS', 'Partição de massa compatível com a elutriação de 100% do batch');
    const tests = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14'];
    card(s, 0.6, 1.5, 6.0, 4.0, { fill: 'FFFFFF', line: C.line });
    s.addChart(pres.charts.BAR, [{ name: 'Under', labels: tests, values: [52.5, 59.2, 61.5, 77.8, 81.5, 70.9, 65.8, 72.8, 71.1, 83.0, 83.6, 86.2, 90.4] }, { name: 'Over', labels: tests, values: [47.5, 40.8, 38.5, 22.2, 18.5, 29.1, 34.2, 27.2, 28.9, 17.0, 16.4, 13.8, 9.6] }],
      chartBase({ x: 0.7, y: 1.6, w: 5.8, h: 3.8, barDir: 'col', barGrouping: 'percentStacked', chartColors: ['8FB8DE', 'F0A46E'], showTitle: true, title: 'Partição de massa do ciclone (%)', showLegend: true, legendPos: 't', showValue: true, dataLabelPosition: 'ctr', dataLabelFormatCode: '0.0', dataLabelFontSize: 8, barGapWidthPct: 35, showCatAxisTitle: true, catAxisTitle: 'Teste', catAxisTitleFontSize: 9.5, catAxisTitleColor: C.mut, valAxisLabelFormatCode: '0%' }));
    const tt = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', 'Média'];
    card(s, 6.73, 1.5, 6.0, 4.0, { fill: 'FFFFFF', line: C.line });
    s.addChart(pres.charts.BAR, [
      { name: 'SiO₂', labels: tt, values: [13.37, 17.44, 16.86, 13.02, 13.02, 16.76, 14.45, 15.61, 16.18, 12.72, 12.14, 14.69] },
      { name: 'Al₂O₃', labels: tt, values: [30.61, 42.86, 34.69, 15.91, 20.45, 31.11, 33.33, 28.89, 28.89, 22.73, 29.55, 29.0] },
      { name: 'P', labels: tt, values: [16.07, 17.86, 14.29, 12.28, 14.04, 13.64, 13.64, 13.64, 12.12, 9.09, 9.09, 13.25] },
      { name: 'PPC', labels: tt, values: [17.13, 17.70, 17.42, 10.30, 10.61, 16.07, 16.07, 16.07, 14.40, 12.15, 11.30, 14.47] }],
      chartBase({ x: 6.83, y: 1.6, w: 5.8, h: 3.8, barDir: 'col', barGrouping: 'stacked', chartColors: [C.navy, C.gray, C.sky, C.yel], showTitle: true, title: 'Remoção química de deletérios (%) — soma por teste', showLegend: true, legendPos: 't', barGapWidthPct: 40, showCatAxisTitle: true, catAxisTitle: 'Teste', catAxisTitleFontSize: 9.5, catAxisTitleColor: C.mut }));
    card(s, 0.6, 5.7, 7.6, 1.0, { fill: 'FFF6DA' });
    T(s, [{ text: 'Para 1.500 m³/h de polpa, a vazão para elutriação será de ', options: {} }, { text: '≈ 612 m³/h', options: { bold: true } }, { text: '. A partição under/over ficou dentro dos limites previstos.', options: {} }], { x: 0.8, y: 5.7, w: 7.3, h: 1.0, fontSize: 13.5, color: C.navy, valign: 'middle' });
    card(s, 8.4, 5.7, 4.33, 1.0, { fill: C.light });
    T(s, 'Remoção média: SiO₂ 14,7% · Al₂O₃ 29,0% · P 13,2% · PPC 14,5%', { x: 8.55, y: 5.7, w: 4.05, h: 1.0, fontSize: 12.5, color: C.text, valign: 'middle' });
  }

  // 23 · Painel de qualidade
  {
    const s = S('QUALIDADE', 'Incorporação de 3,2% de lama: o under mantém a qualidade');
    const H = (t, o = {}) => ({ text: t, options: Object.assign({ bold: true, color: 'FFFFFF', fill: { color: C.navy }, align: 'center' }, o) });
    const hdr1 = [H('Indicador', { rowspan: 2, align: 'left' }), H('Lama', { rowspan: 2 }), H('Sem lama', { colspan: 3 }), H('Com 3,2% de lama', { colspan: 3, fill: { color: C.gold } })];
    const hdr2 = ['Alimentação', 'Under', 'Over'].map(t => H(t, { fill: { color: '2F5D85' } })).concat(['Alimentação', 'Under', 'Over'].map(t => H(t, { fill: { color: 'C49A2C' } })));
    const D = [['FeT (%)', '48,36', '65,20', '66,04', '64,13', '64,57', '65,79', '63,22'], ['SiO₂ (%)', '21,82', '2,25', '1,98', '2,60', '2,98', '2,27', '3,60'], ['Al₂O₃ (%)', '2,80', '0,36', '0,26', '0,49', '0,50', '0,28', '0,68'], ['P (%)', '0,078', '0,053', '0,045', '0,065', '0,055', '0,046', '0,066'], ['PPC (%)', '5,52', '3,83', '3,10', '4,79', '3,86', '3,14', '4,90'], ['Superfície específica (cm²/g)', '9.542', '2.194', '839', '4.891', '2.765', '864', '5.968']];
    const rows = [hdr1, hdr2].concat(D.map((r, i) => r.map((t, j) => ({ text: t, options: { align: j ? 'center' : 'left', bold: j === 0 || j === 6, color: j === 0 ? C.navy : C.text, fill: { color: j === 6 ? 'FFF3CC' : j === 3 ? 'E8F0F7' : (i % 2 ? 'FFFFFF' : C.light) } } }))));
    s.addTable(rows, { x: 0.6, y: 1.5, w: 12.13, colW: [3.0, 1.2, 1.32, 1.32, 1.32, 1.32, 1.32, 1.33], fontFace: FONT, fontSize: 13, rowH: 0.48, border: { type: 'solid', pt: 0.5, color: C.line }, valign: 'middle', margin: [0, 0.1, 0, 0.1] });
    [['Under preservado', 'Com 3,2% de lama, o under mantém FeT de 65,79% e SiO₂ de 2,27% (66,04% e 1,98% sem lama).'], ['Lama vai para o over', 'A superfície específica do over sobe de 4.891 para 5.968 cm²/g: os finos saem pelo overflow.']].forEach(([t, d], i) => {
      const x = 0.6 + i * 6.13;
      card(s, x, 5.55, 6.0, 1.15, { fill: i ? C.light : 'EAF5EE' });
      T(s, t, { x: x + 0.2, y: 5.65, w: 5.6, h: 0.3, fontSize: 14, bold: true, color: C.navy });
      T(s, d, { x: x + 0.2, y: 5.97, w: 5.6, h: 0.65, fontSize: 12.5 });
    });
  }

  // 24 · Mastersizer
  {
    const s = S('GRANULOMETRIA', 'Os finos se concentram no over (Mastersizer, 3,2% de lama)');
    const cats = ['Alimentação', 'Under', 'Over'];
    const fr = [['< 1 µm', [0.04, 0.02, 0.08], [0.05, 0.02, 0.09], '0.00'], ['< 2 µm', [3.78, 1.26, 7.07], [4.54, 1.32, 8.34], '0.0'], ['< 5 µm', [11.27, 3.41, 20.79], [13.08, 3.57, 23.84], '0.0'], ['< 10 µm', [21.21, 6.23, 39.32], [23.82, 6.34, 44.18], '0.0']];
    fr.forEach(([t, a, b, f], i) => {
      const x = 0.6 + (i % 2) * 6.13, y = 1.45 + Math.floor(i / 2) * 2.45;
      card(s, x, y, 6.0, 2.3, { fill: 'FFFFFF', line: C.line });
      s.addChart(pres.charts.BAR, [{ name: 'Sem lama', labels: cats, values: a }, { name: 'Com 3,2% de lama', labels: cats, values: b }], chartBase({ x: x + 0.1, y: y + 0.05, w: 5.8, h: 2.2, barDir: 'col', chartColors: [C.gray, C.gold], showTitle: true, title: 'Fração ' + t + ' (%)', showLegend: i === 0, legendPos: 'r', showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: f, valAxisLabelFormatCode: f, barGapWidthPct: 70 }));
    });
    T(s, 'Fração < 10 µm: 21% na alimentação, 6% no under e 39–44% no over.', { x: 0.6, y: 6.4, w: 12.1, h: 0.35, fontSize: 13, bold: true, color: C.navy });
  }

  // 25-26 · Incorporação 0–10%
  const pcts = ['0%', '3,2%', '5%', '7,5%', '10%'];
  const inc = [
    ['FeT (%)', [65.2, 64.57, 64.21, 63.71, 63.21], [66.04, 65.79, 65.42, 64.91, 64.41], [64.13, 63.22, 62.86, 62.38, 61.89], 61, 67, '0.0'],
    ['SiO₂ (%)', [2.25, 2.98, 3.11, 3.54, 3.97], [1.98, 2.27, 2.37, 2.70, 3.03], [2.60, 3.60, 3.76, 4.28, 4.80], 1.5, 5, '0.0'],
    ['Al₂O₃ (%)', [0.36, 0.50, 0.52, 0.60, 0.68], [0.26, 0.28, 0.29, 0.33, 0.38], [0.49, 0.68, 0.70, 0.81, 0.92], 0.2, 1.0, '0.00'],
    ['P (%)', [0.053, 0.055, 0.056, 0.058, 0.059], [0.045, 0.046, 0.047, 0.048, 0.049], [0.065, 0.066, 0.067, 0.069, 0.071], 0.04, 0.075, '0.000'],
    ['PPC (%)', [3.83, 3.86, 3.88, 3.90, 3.92], [3.10, 3.14, 3.15, 3.17, 3.19], [4.79, 4.90, 4.92, 4.95, 4.98], 3.0, 5.2, '0.0'],
    ['Superfície específica (cm²/g)', [2194, 2765, 2902, 3256, 3610], [839, 864, 907, 1017, 1128], [4891, 5968, 6264, 7028, 7792], 0, 8000, '#,##0'],
  ];
  [[0, 'Teor de ferro e contaminantes por % de lama incorporada', 'Com 10% de lama, o under ainda tem FeT de 64,41% e SiO₂ de 3,03%; o over concentra SiO₂ e Al₂O₃.'], [3, 'Fósforo, PPC e superfície específica por % de lama', 'Com 10% de lama, a superfície específica do over sobe de 4.891 para 7.792 cm²/g; a do under, de 839 para 1.128 cm²/g.']].forEach(([o, title, msg]) => {
    const s = S('QUALIDADE · INCORPORAÇÃO DE LAMA (0 A 10%)', title);
    for (let k = 0; k < 3; k++) {
      const [t, a, u, ov, mn, mx, f] = inc[o + k], x = 0.6 + k * 4.08;
      card(s, x, 1.5, 3.93, 4.15, { fill: 'FFFFFF', line: C.line });
      s.addChart(pres.charts.BAR, [{ name: 'Alimentação', labels: pcts, values: a }, { name: 'Under', labels: pcts, values: u }, { name: 'Over', labels: pcts, values: ov }], chartBase({ x: x + 0.08, y: 1.58, w: 3.77, h: 4.0, barDir: 'col', barGapWidthPct: 45, chartColors: ['8A3A12', '5A3A1E', 'B08050'], showTitle: true, title: t, showLegend: true, legendPos: 'b', valAxisMinVal: mn, valAxisMaxVal: mx, valAxisLabelFormatCode: f, valGridLine: { style: 'none' }, valAxisHidden: true, showValue: true, dataLabelPosition: 'outEnd', dataLabelFormatCode: f, dataLabelFontSize: 7, dataLabelColor: C.text, showCatAxisTitle: true, catAxisTitle: 'Lama incorporada', catAxisTitleFontSize: 9.5, catAxisTitleColor: C.mut }));
    }
    card(s, 0.6, 5.85, 12.13, 0.85, { fill: 'FFF6DA' });
    T(s, msg, { x: 0.8, y: 5.85, w: 11.8, h: 0.85, fontSize: 13.5, bold: true, color: C.navy, valign: 'middle' });
  });

  // 27-31 · Fluxogramas
  const FL = [
    ['FLUXOGRAMA · PREPARAÇÃO 02 · MOMENTO 03', 'Elutriação 25%', (s) => F.elutriacao(s, pres, 25)],
    ['FLUXOGRAMA · PREPARAÇÃO 02 · MOMENTO 03', 'Elutriação 50%', (s) => F.elutriacao(s, pres, 50)],
    ['FLUXOGRAMA · PREPARAÇÃO 01', 'Ciclonagem na Preparação 01', (s) => F.cicl01(s, pres)],
    ['FLUXOGRAMA · PREPARAÇÃO 02', 'Ciclonagem na Preparação 02', (s) => F.cicl02(s, pres, '02')],
    ['FLUXOGRAMA · PREPARAÇÕES 01 E 02', 'Ciclonagem integrada: Preparações 01 e 02', (s) => F.cicl02(s, pres, '0102')],
  ];
  FL.forEach(([k, t, fn]) => fn(S(k, t)));

  /* =============================== GANHOS =============================== */
  sec = 'Ganhos'; pres.addSection({ title: sec });
  {
    const s = pres.addSlide({ masterName: 'CAPA', sectionTitle: sec });
    s.addImage({ path: img('logo-branca.png'), x: 0.8, y: 0.8, w: 2.6, h: 0.57 });
    T(s, 'Ganhos', { x: 0.75, y: 2.6, w: 9, h: 1.0, fontSize: 54, bold: true, color: 'FFFFFF' });
    T(s, 'Aquecimento de polpa com a água de selagem das bombas de vácuo', { x: 0.75, y: 3.65, w: 10, h: 0.5, fontSize: 20, color: 'CFE3F1' });
  }
  {
    const s = S('GANHOS', 'Ganhos do aquecimento de polpa');
    T(s, 'Resultados dos testes nos pontos 03 (diluição) e 04 (aspersão) e custo evitado ao reaproveitar o calor das bombas de vácuo.', { x: 0.6, y: 1.38, w: 12.1, h: 0.55, fontSize: 15, color: C.mut });
    const k = [
      ['+20,9%', 'Produtividade', 'Diluição a quente (DAQ) × a frio (DAF), no limite de densidade de processo', C.green],
      ['24,8%', 'Menor consumo de água', 'Densidade de operação: 1,96 g/cm³ (DAQ) × 1,85 g/cm³ (DAF)', C.cold],
      ['+10 °C', 'Temperatura da torta', 'Aspersão de água de selagem aquecida na formação da torta (ponto 04)', C.hot],
      ['R$ 300 mi', 'Custo evitado por ano', 'Equivalente a aquecer a água com resistências elétricas', C.gold],
    ];
    k.forEach(([v, l, d, c], i) => {
      const x = 0.6 + i * 3.08;
      card(s, x, 2.2, 2.88, 3.3);
      T(s, v, { x: x + 0.25, y: 2.5, w: 2.5, h: 0.95, fontSize: 40, bold: true, color: c });
      T(s, l, { x: x + 0.25, y: 3.55, w: 2.5, h: 0.4, fontSize: 16, bold: true, color: C.navy });
      T(s, d, { x: x + 0.25, y: 4.0, w: 2.45, h: 1.3, fontSize: 12.5, color: C.mut });
    });
    card(s, 0.6, 5.75, 12.13, 0.95, { fill: 'FFF6DA' });
    T(s, 'Calor que hoje é dissipado na torre passa a melhorar a filtragem: mais produção, menos água e torta mais quente.', { x: 0.8, y: 5.75, w: 11.8, h: 0.95, fontSize: 15, bold: true, color: C.navy, valign: 'middle' });
  }

  // 15 · Ganhos DAQ × DAF
  {
    const s = S('GANHOS · PONTO 03', 'Diluição a quente: mais produção com menos água');
    T(s, 'Comparação no limite de densidade de cada cenário', { x: 0.6, y: 1.35, w: 8, h: 0.3, fontSize: 13, color: C.mut });
    const rows = [['Produtividade', 81, 98, '81', '98', '+20,9%', 'de produtividade', C.green, 110], ['Densidade de operação (g/cm³)', 1.85, 1.96, '1,85', '1,96', '−24,8%', 'de consumo de água', C.cold, 2.2], ['Umidade da torta (%)', 9.61, 9.57, '9,61', '9,57', '−0,42%', 'de umidade (relativo)', C.navy, 10.8]];
    rows.forEach(([lab, a, b, ta, tb2, d, dl, dc, mx], i) => {
      const y = 1.85 + i * 1.6;
      card(s, 0.6, y, 12.13, 1.4, { fill: C.light });
      T(s, lab, { x: 0.85, y: y + 0.15, w: 3.2, h: 1.1, fontSize: 15, bold: true, color: C.navy, valign: 'middle' });
      const bw = 5.2;
      [[a, ta, 'DAF', C.cold], [b, tb2, 'DAQ', C.hot]].forEach(([v, tv, k, c], j) => {
        const yy = y + 0.28 + j * 0.47;
        T(s, k, { x: 4.1, y: yy, w: 0.6, h: 0.36, fontSize: 12, bold: true, color: c, valign: 'middle' });
        s.addShape(pres.shapes.RECTANGLE, { x: 4.75, y: yy + 0.05, w: bw * v / mx, h: 0.26, fill: { color: c }, line: { type: 'none' } });
        T(s, tv, { x: 4.85 + bw * v / mx, y: yy, w: 0.8, h: 0.36, fontSize: 13, bold: true, color: C.text, valign: 'middle' });
      });
      T(s, d, { x: 10.35, y: y + 0.12, w: 2.3, h: 0.7, fontSize: 30, bold: true, color: dc, align: 'right' });
      T(s, dl, { x: 10.05, y: y + 0.82, w: 2.6, h: 0.35, fontSize: 12, color: C.mut, align: 'right' });
    });
    T(s, 'Teste com polpa de superfície específica 1.985 cm²/g; os ganhos podem variar conforme a superfície específica da alimentação.', { x: 0.6, y: 6.6, w: 12.1, h: 0.3, fontSize: 11, italic: true, color: C.mut });
  }

  // Encerramento
  {
    const s = pres.addSlide({ masterName: 'CAPA', sectionTitle: sec });
    s.addImage({ path: img('logo-branca.png'), x: 0.8, y: 0.8, w: 2.6, h: 0.57 });
    T(s, 'Obrigado', { x: 0.75, y: 2.5, w: 9, h: 1.0, fontSize: 48, bold: true, color: 'FFFFFF' });
    T(s, 'Perguntas e discussão', { x: 0.75, y: 3.5, w: 9, h: 0.5, fontSize: 20, color: C.yel });
    T(s, 'Adilson Bernardo  ·  Workshop Filtragem', { x: 0.75, y: 4.3, w: 9, h: 0.35, fontSize: 13, italic: true, color: 'CFE3F1' });
  }

  await pres.writeFile({ fileName: OUT });
  {
    const JSZip = require('jszip'); const fs = require('fs');
    const z = await JSZip.loadAsync(fs.readFileSync(OUT));
    for (const f of Object.keys(z.files).filter(n => /^ppt\/charts\/chart\d+\.xml$/.test(n))) {
      let x = await z.file(f).async('string');
      if (x.includes('Destaques')) {
        x = x.replace(/<c:pt idx="\d+"><c:v><\/c:v><\/c:pt>/g, '');
        x = x.replace(/<c:ser>[\s\S]*?<\/c:ser>/g, (ser) => {
          if (ser.includes('Destaques')) {
            const dl = (x.match(/<c:dLbls>[\s\S]*?<\/c:dLbls>/) || [''])[0];
            ser = ser.replace(/(<c:spPr>[\s\S]*?)<a:ln w="\d+"[^>]*>[\s\S]*?<\/a:ln>/, '$1<a:ln><a:noFill/></a:ln>');
            if (/SCATTER|scatterChart/.test(x) && dl) ser = ser.replace('<c:xVal>', dl + '<c:xVal>');
            return ser;
          }
          ser = ser.replace(/<c:showVal val="1"\/>/g, '<c:showVal val="0"/>');
          if (/Guia \d+/.test(ser)) {
            ser = ser.replace(/<c:marker>[\s\S]*?<\/c:marker>/, '<c:marker><c:symbol val="none"/></c:marker>');
            ser = ser.replace(/(<a:ln[^>]*>)([\s\S]*?)(<\/a:ln>)/, (m, a, b, c) => a + b.replace(/<a:prstDash[^>]*\/>/, '') + '<a:prstDash val="dash"/>' + c);
            ser = ser.replace(/<a:ln w="\d+"/, '<a:ln w="19050"');
          }
          return ser;
        });
        if (x.includes('scatterChart')) { const v = x.indexOf('<c:valAx>'), ve = x.indexOf('</c:valAx>', v); x = x.slice(0, v) + x.slice(v, ve).replace(/<c:numFmt formatCode="[^"]*"/, '<c:numFmt formatCode="0"') + x.slice(ve); const k = x.lastIndexOf('<c:dLbls>'); const e = x.indexOf('</c:dLbls>', k); x = x.slice(0, k) + x.slice(k, e).replace('<c:showVal val="1"/>', '<c:showVal val="0"/>') + x.slice(e); }
      }
      z.file(f, x);
    }
    fs.writeFileSync(OUT, await z.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
  }
  await applyTheme(OUT, L.THEME);
  console.log('ok', OUT);
})().catch(e => { console.error(e); process.exit(1); });
