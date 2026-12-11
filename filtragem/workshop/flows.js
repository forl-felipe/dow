// Fluxogramas de elutriação / ciclonagem — redesenhados com formas nativas (editáveis)
const { C, T, pipe, tag, box, ds, tank, thick, cyclones, pump, press, legend } = require('./lib');

const EL = { fill: C.yel, line: 'B88A00' };
function note(s, pres, x, y, w, h, lines) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: 'FFFFFF' }, line: { color: 'D5DEE5', width: 0.75 } });
  T(s, 'Leitura do fluxo', { x: x + 0.15, y: y + 0.1, w: w - 0.3, h: 0.25, fontSize: 11, bold: true, color: C.navy });
  T(s, lines.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < lines.length - 1, paraSpaceAfter: 3 } })), { x: x + 0.15, y: y + 0.38, w: w - 0.3, h: h - 0.45, fontSize: 10.5, color: C.text });
}
const discBox = (s, pres, x, y, w = 2.2) => box(s, pres, x, y, w, 0.42, 'Filtros a disco · filtrado', { fill: 'FFF6DA', line: 'E0B43A' });

// ---------- Elutriação 25% / 50% (Preparação 02 – Momento 03) ----------
function elutriacao(s, pres, pct) {
  legend(s, pres, 6.9, 1.42, true);
  box(s, pres, 0.6, 2.05, 1.45, 0.42, 'Mineroduto 3');
  ds(s, pres, 2.75, 2.09, 'DS06', 0.8);
  pipe(s, pres, [[2.05, 2.26], [2.75, 2.26]]);
  tag(s, 2.0, 1.78, '1.500 m³/h', { b: true, w: 1.2 });
  const tk = [[0.6, 'Tanque\n01'], [1.55, 'Tanque\n02'], [2.65, 'Tanque\n08'], [3.6, 'Tanque\n09']].map(([x, l]) => tank(s, pres, x, 5.35, l));
  const HY = 5.0;
  if (pct === 25) {
    const e1 = thick(s, pres, 6.3, 3.45, 2.1, 'ES001'), e2 = thick(s, pres, 9.2, 3.95, 2.0, 'ES002');
    discBox(s, pres, 9.0, 2.05);
    pipe(s, pres, [[3.15, 2.43], [3.15, 2.95], [6.2, 2.95], [6.2, 3.35]]);
    tag(s, 4.3, 2.68, '400 m³/h', { b: true, w: 1 });
    pipe(s, pres, [[3.15, 2.95], [2.3, 2.95], [2.3, HY]], { arrow: false });
    tag(s, 1.15, 2.68, '1.100 m³/h', { b: true, w: 1.1 });
    pipe(s, pres, [[9.0, 2.26], [6.42, 2.26], [6.42, 3.35]]);
    pipe(s, pres, [e1.ovR, [9.2, e1.ovR[1]], [9.2, 3.85]]);
    box(s, pres, 10.95, 4.3, 1.2, 0.42, 'ETEI 02');
    pipe(s, pres, [e2.ovR, [11.55, e2.ovR[1]], [11.55, 4.3]]);
    pipe(s, pres, [e1.under, [6.3, 4.62], [4.35, 4.62], [4.35, HY]], { arrow: false });
    pipe(s, pres, [[0.99, HY], [4.35, HY]], { arrow: false });
    tk.forEach(t => pipe(s, pres, [[t.cx, HY], [t.cx, 5.35]]));
    const t10 = tank(s, pres, 5.0, 5.35, 'Tanque 10\nElutriado', EL);
    pipe(s, pres, [e2.under, [9.2, 5.08], [t10.cx, 5.08], [t10.cx, 5.35]], { dash: true });
    const pl = tank(s, pres, 6.75, 5.55, 'Pulmão', { w: 0.6, h: 0.95, fs: 9.5 });
    pipe(s, pres, [[t10.r, 6.15], [6.45, 6.15], [6.45, 5.32], [pl.cx, 5.32], [pl.cx, 5.55]], { dash: true });
    press(s, pres, 7.75, 5.95, 1.3);
    pipe(s, pres, [[pl.r, 6.2], [7.75, 6.2]]);
    note(s, pres, 9.45, 4.95, 3.3, 1.9, ['DS06: 1.100 m³/h aos tanques e 400 m³/h ao ES001.', 'O filtrado dos filtros a disco também vai ao ES001.', 'O underflow do ES002 forma o elutriado (Tanque 10), que segue ao filtro prensa.']);
  } else {
    const e1 = thick(s, pres, 5.9, 3.45, 2.0, 'ES001'), e2 = thick(s, pres, 8.6, 3.85, 2.0, 'ES002'), e3 = thick(s, pres, 11.55, 3.45, 1.8, 'ES003');
    discBox(s, pres, 9.55, 2.05);
    pipe(s, pres, [[3.15, 2.43], [3.15, 2.75], [8.45, 2.75], [8.45, 3.75]]);
    tag(s, 6.6, 2.48, '400 m³/h', { b: true, w: 1 });
    pipe(s, pres, [[3.15, 2.75], [3.15, 3.02], [5.75, 3.02], [5.75, 3.35]]);
    tag(s, 4.0, 3.05, '400 m³/h', { b: true, w: 1 });
    pipe(s, pres, [[3.15, 3.02], [2.3, 3.02], [2.3, HY]], { arrow: false });
    tag(s, 1.3, 2.75, '700 m³/h', { b: true, w: 1 });
    pipe(s, pres, [[9.55, 2.26], [6.05, 2.26], [6.05, 3.35]], { dash: true });
    pipe(s, pres, [e1.ovR, [8.75, e1.ovR[1]], [8.75, 3.75]]);
    pipe(s, pres, [e1.under, [5.9, HY]], { arrow: false });
    pipe(s, pres, [e2.under, [8.6, HY]], { arrow: false });
    pipe(s, pres, [[0.99, HY], [8.6, HY]], { arrow: false });
    tk.forEach(t => pipe(s, pres, [[t.cx, HY], [t.cx, 5.35]]));
    box(s, pres, 9.75, 4.5, 1.45, 0.42, 'Caixa de recirculação', { fs: 10 });
    pipe(s, pres, [e2.ovR, [10.45, e2.ovR[1]], [10.45, 4.5]], { dash: true });
    pump(s, pres, 12.55, 4.71);
    pipe(s, pres, [[11.2, 4.71], [12.4, 4.71]], { dash: true, arrow: false });
    pipe(s, pres, [[12.55, 4.56], [12.55, 3.2], [11.55, 3.2], [11.55, 3.35]], { dash: true });
    const t10 = tank(s, pres, 11.15, 5.35, 'Tanque 10\nElutriado', EL);
    pipe(s, pres, [e3.under, [11.55, 5.35]], { dash: true });
    const pl = tank(s, pres, 10.05, 5.6, 'Pulmão', { w: 0.6, h: 0.95, fs: 9.5 });
    pipe(s, pres, [[t10.l, 6.25], [10.88, 6.25], [10.88, 5.35], [pl.cx, 5.35], [pl.cx, 5.6]], { dash: true });
    press(s, pres, 8.35, 5.95, 1.3);
    pipe(s, pres, [[pl.l, 6.2], [9.65, 6.2]]);
    note(s, pres, 4.55, 5.35, 3.45, 1.5, ['DS06: 700 m³/h aos tanques, 400 m³/h ao ES001 e 400 m³/h ao ES002.', 'O overflow do ES002 passa pela caixa de recirculação e é bombeado ao ES003.', 'O underflow do ES003 forma o elutriado (Tanque 10).']);
  }
}

