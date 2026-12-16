/* ============================================================
   Filtro prensa MATEC — rota de limpeza e troca geral de tecidos
   renderAt(t) desenha o quadro do instante t (segundos)
   Tempos amarrados à narração (tempos.js, gerado por tools/tempos.py)
   ============================================================ */
import * as THREE from 'three';
import {
  scene, camera, renderer, rnd, NP, PT, PP, YC, PS, XH, X0, XF0, STROKE, BELT, DECK,
  PLATES, CLOTH, EARS, OUTS, TAPS, OUTY, OUTZ, TROUGH, WATERLINE, FOLLOW, ROD, CYL, CAKES, DRIPS, SPRAY, FEEDP, FEEDPATH, AGIT,
  STACKS, LANCE, A, MAINT, beltMat, texBelt, logoReady, proj
} from './cena.js';
import { N, D, TOTAL } from './tempos.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const eo = (x) => 1 - Math.pow(1 - x, 3);
const win = (t, a, b, f = .5) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));
const frac = (x) => x - Math.floor(x);
const lerp = (a, b, u) => a + (b - a) * u;
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const E = (k) => N[k] + D[k];
const br = (v, d = 1) => v.toFixed(d).replace('.', ',');

/* ============================================================
   ciclos do filtro (c0 fecha → c1 fechado/alimenta → c2 abre → c3 descarrega → c4)
   ============================================================ */
const CY = [];
const cyc = (c0, c1, c2, c3, c4) => CY.push({ c0, c1, c2, c3, c4 });
cyc(-20, -19, 22.2, 23.4, 27.4);                                   // abertura: filtro produzindo
cyc(N.c1 + 2.4, N.c1 + 5.6, N.c3 + 2.2, N.c3 + 3.4, N.c3 + 7.8);   // ciclo explicado
cyc(N.c4 + 0.6, N.c4 + 2.8, N.p3 - 0.4, N.p3 + 0.6, N.p3 + 4.4);   // tecidos velhos (lento)
cyc(N.p3 + 5.2, N.p3 + 6.8, N.a1 - 0.6, N.a1 + 0.3, N.a1 + 2.0);   // até a rota de limpeza
const RT = [N.a1 + 2.2, N.a1 + 6.4];                                // passagem da limpeza
cyc(N.a2 - 0.2, N.a2 + 1.8, N.m1 - 2.4, N.m1 - 1.4, N.m1 + 1.4);   // depois da limpeza
// manutenção: retirada, lavagem, tecido novo e retorno
const MT = { out0: N.m1 + 2.0, out1: N.m1 + 7.0, w0: N.m2 + 1.0, w1: E('m2') + 0.2, w2: N.m3 + 0.2, w3: N.m3 + 3.2, back0: N.m3 + 3.8, back1: N.m3 + 7.8 };
cyc(N.m3 + 8.2, N.m3 + 9.8, N.m4 + 2.2, N.m4 + 3.0, N.m4 + 6.6);   // primeiras tortas após a troca
{ let t0 = N.m4 + 8.0; while (t0 < N.r1 - 6) { cyc(t0, t0 + 1.3, t0 + 4.6, t0 + 5.2, t0 + 7.4); t0 += 8.2; } }   // ritmo maior
cyc(N.r1 - 1.0, N.r1 + 0.6, 1e9, 1e9 + 1, 1e9 + 2);
function cycAt(t) { let c = CY[0]; for (const k of CY) if (t >= k.c0) c = k; return c; }
// estado: fol = abertura da cabeceira móvel; m(i) = fração deslocada da placa i; feed = alimentação
function fstate(t) {
  const c = cycAt(t);
  if (t < c.c1) { const u = ease(seg(t, c.c0, c.c1)); return { c, ph: 0, fol: STROKE * (1 - u), mv: 1, feed: 0 }; }
  if (t < c.c2) return { c, ph: 1, fol: 0, mv: 0, feed: 1, fu: seg(t, c.c1, c.c2) };
  if (t < c.c3) return { c, ph: 2, fol: STROKE * ease(seg(t, c.c2, c.c3)), mv: 0, feed: 0 };
  if (t < c.c4) return { c, ph: 3, fol: STROKE, mv: -1, feed: 0 };
  return { c, ph: 4, fol: STROKE, mv: 1, feed: 0 };
}
const relT = (c, i) => c.c3 + (NP - 1 - i) / NP * (c.c4 - c.c3);      // instante em que a placa i se desloca (a torta i cai)
function plateMove(st, i, t) {
  if (st.mv === 1) return 1; if (st.mv === 0) return 0;
  const a = relT(st.c, i), d = (st.c.c4 - st.c.c3) / NP * 3.2; return ease(seg(t, a, a + d));
}

/* ---- sujeira do tecido por placa (0 = novo, 1 = velho/entupido) ---- */
const routeX = (t) => lerp(X0 - 0.3, X0 + (NP - 1) * PP + 0.3, seg(t, RT[0], RT[1])) + STROKE;
const wash = (i) => MT.w0 + (i < 40 ? i / 40 * (MT.w1 - MT.w0) : (MT.w2 + (i - 40) / 60 * (MT.w3 - MT.w2) - MT.w0)) + 0.35;  // instante em que a placa i passa pela lavagem
function washT(i) { return i < 40 ? MT.w0 + i / 40 * (MT.w1 - MT.w0 - 0.8) : MT.w2 + (i - 40) / 60 * (MT.w3 - MT.w2 - 0.8); }
function dirt(i, t) {
  if (t < N.p2 - 0.4) return 0.06;
  if (t < RT[0]) return lerp(0.06, 1, ease(seg(t, N.p2 - 0.4, N.p2 + 1.2)));
  const xi = X0 + i * PP + STROKE;
  let d = routeX(t) > xi ? 0.55 : 1;
  if (t > washT(i) + 0.45) d = 0;
  return d;
}

/* ---- manutenção: trajetória de cada placa ---- */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _d = new THREE.Vector3();
function bez(p0, p1, p2, p3, u, o) { const v = 1 - u; return o.set(0, 0, 0).addScaledVector(p0, v * v * v).addScaledVector(p1, 3 * v * v * u).addScaledVector(p2, 3 * v * u * u).addScaledVector(p3, u * u * u); }
const stackPos = (S, i, o) => { const s = Math.floor(i / 25), q = i % 25; return o.set(S[s][0], 0.12 + PT / 2 + q * PT, S[s][1]); };
const filterPos = (i, o) => o.set(X0 + i * PP + STROKE, YC, 0);
const WASHP = new THREE.Vector3(STACKS.wash[0], 1.32, STACKS.wash[1] - 0.25);
// devolve [pos, ângulo (0 = em pé, 1 = deitada)] ou null se a placa está no filtro
function maintPose(i, t, o) {
  if (t < MT.out0 || t > MT.back1 + 0.01) return null;
  const tOut = MT.out0 + i / NP * (MT.out1 - MT.out0 - 1.0);
  const tW = washT(i), tBack = MT.back0 + i / NP * (MT.back1 - MT.back0 - 1.0);
  const arc = (P, Q, u, h) => { _c.set(P.x, Math.max(P.y, Q.y) + h, P.z); _d.set(Q.x, Math.max(P.y, Q.y) + h, Q.z); return bez(P, _c, _d, Q, ease(u), o); };
  if (t < tOut) return null;
  if (t < tOut + 1.0) { filterPos(i, _a); stackPos(STACKS.out, i, _b); arc(_a, _b, seg(t, tOut, tOut + 1.0), 1.6); return ease(seg(t, tOut + 0.3, tOut + 1.0)); }
  if (t < tW) { stackPos(STACKS.out, i, o); return 1; }
  if (t < tW + 0.4) { stackPos(STACKS.out, i, _a); arc(_a, WASHP, seg(t, tW, tW + 0.4), 0.8); return 1 - ease(seg(t, tW, tW + 0.4)); }
  if (t < tW + 0.55) { o.copy(WASHP); return 0; }
  if (t < tW + 1.0) { stackPos(STACKS.neu, i, _b); arc(WASHP, _b, seg(t, tW + 0.55, tW + 1.0), 0.8); return ease(seg(t, tW + 0.55, tW + 1.0)); }
  if (t < tBack) { stackPos(STACKS.neu, i, o); return 1; }
  if (t < tBack + 1.0) { stackPos(STACKS.neu, i, _a); filterPos(i, _b); arc(_a, _b, seg(t, tBack, tBack + 1.0), 1.6); return 1 - ease(seg(t, tBack, tBack + 0.7)); }
  return null;
}
const plateCountNew = (t) => { let n = 0; for (let i = 0; i < NP; i++) if (t > washT(i) + 0.45) n++; return n; };

