// Biblioteca de estilo e primitivas — Workshop Filtragem (Samarco)
const React = require('react');
const RDS = require('react-dom/server');
const sharp = require('sharp');
const path = require('path');

const IMG = path.join(__dirname, 'img');
const C = {
  navy: '00335A', navy2: '0A4A7A', yel: 'FFC000', gold: 'A67600', sky: '59C6F2', gray: '61889B',
  text: '24323D', mut: '5B6B78', light: 'F2F5F8', line: 'D5DEE5', white: 'FFFFFF',
  hot: 'D42A2F', cold: '1F78C8', green: '1E9E5A', red: 'C62828', amber: 'E07800', steel: 'DCE5EC', steelD: '8FA3B1',
};
const FONT = 'Calibri';
const THEME = {
  name: 'Samarco Filtragem', headFontFace: FONT, bodyFontFace: FONT,
  colors: { dk1: C.text, lt1: 'FFFFFF', dk2: C.navy, lt2: C.light, accent1: C.navy, accent2: C.yel, accent3: C.sky, accent4: C.gray, accent5: C.hot, accent6: C.green, hlink: C.cold, folHlink: C.gray },
};
const sh = () => ({ type: 'outer', color: '0B2236', opacity: 0.16, blur: 8, offset: 2, angle: 90 });

async function icon(Comp, color = C.navy, size = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: String(size) }));
  const buf = await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}

function masters(pres) {
  const logoA = path.join(IMG, 'logo-azul.png'), logoB = path.join(IMG, 'logo-branca.png');
  pres.defineSlideMaster({
    title: 'CONTEUDO', background: { color: 'EDF2F7' }, margin: [0.5, 0.5, 0.6, 0.5],
    objects: [
      { image: { x: 11.33, y: 0.36, w: 1.45, h: 0.318, path: logoA } },
      { text: { text: 'Workshop Filtragem  ·  Usinas de Ubu', options: { x: 0.6, y: 7.02, w: 6, h: 0.28, fontFace: FONT, fontSize: 9, color: '8A9BA8', margin: 0 } } },
      { placeholder: { options: { name: 'kicker', type: 'body', x: 0.6, y: 0.3, w: 10.2, h: 0.3, fontFace: FONT, fontSize: 11, bold: true, color: C.gold, charSpacing: 1, margin: 0, valign: 'top', align: 'left' }, text: '' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.58, w: 10.5, h: 0.62, fontFace: FONT, fontSize: 26, bold: true, color: C.navy, margin: 0, valign: 'top', align: 'left' }, text: '' } },
    ],
    slideNumber: { x: 12.3, y: 7.0, w: 0.5, h: 0.3, fontFace: FONT, fontSize: 9, color: '8A9BA8', align: 'right' },
  });
  pres.defineSlideMaster({ title: 'CAPA', background: { color: C.navy }, objects: [] });
  pres.defineSlideMaster({
    title: 'ESCURO', background: { color: C.navy },
    objects: [{ image: { x: 10.9, y: 6.55, w: 1.85, h: 0.405, path: logoB } }],
  });
}

// ---------- primitivas ----------
function T(s, text, o) { s.addText(text, Object.assign({ fontFace: FONT, margin: 0, isTextBox: true, color: C.text, fontSize: 14, valign: 'top' }, o)); }
function R(s, pres, o) { s.addShape(o.r ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE, Object.assign({ fill: { color: o.fill || C.light }, line: o.line ? { color: o.line, width: o.lw || 1 } : { type: 'none' } }, o.r ? { rectRadius: o.r } : {}, { x: o.x, y: o.y, w: o.w, h: o.h }, o.shadow ? { shadow: sh() } : {}, o.name ? { objectName: o.name } : {})); }