// ---------- Ciclonagem – Preparação 01 ----------
function cicl01(s, pres) {
  legend(s, pres, 6.9, 1.42, true);
  box(s, pres, 0.6, 1.8, 1.4, 0.42, 'Mineroduto');
  ds(s, pres, 2.6, 1.84, 'DS01', 0.8);
  pipe(s, pres, [[2.0, 2.01], [2.6, 2.01]]);
  tag(s, 1.85, 1.5, '2,10 g/cm³ · 800 m³/h', { b: true, w: 1.9 });
  const t1 = tank(s, pres, 0.6, 5.35, 'Tanque 01\nCiclonagem'), t4 = tank(s, pres, 1.75, 5.35, 'Tanque\n04'), t3 = tank(s, pres, 3.95, 5.35, 'Tanque\n03'), t2 = tank(s, pres, 5.15, 5.35, 'Tanque 02\nElutriado', EL);
  pipe(s, pres, [[3.0, 2.18], [3.0, 2.62], [t1.cx, 2.62], [t1.cx, 5.35]]);
  const e1 = thick(s, pres, 7.0, 2.3, 2.0, 'ES01');
  pipe(s, pres, [e1.under, [7.0, 3.28], [t1.cx, 3.28]], { arrow: false });
  const cy = cyclones(s, pres, 1.75, 3.5, 2.1, 1.3);
  pipe(s, pres, [[t1.r, 5.75], [1.6, 5.75], [1.6, 3.42], [2.8, 3.42], [2.8, 3.5]], { dash: true });
  tag(s, 1.65, 3.12, '520 m³/h', { b: true, w: 0.9, fill: 'FFFFFF' });
  const e2 = thick(s, pres, 5.75, 3.75, 1.9, 'ES02');
  pipe(s, pres, [[3.85, 4.0], [4.3, 4.0], [4.3, 3.5], [5.75, 3.5], [5.75, 3.65]], { dash: true });
  tag(s, 4.4, 2.98, 'Over · 1,25 g/cm³ · 280 m³/h', { b: true, w: 2.4, fill: 'FFFFFF' });
  ds(s, pres, 4.2, 4.82, 'DS02', 0.7, 0.32);
  pipe(s, pres, [[2.8, 4.8], [2.8, 4.98], [4.2, 4.98]], { dash: true });
  tag(s, 2.05, 5.02, 'Under · 2,50 g/cm³', { b: true, w: 1.6 });
  pipe(s, pres, [e2.under, [5.75, 4.72], [4.7, 4.72], [4.7, 4.82]]);
  pipe(s, pres, [[4.55, 5.14], [4.55, 5.35]]);
  discBox(s, pres, 9.6, 1.8, 2.4);
  pipe(s, pres, [[9.6, 2.01], [7.0, 2.01], [7.0, 2.2]], { dash: true });
  tag(s, 8.0, 1.74, '500 m³/h', { b: true, w: 1 });
  const e3 = thick(s, pres, 9.4, 4.0, 2.0, 'ES03');
  pipe(s, pres, [e1.ovR, [9.5, e1.ovR[1]], [9.5, 3.9]]);
  pipe(s, pres, [e2.ovR, [9.3, e2.ovR[1]], [9.3, 3.9]]);
  pipe(s, pres, [e3.under, [9.4, 5.12], [t2.cx, 5.12], [t2.cx, 5.35]]);
  // equalizadores
  pipe(s, pres, [[t1.r, 6.45], [t4.l, 6.45]], { arrow: false }); pipe(s, pres, [[t4.r, 6.45], [t3.l, 6.45]], { arrow: false });
  T(s, 'Tanques equalizadores (01 · 04 · 03)', { x: 0.6, y: 6.72, w: 4.2, h: 0.22, fontSize: 10, italic: true, color: C.mut });
  pump(s, pres, 6.3, 6.45); pipe(s, pres, [[t2.r, 6.45], [6.15, 6.45]], { arrow: false });
  const pl = tank(s, pres, 6.85, 5.55, 'Pulmão', { w: 0.6, h: 0.95, fs: 9.5 });
  pipe(s, pres, [[6.45, 6.45], [6.62, 6.45], [6.62, 5.32], [pl.cx, 5.32], [pl.cx, 5.55]]);
  press(s, pres, 7.85, 5.95, 1.3);
  pipe(s, pres, [[pl.r, 6.2], [7.85, 6.2]]);
  note(s, pres, 9.75, 5.0, 3.0, 1.85, ['O Tanque 01 alimenta a planta de ciclonagem (520 m³/h).', 'Over (1,25 g/cm³) → ES02; under (2,50 g/cm³) → DS02 → Tanque 03.', 'Overflows do ES01 e ES02 → ES03; o underflow do ES03 forma o elutriado.']);
}