/* ============================================================
   câmera
   ============================================================ */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SH = {
  HERO: [V(15, 10.5, 21), V(-1.5, 4.2, 0)],
  HERO2: [V(10, 9, 23), V(-2.5, 4.4, 0)],
  FEED: [V(-3.5, 7.8, 13.5), V(-9.5, 3.6, -1.0)],
  PACK: [V(5.2, 7.6, 8.6), V(0.6, 5.3, 0)],
  PACK2: [V(3.6, 7.2, 9.6), V(0.2, 5.2, 0)],
  DRIP: [V(3.2, 6.2, 5.8), V(0.8, 4.9, 1.0)],
  OPEN: [V(10.5, 8.2, 11), V(5.2, 4.2, 0)],
  BELT: [V(12, 4.2, 9.5), V(6.5, 2.0, 0)],
  TOP: [V(4, 11.5, 10.5), V(2.6, 5.6, 0)],
  MAINT: [V(5, 10.5, 25), V(1.6, 2.8, 4.5)],
  WASH: [V(-3.5, 7.5, 20), V(0.8, 1.6, 6.8)],
  WIDE: [V(8, 13, 32), V(1.5, 4, 1)],
};
const KEYS = [
  [0, 'HERO2'], [N.u1, 'HERO2'], [N.u2 + 2, 'HERO'], [N.c1 + 1.0, 'HERO'], [N.c1 + 4.0, 'PACK'], [N.c2 - 0.4, 'PACK'], [N.c2 + 1.0, 'FEED'], [N.c2 + 3.6, 'FEED'], [N.c2 + 5.2, 'DRIP'],
  [N.c3 + 1.6, 'DRIP'], [N.c3 + 3.0, 'OPEN'], [E('c3') + 0.4, 'OPEN'], [N.c4 + 1.6, 'HERO'], [N.p1 - 0.4, 'HERO'], [N.p2 + 1.0, 'PACK2'], [N.p3 - 0.6, 'DRIP'], [N.p3 + 1.0, 'OPEN'], [N.a1 + 1.4, 'OPEN'],
  [N.a1 + 2.6, 'TOP'], [N.a2 + 0.4, 'TOP'], [N.a2 + 2.6, 'HERO'], [N.m1 - 0.2, 'HERO'], [N.m1 + 2.0, 'MAINT'], [N.m2 + 0.6, 'MAINT'], [N.m2 + 2.6, 'WASH'], [E('m2'), 'WASH'], [N.m3 + 1.0, 'MAINT'],
  [N.m3 + 8.6, 'MAINT'], [N.m4 + 1.0, 'OPEN'], [N.m4 + 6.0, 'BELT'], [E('m4'), 'BELT'], [N.g1 + 1.6, 'HERO'], [N.g3, 'HERO2'], [N.r1, 'WIDE'], [TOTAL, 'WIDE'],
];
const _pos = new THREE.Vector3(), _tg = new THREE.Vector3();
function cam(t) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++;
  const [ta, a] = KEYS[i], [tb, b] = KEYS[i + 1], u = ease(seg(t, ta, tb));
  _pos.copy(SH[a][0]).lerp(SH[b][0], u); _tg.copy(SH[a][1]).lerp(SH[b][1], u);
  _pos.x += Math.sin(t * 0.19) * 0.22; _pos.y += Math.sin(t * 0.15 + 1) * 0.1;
  camera.position.copy(_pos); camera.lookAt(_tg); camera.updateMatrixWorld();
}

/* ============================================================
   HUD (SVG)
   ============================================================ */
const ov = document.getElementById('ov'), NS = 'http://www.w3.org/2000/svg';
const H = { azul: '#00335A', amarelo: '#FFC000', claro: '#59C6F2', cinza: '#61889B', linha: '#C9D5DE', texto: '#3C4F5D', verde: '#1E9E5A', vermelho: '#D42A2F', ambar: '#E07800', minerio: '#6e3f2e', fundo: '#F2F6F9' };
function el(tag, a, p) { const e = document.createElementNS(NS, tag); if (a) for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function tx(p, x, y, s, a) { const e = el('text', Object.assign({ x, y }, a), p); e.textContent = s; return e; }
const op = (e, v) => e.setAttribute('opacity', f1(clamp(v)));
const tr = (e, x, y, s) => e.setAttribute('transform', `translate(${f1(x)},${f1(y)})` + (s ? ` scale(${s})` : ''));
ov.innerHTML = '';
const defs = el('defs', null, ov);
defs.innerHTML = `<filter id="sh" x="-10%" y="-20%" width="120%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#002643" flood-opacity=".22"/></filter>
<filter id="sh2" x="-10%" y="-30%" width="120%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#002643" flood-opacity=".3"/></filter>
<linearGradient id="gVig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00335A" stop-opacity=".0"/><stop offset="1" stop-color="#00335A" stop-opacity=".35"/></linearGradient>
<pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#E6EEF5"/><rect width="4" height="10" fill="#9FC3DD"/></pattern>`;
const gTags = el('g', null, ov), gPan = el('g', null, ov), gHud = el('g', null, ov);
const FIT = [];
function panel(x, y, w, h, title, sub) {
  const g = el('g', { opacity: 0 }, gPan);
  el('rect', { x, y, width: w, height: h, rx: 16, fill: '#FFFFFF', filter: 'url(#sh)' }, g);
  if (title) tx(g, x + 32, y + 52, title, { 'font-size': 28, 'font-weight': 800, fill: H.azul });
  if (sub) tx(g, x + 32, y + 84, sub, { 'font-size': 19, fill: H.cinza });
  return g;
}
function pill(p, x, y, s, bg, fg, fs = 20, anchor = 'start') {
  const g = el('g', null, p); const r = el('rect', { x: 0, y: -fs - 8, height: fs + 24, rx: (fs + 24) / 2, fill: bg }, g);
  const tt = tx(g, 20, 4, s, { 'font-size': fs, 'font-weight': 700, fill: fg }); g._fit = () => { const w = tt.getComputedTextLength() + 40; r.setAttribute('width', f1(w)); tr(g, anchor === 'middle' ? x - w / 2 : x, y); }; FIT.push(g._fit); tr(g, x, y); g._t = tt; g._r = r; return g;
}
const PX = 1060, PW = 800;   // coluna dos painéis
const slideIn = (g, o) => { op(g, o); tr(g, (1 - eo(o)) * 40, 0); };
const reveal = (g, t, a, d = 0.4) => { const u = seg(t, a, a + d); op(g, u); tr(g, 0, (1 - eo(u)) * 16); };

/* ---- 1. ultrafinos: a água presa entre as partículas ---- */
const gUlt = panel(PX, 200, PW, 610, 'Por que os ultrafinos?', 'vista ampliada (ilustrativa)');
const ULT = [];
[[PX + 40, 'Partículas maiores', 9, 26, 'água escoa pelos vazios'], [PX + 420, 'Ultrafinos', 26, 8, 'água presa entre as partículas']].forEach(([x0, lab, n, r, cap], k) => {
  const g = el('g', null, gUlt); ULT.push(g);
  const cp = el('clipPath', { id: 'ucl' + k }, defs); el('rect', { x: x0, y: 360, width: 340, height: 300, rx: 12 }, cp);
  const gg = el('g', { 'clip-path': `url(#ucl${k})` }, g);
  el('rect', { x: x0, y: 360, width: 340, height: 300, fill: k ? '#BFE3F6' : '#EAF5FB' }, gg);
  const cols = Math.round(340 / (r * 2.25)), rows = Math.round(300 / (r * 2.1));
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const cx = x0 + r * 1.2 + i * r * 2.25 + (j % 2 ? r * 0.6 : 0) + (rnd(i * 13 + j * 7 + k) - .5) * r * .5, cy = 360 + r * 1.2 + j * r * 2.1 + (rnd(i * 3 + j * 11 + k) - .5) * r * .4;
    if (k) el('circle', { cx: f1(cx), cy: f1(cy), r: f1(r * 1.45), fill: '#59C6F2', opacity: .45 }, gg);
    el('circle', { cx: f1(cx), cy: f1(cy), r: f1(r * (0.85 + rnd(i + j * 9) * .25)), fill: ['#7a4a37', '#6a3e2e', '#875643'][Math.floor(rnd(i * 5 + j) * 3)] }, gg);
  }
  if (!k) for (let a = 0; a < 3; a++) el('path', { d: `M${x0 + 80 + a * 90},395 l0,220 m-10,-14 l10,14 l10,-14`, stroke: '#2a8fd0', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .85 }, gg);
  el('rect', { x: x0, y: 360, width: 340, height: 300, rx: 12, fill: 'none', stroke: H.linha, 'stroke-width': 2 }, g);
  tx(g, x0, 340, lab, { 'font-size': 24, 'font-weight': 800, fill: H.azul });
  tx(g, x0 + 170, 700, cap, { 'font-size': 20, fill: H.texto, 'text-anchor': 'middle' });
});
const ultPill = pill(gUlt, PX + PW / 2, 772, 'Mais difíceis de desaguar', H.ambar, '#fff', 21, 'middle');