// linha ortogonal com seta no fim
function pipe(s, pres, pts, o = {}) {
  const col = o.color || (o.dash ? C.amber : '3E4F5C'), wd = o.w || (o.dash ? 2 : 1.75);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], last = i === pts.length - 2;
    const ln = { color: col, width: wd };
    if (o.dash) ln.dashType = 'dash';
    if (last && o.arrow !== false) ln.endArrowType = 'triangle';
    s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1, line: ln });
  }
}
function tag(s, x, y, text, o = {}) {
  T(s, text, Object.assign({ x, y, w: o.w || 1.6, h: o.h || 0.24, fontSize: o.fs || 10.5, bold: !!o.b, color: o.color || C.navy, align: o.align || 'left', valign: 'middle', fill: o.fill ? { color: o.fill } : undefined }, o.extra || {}));
}
function box(s, pres, x, y, w, h, text, o = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.05, fill: { color: o.fill || 'FFFFFF' }, line: { color: o.line || C.steelD, width: 1 } });
  T(s, text, { x, y, w, h, fontSize: o.fs || 11, bold: o.b !== false, color: o.color || C.navy, align: 'center', valign: 'middle' });
}
function ds(s, pres, x, y, text, w = 0.7, h = 0.34) { s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: C.navy }, line: { type: 'none' } }); T(s, text, { x, y, w, h, fontSize: 10.5, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' }); }
function tank(s, pres, x, y, label, o = {}) {
  const w = o.w || 0.8, h = o.h || 1.3;
  s.addShape(pres.shapes.CAN, { x, y, w, h, fill: { color: o.fill || C.steel }, line: { color: o.line || '7E93A2', width: 1 } });
  T(s, label, { x: x - 0.1, y: y + 0.25, w: w + 0.2, h: h - 0.25, fontSize: o.fs || 10.5, bold: true, color: o.color || C.navy, align: 'center', valign: 'middle' });
  return { cx: x + w / 2, top: y, bot: y + h, l: x, r: x + w };
}
function thick(s, pres, xc, yt, w, label) { // espessador
  s.addShape(pres.shapes.RECTANGLE, { x: xc - 0.18, y: yt - 0.1, w: 0.36, h: 0.1, fill: { color: C.steelD }, line: { type: 'none' } });
  s.addShape(pres.shapes.RECTANGLE, { x: xc - w / 2, y: yt, w, h: 0.1, fill: { color: '7E93A2' }, line: { type: 'none' } });
  s.addShape(pres.shapes.RECTANGLE, { x: xc - w * 0.47, y: yt + 0.1, w: w * 0.94, h: 0.34, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
  s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: xc - w * 0.47, y: yt + 0.44, w: w * 0.94, h: 0.45, flipV: true, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
  T(s, label, { x: xc - w / 2, y: yt + 0.1, w, h: 0.34, fontSize: 11, bold: true, color: C.navy, align: 'center', valign: 'middle' });
  return { feed: [xc, yt - 0.1], under: [xc, yt + 0.89], ovR: [xc + w / 2, yt + 0.05], ovL: [xc - w / 2, yt + 0.05] };
}
function cyclones(s, pres, x, y, w = 2.1, h = 1.4) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: 'E8F3FB' }, line: { color: '9CC7E6', width: 1, dashType: 'sysDash' } });
  T(s, 'Planta de ciclonagem', { x: x + 0.08, y: y + 0.05, w: w - 0.16, h: 0.22, fontSize: 9.5, bold: true, color: C.cold });
  [0.3, 0.62].forEach(f => {
    const cx = x + w * f + 0.1, cw = 0.46;
    s.addShape(pres.shapes.RECTANGLE, { x: cx - 0.07, y: y + 0.3, w: 0.14, h: 0.1, fill: { color: '7E93A2' }, line: { type: 'none' } });
    s.addShape(pres.shapes.RECTANGLE, { x: cx - cw / 2, y: y + 0.4, w: cw, h: 0.2, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
    s.addShape(pres.shapes.ISOSCELES_TRIANGLE, { x: cx - cw / 2, y: y + 0.6, w: cw, h: 0.62, flipV: true, fill: { color: C.steel }, line: { color: '7E93A2', width: 1 } });
  });
  return { top: [x + w / 2, y], bot: [x + w / 2, y + h], right: [x + w, y + 0.5], left: [x, y + 0.5] };
}
function pump(s, pres, xc, yc, r = 0.15) {
  s.addShape(pres.shapes.OVAL, { x: xc - r, y: yc - r, w: 2 * r, h: 2 * r, fill: { color: 'FFFFFF' }, line: { color: C.navy, width: 1.25 } });
  s.addShape(pres.shapes.RIGHT_TRIANGLE, { x: xc - r * 0.55, y: yc - r * 0.5, w: r * 1.1, h: r, fill: { color: C.navy }, line: { type: 'none' } });
}
function press(s, pres, x, y, w = 1.3, h = 0.5) {
  s.addShape(pres.shapes.RECTANGLE, { x, y: y + h - 0.08, w, h: 0.08, fill: { color: '3E4F5C' }, line: { type: 'none' } });
  s.addShape(pres.shapes.RECTANGLE, { x, y, w: 0.12, h: h - 0.08, fill: { color: '3E4F5C' }, line: { type: 'none' } });
  s.addShape(pres.shapes.RECTANGLE, { x: x + w - 0.12, y, w: 0.12, h: h - 0.08, fill: { color: '3E4F5C' }, line: { type: 'none' } });
  for (let i = 0; i < 8; i++) s.addShape(pres.shapes.RECTANGLE, { x: x + 0.2 + i * (w - 0.4) / 8, y: y + 0.06, w: (w - 0.4) / 8 - 0.03, h: h - 0.18, fill: { color: C.steelD }, line: { type: 'none' } });
  T(s, 'Filtro prensa', { x: x - 0.2, y: y + h + 0.02, w: w + 0.4, h: 0.22, fontSize: 10.5, bold: true, color: C.navy, align: 'center' });
}
function legend(s, pres, x, y, extra) {
  pipe(s, pres, [[x, y + 0.13], [x + 0.5, y + 0.13]], {});
  T(s, 'Tubulação existente', { x: x + 0.6, y, w: 1.6, h: 0.26, fontSize: 10.5, color: C.text, valign: 'middle' });
  pipe(s, pres, [[x + 2.2, y + 0.13], [x + 2.7, y + 0.13]], { dash: true });
  T(s, 'Tubulação a fabricar', { x: x + 2.8, y, w: 1.7, h: 0.26, fontSize: 10.5, color: C.text, valign: 'middle' });
  if (extra) { s.addShape(pres.shapes.RECTANGLE, { x: x + 4.55, y: y + 0.03, w: 0.2, h: 0.2, fill: { color: C.yel }, line: { color: 'B88A00', width: 0.75 } }); T(s, 'Elutriado', { x: x + 4.85, y, w: 1, h: 0.26, fontSize: 10.5, color: C.text, valign: 'middle' }); }
}

// opções de gráfico (objeto novo a cada chamada)
function chartBase(o = {}) {
  return Object.assign({
    catAxisLabelColor: C.mut, valAxisLabelColor: C.mut, catAxisLabelFontFace: FONT, valAxisLabelFontFace: FONT, catAxisLabelFontSize: 10, valAxisLabelFontSize: 10,
    valGridLine: { color: 'E3E9EE', size: 0.75 }, catGridLine: { style: 'none' }, catAxisLineColor: 'B8C4CD', valAxisLineShow: false,
    dataLabelFontFace: FONT, dataLabelFontSize: 9, dataLabelColor: C.text, legendFontFace: FONT, legendFontSize: 10, legendColor: C.text,
    titleFontFace: FONT, titleFontSize: 12, titleColor: C.navy,
  }, o);
}

module.exports = { C, FONT, THEME, sh, icon, masters, T, R, pipe, tag, box, ds, tank, thick, cyclones, pump, press, legend, chartBase, IMG };