// ---------- Ciclonagem – Preparação 02 e 01/02 ----------
function cicl02(s, pres, v) {
  const P = v === '0102';
  legend(s, pres, 6.2, 6.98, true);
  box(s, pres, 0.6, 2.75, 1.5, 0.42, P ? 'Mineroduto 02/03' : 'Mineroduto', { fs: P ? 10.5 : 11 });
  const tp = tank(s, pres, 2.4, 1.75, 'Tanque\nde polpa', { w: 0.85, h: 1.3 });
  pipe(s, pres, [[1.35, 2.75], [1.35, 1.95], [tp.l, 1.95]]);
  tag(s, 0.6, 1.45, P ? '2,10 g/cm³ · 2.000 m³' : '2,10 g/cm³ · 1.500 m³/h', { b: true, w: 2.0 });
  const cy = cyclones(s, pres, 3.9, 3.35, 2.1, 1.35);
  pump(s, pres, 3.5, 2.75);
  pipe(s, pres, [[tp.r, 2.75], [3.35, 2.75]], { arrow: false });
  pipe(s, pres, [[3.65, 2.75], [4.65, 2.75], [4.65, 3.35]], { dash: true });
  if (P) {
    box(s, pres, 4.75, 1.2, 1.55, 0.4, 'Preparação 01');
    pipe(s, pres, [[4.1, 2.75], [4.1, 1.4], [4.75, 1.4]], { dash: true });
    tag(s, 4.15, 1.68, '700 m³/h', { b: true, w: 0.9 });
    tag(s, 3.62, 2.85, '1.300 m³/h', { b: true, w: 1.0 });
  }
  // peneira + filtrado
  s.addShape(pres.shapes.TRAPEZOID, { x: 7.05, y: 1.6, w: 1.1, h: 0.35, flipV: true, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
  T(s, 'Peneira', { x: 8.2, y: 1.62, w: 0.9, h: 0.3, fontSize: 10.5, bold: true, color: C.navy, valign: 'middle' });
  const tq = tank(s, pres, 7.3, 2.1, '', { w: 0.6, h: 0.85 });
  pump(s, pres, 6.85, 2.85);
  pipe(s, pres, [[tq.l, 2.85], [7.0, 2.85]], { arrow: false });
  pipe(s, pres, [[6.7, 2.85], [5.25, 2.85], [5.25, 3.35]], { dash: true });
  tag(s, 5.35, 2.95, '1,05 g/cm³ · 1.000 m³/h', { b: true, w: 1.9 });
  discBox(s, pres, 8.65, 2.32, 2.1);
  pipe(s, pres, [[8.65, 2.53], [tq.r, 2.53]], { dash: true });
  s.addShape(pres.shapes.RECTANGLE, { x: 10.6, y: 3.25, w: 2.15, h: 0.45, fill: { color: '8A6B58' }, line: { color: '5E4535', width: 1 } });
  T(s, 'Bacia de polpa', { x: 10.6, y: 3.25, w: 2.15, h: 0.45, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
  pipe(s, pres, [[11.9, 3.25], [11.9, 1.35], [7.6, 1.35], [7.6, 1.6]], { dash: true });
  tag(s, 9.4, 1.08, 'Efluente', { b: true, w: 1 });
  // espessadores
  const e1 = thick(s, pres, 7.9, 4.15, 2.2, 'ES001'), e2 = thick(s, pres, 10.8, 4.55, 2.0, 'ES002');
  pipe(s, pres, [[6.0, 3.95], [7.9, 3.95], [7.9, 4.05]], { dash: true });
  tag(s, 6.05, 3.68, 'Over · 1.500 m³/h · 1,25 g/cm³', { b: true, w: 2.5 });
  pipe(s, pres, [e1.ovR, [10.8, e1.ovR[1]], [10.8, 4.45]]);
  box(s, pres, 11.75, 5.25, 1.0, 0.4, 'ETEI 2');
  pipe(s, pres, [e2.ovR, [12.25, e2.ovR[1]], [12.25, 5.25]]);
  // tanques
  const t1 = tank(s, pres, 0.6, 5.6, 'Tanque\n01'), t2 = tank(s, pres, 1.6, 5.6, 'Tanque\n02');
  const t8 = tank(s, pres, 3.5, 5.6, 'Tanque\n08'), t9 = tank(s, pres, 4.5, 5.6, 'Tanque\n09');
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 3.35, y: 5.45, w: 2.1, h: 1.6, rectRadius: 0.06, fill: { type: 'none' }, line: { color: C.sky, width: 1, dashType: 'sysDash' } });
  T(s, 'Tanques equalizadores', { x: 3.35, y: 7.06, w: 2.1, h: 0.2, fontSize: 9.5, italic: true, color: C.mut, align: 'center' });
  pipe(s, pres, [[4.89, 4.7], [4.89, 5.6]], { dash: true });
  tag(s, 2.9, 4.82, P ? 'Under · 2,5 g/cm³ · 800 m³/h' : 'Under · 2,5 g/cm³ · 1.000 m³/h', { b: true, w: 1.95, align: 'right' });
  ds(s, pres, 6.0, 5.08, 'DS008', 0.75, 0.32);
  pipe(s, pres, [e1.under, [7.9, 5.24], [6.75, 5.24]], { dash: true });
  pipe(s, pres, [[6.0, 5.24], [5.15, 5.24], [5.15, 5.6]], { dash: true });
  ds(s, pres, 1.15, 4.92, 'DS002', 0.75, 0.32);
  pipe(s, pres, [[t8.l, 6.55], [2.95, 6.55], [2.95, 5.08], [1.9, 5.08]], { dash: true });
  pipe(s, pres, [[1.52, 5.24], [1.52, 5.4], [t1.cx, 5.4], [t1.cx, 5.6]], { dash: true });
  pipe(s, pres, [[1.52, 5.4], [t2.cx, 5.4], [t2.cx, 5.6]], { dash: true });
  const t10 = tank(s, pres, 9.0, 5.6, 'Tanque 10\nElutriado', EL);
  pipe(s, pres, [e2.under, [10.8, 5.5], [t10.cx, 5.5], [t10.cx, 5.6]], { dash: true });
  pump(s, pres, 10.2, 6.6);
  pipe(s, pres, [[t10.r, 6.6], [10.05, 6.6]], { arrow: false });
  const pl = tank(s, pres, 10.8, 5.85, 'Pulmão', { w: 0.55, h: 0.85, fs: 9 });
  pipe(s, pres, [[10.35, 6.6], [10.55, 6.6], [10.55, 5.72], [pl.cx, 5.72], [pl.cx, 5.85]], { dash: true });
  press(s, pres, 11.65, 6.1, 1.1, 0.45);
  pipe(s, pres, [[pl.r, 6.35], [11.65, 6.35]]);
}

module.exports = { elutriacao, cicl01, cicl02 };