/* ---- 2. ciclo do filtro prensa ---- */
const CCX = PX + 400, CCY = 610, CR = 150;
const gCyc = panel(PX, 250, PW, 640, 'O ciclo do filtro prensa', 'operação em bateladas');
const CYS = [['Fechamento', 'o cilindro aperta as placas'], ['Alimentação', 'polpa sob pressão'], ['Filtração', 'a água sai pelos tecidos'], ['Descarga', 'as tortas caem']];
el('circle', { cx: CCX, cy: CCY, r: CR, fill: 'none', stroke: H.linha, 'stroke-width': 14 }, gCyc);
const cycArc = el('circle', { cx: CCX, cy: CCY, r: CR, fill: 'none', stroke: H.amarelo, 'stroke-width': 14, 'stroke-linecap': 'round', transform: `rotate(-90 ${CCX} ${CCY})`, 'stroke-dasharray': `0 ${f1(2 * Math.PI * CR)}` }, gCyc);
const CYN = CYS.map(([a, b], i) => {
  const ang = -Math.PI / 2 + i * Math.PI / 2, x = CCX + Math.cos(ang) * CR, y = CCY + Math.sin(ang) * CR, g = el('g', null, gCyc);
  const c = el('circle', { cx: f1(x), cy: f1(y), r: 34, fill: '#fff', stroke: H.azul, 'stroke-width': 4 }, g);
  const n = tx(g, x, y + 10, String(i + 1), { 'font-size': 28, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
  const lx = i === 1 ? x + 50 : (i === 3 ? x - 50 : x), ly = i === 0 ? y - 76 : (i === 2 ? y + 68 : y - 6), an = i === 1 ? 'start' : (i === 3 ? 'end' : 'middle');
  const l1 = tx(g, lx, ly, a, { 'font-size': 23, 'font-weight': 800, fill: H.azul, 'text-anchor': an });
  tx(g, lx, ly + 26, b, { 'font-size': 17, fill: H.texto, 'text-anchor': an });
  return { c, n };
});
const cycMid = el('g', null, gCyc);
tx(cycMid, CCX, CCY - 10, '1 ciclo', { 'font-size': 40, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
tx(cycMid, CCX, CCY + 36, '= 1 batelada', { 'font-size': 30, 'font-weight': 700, fill: H.ambar, 'text-anchor': 'middle' });
// mostra o passo ativo conforme o estado do filtro em 3D
function cycStep(st, t) {
  if (st.ph === 0) return [0, seg(t, st.c.c0, st.c.c1)];
  if (st.ph === 1) return st.fu < 0.35 ? [1, st.fu / 0.35] : [2, (st.fu - 0.35) / 0.65];
  return [3, st.ph === 2 ? 0.3 * seg(t, st.c.c2, st.c.c3) : (st.ph === 3 ? 0.3 + 0.7 * seg(t, st.c.c3, st.c.c4) : 1)];
}

/* ---- 3. tecido limpo × tecido entupido ---- */
const gClo = panel(PX, 190, PW, 620, 'O tecido decide quanta água passa', 'trama do tecido, vista ampliada (ilustrativa)');
const CLO = [];
[[PX + 40, 'Tecido limpo', false], [PX + 420, 'Tecido velho, sem limpeza', true]].forEach(([x0, lab, sujo], k) => {
  const g = el('g', null, gClo); CLO.push(g);
  el('rect', { x: x0, y: 360, width: 340, height: 280, rx: 12, fill: '#F3F5F6' }, g);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
    const x = x0 + 22 + i * 35, y = 380 + j * 36, clog = sujo && rnd(i * 7 + j * 3) < 0.78;
    el('rect', { x, y, width: 24, height: 24, rx: 4, fill: clog ? '#6b3d2c' : '#ffffff', stroke: '#b9c3ca', 'stroke-width': 2 }, g);
  }
  const arr = el('g', null, g);
  const nA = sujo ? 1 : 5; for (let a = 0; a < nA; a++) el('path', { d: `M${x0 + (sujo ? 170 : 50 + a * 60)},372 l0,256 m-10,-14 l10,14 l10,-14`, stroke: '#2a8fd0', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, arr);
  CLO.push(arr);
  tx(g, x0, 318, lab, { 'font-size': 23, 'font-weight': 800, fill: sujo ? H.vermelho : H.verde });
  tx(g, x0 + 170, 690, sujo ? 'poros entupidos: a água passa pouco' : 'poros abertos: a água passa', { 'font-size': 19, fill: H.texto, 'text-anchor': 'middle' });
});
const cloPill = pill(gClo, PX + PW / 2, 768, 'Tecido limpo: torta mais seca e ciclo mais rápido', H.azul, '#fff', 21, 'middle');

/* ---- 4. projeto × como chegou ---- */
const gSpec = panel(PX, 270, PW, 600, 'Umidade da torta', 'projeto × como o filtro chegou');
const SX0 = PX + 60, SX1 = PX + PW - 60, SY = 520, sxu = (v) => SX0 + (v - 13) / (19 - 13) * (SX1 - SX0);
el('rect', { x: SX0, y: SY - 14, width: SX1 - SX0, height: 28, rx: 14, fill: '#E6EEF5' }, gSpec);
el('rect', { x: SX0, y: SY - 14, width: sxu(15) - SX0, height: 28, rx: 14, fill: H.verde, opacity: .85 }, gSpec);
const specRed = el('rect', { x: sxu(17), y: SY - 14, width: SX1 - sxu(17), height: 28, rx: 14, fill: H.vermelho, opacity: 0 }, gSpec);
for (let v = 13; v <= 19; v++) { el('line', { x1: sxu(v), x2: sxu(v), y1: SY + 20, y2: SY + 30, stroke: H.cinza, 'stroke-width': 2 }, gSpec); tx(gSpec, sxu(v), SY + 56, v + '%', { 'font-size': 19, fill: H.cinza, 'text-anchor': 'middle' }); }
const specA = el('g', null, gSpec); el('path', { d: `M${sxu(15)},${SY - 22} l-12,-18 h24 Z`, fill: H.verde }, specA);
tx(specA, sxu(15), SY - 52, 'Projeto: 15% ou menos', { 'font-size': 24, 'font-weight': 800, fill: H.verde, 'text-anchor': 'middle' });
const specB = el('g', null, gSpec); el('path', { d: `M${sxu(17)},${SY + 66} l-12,18 h24 Z`, fill: H.vermelho }, specB);
tx(specB, sxu(17.3), SY + 120, 'Como chegou: sempre acima de 17%', { 'font-size': 24, 'font-weight': 800, fill: H.vermelho, 'text-anchor': 'middle' });
const SPECR = ['Muito tempo sem parada de manutenção preventiva', 'Tecidos velhos', 'Sem constância de limpeza'].map((s, i) => {
  const g = el('g', { opacity: 0 }, gSpec), x = PX + 40, y = 680 + i * 60;
  el('rect', { x, y, width: 720, height: 48, rx: 24, fill: '#FBE9E9' }, g);
  el('circle', { cx: x + 25, cy: y + 25, r: 15, fill: H.vermelho }, g); tx(g, x + 25, y + 32, '!', { 'font-size': 20, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
  tx(g, x + 52, y + 33, s, { 'font-size': 21, 'font-weight': 700, fill: H.azul }); return g;
});

/* ---- 5. rota de limpeza semanal ---- */
const gCal = panel(PX, 250, PW, 540, 'Rota de limpeza', 'criada para o filtro: uma vez por semana');
const DIAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
DIAS.forEach((d, i) => tx(gCal, PX + 130 + i * 86, 350, d, { 'font-size': 20, 'font-weight': 700, fill: H.cinza, 'text-anchor': 'middle' }));
const CALW = [];
for (let w = 0; w < 4; w++) {
  tx(gCal, PX + 40, 408 + w * 80, `Sem. ${w + 1}`, { 'font-size': 18, fill: H.cinza });
  for (let i = 0; i < 7; i++) {
    const x = PX + 96 + i * 86, y = 374 + w * 80, on = i === 2;
    const g = el('g', null, gCal);
    el('rect', { x, y, width: 68, height: 58, rx: 10, fill: on ? H.azul : '#F2F6F9', stroke: on ? H.amarelo : H.linha, 'stroke-width': on ? 3 : 1.5 }, g);
    if (on) { const s = el('g', { opacity: 0 }, g); CALW.push(s); el('path', { d: `M${x + 22},${y + 18} l8,-6 h10 v12 h-10 Z`, fill: '#fff' }, s); for (let k = 0; k < 4; k++) el('circle', { cx: x + 40 + k * 2, cy: y + 30 + k * 5, r: 3, fill: H.claro }, s); el('circle', { cx: x + 34, cy: y + 38, r: 3, fill: H.claro }, s); el('circle', { cx: x + 46, cy: y + 44, r: 3, fill: H.claro }, s); }
  }
}
const calPill = pill(gCal, PX + PW / 2, 738, 'Antes: não existia rotina de limpeza', H.ambar, '#fff', 21, 'middle');

/* ---- 6. resultado da rota de limpeza ---- */
const gR1 = panel(PX, 280, PW, 440, 'Umidade com a rota de limpeza', 'valores informados pela equipe de operação');
const r1a = el('g', null, gR1), r1b = el('g', null, gR1), r1c = el('g', null, gR1);
el('rect', { x: PX + 40, y: 400, width: 300, height: 190, rx: 16, fill: '#FBE9E9' }, r1a);
tx(r1a, PX + 190, 445, 'Antes', { 'font-size': 22, 'font-weight': 700, fill: H.vermelho, 'text-anchor': 'middle' });
tx(r1a, PX + 190, 520, '17,5 a 17,6%', { 'font-size': 44, 'font-weight': 800, fill: H.vermelho, 'text-anchor': 'middle' });
tx(r1a, PX + 190, 565, 'tecidos sem limpeza', { 'font-size': 19, fill: H.texto, 'text-anchor': 'middle' });
el('path', { d: `M${PX + 360},495 h60 m-18,-18 l18,18 l-18,18`, stroke: H.azul, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, r1b);
el('rect', { x: PX + 440, y: 400, width: 320, height: 190, rx: 16, fill: '#E6F4EC' }, r1c);
tx(r1c, PX + 600, 445, 'Com a rota de limpeza', { 'font-size': 22, 'font-weight': 700, fill: H.verde, 'text-anchor': 'middle' });
tx(r1c, PX + 600, 520, '16,0 a 16,5%', { 'font-size': 44, 'font-weight': 800, fill: H.verde, 'text-anchor': 'middle' });
tx(r1c, PX + 600, 565, 'limpeza uma vez por semana', { 'font-size': 19, fill: H.texto, 'text-anchor': 'middle' });
const r1p = pill(gR1, PX + PW / 2, 668, 'Cerca de 1 ponto percentual a menos', H.azul, '#fff', 21, 'middle');

/* ---- 7. MES: umidade média mensal ---- */
const MES = [['Jan', 17.16], ['Fev', 17.23], ['Mar', 17.64], ['Abr', 17.28], ['Mai', 17.51], ['Jun', 16.90], ['Jul', 16.63], ['Ago', 16.93], ['Set', 16.17], ['Out', 15.80], ['Nov', 16.38]];
const gMes = panel(PX, 230, PW, 640, 'Umidade média mensal · 2026', 'MES Samarco · PF Elutriação · H2O (%) · média aritmética');
const MX0 = PX + 70, MX1 = PX + PW - 30, MY0 = 780, MY1 = 450, myv = (v) => MY0 - (v - 14) / (18.5 - 14) * (MY0 - MY1), bw = (MX1 - MX0) / MES.length;
for (let v = 14; v <= 18; v++) { el('line', { x1: MX0, x2: MX1, y1: f1(myv(v)), y2: f1(myv(v)), stroke: '#E3E9EE', 'stroke-width': 1.5 }, gMes); tx(gMes, MX0 - 12, myv(v) + 6, v + '%', { 'font-size': 17, fill: H.cinza, 'text-anchor': 'end' }); }
const MESB = MES.map(([m, v], i) => {
  const g = el('g', null, gMes), x = MX0 + i * bw + bw * 0.16, w = bw * 0.68;
  const r = el('rect', { x: f1(x), width: f1(w), rx: 5, fill: v >= 17 ? '#D97B7B' : '#4E9BD1' }, g);
  const l = tx(g, x + w / 2, 0, br(v, 2), { 'font-size': 16, 'font-weight': 700, fill: H.azul, 'text-anchor': 'middle' });
  tx(gMes, x + w / 2, MY0 + 28, m, { 'font-size': 17, fill: H.cinza, 'text-anchor': 'middle' });
  return { r, l, v, x, w, g };
});
const mesLine = el('g', null, gMes);
el('line', { x1: MX0, x2: MX1, y1: f1(myv(17)), y2: f1(myv(17)), stroke: H.vermelho, 'stroke-width': 3, 'stroke-dasharray': '10 7' }, mesLine);
tx(mesLine, MX1, myv(17) - 10, '17%', { 'font-size': 19, 'font-weight': 800, fill: H.vermelho, 'text-anchor': 'end' });
const mesA = el('g', null, gMes), mesB = el('g', null, gMes);
const bx = (i) => MX0 + i * bw;
el('path', { d: `M${f1(bx(0) + 8)},${MY1 - 4} v-14 h${f1(bw * 5 - 16)} v14`, stroke: H.vermelho, 'stroke-width': 3, fill: 'none' }, mesA);
tx(mesA, bx(0) + bw * 2.5, MY1 - 28, 'Jan–Mai: acima de 17%', { 'font-size': 19, 'font-weight': 800, fill: H.vermelho, 'text-anchor': 'middle' });
el('path', { d: `M${f1(bx(5) + 8)},${MY1 - 4} v-14 h${f1(bw * 6 - 16)} v14`, stroke: H.verde, 'stroke-width': 3, fill: 'none' }, mesB);
tx(mesB, bx(5) + bw * 3, MY1 - 28, 'Jun–Nov: abaixo de 17%', { 'font-size': 19, 'font-weight': 800, fill: H.verde, 'text-anchor': 'middle' });

/* ---- 8. a parada: linha do tempo (PU 01/12 e 06/12) ---- */
const gStop = panel(PX, 230, PW, 640, 'Parada para troca geral', 'Filtro prensa MATEC · 100 placas');
const TL = [['30/11', 'Parada e retirada', 'das placas'], ['01/12', '60 placas lavadas', '40 com tecido novo'], ['02/12', '100 placas', 'com tecido novo'], ['Concluído', 'Montagem e testes,', 'comissionamento']];
const TLX = (i) => PX + 110 + i * 193;
el('line', { x1: TLX(0), x2: TLX(3), y1: 380, y2: 380, stroke: H.linha, 'stroke-width': 6 }, gStop);
const tlBar = el('line', { x1: TLX(0), x2: TLX(0), y1: 380, y2: 380, stroke: H.azul, 'stroke-width': 6 }, gStop);
const TLN = TL.map(([d, a, b], i) => {
  const g = el('g', { opacity: .35 }, gStop), x = TLX(i);
  const c = el('circle', { cx: x, cy: 380, r: 16, fill: i === 3 ? H.amarelo : H.azul, stroke: '#fff', 'stroke-width': 4 }, g);
  tx(g, x, 345, d, { 'font-size': 22, 'font-weight': 800, fill: i === 3 ? H.ambar : H.azul, 'text-anchor': 'middle' });
  tx(g, x, 428, a, { 'font-size': 17, 'font-weight': 700, fill: H.texto, 'text-anchor': 'middle' }); tx(g, x, 452, b, { 'font-size': 17, fill: H.texto, 'text-anchor': 'middle' });
  return g;
});
const BARS = [['Placas lavadas', H.azul], ['Placas com tecido novo', H.amarelo]].map(([s, c], i) => {
  const y = 530 + i * 110, g = el('g', null, gStop);
  tx(g, PX + 40, y, s, { 'font-size': 22, 'font-weight': 700, fill: H.azul });
  el('rect', { x: PX + 40, y: y + 18, width: 540, height: 34, rx: 17, fill: '#E6EEF5' }, g);
  const r = el('rect', { x: PX + 40, y: y + 18, width: 0, height: 34, rx: 17, fill: c }, g);
  const n = tx(g, PX + 760, y + 46, '0 de 100', { 'font-size': 26, 'font-weight': 800, fill: H.azul, 'text-anchor': 'end' });
  return { r, n };
});
const stopOk = el('g', { opacity: 0 }, gStop);
el('rect', { x: PX + 40, y: 770, width: 720, height: 64, rx: 32, fill: H.azul }, stopOk);
el('circle', { cx: PX + 76, cy: 802, r: 20, fill: H.amarelo }, stopOk); el('path', { d: `M${PX + 66},${802} l7,8 l14,-16`, stroke: H.azul, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, stopOk);
tx(stopOk, PX + 110, 811, 'Filtro testado, comissionado e liberado', { 'font-size': 24, 'font-weight': 700, fill: '#fff' });

/* ---- 9. umidade em três etapas ---- */
const gHum = panel(PX, 230, PW, 640, 'Umidade: antes e depois das ações', 'faixas informadas pela equipe de operação');
const HX0 = PX + 80, HX1 = PX + PW - 40, HY0 = 790, HY1 = 360, hyv = (v) => HY0 - (v - 13.5) / (18 - 13.5) * (HY0 - HY1);
for (let v = 14; v <= 18; v++) { el('line', { x1: HX0, x2: HX1, y1: f1(hyv(v)), y2: f1(hyv(v)), stroke: '#E3E9EE', 'stroke-width': 1.5 }, gHum); tx(gHum, HX0 - 12, hyv(v) + 6, v + '%', { 'font-size': 17, fill: H.cinza, 'text-anchor': 'end' }); }
const hProj = el('g', null, gHum);
el('line', { x1: HX0, x2: HX1, y1: f1(hyv(15)), y2: f1(hyv(15)), stroke: H.verde, 'stroke-width': 3, 'stroke-dasharray': '10 7' }, hProj);
tx(hProj, HX1, hyv(15) + 28, 'projeto: 15% ou menos', { 'font-size': 18, 'font-weight': 800, fill: H.verde, 'text-anchor': 'end' });
const HUM = [['Antes', 'sem limpeza', 17.5, 17.6, H.vermelho, '17,5 a 17,6%'], ['Rota de limpeza', 'semanal', 16.0, 16.5, H.ambar, '16,0 a 16,5%'], ['Troca geral', 'tecidos novos', 15.2, 15.6, H.verde, '15,2 a 15,6%']].map(([a, b, lo, hi, c, s], i) => {
  const g = el('g', null, gHum), cx = HX0 + 120 + i * 230;
  el('rect', { x: cx - 55, y: f1(hyv(hi) - 4), width: 110, height: f1(hyv(lo) - hyv(hi) + 8), rx: 10, fill: c }, g);
  tx(g, cx, hyv(hi) - 18, s, { 'font-size': 22, 'font-weight': 800, fill: c, 'text-anchor': 'middle' });
  tx(gHum, cx, HY0 + 30, a, { 'font-size': 20, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
  tx(gHum, cx, HY0 + 54, b, { 'font-size': 17, fill: H.cinza, 'text-anchor': 'middle' });
  return g;
});
const humPk = el('g', null, gHum);
{ const cx = HX0 + 120 + 2 * 230; el('line', { x1: cx, x2: cx, y1: f1(hyv(15.2)), y2: f1(hyv(14) - 8), stroke: H.verde, 'stroke-width': 3, 'stroke-dasharray': '5 5' }, humPk); el('circle', { cx, cy: f1(hyv(14)), r: 11, fill: '#fff', stroke: H.verde, 'stroke-width': 4 }, humPk); tx(humPk, cx + 20, hyv(14) + 7, 'chegando a 14%', { 'font-size': 19, 'font-weight': 800, fill: H.verde }); }

/* ---- 10. bateladas a cada 2 horas ---- */
const gBat = panel(PX, 230, PW, 640, 'Bateladas a cada 2 horas', 'valores informados pela equipe de operação');
const BX0 = PX + 230, BX1 = PX + PW - 40, bxm = (m) => BX0 + m / 120 * (BX1 - BX0);
[0, 30, 60, 90, 120].forEach(m => { el('line', { x1: f1(bxm(m)), x2: f1(bxm(m)), y1: 360, y2: 640, stroke: '#E3E9EE', 'stroke-width': 1.5 }, gBat); tx(gBat, bxm(m), 670, m ? `${m} min` : '0', { 'font-size': 17, fill: H.cinza, 'text-anchor': 'middle' }); });
const BROWS = [['Antes', 4, H.vermelho, 0], ['Agora', 7, H.verde, 6], ['Pico', 8, H.azul, 0]].map(([lab, n, c, solid], k) => {
  const y = 380 + k * 92, g = el('g', null, gBat);
  tx(g, PX + 40, y + 42, lab, { 'font-size': 24, 'font-weight': 800, fill: c });
  const cnt = tx(g, PX + 200, y + 44, '', { 'font-size': 30, 'font-weight': 800, fill: c, 'text-anchor': 'end' });
  const blocks = []; const wB = (BX1 - BX0) / n;
  for (let i = 0; i < n; i++) { const b = el('rect', { x: f1(BX0 + i * wB + 3), y, width: f1(wB - 6), height: 62, rx: 8, fill: solid && i >= solid ? 'url(#hatch)' : c, opacity: 0 }, g); blocks.push(b); }
  return { g, cnt, blocks, n };
});
const batNote = el('g', null, gBat);
tx(batNote, PX + 40, 730, 'Agora: de 6 a 7 bateladas a cada 2 horas, com pico de até 8', { 'font-size': 20, fill: H.texto });
const batPill = pill(gBat, PX + PW / 2, 800, 'De 4 para 6 a 7 bateladas: +50% a +75%', H.azul, '#fff', 22, 'middle');

/* ---- 11. produção diária de dezembro ---- */
const PROD = [438, 472, 477, 571, 437, 684, 1057, 781, 891, 1334, 1546, 1518, 1524, 1408];
const gProd = panel(PX, 230, PW, 640, 'Produção diária · dezembro/2026', 'Filtro prensa · toneladas métricas secas (TMS) por dia');
const QX0 = PX + 90, QX1 = PX + PW - 40, QY0 = 780, QY1 = 360, qyv = (v) => QY0 - v / 1800 * (QY0 - QY1), qbw = (QX1 - QX0) / PROD.length;
[0, 500, 1000, 1500].forEach(v => { el('line', { x1: QX0, x2: QX1, y1: f1(qyv(v)), y2: f1(qyv(v)), stroke: '#E3E9EE', 'stroke-width': 1.5 }, gProd); tx(gProd, QX0 - 12, qyv(v) + 6, v.toLocaleString('pt-BR'), { 'font-size': 17, fill: H.cinza, 'text-anchor': 'end' }); });
const PRB = PROD.map((v, i) => {
  const x = QX0 + i * qbw + qbw * 0.14, w = qbw * 0.72, g = el('g', null, gProd);
  const r = el('rect', { x: f1(x), width: f1(w), rx: 4, fill: v >= 1000 ? H.verde : '#4E9BD1' }, g);
  const l = tx(g, x + w / 2, 0, v.toLocaleString('pt-BR'), { 'font-size': 14, 'font-weight': 700, fill: H.azul, 'text-anchor': 'middle' });
  tx(gProd, x + w / 2, QY0 + 26, String(i + 1), { 'font-size': 16, fill: H.cinza, 'text-anchor': 'middle' });
  return { r, l, v, x, w };
});
const prodMeta = el('g', null, gProd);
el('line', { x1: QX0, x2: QX1, y1: f1(qyv(1000)), y2: f1(qyv(1000)), stroke: H.vermelho, 'stroke-width': 3 }, prodMeta);
tx(prodMeta, QX0 + 8, qyv(1000) - 10, 'meta: 1.000 t/dia', { 'font-size': 18, 'font-weight': 800, fill: H.vermelho });
const prodHi = el('g', null, gProd);
{ const x0 = QX0 + 9 * qbw + 2, x1 = QX0 + 14 * qbw - 2; el('rect', { x: f1(x0), y: f1(qyv(1700)), width: f1(x1 - x0), height: f1(qyv(0) - qyv(1700) + 6), rx: 10, fill: 'none', stroke: H.verde, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, prodHi); tx(prodHi, (x0 + x1) / 2, qyv(1700) - 12, 'Dias 10 a 14: acima de 1.300 t', { 'font-size': 19, 'font-weight': 800, fill: H.verde, 'text-anchor': 'middle' }); }
tx(gProd, PX + 32, 850, 'Dia do mês · acumulado até 14/12: 13.138 t', { 'font-size': 17, fill: H.cinza });

/* ---- 12. resumo dos ganhos ---- */
const gSum = el('g', { opacity: 0 }, gPan);
el('rect', { width: 1920, height: 1080, fill: 'url(#gVig)' }, gSum);
el('rect', { x: 160, y: 250, width: 1600, height: 600, rx: 20, fill: H.azul, filter: 'url(#sh)' }, gSum);
tx(gSum, 220, 330, 'O QUE AS AÇÕES TROUXERAM', { 'font-size': 22, 'font-weight': 800, fill: H.amarelo, 'letter-spacing': 3 });
tx(gSum, 220, 385, 'Rota de limpeza semanal + troca geral dos tecidos', { 'font-size': 38, 'font-weight': 800, fill: '#fff' });
const SUMC = [['Umidade', 'acima de 17%', '15,2 a 15,6%', 'chegando a 14%'], ['Bateladas a cada 2 h', '4', '6 a 7', 'pico de até 8'], ['Produção diária (dez/2026)', 'meta 1.000 t', '1.334 a 1.546 t', 'de 10 a 14/12']].map(([a, b, c, d], i) => {
  const g = el('g', { opacity: 0 }, gSum), x = 220 + i * 500, y = 440;
  el('rect', { x, y, width: 460, height: 340, rx: 16, fill: '#fff' }, g);
  tx(g, x + 30, y + 56, a, { 'font-size': 26, 'font-weight': 800, fill: H.azul });
  tx(g, x + 30, y + 110, i === 2 ? b : 'antes: ' + b, { 'font-size': 24, fill: H.cinza });
  tx(g, x + 30, y + 200, c, { 'font-size': 56, 'font-weight': 800, fill: H.verde });
  tx(g, x + 30, y + 250, d, { 'font-size': 22, 'font-weight': 700, fill: H.texto });
  el('rect', { x: x + 30, y: y + 280, width: 400, height: 6, rx: 3, fill: H.amarelo }, g);
  return g;
});

/* ---- etiquetas ancoradas no 3D ---- */
const TAGS = [
  { a: N.u2 + 1.6, b: E('u2') + 0.3, k: () => proj(A.head), dx: -60, dy: -120, t: 'Filtro prensa MATEC', bg: H.azul },
  { a: N.c1 + 1.0, b: N.c1 + 4.4, k: () => proj(A.plates), dx: -80, dy: -110, t: '100 placas', bg: H.azul },
  { a: N.c1 + 5.0, b: E('c1') + 0.3, k: () => proj(A.cloth), dx: 120, dy: 90, t: 'Tecido filtrante em cada placa', bg: H.cinza },
  { a: N.c1 + 6.4, b: E('c1') + 0.4, k: () => proj(A.cyl), dx: 60, dy: -110, t: 'Cilindro hidráulico', bg: H.ambar },
  { a: N.c2 + 1.4, b: N.c2 + 4.6, k: () => proj(A.pump), dx: 60, dy: 110, t: 'Bomba de alimentação', bg: H.azul },
  { a: N.c2 + 1.8, b: N.c2 + 4.6, k: () => proj(A.feed), dx: 60, dy: -80, t: 'Polpa sob pressão', bg: H.minerio },
  { a: N.c2 + 5.4, b: E('c2') + 1.0, k: () => proj(A.outs), dx: -80, dy: 110, t: 'Saídas de filtrado (água)', bg: '#2a8fd0' },
  { a: N.c3 + 4.2, b: E('c3') + 0.4, k: () => proj(A.gap), dx: 120, dy: -120, t: 'Placas se separam', bg: H.azul },
  { a: N.c3 + 5.4, b: E('c3') + 0.4, k: () => proj(A.belt), dx: 40, dy: 100, t: 'Tortas na correia', bg: H.minerio },
  { a: N.p2 + 1.6, b: E('p2') + 0.3, k: () => proj(A.cloth), dx: 120, dy: 90, t: 'Tecidos velhos', bg: H.vermelho },
  { a: N.p3 + 0.2, b: E('p3') + 0.3, k: () => proj(A.outs), dx: 80, dy: 110, t: 'Pouca água passando', bg: H.vermelho },
  { a: N.a1 + 2.6, b: N.a1 + 6.6, k: () => proj(new THREE.Vector3(routeX(N.a1 + 4.4), YC + 1.15, 1.2)), dx: 60, dy: -100, t: 'Limpeza dos tecidos', bg: '#2a8fd0' },
  { a: N.m1 + 2.6, b: E('m1') + 0.3, k: () => proj(A.out), dx: -40, dy: -150, t: 'Placas retiradas', bg: H.vermelho },
  { a: N.m2 + 2.8, b: E('m2'), k: () => proj(A.wash), dx: -60, dy: -150, t: 'Lavagem das placas', bg: '#2a8fd0' },
  { a: N.m2 + 3.6, b: E('m2'), k: () => proj(A.neu), dx: 40, dy: -150, t: 'Tecido novo', bg: H.verde },
  { a: N.m4 + 4.0, b: E('m4') - 0.4, k: () => proj(A.belt), dx: 40, dy: -150, t: 'Torta mais bem formada', bg: H.verde },
];
TAGS.forEach(tg => {
  tg.g = el('g', { opacity: 0 }, gTags);
  tg.ln = el('line', { stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.dot = el('circle', { r: 6, fill: H.amarelo, stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.box = el('g', null, tg.g);
  tg.rect = el('rect', { height: 46, rx: 23, fill: tg.bg, filter: 'url(#sh2)' }, tg.box);
  tg.txt = tx(tg.box, 22, 30, tg.t, { 'font-size': 21, 'font-weight': 600, fill: '#fff' });
});

/* ---- cartões de etapa ---- */
const C = (k) => N[k] + 0.1;
const STEPS = [
  { c: 0, a: C('u1'), b: N.u2 - 0.1, n: '01', t: 'Materiais ultrafinos', d: ['Partículas muito finas retêm água entre elas.'] },
  { c: 0, a: C('u2'), b: N.c1 - 0.1, n: '01', t: 'Filtro prensa', d: ['Filtração sob alta pressão, em ciclos.'] },
  { c: 1, a: C('c1'), b: N.c2 - 0.1, n: '02', t: 'Placas e tecidos', d: ['Pacote de 100 placas com tecido filtrante,', 'fechado e apertado pelo cilindro hidráulico.'] },
  { c: 1, a: C('c2'), b: N.c3 - 0.1, n: '02', t: 'Alimentação e filtração', d: ['A polpa entra nas câmaras; sob pressão,', 'a água atravessa os tecidos e sai.'] },
  { c: 1, a: C('c3'), b: N.c4 - 0.1, n: '02', t: 'Torta e descarga', d: ['Os sólidos formam a torta; o filtro abre', 'e as tortas caem na correia.'] },
  { c: 1, a: C('c4'), b: N.p1 - 0.1, n: '02', t: 'Ciclo = batelada', d: ['Com o tecido limpo, a água sai com mais facilidade.'] },
  { c: 2, a: C('p1'), b: N.p2 - 0.1, n: '03', t: 'Projeto do filtro', d: ['Produzir com umidade de 15% ou menos.'] },
  { c: 2, a: C('p2'), b: N.p3 - 0.1, n: '!', t: 'Como o filtro chegou', d: ['Muito tempo sem parada de manutenção preventiva,', 'tecidos velhos e sem constância de limpeza.'] },
  { c: 2, a: C('p3'), b: N.a1 - 0.1, n: '!', t: 'Umidade muito alta', d: ['Sempre acima de 17%.'] },
  { c: 3, a: C('a1'), b: N.a2 - 0.1, n: '04', t: 'Ação 1 · rota de limpeza', d: ['Criada para o filtro: limpeza uma vez por semana.'] },
  { c: 3, a: C('a2'), b: N.a3 - 0.1, n: '04', t: 'Primeiro ganho de umidade', d: ['De 17,5 a 17,6% para 16,0 a 16,5%.'] },
  { c: 3, a: C('a3'), b: N.m1 - 0.1, n: '04', t: 'Acompanhamento mensal', d: ['Acima de 17% de janeiro a maio;', 'abaixo de 17% de junho a novembro.'] },
  { c: 4, a: C('m1'), b: N.m2 - 0.1, n: '05', t: 'Ação 2 · manutenção preventiva', d: ['30/11: parada do filtro e retirada das placas.'] },
  { c: 4, a: C('m2'), b: N.m3 - 0.1, n: '05', t: 'Lavagem e tecido novo', d: ['Todos os tecidos velhos retirados, todas as placas lavadas.', '01/12: 60 placas lavadas e 40 com tecido novo.'] },
  { c: 4, a: C('m3'), b: N.m4 - 0.1, n: '05', t: 'Filtro liberado', d: ['02/12: 100 placas com tecido novo.', 'Montagem, testes, comissionamento e liberação.'] },
  { c: 5, a: C('m4'), b: N.g1 - 0.1, n: '06', t: 'Primeiras tortas após a troca', d: ['Torta mais bem formada e umidade menor.'] },
  { c: 6, a: C('g1'), b: N.g2 - 0.1, n: '07', t: 'Aumento de produtividade', d: ['Antes: 4 bateladas a cada 2 horas.'] },
  { c: 6, a: C('g2'), b: N.g3 - 0.1, n: '07', t: 'Mais bateladas', d: ['Agora: de 6 a 7 a cada 2 horas, pico de até 8.'] },
  { c: 6, a: C('g3'), b: N.r1 - 0.3, n: '07', t: 'Produção acima da meta', d: ['Dias 10 a 14 de dezembro: acima de 1.300 t por dia.'] },
];
STEPS.forEach(s => {
  s.g = el('g', { opacity: 0 }, gHud);
  const h = s.d.length > 1 ? 148 : 118, warn = s.n === '!';
  s.bg = el('rect', { x: 0, y: 0, width: 1100, height: h, rx: 10, fill: '#FFFFFF', filter: 'url(#sh)' }, s.g);
  const nb = warn ? H.vermelho : H.azul;
  el('rect', { x: 0, y: 0, width: 128, height: h, rx: 10, fill: nb }, s.g); el('rect', { x: 118, y: 0, width: 10, height: h, fill: nb }, s.g);
  el('rect', { x: 0, y: h - 8, width: 128, height: 8, fill: H.amarelo }, s.g);
  tx(s.g, 64, h / 2 + 18, s.n, { 'font-size': 52, 'font-weight': 800, fill: warn ? '#fff' : H.amarelo, 'text-anchor': 'middle' });
  s.tt = [tx(s.g, 158, 52, s.t, { 'font-size': 34, 'font-weight': 700, fill: H.azul })];
  s.d.forEach((d, i) => s.tt.push(tx(s.g, 158, 90 + i * 31, d, { 'font-size': 21, fill: H.texto })));
});

/* ---- selo superior direito ---- */
const badge = el('g', { opacity: 0 }, gHud);
const bR0 = el('rect', { x: 0, y: 0, width: 10, height: 64, rx: 32, fill: H.azul, filter: 'url(#sh)' }, badge);
const bR1 = el('rect', { x: 10, y: 10, width: 10, height: 44, rx: 22, fill: H.amarelo }, badge);
const bA = tx(badge, 0, 42, 'MATEC', { 'font-size': 23, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle', 'letter-spacing': 2 });
const bB = tx(badge, 0, 40, 'Filtro prensa · ultrafinos', { 'font-size': 20, 'font-weight': 600, fill: '#fff' });

/* ---- barra de capítulos ---- */
const CHIPS = ['Ultrafinos', 'Como funciona', 'O problema', 'Rota de limpeza', 'Troca geral', 'Umidade', 'Produtividade', 'Ganhos'];
const gProg = el('g', { opacity: 0 }, gHud), chipW = (1580 - (CHIPS.length - 1) * 8) / CHIPS.length;
const chips = CHIPS.map((c, i) => {
  const g = el('g', { transform: `translate(${f1(56 + i * (chipW + 8))},1018)` }, gProg);
  const r = el('rect', { width: f1(chipW), height: 40, rx: 20, fill: '#FFFFFF', stroke: H.linha, 'stroke-width': 2 }, g);
  const tt = tx(g, chipW / 2, 26, c, { 'font-size': 16, 'font-weight': 600, fill: H.cinza, 'text-anchor': 'middle' });
  return { r, tt };
});
const logoBg = el('rect', { x: 1680, y: 1012, width: 200, height: 54, rx: 27, fill: '#fff', opacity: 0 }, gHud);
const logo = el('image', { href: './logo-azul.svg', x: 1694, y: 1020, width: 172, height: 38, opacity: 0 }, gHud);

/* ---- abertura ---- */
const gTitle = el('g', null, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gTitle);
el('image', { href: './logo-branca.svg', x: 130, y: 120, width: 280, height: 61 }, gTitle);
const tA = el('g', null, gTitle);
tx(tA, 130, 400, 'FILTRAGEM DE ULTRAFINOS', { 'font-size': 24, 'font-weight': 800, fill: H.amarelo, 'letter-spacing': 3 });
tx(tA, 130, 530, 'Filtro Prensa MATEC', { 'font-size': 120, 'font-weight': 800, fill: '#fff' });
tx(tA, 130, 600, 'Rota de limpeza e troca geral dos tecidos', { 'font-size': 44, 'font-weight': 700, fill: '#fff' });
tx(tA, 130, 652, 'Mais produção, menos umidade', { 'font-size': 30, fill: '#CFE3F1' });
// motivo: placas do filtro
const tPl = el('g', null, gTitle);
for (let i = 0; i < 28; i++) el('rect', { x: 130 + i * 58, y: 800, width: 40, height: 120, rx: 6, fill: i % 2 ? '#ffffff' : H.amarelo, opacity: i % 2 ? .12 : .9 }, tPl);

/* ---- encerramento ---- */
const gEnd = el('g', { opacity: 0 }, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gEnd);
el('image', { href: './logo-branca.svg', x: 820, y: 210, width: 280, height: 61 }, gEnd);
tx(gEnd, 960, 380, 'FILTRO PRENSA MATEC', { 'font-size': 26, 'font-weight': 800, fill: H.amarelo, 'text-anchor': 'middle', 'letter-spacing': 3 });
tx(gEnd, 960, 500, 'Mais produção, com menos umidade', { 'font-size': 72, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
const endP = el('g', null, gEnd);
{ const L = ['Rota de limpeza semanal', '100 placas com tecido novo', 'Umidade de 15,2 a 15,6%', '6 a 7 bateladas a cada 2 h'], ws = [370, 420, 390, 410], gap = 24; let x = (1920 - ws.reduce((a, b) => a + b) - gap * 3) / 2;
  L.forEach((s, i) => { const w = ws[i], g = el('g', null, endP); el('rect', { x, y: 640, width: w, height: 62, rx: 31, fill: 'none', stroke: H.amarelo, 'stroke-width': 2.5 }, g); tx(g, x + w / 2, 680, s, { 'font-size': 22, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' }); x += w + gap; }); }
const endT = el('g', null, gEnd);
tx(endT, 960, 820, 'Limpeza em dia e tecidos em bom estado', { 'font-size': 38, 'font-weight': 700, fill: H.amarelo, 'text-anchor': 'middle' });

function layout() {
  TAGS.forEach(tg => { tg.w = tg.txt.getComputedTextLength() + 44; tg.rect.setAttribute('width', f1(tg.w)); });
  STEPS.forEach(s => s.bg.setAttribute('width', f1(Math.max(...s.tt.map(e => e.getComputedTextLength())) + 196)));
  const wa = bA.getComputedTextLength() + 44, wb = bB.getComputedTextLength(), w = wa + wb + 60;
  bR0.setAttribute('width', f1(w)); bR1.setAttribute('width', f1(wa)); bA.setAttribute('x', f1(10 + wa / 2)); bB.setAttribute('x', f1(10 + wa + 22));
  badge.setAttribute('transform', `translate(${f1(1864 - w)},46)`);
  FIT.forEach(f => f());
}

/* ============================================================
   quadro 3D
   ============================================================ */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), _o = new THREE.Vector3();
const CNEW = new THREE.Color('#eef1f3'), COLD = new THREE.Color('#4b3428'), _col = new THREE.Color();
const CK_GOOD = new THREE.Color('#8a5640'), CK_WET = new THREE.Color('#47271b');
const ZROT = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2), QI = new THREE.Quaternion();
const G = 9.8, BV = 1.5;

function render3D(t) {
  const st = fstate(t);
  const fol = st.fol;
  // cabeceira móvel e haste
  FOLLOW.position.x = XF0 + 0.17 + fol;
  const xr0 = FOLLOW.position.x + 0.17, xr1 = CYL.x0 + 0.6;
  ROD.position.set((xr0 + xr1) / 2, YC, 0); ROD.scale.set(1, Math.max(0.01, xr1 - xr0), 1); ROD.quaternion.setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2);
  // placas
  for (let i = 0; i < NP; i++) {
    let off = Math.min(fol, STROKE * plateMove(st, i, t));
    const mp = maintPose(i, t, _o);
    if (mp !== null) { _q.copy(QI).slerp(ZROT, mp); _p.copy(_o); }
    else { _q.copy(QI); _p.set(X0 + i * PP + off, YC, 0); }
    _m.compose(_p, _q, _s.set(1, 1, 1));
    PLATES.setMatrixAt(i, _m); CLOTH.setMatrixAt(i, _m);
    if (mp !== null) { _s.set(0, 0, 0); _m.compose(_p, _q, _s); }
    EARS.setMatrixAt(i, _m.compose(_p.clone().add(_o.set(0, PS / 2 + 0.06, 0).applyQuaternion(_q)), _q, mp !== null ? _s.set(0, 0, 0) : _s.set(1, 1, 1)));
    const base = mp !== null ? null : _p.clone();
    if (base) { _m.compose(_o.set(base.x, OUTY, PS / 2), QI, _s.set(1, 1, 1)); OUTS.setMatrixAt(i, _m); _m.compose(_o.set(base.x, OUTY, OUTZ), QI, _s.set(1, 1, 1)); TAPS.setMatrixAt(i, _m); }
    else { _m.compose(_p, QI, _s.set(0, 0, 0)); OUTS.setMatrixAt(i, _m); TAPS.setMatrixAt(i, _m); }
    _col.copy(CNEW).lerp(COLD, dirt(i, t)); CLOTH.setColorAt(i, _col);
  }
  [PLATES, CLOTH, EARS, OUTS, TAPS].forEach(m => m.instanceMatrix.needsUpdate = true); CLOTH.instanceColor.needsUpdate = true;

  // tortas: caem quando a placa se desloca; seguem na correia
  let nc = 0;
  for (const c of CY) {
    if (t < c.c3 || t > c.c4 + 9) continue;
    for (let i = 0; i < NP; i++) {
      const tr0 = relT(c, i) + 0.05, tau = t - tr0; if (tau < 0) continue;
      const x0 = X0 + i * PP - PP / 2 + STROKE * 0.0, ydrop = YC - (BELT.y + 0.12), tl = Math.sqrt(2 * ydrop / G);
      let x = x0, y, rotU;
      if (tau < tl) { y = YC - 0.5 * G * tau * tau; rotU = ease(clamp(tau / tl)); }
      else { y = BELT.y + 0.1; x = x0 + BV * (tau - tl); rotU = 1; }
      if (x > BELT.x1 - 0.4) continue;
      _q.copy(QI).slerp(ZROT, rotU * 0.92); const sc = lerp(1, 0.5, rotU);
      _m.compose(_p.set(x, y, (rnd(i) - .5) * 0.2), _q, _s.set(1, sc, sc)); CAKES.setMatrixAt(nc, _m);
      const dd = dirt(i, c.c3); _col.copy(CK_GOOD).lerp(CK_WET, dd); CAKES.setColorAt(nc, _col); nc++;
      if (nc >= NP) break;
    }
    if (nc >= NP) break;
  }
  CAKES.count = nc; CAKES.instanceMatrix.needsUpdate = true; if (CAKES.instanceColor) CAKES.instanceColor.needsUpdate = true;
  texBelt.offset.y = -t * BV / 2.0;

  // filtrado: gotas nas saídas (intensidade cai ao longo da filtração; tecido sujo → pouca água)
  let nd = 0;
  const fl = st.ph === 1 ? (st.fu < 0.12 ? st.fu / 0.12 : 1 - 0.7 * seg(st.fu, 0.12, 1)) : 0;
  if (fl > 0) for (let j = 0; j < 600; j++) {
    const i = j % NP, dd = dirt(i, t), lim = fl * (1 - 0.82 * dd);
    if (rnd(j * 3.3) > lim) continue;
    const ph = frac(t * (1.6 + rnd(j) * 0.8) + rnd(j * 7.1)), fall = OUTY - 0.18 - (TROUGH.y - 0.1);
    _m.compose(_p.set(X0 + i * PP + (rnd(j * 1.7) - .5) * 0.01, OUTY - 0.18 - ph * ph * fall, OUTZ), QI, _s.set(1, 1.6, 1)); DRIPS.setMatrixAt(nd++, _m);
  }
  DRIPS.count = nd; DRIPS.instanceMatrix.needsUpdate = true;
  WATERLINE.scale.y = 1; WATERLINE.visible = fl > 0.05;

  // alimentação: polpa na linha
  const fp = st.ph === 1 ? (st.fu < 0.6 ? 1 : 1 - seg(st.fu, 0.6, 0.85)) : 0;
  let nf = 0;
  if (fp > 0.02) {
    const P = FEEDPATH.map(a => new THREE.Vector3(...a)); const Ls = []; let L = 0; for (let k = 0; k < P.length - 1; k++) { Ls.push(P[k].distanceTo(P[k + 1])); L += Ls[Ls.length - 1]; }
    for (let j = 0; j < 90; j++) { if (rnd(j * 5.1) > fp) continue; let s = frac(j / 90 + t * 0.35) * L, k = 0; while (k < Ls.length - 1 && s > Ls[k]) { s -= Ls[k]; k++; } _p.copy(P[k]).lerp(P[k + 1], s / Ls[k]); _m.compose(_p, QI, _s.set(1, 1, 1)); FEEDP.setMatrixAt(nf++, _m); }
  }
  FEEDP.count = nf; FEEDP.instanceMatrix.needsUpdate = true;
  AGIT.rotation.y = t * 1.2;
  MAINT.visible = t > MT.out0 - 1.5 && t < MT.back1 + 1.5;

  // jatos d'água: rota de limpeza (sobre as placas) e posto de lavagem
  let ns = 0;
  if (t > RT[0] - 0.2 && t < RT[1] + 0.2) {
    const nx = routeX(t);
    for (let j = 0; j < 260; j++) { const u = frac(t * 2.2 + rnd(j)), a = (rnd(j * 2.3) - .5) * 0.5; _m.compose(_p.set(nx + a * u * 0.8, YC + 1.25 - u * 1.2, 1.35 - u * 0.5 + (rnd(j * 4.1) - .5) * 0.15 * u), QI, _s.set(1, 1, 1)); SPRAY.setMatrixAt(ns++, _m); }
  }
  const washOn = (t > MT.w0 && t < MT.w1 + 0.3) || (t > MT.w2 && t < MT.w3 + 0.3);
  if (washOn) for (let j = 0; j < 220; j++) { const u = frac(t * 2.6 + rnd(j * 1.3)); _p.copy(LANCE.p).lerp(WASHP, u); _p.x += (rnd(j) - .5) * 0.6 * u; _p.y += (rnd(j * 2) - .5) * 0.6 * u; _m.compose(_p, QI, _s.set(1, 1, 1)); SPRAY.setMatrixAt(ns++, _m); }
  SPRAY.count = ns; SPRAY.instanceMatrix.needsUpdate = true;
  return st;
}

/* ============================================================
   quadro
   ============================================================ */
function render(t) {
  cam(t);
  const st = render3D(t);
  renderer.render(scene, camera);

  /* ---- HUD ---- */
  TAGS.forEach(tg => {
    const o = win(t, tg.a, tg.b, .45); if (o <= 0) { tg.g.setAttribute('opacity', 0); return; }
    const [sx, sy] = tg.k(), bx = sx + tg.dx, by = sy + tg.dy, rx = tg.dx < 0 ? bx - tg.w : bx;
    tg.ln.setAttribute('x1', f1(sx)); tg.ln.setAttribute('y1', f1(sy)); tg.ln.setAttribute('x2', f1(bx)); tg.ln.setAttribute('y2', f1(by));
    tg.dot.setAttribute('cx', f1(sx)); tg.dot.setAttribute('cy', f1(sy));
    tr(tg.box, rx, by - 23 + (1 - eo(o)) * 10); op(tg.g, o);
  });
  STEPS.forEach(s => { const o = win(t, s.a, s.b, .5); op(s.g, o); tr(s.g, 56 - (1 - eo(o)) * 40, 46); });
  const hudO = win(t, N.u1 - 0.8, N.fim - 0.3, .6);
  op(badge, hudO); op(gProg, hudO); op(logo, hudO); op(logoBg, hudO);
  let act = -1; STEPS.forEach(s => { if (t >= s.a - .3) act = s.c; }); if (t >= N.r1 - 0.3) act = 7;
  chips.forEach((c, i) => { const on = i === act, done = i < act;
    c.r.setAttribute('fill', on ? H.azul : (done ? '#E3ECF3' : '#FFFFFF')); c.r.setAttribute('stroke', on ? H.amarelo : H.linha); c.r.setAttribute('stroke-width', on ? 3 : 2); c.tt.setAttribute('fill', on ? '#FFFFFF' : (done ? H.azul : H.cinza)); });

  // abertura / encerramento
  op(gTitle, 1 - ease(seg(t, N.u1 - 1.4, N.u1 - 0.4)));
  op(tA, eo(seg(t, .3, 1.4))); tr(tA, (1 - eo(seg(t, .3, 1.4))) * -60, 0);
  tr(tPl, -lerp(0, 120, seg(t, 0, 12)), 0);
  op(gEnd, ease(seg(t, N.fim - 0.4, N.fim + 0.6))); op(endP, seg(t, N.fim + 1.4, N.fim + 2.0)); op(endT, seg(t, N.fim + 3.6, N.fim + 4.2));

  // ultrafinos
  slideIn(gUlt, win(t, N.u1 + 0.4, N.u2 + 1.0, .5)); reveal(ULT[0], t, N.u1 + 0.8); reveal(ULT[1], t, N.u1 + 2.4); op(ultPill, seg(t, N.u1 + 4.6, N.u1 + 5.0));
  // ciclo
  const cyO = win(t, N.c1 + 0.6, N.c4 + 3.6, .5); slideIn(gCyc, cyO);
  if (cyO > 0) {
    const [k, u] = cycStep(st, t), frac4 = (k + clamp(u)) / 4, L = 2 * Math.PI * CR;
    cycArc.setAttribute('stroke-dasharray', `${f1(L * frac4)} ${f1(L)}`);
    CYN.forEach((n, i) => { const on = i === k; n.c.setAttribute('fill', on ? H.azul : (i < k ? '#E3ECF3' : '#fff')); n.n.setAttribute('fill', on ? '#fff' : H.azul); n.c.setAttribute('r', on ? 40 : 34); });
    op(cycMid, seg(t, N.c4 + 0.2, N.c4 + 0.8) + (t < N.c4 ? 0.25 : 0));
  }
  // tecido
  slideIn(gClo, win(t, N.c4 + 3.8, N.p1 - 0.1, .5)); reveal(CLO[0], t, N.c4 + 4.0); reveal(CLO[2], t, N.c4 + 4.8); op(cloPill, seg(t, N.c4 + 6.2, N.c4 + 6.6));
  CLO.forEach((g, i) => { if (i % 2) { const ph = frac(t * 0.9); tr(g, 0, (ph - 0.5) * 14); } });
  // projeto × como chegou
  slideIn(gSpec, win(t, N.p1 + 0.4, N.a1 - 0.1, .5)); reveal(specA, t, N.p1 + 0.8); reveal(specB, t, N.p3 + 0.6); op(specRed, seg(t, N.p3 + 0.6, N.p3 + 1.2) * .85);
  SPECR.forEach((g, i) => { const a = N.p2 + [1.2, 3.6, 4.8][i]; op(g, seg(t, a, a + 0.4)); tr(g, (1 - eo(seg(t, a, a + 0.4))) * 30, 0); });
  // rota de limpeza
  slideIn(gCal, win(t, N.a1 + 0.4, N.a2 - 0.1, .5)); CALW.forEach((s, i) => op(s, seg(t, N.a1 + 2.2 + i * 0.6, N.a1 + 2.6 + i * 0.6))); op(calPill, seg(t, N.a1 + 0.9, N.a1 + 1.3));
  slideIn(gR1, win(t, N.a2 + 0.3, N.a3 - 0.1, .5)); reveal(r1a, t, N.a2 + 1.2); reveal(r1b, t, N.a2 + 4.6); reveal(r1c, t, N.a2 + 5.0); op(r1p, seg(t, N.a2 + 7.2, N.a2 + 7.6));
  const meO = win(t, N.a3 + 0.2, N.m1 - 0.1, .5); slideIn(gMes, meO);
  if (meO > 0) { MESB.forEach((b, i) => { const u = eo(seg(t, N.a3 + 0.6 + i * 0.12, N.a3 + 1.2 + i * 0.12)), y = myv(14 + (b.v - 14) * u); b.r.setAttribute('y', f1(y)); b.r.setAttribute('height', f1(MY0 - y)); b.l.setAttribute('y', f1(y - 9)); op(b.l, u); });
    op(mesLine, seg(t, N.a3 + 2.4, N.a3 + 2.8)); reveal(mesA, t, N.a3 + 3.0); reveal(mesB, t, N.a3 + 5.6); }
  // parada
  const sO = win(t, N.m1 + 0.3, N.m4 - 0.1, .5); slideIn(gStop, sO);
  if (sO > 0) {
    const nodeT = [N.m1 + 1.0, N.m2 + 5.4, N.m3 + 0.4, N.m3 + 5.4];
    TLN.forEach((g, i) => op(g, 0.35 + 0.65 * seg(t, nodeT[i], nodeT[i] + 0.4)));
    let p = 0; nodeT.forEach((a, i) => { if (i) p += seg(t, a - 1.0, a); }); tlBar.setAttribute('x2', f1(TLX(0) + p * (TLX(1) - TLX(0))));
    const wl = lerp(0, 60, seg(t, N.m2 + 1.0, N.m2 + 5.6)) + lerp(0, 40, seg(t, N.m3 + 0.2, N.m3 + 1.4));
    const nw = lerp(0, 40, seg(t, N.m2 + 1.0, N.m2 + 5.6)) + lerp(0, 60, seg(t, N.m3 + 0.2, N.m3 + 1.4));
    [wl, nw].forEach((v, i) => { BARS[i].r.setAttribute('width', f1(540 * v / 100)); BARS[i].n.textContent = `${Math.round(v)} de 100`; });
    op(stopOk, seg(t, N.m3 + 5.6, N.m3 + 6.0));
  }
  // umidade em três etapas
  const hO = win(t, N.m4 + 0.6, N.g1 - 0.1, .5); slideIn(gHum, hO);
  HUM.forEach((g, i) => reveal(g, t, N.m4 + [0.9, 1.4, 5.4][i])); op(hProj, seg(t, N.m4 + 1.0, N.m4 + 1.4)); reveal(humPk, t, N.m4 + 8.6);
  // bateladas
  const bO = win(t, N.g1 + 0.3, N.g3 - 0.1, .5); slideIn(gBat, bO);
  if (bO > 0) {
    BROWS.forEach((r, k) => { const a = [N.g1 + 3.4, N.g2 + 2.2, N.g2 + 5.6][k], dur = [2.0, 2.8, 1.6][k]; let n = 0;
      r.blocks.forEach((b, i) => { const u = seg(t, a + i * dur / r.n, a + (i + 0.6) * dur / r.n); op(b, u); if (u > 0.5) n = i + 1; });
      r.cnt.textContent = n ? (k === 1 ? (n >= 7 ? '6 a 7' : String(n)) : String(n)) : ''; op(r.g, seg(t, a - 0.4, a)); });
    op(batNote, seg(t, N.g2 + 5.0, N.g2 + 5.4)); op(batPill, seg(t, N.g2 + 7.0, N.g2 + 7.4));
  }
  // produção
  const pO = win(t, N.g3 + 0.3, N.r1 - 0.2, .5); slideIn(gProd, pO);
  if (pO > 0) { PRB.forEach((b, i) => { const u = eo(seg(t, N.g3 + 0.6 + i * 0.1, N.g3 + 1.1 + i * 0.1)), y = qyv(b.v * u); b.r.setAttribute('y', f1(y)); b.r.setAttribute('height', f1(QY0 - y)); b.l.setAttribute('y', f1(y - 8)); op(b.l, u); });
    op(prodMeta, seg(t, N.g3 + 3.2, N.g3 + 3.6)); reveal(prodHi, t, N.g3 + 5.4); }
  // resumo
  op(gSum, win(t, N.r1 + 0.2, N.fim - 0.2, .6)); SUMC.forEach((g, i) => reveal(g, t, N.r1 + [2.2, 6.0, 8.6][i]));
}

function imgsLoaded() { return Promise.all([...ov.querySelectorAll('image')].map(im => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = new URL(im.getAttribute('href'), location.href).href; }))); }
window.TOTAL = TOTAL;
window.renderAt = (t) => render(t);
(async () => { await document.fonts.ready; await imgsLoaded(); await logoReady; layout(); render(0); window.__ready = true; })();
