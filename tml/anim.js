/* ============================================================
   TML — vídeo institucional do Laboratório Samarco
   renderAt(t) desenha o quadro do instante t (segundos)
   Tempos amarrados à narração (tempos.js, gerado por tools/tempos.py)
   ============================================================ */
import * as THREE from 'three';
import {
  scene, camera, renderer, sunFor, SKY, sea, waves, waveY, SHIP, HULL, HOLDS, COVERS, PILES, shipAnchors, FOAM, COAST,
  PORT, PIERBELT, LOADER, BOOM, CHUTE, CHUTE2, BELTORE, STREAM, QBELT, DUST, LAB, LABX, PF, COLLAR, LAYERS, TUBE, HAMMER, pfAnchors, PFDIM,
  TRAYS, TRAYHEAP, PYC, SCALE, scaleDisp, OVEN, ovenWin, labAnchors, logoReady, proj, rnd,
  TOWER, towerAnchors, YARD, YX, YPILES, yardAnchors, YARDP, SCUT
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
const E = (k) => N[k] + D[k];            // fim da fala k
const DEG = Math.PI / 180;

/* ---------------- cenas e transições ---------------- */
const WIPE = [N['05'] - 0.45, N['y1'] - 0.55, N['u1'] - 0.55, N['12'] - 0.5, N['18'] - 0.45, N['q'] - 0.55];
function sceneAt(t) {
  if (t < WIPE[0]) return 'port1'; if (t < WIPE[1]) return 'sea'; if (t < WIPE[2]) return 'yard'; if (t < WIPE[3]) return 'port2'; if (t < WIPE[4]) return 'lab'; if (t < WIPE[5]) return 'port3'; return 'lab';
}

/* ---------------- carregamento no porto ---------------- */
// plano: [instante, porão sob o carregador] e taxa de enchimento
function makePlan(t0, init, stops) {
  // stops: [[ta, tb, hold, f1]] — entre ta e tb o carregador está no porão e enche até f1
  return { t0, init, stops };
}
const PLAN1 = makePlan(0, [0.95, 0.6, 0.12, 0, 0], [[0, 32, 2, 0.95], [35, 52, 3, 0.8], [55, 80, 4, 0.4]]);
const PLAN2 = makePlan(N['u1'] - 0.55, [1, 1, 0.5, 0, 0], [[0, 30, 2, 1.0], [33, 64, 3, 0.9], [67, 112, 4, 0.75]]);
const PLAN3 = makePlan(N['18'] - 0.45, [1, 1, 1, 0.95, 0.15], [[0, 4.5, 3, 1.0], [6.5, 40, 4, 0.9]]);
function loadState(plan, tt) {
  const u = tt - plan.t0, f = plan.init.slice(); let lx = HOLDS[plan.stops[0][2]], on = 0;
  for (let i = 0; i < plan.stops.length; i++) {
    const [a, b, h, fe] = plan.stops[i], f0 = f[h];
    if (u >= a) { const k = clamp((u - a) / (b - a)); f[h] = lerp(f0, fe, k); lx = HOLDS[h]; on = u < b && u > a + 0.6 ? 1 : 0; }
    const nx = plan.stops[i + 1];
    if (nx && u > b && u < nx[0]) { lx = lerp(HOLDS[h], HOLDS[nx[2]], ease((u - b) / (nx[0] - b))); on = 0; }
  }
  return { f, lx, on };
}

/* ---------------- balanço do navio no mar ---------------- */
const T5 = N['05'];
function listAt(t) { return 0.14 * ease(seg(t, N['08'] + 2.5, N['09'])) + 0.28 * ease(seg(t, N['09'] + 1.0, N['09'] + 7.5)); }
function rollAt(t) {
  const A = lerp(7 * DEG, 4 * DEG, seg(t, N['09'], N['09'] + 4));
  return A * Math.sin((t - T5) * 2 * Math.PI / 7.2) + listAt(t);
}

/* ---------------- ensaio Proctor-Fagerberg ---------------- */
const LH0 = 0.05, LH1 = 0.0408;     // espessura da camada solta e compactada (ilustrativa; 5 camadas passam um pouco do molde)
const NB = 25;                       // golpes por camada (PF C70)
const LT = [];                       // cronograma das camadas
{ const a = N['14'] + 5.0; LT.push({ fill: a, b0: a + 0.4, nb: NB, dt: 0.22 }); }
for (let i = 1; i < 5; i++) { const a = N['14'] + 11.1 + (i - 1) * 1.85; LT.push({ fill: a, b0: a + 0.3, nb: NB, dt: 0.06 }); }
const T_LEVEL = N['15'] + 3.2;      // raspagem do excesso acima do molde
function pfState(t) {
  const th = [], vis = []; let surf = 0.02, blowK = -1, blowPh = 0, curL = -1, curB = 0, fast = false;
  for (let i = 0; i < 5; i++) {
    const L = LT[i]; if (t < L.fill) { vis.push(false); th.push(0); continue; }
    const fillU = seg(t, L.fill, L.fill + 0.3);
    const k = (t - L.b0) / L.dt, done = clamp(Math.floor(k) + (frac(k) > 0.8 ? 1 : 0), 0, L.nb);
    const h = lerp(LH0, LH1, done / L.nb) * fillU; vis.push(true); th.push(h);
    curL = i; curB = done;
    if (k >= 0 && k < L.nb) { blowK = i * NB + Math.floor(k); fast = L.dt < 0.1; blowPh = fast ? frac((t - L.b0) / 0.24) : frac(k); }
  }
  let base = 0.02; const bases = th.map(h => { const b = base; base += h; return b; }); surf = base;
  const lv = ease(seg(t, T_LEVEL, T_LEVEL + 0.8));
  if (lv > 0 && surf > 0.22) { const ex = surf - 0.22; th[4] -= ex * lv; surf -= ex * lv; }
  return { th, vis, bases, surf, blowK, blowPh, curL, curB, fast };
}
// posição do golpe: pela borda, contornando o cilindro, e terminando no centro
function blowPos(j) { const b = j % NB; if (b < 20) { const a = b * (2 * Math.PI / 5) + Math.floor(b / 5) * 0.63; return [Math.cos(a) * 0.026, Math.sin(a) * 0.026]; } const a = b * 2.1; return [Math.cos(a) * 0.008, Math.sin(a) * 0.008]; }
function hammerY(ph) { // fase 0..1: sobe (0–0.62), queda livre (0.62–0.8), repousa
  if (ph < 0.62) return 0.27 * ease(ph / 0.62);
  if (ph < 0.8) { const u = (ph - 0.62) / 0.18; return 0.27 * (1 - u * u); }
  return 0;
}

/* ---------------- câmera ---------------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const LX = LABX;
const SH = {
  P_UBU: [V(72, 17, -11), V(0, 4, -6)],
  P_UBU2: [V(60, 13, -8), V(0, 4, -5)],
  P_A: [V(40, 26, 44), V(0, 2, -5)],
  P_A2: [V(30, 20, 36), V(1, 2, -4)],
  P_B: [V(-12, 14, 20), V(-2, 2.5, -2)],
  P_C: [V(-34, 15, 30), V(4, 3, -3)],
  P_C2: [V(-26, 12, 26), V(6, 3, -3)],
  S_A: [V(38, 10, 36), V(-3, 1.5, 0)],
  S_B: [V(52, 5.5, 2), V(0, 2.5, -15)],
  S_C: [V(48, 16, 30), V(0, 1, 0)],
  P_D: [V(-22, 10, 26), V(8, 3, -6)],
  P_D2: [V(-16, 8, 22), V(9, 3, -6)],
  L_W: [V(LX + 0.2, 1.75, 2.9), V(LX + 0.1, 1.4, -0.6)],
  L_W2: [V(LX + 0.15, 1.5, 1.9), V(LX + 0.0, 1.15, -0.3)],
  L_PF: [V(LX + 0.2, 1.3, 0.9), V(LX + 0.1, 1.1, 0)],
  L_TR: [V(LX - 0.72, 1.9, 1.8), V(LX - 0.86, 0.98, -0.1)],
  L_PF2: [V(LX + 0.16, 1.24, 0.8), V(LX + 0.08, 1.08, 0)],
  L_SC: [V(LX + 1.45, 1.55, 1.55), V(LX + 1.2, 1.12, -0.1)],
  L_R: [V(LX + 0.75, 1.35, 1.25), V(LX + 0.95, 1.1, 0)],
  P_E: [V(-24, 16, 34), V(8, 3, -4)],
  P_T: [V(-14, 13, 30), V(-34, 5.5, -9)],
  P_T2: [V(-22, 9, 22), V(-38, 5.5, -10)],
  Y_A: [V(YX + 62, 72, 132), V(YX + 24, 0, 4)],
  Y_A2: [V(YX + 52, 60, 114), V(YX + 20, 0, 4)],
  Y_B0: [V(YX + 18, 17, 34), V(YX - 22, 3, -5)],
  Y_B: [V(YX + 2, 8.5, 13), V(YX - 12, 3.8, -5)],
  Y_B2: [V(YX + 4, 8, 13), V(YX - 7, 3.6, -5)],
  Y_D: [V(YX + 8, 58, 115), V(YX + 6, 0, 24)],
  Y_D2: [V(YX + 8, 52, 106), V(YX + 6, 0, 24)],
  P_E2: [V(-18, 13, 30), V(8, 3, -4)],
};
const KEYS = [
  [0, 'P_UBU'], [N['01'] - 1.2, 'P_UBU2'], [N['01'] + 1.0, 'P_A'], [N['01'] + 4, 'P_A'], [N['02'] - 0.6, 'P_A2'], [N['02'] + 1.4, 'P_B'], [E('02'), 'P_B'], [N['03'] + 1.6, 'P_C'], [WIPE[0], 'P_C2'],
  [WIPE[0] + 0.001, 'S_A'], [N['06'] - 1.0, 'S_A'], [N['06'] + 0.8, 'S_B'], [E('09') + 0.4, 'S_B'], [N['10'] + 1.6, 'S_C'], [WIPE[1], 'S_C'],
  [WIPE[1] + 0.001, 'Y_A'], [N['y2'] - 0.6, 'Y_A2'], [N['y2'] + 1.4, 'Y_B0'], [N['y2'] + 6.0, 'Y_B0'], [N['y2'] + 8.2, 'Y_B'], [N['y3'] - 0.2, 'Y_B'], [N['y3'] + 1.4, 'Y_B2'], [N['y4'] - 0.4, 'Y_B2'], [N['y4'] + 1.6, 'Y_D'], [WIPE[2], 'Y_D2'],
  [WIPE[2] + 0.001, 'P_T'], [N['u1'] + 9, 'P_T2'], [E('u1') + 0.3, 'P_T2'], [N['u2'] + 1.2, 'P_D'], [E('u3'), 'P_D2'], [N['u4'] + 1.2, 'P_C'], [E('u4'), 'P_C2'], [N['u5'] + 1.2, 'P_B'], [E('u5'), 'P_B'], [N['11'] + 1.2, 'P_D'], [WIPE[3], 'P_D2'],
  [WIPE[3] + 0.001, 'L_W'], [N['13'] - 0.6, 'L_W2'], [N['13'] + 1.2, 'L_PF'], [E('13') + 0.4, 'L_PF'], [N['pr'] + 1.2, 'L_TR'], [N['14'] + 3.6, 'L_TR'], [N['14'] + 5.0, 'L_PF2'], [N['15'] + 4.8, 'L_PF2'], [N['15'] + 6.4, 'L_SC'], [E('15') + 0.3, 'L_SC'], [N['16'] + 0.6, 'L_R'], [WIPE[4], 'L_R'],
  [WIPE[4] + 0.001, 'P_E'], [WIPE[5], 'P_E2'], [WIPE[5] + 0.001, 'L_W'], [TOTAL, 'L_W2'],
];
const _pos = new THREE.Vector3(), _tg = new THREE.Vector3();
function cam(t) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++;
  const [ta, a] = KEYS[i], [tb, b] = KEYS[i + 1], u = ease(seg(t, ta, tb));
  _pos.copy(SH[a][0]).lerp(SH[b][0], u); _tg.copy(SH[a][1]).lerp(SH[b][1], u);
  const lab = a.startsWith('L_'), k = lab ? 0.004 : 0.25;
  _pos.x += Math.sin(t * 0.21) * k; _pos.y += Math.sin(t * 0.16 + 1) * k * 0.5;
  camera.position.copy(_pos); camera.lookAt(_tg); camera.updateMatrixWorld();
}

/* ============================================================
   HUD (SVG)
   ============================================================ */
const ov = document.getElementById('ov'), NS = 'http://www.w3.org/2000/svg';
const H = { azul: '#00335A', amarelo: '#FFC000', claro: '#59C6F2', cinza: '#61889B', linha: '#C9D5DE', texto: '#3C4F5D', verde: '#1E9E5A', vermelho: '#D42A2F', ambar: '#E07800', minerio: '#6e3f2e' };
function el(tag, a, p) { const e = document.createElementNS(NS, tag); if (a) for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function tx(p, x, y, s, a) { const e = el('text', Object.assign({ x, y }, a), p); e.textContent = s; return e; }
const op = (e, v) => e.setAttribute('opacity', f1(clamp(v)));
const tr = (e, x, y, s) => e.setAttribute('transform', `translate(${f1(x)},${f1(y)})` + (s ? ` scale(${s})` : ''));
ov.innerHTML = '';
const defs = el('defs', null, ov);
defs.innerHTML = `<filter id="sh" x="-10%" y="-20%" width="120%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#002643" flood-opacity=".22"/></filter>
<filter id="sh2" x="-10%" y="-30%" width="120%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#002643" flood-opacity=".3"/></filter>
<linearGradient id="gSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b78a0"/><stop offset="1" stop-color="#0e3b57"/></linearGradient>
<linearGradient id="gBar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1E9E5A"/><stop offset=".58" stop-color="#8CC63F"/><stop offset=".64" stop-color="#E07800"/><stop offset="1" stop-color="#D42A2F"/></linearGradient>
<linearGradient id="gVig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00335A" stop-opacity=".0"/><stop offset="1" stop-color="#00335A" stop-opacity=".35"/></linearGradient>`;
const gTags = el('g', null, ov), gPan = el('g', null, ov), gHud = el('g', null, ov);

/* ---- painel genérico (cartão branco à direita) ---- */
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
const FIT = [];

/* ---- 1. grãos (micro) ---- */
const MX = 1060, MY = 250, MW = 800, MH = 640;
const gMic = panel(MX, MY, MW, MH, 'Entre os grãos', 'vista ampliada da carga');
const micClip = el('clipPath', { id: 'micClip' }, defs); el('rect', { x: MX + 40, y: MY + 110, width: MW - 80, height: MH - 200, rx: 10 }, micClip);
const micG = el('g', { 'clip-path': 'url(#micClip)' }, gMic);
el('rect', { x: MX + 40, y: MY + 110, width: MW - 80, height: MH - 200, fill: '#F1E9E2' }, micG);
const micWaterAll = el('rect', { x: MX + 40, y: MY + 110, width: MW - 80, height: MH - 200, fill: '#BFE3F6', opacity: .75 }, micG);
const micFree = el('rect', { x: MX + 40, width: MW - 80, fill: '#59C6F2', opacity: .85 }, micG);
const GB = MY + MH - 92, GRAINS = [];
for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) {
  const r = 19 + rnd(j * 31 + i) * 7, x = MX + 40 + (j % 2 ? 46 : 22) + i * 46 + (rnd(j * 7 + i * 3) - .5) * 8, y = GB - 22 - j * 40 + (rnd(i * 5 + j) - .5) * 6;
  const c = el('circle', { r: f1(r), fill: ['#7a4a37', '#6a3e2e', '#875643'][Math.floor(rnd(i + j * 16) * 3)], stroke: '#3f2218', 'stroke-width': 2 }, micG);
  GRAINS.push({ c, x, y, r, i: j * 16 + i });
}
const ARROWS = []; for (let i = 0; i < 6; i++) { const g = el('g', { opacity: 0 }, micG); el('path', { d: 'M0,22 L0,-14 M-9,-4 L0,-16 L9,-4', stroke: H.vermelho, 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); ARROWS.push({ g, x: MX + 120 + i * 112, y: GB - 120 - (i % 2) * 60 }); }
el('rect', { x: MX + 40, y: MY + 110, width: MW - 80, height: MH - 200, rx: 10, fill: 'none', stroke: H.linha, 'stroke-width': 2 }, gMic);
const micLab = pill(gMic, MX + MW / 2, MY + MH - 34, '', H.azul, '#fff', 21, 'middle');
const micLeg = el('g', null, gMic);
[['#7a4a37', 'grão de minério'], ['#BFE3F6', 'água nos vazios']].forEach(([c, s], i) => { el('rect', { x: MX + 470 + i * 0, y: MY + 36 + i * 30, width: 20, height: 20, rx: 10, fill: c, stroke: '#3f2218', 'stroke-width': i ? 0 : 2 }, micLeg); tx(micLeg, MX + 500, MY + 52 + i * 30, s, { 'font-size': 18, fill: H.texto }); });

/* ---- 2. corte do porão (estabilidade) ---- */
const CX = 980, CY = 230, CW = 880, CH = 730, PVX = CX + CW / 2, PVY = CY + 430;
const gSec = panel(CX, CY, CW, CH, 'Corte de um porão', 'visto de proa');
const secClip = el('clipPath', { id: 'secClip' }, defs); el('rect', { x: CX + 20, y: CY + 100, width: CW - 40, height: CH - 180, rx: 12 }, secClip);
const secG = el('g', { 'clip-path': 'url(#secClip)' }, gSec);
el('rect', { x: CX + 20, y: CY + 100, width: CW - 40, height: CH - 180, fill: '#E8F1F7' }, secG);
const secSeaB = el('path', { fill: 'url(#gSea)', opacity: .55 }, secG);
const hullG = el('g', null, secG);
const HULLP = 'M-270,-150 L270,-150 L270,120 Q270,175 215,175 L-215,175 Q-270,175 -270,120 Z';
el('path', { d: HULLP, fill: '#22303d' }, hullG);
el('path', { d: 'M-270,40 L270,40 L270,120 Q270,175 215,175 L-215,175 Q-270,175 -270,120 Z', fill: '#7d2a22' }, hullG);
const HOLD = [[-120, -150], [120, -150], [235, -95], [235, 75], [150, 150], [-150, 150], [-235, 75], [-235, -95]];
el('path', { d: 'M' + HOLD.map(p => p.join(',')).join(' L') + ' Z', fill: '#CFD8DE', stroke: '#8796a1', 'stroke-width': 3 }, hullG);
el('rect', { x: -132, y: -178, width: 264, height: 30, fill: '#8b1f1f' }, hullG);   // tampa de escotilha
el('rect', { x: -140, y: -150, width: 12, height: 0.1, fill: '#8796a1' }, hullG);
const cargoP = el('path', { fill: H.minerio, stroke: '#3f2218', 'stroke-width': 2 }, hullG);
const cargoTex = el('path', { fill: 'none', stroke: '#8d5b47', 'stroke-width': 1.5, 'stroke-dasharray': '3 9', opacity: .8 }, hullG);
const cgDot = el('g', { opacity: 0 }, hullG); el('circle', { r: 12, fill: H.amarelo, stroke: H.azul, 'stroke-width': 3 }, cgDot); tx(cgDot, 18, -12, 'G', { 'font-size': 22, 'font-weight': 800, fill: H.azul });
const mastL = el('line', { x1: 0, y1: -178, x2: 0, y2: -290, stroke: '#22303d', 'stroke-width': 6 }, hullG);
const secSeaF = el('path', { fill: 'url(#gSea)', opacity: .28 }, secG);
const secVert = el('line', { x1: PVX, x2: PVX, y1: CY + 110, y2: PVY - 150, stroke: H.cinza, 'stroke-width': 2, 'stroke-dasharray': '8 8' }, secG);
const secArc = el('path', { fill: 'none', stroke: H.vermelho, 'stroke-width': 5, 'stroke-linecap': 'round' }, secG);
el('rect', { x: CX + 20, y: CY + 100, width: CW - 40, height: CH - 180, rx: 12, fill: 'none', stroke: H.linha, 'stroke-width': 2 }, gSec);
const secLab = pill(gSec, CX + CW / 2, CY + CH - 32, '', H.verde, '#fff', 21, 'middle');
// geometria do porão (limites superior e inferior por x)
function holdBounds(x) {
  const yt = Math.abs(x) <= 120 ? -150 : -150 + (Math.abs(x) - 120) * (55 / 115);
  const yb = Math.abs(x) <= 150 ? 150 : 150 - (Math.abs(x) - 150) * (75 / 85);
  return [yt, yb];
}
const XS = []; for (let x = -235; x <= 235.01; x += 5) XS.push(x);
function cargoPoly(surfF) {
  const top = [], bot = []; let A = 0, mx = 0, my = 0;
  XS.forEach(x => { const [yt, yb] = holdBounds(x); const ys = clamp(surfF(x), yt, yb); top.push([x, ys]); bot.push([x, yb]); const h = yb - ys; A += h * 5; mx += x * h * 5; my += (ys + yb) / 2 * h * 5; });
  return { top, bot, A, cx: mx / A, cy: my / A };
}
const pileF = (x) => -55 + Math.abs(x) * 0.42;
const A_PILE = cargoPoly(pileF).A;
function fluidC(slope, rip) { let a = -150, b = 150; for (let k = 0; k < 30; k++) { const c = (a + b) / 2, A = cargoPoly(x => c + x * slope + rip(x)).A; if (A > A_PILE) a = c; else b = c; } return (a + b) / 2; }

/* ---- 3. Código IMSBC (Grupo A) ---- */
const gIm = panel(1060, 270, 800, 470, null, null);
el('rect', { x: 1110, y: 320, width: 220, height: 290, rx: 10, fill: H.azul }, gIm); el('rect', { x: 1110, y: 320, width: 26, height: 290, rx: 6, fill: '#00264a' }, gIm);
tx(gIm, 1233, 420, 'IMSBC', { 'font-size': 40, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' }); tx(gIm, 1233, 455, 'Code', { 'font-size': 26, fill: '#CFE3F1', 'text-anchor': 'middle' });
el('rect', { x: 1170, y: 520, width: 126, height: 36, rx: 18, fill: H.amarelo }, gIm); tx(gIm, 1233, 545, 'IMO', { 'font-size': 20, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
tx(gIm, 1370, 350, 'Código Marítimo Internacional', { 'font-size': 22, 'font-weight': 700, fill: H.azul }); tx(gIm, 1370, 378, 'de Cargas Sólidas a Granel', { 'font-size': 22, 'font-weight': 700, fill: H.azul });
const imA = el('g', { opacity: 0 }, gIm);
el('rect', { x: 1370, y: 418, width: 200, height: 76, rx: 14, fill: H.vermelho }, imA); tx(imA, 1470, 468, 'GRUPO A', { 'font-size': 32, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
tx(imA, 1370, 540, 'Cargas que podem se liquefazer', { 'font-size': 23, 'font-weight': 700, fill: H.texto }); tx(imA, 1370, 570, 'se embarcadas com umidade', { 'font-size': 21, fill: H.texto }); tx(imA, 1370, 598, 'acima do TML', { 'font-size': 21, fill: H.texto });
tx(gIm, 1110, 690, 'Finos de minério de ferro: carga do Grupo A', { 'font-size': 22, 'font-weight': 700, fill: H.minerio });

/* ---- 4. definição do TML (régua de umidade) ---- */
const gTm = panel(1000, 280, 860, 470, 'TML · Transportable Moisture Limit', 'limite de umidade transportável');
const BX0 = 1060, BX1 = 1800, BYb = 570, TMLX = BX0 + 0.6 * (BX1 - BX0);
el('rect', { x: BX0, y: BYb, width: BX1 - BX0, height: 40, rx: 20, fill: 'url(#gBar)' }, gTm);
el('line', { x1: TMLX, x2: TMLX, y1: BYb - 54, y2: BYb + 70, stroke: H.azul, 'stroke-width': 5 }, gTm);
el('rect', { x: TMLX - 46, y: BYb - 100, width: 92, height: 44, rx: 22, fill: H.amarelo }, gTm); tx(gTm, TMLX, BYb - 70, 'TML', { 'font-size': 24, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
tx(gTm, BX0, BYb + 74, 'transporte seguro', { 'font-size': 21, 'font-weight': 700, fill: H.verde }); tx(gTm, BX1, BYb + 74, 'risco de liquefação', { 'font-size': 21, 'font-weight': 700, fill: H.vermelho, 'text-anchor': 'end' });
tx(gTm, BX0, BYb + 120, 'teor de umidade da carga →', { 'font-size': 18, fill: H.cinza });
const tmPtr = el('g', null, gTm); el('path', { d: 'M0,0 L-14,-24 L14,-24 Z', fill: H.azul }, tmPtr); const tmPtrT = tx(tmPtr, 0, -34, 'carga', { 'font-size': 18, 'font-weight': 700, fill: H.azul, 'text-anchor': 'middle' });
tx(gTm, 1032, 410, 'Teor máximo de umidade com que a carga pode ser transportada com segurança', { 'font-size': 21, fill: H.texto });

/* ---- 5. a regra ---- */
const gRule = el('g', { opacity: 0 }, gPan);
el('rect', { width: 1920, height: 1080, fill: '#00335A', opacity: .55 }, gRule);
el('rect', { x: 410, y: 330, width: 1100, height: 400, rx: 20, fill: '#fff', filter: 'url(#sh)' }, gRule);
tx(gRule, 960, 410, 'A REGRA DA SAMARCO', { 'font-size': 24, 'font-weight': 800, fill: H.cinza, 'text-anchor': 'middle', 'letter-spacing': 3 });
const ruleRow = el('g', null, gRule);
el('rect', { x: 470, y: 470, width: 520, height: 140, rx: 18, fill: '#E6EEF5' }, ruleRow); tx(ruleRow, 730, 532, 'Umidade da carga', { 'font-size': 36, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' }); tx(ruleRow, 730, 574, 'no embarque', { 'font-size': 26, fill: H.texto, 'text-anchor': 'middle' });
tx(ruleRow, 1080, 580, '<', { 'font-size': 120, 'font-weight': 800, fill: H.verde, 'text-anchor': 'middle' });
el('rect', { x: 1170, y: 470, width: 280, height: 140, rx: 18, fill: H.amarelo }, ruleRow); tx(ruleRow, 1310, 565, 'TML', { 'font-size': 72, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
tx(gRule, 960, 680, 'Sempre, antes de cada embarque', { 'font-size': 26, fill: H.texto, 'text-anchor': 'middle' });

/* ---- 6. certificados ---- */
const gCert = el('g', { opacity: 0 }, gPan);
const CERTS = [['Certificado de TML', ['determinado no nosso laboratório', 'validade de 6 meses'], 'lab'], ['Certificado de umidade', ['umidade média de cada porão', 'assinado pelo comandante'], 'drop']].map(([a, b, ic], i) => {
  const g = el('g', null, gCert), x = 1010 + i * 430, y = 280;
  el('rect', { x, y, width: 400, height: 520, rx: 16, fill: '#fff', filter: 'url(#sh)' }, g);
  el('path', { d: `M${x + 110},${y + 60} h130 l50,50 v190 h-180 Z`, fill: '#F4F7FA', stroke: H.azul, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  el('path', { d: `M${x + 240},${y + 60} v50 h50`, fill: 'none', stroke: H.azul, 'stroke-width': 4 }, g);
  for (let k = 0; k < 4; k++) el('line', { x1: x + 135, x2: x + 265 - (k % 2) * 40, y1: y + 140 + k * 26, y2: y + 140 + k * 26, stroke: H.linha, 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  const seal = el('g', null, g); el('circle', { cx: x + 270, cy: y + 280, r: 38, fill: H.amarelo, stroke: H.azul, 'stroke-width': 4 }, seal);
  el('path', { d: `M${x + 252},${y + 281} l12,13 l24,-27`, fill: 'none', stroke: H.azul, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, seal);
  tx(g, x + 200, y + 380, a, { 'font-size': 28, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
  b.forEach((l, k) => tx(g, x + 200, y + 420 + k * 34, l, { 'font-size': 21, fill: H.texto, 'text-anchor': 'middle', 'font-weight': k ? 700 : 400 }));
  return { g, seal, x, y };
});

/* ---- 7. laboratório Samarco (selos do ensaio) ---- */
const gLabB = el('g', { opacity: 0 }, gPan);
el('rect', { x: 1100, y: 700, width: 760, height: 240, rx: 16, fill: H.azul, filter: 'url(#sh)' }, gLabB);
el('image', { href: './logo-branca.svg', x: 1140, y: 736, width: 190, height: 41 }, gLabB);
tx(gLabB, 1350, 768, 'Laboratório', { 'font-size': 26, 'font-weight': 700, fill: '#fff' });
const LBP = ['Proctor-Fagerberg C70', 'Código IMSBC · Guia TML Ibram', 'Normas ISO'].map((s, i) => { const g = el('g', null, gLabB); const w = [220, 310, 130][i], x = 1140 + [0, 234, 558][i]; el('rect', { x, y: 820, width: w, height: 56, rx: 28, fill: 'none', stroke: H.amarelo, 'stroke-width': 2.5 }, g); tx(g, x + w / 2, 856, s, { 'font-size': 18, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' }); return g; });

/* ---- 8. fórmulas ---- */
const gFm = panel(1040, 230, 820, 540, 'Para cada ponto do ensaio', 'grandezas medidas e calculadas');
// texto com subscrito: partes [texto, sub?]
function txs(p, x, y, parts, a, sz) { const e = el('text', Object.assign({ x, y }, a), p); parts.forEach(([t, sub]) => { const ts = el('tspan', sub ? { 'font-size': sz * 0.62, dy: sz * 0.22 } : { dy: 0 }, e); ts.textContent = t; if (sub) { const r = el('tspan', { 'font-size': sz, dy: -sz * 0.22 }, e); r.textContent = '\u200a'; } }); return e; }
const FROWS = [['C', 'massa úmida do corpo de prova'], ['U', 'umidade da porção (%)'], ['E', 'massa de água no corpo de prova'], ['d', 'massa específica dos sólidos (picnômetro)']].map(([a, b], i) => {
  const g = el('g', { opacity: 0 }, gFm); tx(g, 1080, 352 + i * 34, a, { 'font-size': 24, 'font-weight': 800, fill: H.azul, 'font-style': 'italic' }); tx(g, 1124, 352 + i * 34, b, { 'font-size': 21, fill: H.texto }); return g; });
const FEQ = [['Massa seca', [['D = C · (100 − U) / 100']]], ['Água por volume (%)', [['e', 0], ['v', 1], [' = E / D · 100 · d']]], ['Índice de vazios', [['e = (1000 · d − D) / D']]], ['Grau de saturação', [['S = e', 0], ['v', 1], [' / e']]]].map(([a, parts], i) => {
  const g = el('g', { opacity: 0 }, gFm), x = 1070 + (i % 2) * 400, y = 500 + Math.floor(i / 2) * 118;
  el('rect', { x, y, width: 380, height: 100, rx: 14, fill: i === 3 ? '#FFF4D6' : '#E6EEF5' }, g);
  tx(g, x + 22, y + 34, a, { 'font-size': 18, 'font-weight': 700, fill: H.cinza });
  txs(g, x + 22, y + 76, parts, { 'font-size': 27, 'font-weight': 800, fill: H.azul, 'font-style': 'italic' }, 27); return g; });

/* ---- 9. curva de compactação ---- */
const KX0 = 1000, KY0 = 230, KW = 860, KH = 720;
const gCv = panel(KX0, KY0, KW, KH, 'Curva de compactação', 'curva ilustrativa · sem escala');
const ax0 = KX0 + 110, ax1 = KX0 + KW - 50, ay0 = KY0 + 130, ay1 = KY0 + KH - 110;
const W0 = 0.2, W1 = 0.75, R0 = 0.45, R1 = 1.0;
const xw = (w) => ax0 + (w - W0) / (W1 - W0) * (ax1 - ax0), yr = (r) => ay1 - (r - R0) / (R1 - R0) * (ay1 - ay0);
el('line', { x1: ax0, x2: ax1, y1: ay1, y2: ay1, stroke: H.texto, 'stroke-width': 2.5 }, gCv); el('line', { x1: ax0, x2: ax0, y1: ay0 - 10, y2: ay1, stroke: H.texto, 'stroke-width': 2.5 }, gCv);
txs(gCv, ax0, ay1 + 44, [['teor de água por volume, e', 0], ['v', 1], ['  →', 0]], { 'font-size': 21, fill: H.texto }, 21);
const yl = tx(gCv, 0, 0, 'índice de vazios, e  →', { 'font-size': 21, fill: H.texto, 'text-anchor': 'end' }); yl.setAttribute('transform', `translate(${ax0 - 22},${ay0}) rotate(-90)`);
const cvClip = el('clipPath', { id: 'cvClip' }, defs); el('rect', { x: ax0, y: ay0 - 10, width: ax1 - ax0, height: ay1 - ay0 + 10 }, cvClip);
const cvG = el('g', { 'clip-path': 'url(#cvClip)' }, gCv);
const satR = (w, S) => w / S;            // linhas retas a partir da origem: e = eᵥ / S
const SL = 0.7;                          // TML: 70% de grau de saturação (PF C70)
function pathFn(fn, a, b) { let d = ''; for (let w = a; w <= b + 1e-9; w += (b - a) / 80) d += (d ? ' L' : 'M') + f1(xw(w)) + ',' + f1(yr(fn(w))); return d; }
const s100 = el('path', { d: pathFn(w => satR(w, 1), W0, W1), fill: 'none', stroke: H.cinza, 'stroke-width': 3, 'stroke-dasharray': '10 8' }, cvG);
const s80 = el('path', { d: pathFn(w => satR(w, SL), W0, W1), fill: 'none', stroke: H.ambar, 'stroke-width': 4.5 }, cvG);
const s100L = tx(gCv, xw(0.66) + 12, yr(0.66) + 6, 'S = 100%', { 'font-size': 19, 'font-weight': 700, fill: H.cinza });
const s80L = tx(gCv, xw(0.625) + 16, yr(0.625 / SL) + 8, 'S = 70%', { 'font-size': 21, 'font-weight': 800, fill: H.ambar });
const PTS = [[0.30, 0.82], [0.38, 0.88], [0.45, 0.85], [0.52, 0.76], [0.58, 0.665], [0.64, 0.70]];
// spline Catmull-Rom pelos pontos
function crv(w) {
  const P = PTS; let i = 0; while (i < P.length - 2 && P[i + 1][0] < w) i++;
  const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)], u = (w - p1[0]) / (p2[0] - p1[0]);
  const u2 = u * u, u3 = u2 * u; return 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * u + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3);
}
let WX = 0.5; { let a = 0.45, b = 0.58; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (crv(m) > satR(m, SL)) a = m; else b = m; } WX = (a + b) / 2; }
const cvLine = el('path', { d: pathFn(crv, PTS[0][0], PTS[PTS.length - 1][0]), fill: 'none', stroke: H.azul, 'stroke-width': 5, 'stroke-linecap': 'round' }, cvG);
const cvLen = 1400; cvLine.setAttribute('stroke-dasharray', `${cvLen} ${cvLen}`);
const cvPts = PTS.map(([w, r]) => el('circle', { cx: f1(xw(w)), cy: f1(yr(r)), r: 11, fill: '#fff', stroke: H.azul, 'stroke-width': 4, opacity: 0 }, gCv));
const cvX = el('g', { opacity: 0 }, gCv);
el('line', { x1: xw(WX), x2: xw(WX), y1: yr(crv(WX)), y2: ay1, stroke: H.vermelho, 'stroke-width': 3, 'stroke-dasharray': '8 6' }, cvX);
el('circle', { cx: xw(WX), cy: yr(crv(WX)), r: 15, fill: H.amarelo, stroke: H.vermelho, 'stroke-width': 4 }, cvX);
el('rect', { x: xw(WX) - 56, y: ay1 + 12, width: 112, height: 48, rx: 24, fill: H.vermelho }, cvX); tx(cvX, xw(WX), ay1 + 45, 'TML', { 'font-size': 26, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
const cvF = el('g', { opacity: 0 }, gCv);
el('rect', { x: KX0 + 470, y: ay1 + 62, width: 360, height: 42, rx: 12, fill: '#FFF4D6' }, cvF);
txs(cvF, KX0 + 490, ay1 + 91, [['TML = 100·e', 0], ['v', 1], [' / (100·d + e', 0], ['v', 1], [')', 0]], { 'font-size': 23, 'font-weight': 800, fill: H.azul, 'font-style': 'italic' }, 23);
const cvLeg = el('g', null, gCv);
[[H.azul, 'pontos do ensaio', ''], [H.ambar, 'grau de saturação de 70%', ''], [H.cinza, 'saturação total', '10 8']].forEach(([c, s, da], i) => { el('line', { x1: KX0 + 520, x2: KX0 + 560, y1: KY0 + 34 + i * 28, y2: KY0 + 34 + i * 28, stroke: c, 'stroke-width': 4, 'stroke-dasharray': da }, cvLeg); tx(cvLeg, KX0 + 572, KY0 + 40 + i * 28, s, { 'font-size': 18, fill: H.texto }); });

/* ---- 10. controle dos lotes ---- */
const gLot = panel(1040, 260, 820, 520, 'Umidade de cada lote × TML', 'controle antes do embarque');
const LX0 = 1200, LX1 = 1600, LTX = LX0 + 0.66 * (LX1 - LX0);
const LMG = LTX - 0.1 * (LX1 - LX0);
el('rect', { x: LMG, y: 380, width: LTX - LMG, height: 312, fill: '#FFE7B3', opacity: .8 }, gLot);
tx(gLot, (LMG + LTX) / 2, 372, 'folga ≥ 0,2%', { 'font-size': 17, 'font-weight': 700, fill: H.ambar, 'text-anchor': 'middle' });
const LOTS = [[0.45, true], [0.54, true], [0.8, false]].map(([v, ok], i) => {
  const y = 400 + i * 110, g = el('g', { opacity: 0 }, gLot);
  tx(g, 1080, y + 28, `Lote ${i + 1}`, { 'font-size': 24, 'font-weight': 700, fill: H.azul });
  el('rect', { x: LX0, y, width: LX1 - LX0, height: 40, rx: 20, fill: '#EEF2F5' }, g);
  const b = el('rect', { x: LX0, y, width: 0, height: 40, rx: 20, fill: ok ? H.verde : H.vermelho }, g);
  const p = el('g', { opacity: 0 }, g); el('rect', { x: 1640, y: y - 4, width: 190, height: 48, rx: 24, fill: ok ? H.verde : H.vermelho }, p); tx(p, 1735, y + 28, ok ? 'Liberado' : 'Não embarca', { 'font-size': 21, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
  return { g, b, p, v, y };
});
el('line', { x1: LTX, x2: LTX, y1: 375, y2: 690, stroke: H.azul, 'stroke-width': 4, 'stroke-dasharray': '10 6' }, gLot);
el('rect', { x: LTX - 44, y: 690, width: 88, height: 40, rx: 20, fill: H.amarelo }, gLot); tx(gLot, LTX, 717, 'TML', { 'font-size': 22, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });

/* ---- 11. produtos: pelotas × pellet feed ---- */
const gPf = panel(1040, 270, 820, 540, 'Nossos produtos', 'minério de ferro da Samarco');
const pfL = el('g', null, gPf), pfR = el('g', { opacity: 0 }, gPf);
el('rect', { x: 1080, y: 380, width: 360, height: 300, rx: 14, fill: '#F1F4F7' }, pfL);
for (let i = 0; i < 21; i++) { const r = 20 + rnd(i) * 5, x = 1130 + (i % 7) * 44 + (Math.floor(i / 7) % 2) * 20, y = 630 - Math.floor(i / 7) * 40; el('circle', { cx: f1(x), cy: f1(y), r: f1(r), fill: ['#4a4f55', '#5c5249', '#3f4348'][i % 3], stroke: '#2a2d31', 'stroke-width': 2 }, pfL); }
tx(pfL, 1260, 430, 'Pelotas', { 'font-size': 28, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
tx(gPf, 1260, 720, 'nosso principal produto', { 'font-size': 20, fill: H.texto, 'text-anchor': 'middle' });
el('rect', { x: 1460, y: 380, width: 360, height: 300, rx: 14, fill: '#F6EFEA' }, pfR);
for (let i = 0; i < 520; i++) { const u = rnd(i * 3.1), v = Math.pow(rnd(i * 5.7), 1.4), x = 1640 + (u - 0.5) * 300 * (1 - v * 0.9), y = 665 - v * 170; el('circle', { cx: f1(x), cy: f1(y), r: f1(2.5 + rnd(i) * 2.5), fill: ['#7a4a37', '#5e3528', '#8d5b47'][i % 3] }, pfR); }
tx(pfR, 1640, 430, 'Pellet feed', { 'font-size': 28, 'font-weight': 800, fill: H.minerio, 'text-anchor': 'middle' });
tx(pfR, 1640, 720, 'finos de minério de ferro', { 'font-size': 20, fill: H.texto, 'text-anchor': 'middle' });
const pfWarn = pill(gPf, 1640, 772, 'cuidado redobrado: TML', H.ambar, '#fff', 19, 'middle'); pfWarn.setAttribute('opacity', 0);
const pfRing = el('rect', { x: 1455, y: 375, width: 370, height: 310, rx: 18, fill: 'none', stroke: H.amarelo, 'stroke-width': 5, opacity: 0 }, gPf);

/* ---- 12. garantia do certificado ---- */
const gVal = el('g', { opacity: 0 }, gPan);
el('rect', { x: 960, y: 260, width: 900, height: 560, rx: 16, fill: '#fff', filter: 'url(#sh)' }, gVal);
tx(gVal, 1410, 340, 'Cada certificado é uma garantia', { 'font-size': 36, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
tx(gVal, 1410, 382, 'o navio só parte com a segurança comprovada', { 'font-size': 22, fill: H.texto, 'text-anchor': 'middle' });
const VALI = ['Tripulação', 'Navio', 'Carga'].map((s, i) => {
  const g = el('g', { opacity: 0 }, gVal), cx = 1130 + i * 280, cy = 540;
  el('circle', { cx, cy, r: 92, fill: '#E6EEF5' }, g); el('circle', { cx, cy, r: 92, fill: 'none', stroke: H.amarelo, 'stroke-width': 5 }, g);
  const st = { stroke: H.azul, 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  if (i === 0) { el('circle', Object.assign({ cx, cy: cy - 26, r: 20 }, st), g); el('path', Object.assign({ d: `M${cx - 38},${cy + 42} Q${cx - 36},${cy + 2} ${cx},${cy + 2} Q${cx + 36},${cy + 2} ${cx + 38},${cy + 42}` }, st), g); }
  if (i === 1) { el('path', Object.assign({ d: `M${cx - 56},${cy + 6} L${cx + 56},${cy + 6} L${cx + 40},${cy + 34} L${cx - 44},${cy + 34} Z M${cx - 40},${cy + 6} L${cx - 40},${cy - 26} L${cx - 14},${cy - 26} L${cx - 14},${cy + 6} M${cx - 30},${cy - 26} L${cx - 30},${cy - 42}` }, st), g); el('path', Object.assign({ d: `M${cx - 62},${cy + 52} q15,-10 30,0 t30,0 t30,0 t30,0` }, st), g); }
  if (i === 2) { el('path', { d: `M${cx - 58},${cy + 36} L${cx},${cy - 40} L${cx + 58},${cy + 36} Z`, fill: H.minerio, stroke: H.azul, 'stroke-width': 6, 'stroke-linejoin': 'round' }, g); }
  tx(g, cx, cy + 140, s, { 'font-size': 28, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
  return g;
});

/* ---- 13. método atual ---- */
const gMet = panel(1100, 300, 760, 380, null, null);
el('rect', { x: 1100, y: 300, width: 760, height: 92, rx: 16, fill: H.azul }, gMet); el('rect', { x: 1100, y: 360, width: 760, height: 32, fill: H.azul }, gMet);
tx(gMet, 1136, 360, 'Proctor-Fagerberg C70', { 'font-size': 32, 'font-weight': 800, fill: '#fff' });
const METR = [['Método do Código IMSBC para concentrados', 'o nosso minério passa por concentração'], ['Martelo de 350 g · queda livre de 20,0 cm', 'guiado por um tubo-guia'], ['5 camadas · 25 golpes por camada', 'TML na linha de 70% de grau de saturação']].map(([a, b], i) => {
  const g = el('g', { opacity: 0 }, gMet), y = 450 + i * 80;
  el('circle', { cx: 1150, cy: y, r: 20, fill: H.amarelo }, g); el('path', { d: `M${1140},${y} l7,8 l14,-16`, fill: 'none', stroke: H.azul, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  tx(g, 1186, y - 4, a, { 'font-size': 24, 'font-weight': 800, fill: H.azul }); tx(g, 1186, y + 24, b, { 'font-size': 19, fill: H.texto }); return g;
});

/* ---- 14. o trabalho do laboratório ---- */
const gRig = el('g', { opacity: 0 }, gPan);
el('rect', { width: 1920, height: 1080, fill: 'url(#gVig)' }, gRig);
el('rect', { x: 1000, y: 250, width: 860, height: 560, rx: 16, fill: H.azul, filter: 'url(#sh)' }, gRig);
el('image', { href: './logo-branca.svg', x: 1050, y: 300, width: 220, height: 48 }, gRig);
tx(gRig, 1050, 410, 'O trabalho do nosso laboratório', { 'font-size': 38, 'font-weight': 800, fill: '#fff' });
tx(gRig, 1050, 452, 'por trás de cada navio que sai do nosso porto', { 'font-size': 22, fill: '#CFE3F1' });
const RIGR = ['Ensaios feitos com rigor', 'Código IMSBC · Guia TML Ibram · ISO 3082 e 3087', 'Proctor-Fagerberg C70 e compactador automático', 'Novas medições: sensor infravermelho e robô'].map((s, i) => {
  const g = el('g', { opacity: 0 }, gRig), y = 530 + i * 64;
  el('circle', { cx: 1072, cy: y - 8, r: 18, fill: H.amarelo }, g);
  el('path', { d: `M${1063},${y - 8} l6,7 l12,-14`, fill: 'none', stroke: H.azul, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  tx(g, 1106, y, s, { 'font-size': 25, 'font-weight': 700, fill: '#fff' }); return g;
});

/* ---- 15. de Germano a Ubu (minerodutos) ---- */
const gMap = panel(1040, 240, 820, 640, 'De Germano a Ubu', 'o caminho do nosso concentrado');
el('rect', { x: 1072, y: 350, width: 756, height: 290, rx: 12, fill: '#EAF2E6' }, gMap);
el('path', { d: 'M1690,350 C1660,430 1700,500 1640,560 C1610,595 1600,620 1590,640 L1828,640 L1828,350 Z', fill: '#cfe6f3' }, gMap);
tx(gMap, 1752, 610, 'Oceano Atlântico', { 'font-size': 17, fill: '#4f87a6', 'font-style': 'italic', 'text-anchor': 'middle' });
const MPD = 'M1180,430 C1320,400 1420,520 1500,520 C1560,520 1580,560 1622,566';
const mapPipes = [-7, 0, 7].map(o => { const e = el('path', { d: MPD, fill: 'none', stroke: H.cinza, 'stroke-width': 3.2, transform: `translate(0,${o})` }, gMap); e.setAttribute('stroke-dasharray', '700 700'); return e; });
const mapRef = el('path', { d: MPD, fill: 'none', stroke: 'none' }, gMap);
const mapDots = [0, 1, 2].map(() => el('circle', { r: 8, fill: H.minerio, stroke: '#fff', 'stroke-width': 2.5, opacity: 0 }, gMap));
[[1180, 430, 'Germano (MG)', 'mina e concentração', -1], [1622, 566, 'Ubu (ES)', 'filtragem, pelotização e porto', 1]].forEach(([x, y, a, b, k]) => {
  el('circle', { cx: x, cy: y, r: 13, fill: H.amarelo, stroke: H.azul, 'stroke-width': 4 }, gMap);
  tx(gMap, x + (k < 0 ? -10 : -20), y + (k < 0 ? -26 : 44), a, { 'font-size': 22, 'font-weight': 800, fill: H.azul, 'text-anchor': k < 0 ? 'start' : 'end' });
  tx(gMap, x + (k < 0 ? -10 : -20), y + (k < 0 ? -52 : 68), b, { 'font-size': 16, fill: H.texto, 'text-anchor': k < 0 ? 'start' : 'end' });
});
const MST = [['3', 'minerodutos'], ['395 km', 'de extensão'], ['≈ 3 dias', 'de trânsito por remessa'], ['2 h', 'qualidade monitorada a cada']].map(([a, b], i) => {
  const g = el('g', { opacity: 0 }, gMap), x = 1072 + i * 192;
  el('rect', { x, y: 664, width: 180, height: 188, rx: 14, fill: i === 3 ? '#FFF4D6' : '#E6EEF5' }, g);
  if (i === 3) { tx(g, x + 90, 708, b, { 'font-size': 15, fill: H.texto, 'text-anchor': 'middle' }); tx(g, x + 90, 780, a, { 'font-size': 52, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' }); }
  else { tx(g, x + 90, 760, a, { 'font-size': a.length > 3 ? 40 : 56, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' }); tx(g, x + 90, 806, b, { 'font-size': 16, fill: H.texto, 'text-anchor': 'middle' }); }
  return g;
});

/* ---- 16. do pátio ao laboratório ---- */
const gInc = panel(1040, 250, 820, 600, 'Do pátio ao laboratório', 'amostragem do pellet feed empilhado');
el('line', { x1: 1090, x2: 1490, y1: 470, y2: 470, stroke: H.linha, 'stroke-width': 6, 'stroke-linecap': 'round' }, gInc);
const incT = el('line', { x1: 1090, x2: 1090, y1: 470, y2: 470, stroke: H.azul, 'stroke-width': 6, 'stroke-linecap': 'round' }, gInc);
const CUPS = ['30 min', '1 h', '1 h 30', '2 h'].map((s, i) => {
  const x = 1190 + i * 100, g = el('g', null, gInc);
  el('circle', { cx: x, cy: 470, r: 7, fill: H.azul }, g); tx(g, x, 512, s, { 'font-size': 17, 'font-weight': 700, fill: H.texto, 'text-anchor': 'middle' });
  el('path', { d: `M${x - 22},${375} L${x - 17},${435} L${x + 17},${435} L${x + 22},${375}`, fill: '#F4F7FA', stroke: H.cinza, 'stroke-width': 3 }, g);
  const f = el('rect', { x: x - 18, y: 434, width: 36, height: 0, fill: H.minerio }, g);
  return { f, x };
});
tx(gInc, 1090, 556, 'incrementos do amostrador automático', { 'font-size': 17, fill: H.cinza });
const incArr = el('path', { d: 'M1500,420 L1548,420 M1536,408 L1550,420 L1536,432', fill: 'none', stroke: H.azul, 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0 }, gInc);
const incLab = el('g', { opacity: 0 }, gInc);
el('rect', { x: 1562, y: 360, width: 262, height: 122, rx: 14, fill: H.azul }, incLab);
tx(incLab, 1693, 412, 'Laboratório', { 'font-size': 26, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' }); tx(incLab, 1693, 448, 'a cada 2 h', { 'font-size': 20, fill: H.amarelo, 'text-anchor': 'middle', 'font-weight': 700 });
const INCR = [['Homogeneização', 'da amostra'], ['Ensaios físicos e químicos', 'umidade e qualidade do material'], ['Composto para o ensaio de TML', 'amostra representativa do material empilhado']].map(([a, b], i) => {
  const g = el('g', { opacity: 0 }, gInc), y = 616 + i * 72, hi = i === 2;
  el('rect', { x: 1080, y: y - 34, width: 744, height: 62, rx: 12, fill: hi ? '#FFF4D6' : '#F1F5F8' }, g);
  el('circle', { cx: 1112, cy: y - 3, r: 15, fill: hi ? H.ambar : H.azul }, g);
  el('path', { d: `M${1105},${y - 3} l5,6 l10,-12`, fill: 'none', stroke: '#fff', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  tx(g, 1142, y + 4, a, { 'font-size': 22, 'font-weight': 800, fill: H.azul }); tx(g, 1820, y + 4, b, { 'font-size': 16, fill: H.texto, 'text-anchor': 'end' });
  return g;
});

/* ---- 17. pátio: material identificado ---- */
const gPat = panel(1040, 250, 820, 520, 'Pátio de estocagem', 'umidade e qualidade de cada pilha');
const PATR = [true, true, false].map((ok, i) => {
  const g = el('g', { opacity: 0 }, gPat), y = 380 + i * 120;
  el('rect', { x: 1072, y: y - 44, width: 756, height: 100, rx: 14, fill: '#F4F7FA' }, g);
  el('path', { d: `M${1092},${y + 36} L${1132},${y - 22} L${1172},${y + 36} Z`, fill: H.minerio }, g);
  tx(g, 1192, y + 14, `Pilha ${i + 1}`, { 'font-size': 24, 'font-weight': 800, fill: H.azul });
  const chips = ['umidade', 'química', 'física'].map((c, k) => { const cg = el('g', { opacity: 0 }, g), x = 1312 + k * 112; el('rect', { x, y: y - 14, width: 104, height: 38, rx: 19, fill: '#E3ECF3' }, cg); tx(cg, x + 52, y + 12, c + ' ✓', { 'font-size': 16, 'font-weight': 700, fill: H.azul, 'text-anchor': 'middle' }); return cg; });
  const st = el('g', { opacity: 0 }, g); el('rect', { x: 1652, y: y - 18, width: 164, height: 46, rx: 23, fill: ok ? H.verde : H.ambar }, st);
  tx(st, 1734, y - 1, ok ? 'dentro da' : 'fora da', { 'font-size': 15, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' }); tx(st, 1734, y + 18, 'especificação', { 'font-size': 15, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
  return { g, chips, st };
});

/* ---- 18. ISO 3082 e sala de controle ---- */
const gISO1 = el('g', { opacity: 0 }, gPan);
el('rect', { x: 1220, y: 250, width: 640, height: 190, rx: 16, fill: H.azul, filter: 'url(#sh)' }, gISO1);
tx(gISO1, 1260, 340, 'ISO 3082', { 'font-size': 64, 'font-weight': 800, fill: '#fff' });
tx(gISO1, 1260, 390, 'Minérios de ferro · procedimentos de amostragem', { 'font-size': 21, fill: '#CFE3F1' });
tx(gISO1, 1260, 418, 'e preparação de amostras', { 'font-size': 21, fill: '#CFE3F1' });
el('rect', { x: 1584, y: 296, width: 240, height: 44, rx: 22, fill: H.amarelo }, gISO1); tx(gISO1, 1704, 326, 'embarque', { 'font-size': 21, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
const gSup = panel(1100, 250, 760, 640, 'Sala de controle', 'supervisório da amostragem no embarque');
['cortes', 'ritmo', 'massa por porão'].forEach((c, i) => { const x = 1132 + [0, 120, 230][i], w = [108, 98, 190][i]; el('rect', { x, y: 360, width: w, height: 40, rx: 20, fill: '#E3ECF3' }, gSup); tx(gSup, x + w / 2, 387, c, { 'font-size': 18, 'font-weight': 700, fill: H.azul, 'text-anchor': 'middle' }); });
el('rect', { x: 1132, y: 430, width: 696, height: 400, rx: 12, fill: '#0f2b40' }, gSup);
const SUPB = [0, 1, 2, 3, 4].map(i => {
  const x = 1172 + i * 132;
  el('rect', { x, y: 470, width: 84, height: 250, rx: 6, fill: '#1d3d55' }, gSup);
  const b = el('rect', { x, y: 720, width: 84, height: 0, rx: 6, fill: H.minerio }, gSup);
  tx(gSup, x + 42, 752, `Porão ${i + 1}`, { 'font-size': 17, 'font-weight': 700, fill: '#CFE3F1', 'text-anchor': 'middle' });
  const dots = []; for (let k = 0; k < 6; k++) dots.push(el('circle', { cx: x + 10 + k * 13, cy: 786, r: 5, fill: '#2d5470' }, gSup));
  return { b, dots };
});
tx(gSup, 1148, 818, 'cortes', { 'font-size': 14, fill: '#8fb3cc' });

/* ---- 19. plano amostral ---- */
const gPlan = panel(1060, 260, 800, 500, 'Plano amostral', 'umidade dos finos embarcados');
el('rect', { x: 1092, y: 370, width: 290, height: 300, rx: 14, fill: H.azul }, gPlan);
tx(gPlan, 1237, 470, 'ISO', { 'font-size': 34, 'font-weight': 800, fill: '#CFE3F1', 'text-anchor': 'middle' }); tx(gPlan, 1237, 540, '3082', { 'font-size': 66, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
tx(gPlan, 1237, 600, 'critérios da norma', { 'font-size': 19, fill: H.amarelo, 'text-anchor': 'middle', 'font-weight': 700 });
const planPlus = tx(gPlan, 1420, 545, '+', { 'font-size': 70, 'font-weight': 800, fill: H.ambar, 'text-anchor': 'middle', opacity: 0 });
const PLN = []; for (let i = 0; i < 8; i++) { const x = 1508 + (i % 4) * 78, y = 430 + Math.floor(i / 4) * 86; el('circle', { cx: x, cy: y, r: 30, fill: '#EEF2F5', stroke: H.linha, 'stroke-width': 3 }, gPlan); const c = el('circle', { cx: x, cy: y, r: 30, fill: H.ambar, opacity: 0 }, gPlan); const t = tx(gPlan, x, y + 9, String(i + 1), { 'font-size': 24, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle', opacity: 0 }); PLN.push([c, t]); }
const planTx = el('g', { opacity: 0 }, gPlan);
tx(planTx, 1625, 626, 'no mínimo 8 análises', { 'font-size': 26, 'font-weight': 800, fill: H.ambar, 'text-anchor': 'middle' });
tx(planTx, 1625, 658, 'de umidade · mais segurança', { 'font-size': 19, fill: H.texto, 'text-anchor': 'middle' });

/* ---- 20. umidade oficial · ISO 3087 ---- */
const gIso = panel(1040, 230, 820, 680, 'Umidade oficial · ISO 3087', 'determinação do teor de umidade do lote');
function icoTray(g, x, y) { el('path', { d: `M${x - 34},${y - 8} L${x - 28},${y + 16} L${x + 28},${y + 16} L${x + 34},${y - 8} Z`, fill: '#c7cdd2', stroke: H.azul, 'stroke-width': 3 }, g); el('path', { d: `M${x - 26},${y - 8} Q${x},${y - 30} ${x + 26},${y - 8} Z`, fill: H.minerio }, g); }
function icoOven(g, x, y) { el('rect', { x: x - 34, y: y - 30, width: 68, height: 60, rx: 6, fill: '#fff', stroke: H.azul, 'stroke-width': 3 }, g); el('rect', { x: x - 24, y: y - 20, width: 34, height: 34, rx: 3, fill: '#ff9a3c' }, g); el('circle', { cx: x + 22, cy: y - 12, r: 4, fill: H.azul }, g); el('circle', { cx: x + 22, cy: y + 4, r: 4, fill: H.azul }, g); }
function icoMeter(g, x, y) { el('rect', { x: x - 30, y: y - 30, width: 60, height: 60, rx: 10, fill: '#fff', stroke: H.azul, 'stroke-width': 3 }, g); el('rect', { x: x - 20, y: y - 20, width: 40, height: 18, rx: 3, fill: '#0d2a20' }, g); tx(g, x, y - 6, '%', { 'font-size': 14, 'font-weight': 800, fill: '#38e08a', 'text-anchor': 'middle' }); el('circle', { cx: x, cy: y + 15, r: 9, fill: '#c7cdd2', stroke: H.azul, 'stroke-width': 2 }, g); }
const ISOR = [[icoTray, '1 kg de amostra por bandeja', 'compostos parciais da carga embarcada'], [icoOven, 'Estufa com circulação de ar', '105 ± 5 °C · resultado oficial de umidade'], [icoMeter, 'Análises intermediárias', 'analisador de umidade · decisões mais rápidas']].map(([ic, a, b], i) => {
  const g = el('g', { opacity: 0 }, gIso), y = 380 + i * 128;
  el('rect', { x: 1072, y: y - 52, width: 756, height: 108, rx: 14, fill: i === 1 ? '#FFF4D6' : '#F1F5F8' }, g);
  el('circle', { cx: 1140, cy: y + 2, r: 44, fill: '#E3ECF3' }, g); ic(g, 1140, y + 2);
  tx(g, 1206, y - 4, a, { 'font-size': 26, 'font-weight': 800, fill: H.azul }); tx(g, 1206, y + 28, b, { 'font-size': 19, fill: H.texto });
  return g;
});
const isoNote = el('g', { opacity: 0 }, gIso);
el('rect', { x: 1072, y: 762, width: 756, height: 112, rx: 14, fill: '#E7F5EC' }, isoNote);
tx(isoNote, 1096, 804, 'Analisador × estufa', { 'font-size': 21, 'font-weight': 800, fill: H.verde });
tx(isoNote, 1096, 836, 'Diferença aleatória, sem vício: resultados estatisticamente', { 'font-size': 18, fill: H.texto });
tx(isoNote, 1096, 862, 'iguais (p-valor > 0,05).', { 'font-size': 18, fill: H.texto });

/* ---- 21. umidade por porão × TML ---- */
const gHold = panel(1060, 240, 800, 640, 'Umidade por porão × TML', 'controle durante o carregamento · ilustrativo');
const HB0 = 780, HTML = 420, HMG = 462;
el('rect', { x: 1100, y: HTML, width: 620, height: HMG - HTML, fill: '#FFE7B3', opacity: .85 }, gHold);
el('line', { x1: 1100, x2: 1720, y1: HTML, y2: HTML, stroke: H.vermelho, 'stroke-width': 4 }, gHold);
el('line', { x1: 1100, x2: 1720, y1: HMG, y2: HMG, stroke: H.ambar, 'stroke-width': 3, 'stroke-dasharray': '9 6' }, gHold);
el('rect', { x: 1732, y: HTML - 22, width: 92, height: 44, rx: 22, fill: H.vermelho }, gHold); tx(gHold, 1778, HTML + 8, 'TML', { 'font-size': 22, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
const hMg = el('g', { opacity: 0 }, gHold); tx(hMg, 1732, HMG + 28, 'folga', { 'font-size': 17, 'font-weight': 800, fill: H.ambar }); tx(hMg, 1732, HMG + 50, 'mínima', { 'font-size': 17, 'font-weight': 800, fill: H.ambar }); tx(hMg, 1732, HMG + 74, '0,2%', { 'font-size': 22, 'font-weight': 800, fill: H.ambar });
el('line', { x1: 1100, x2: 1720, y1: HB0, y2: HB0, stroke: H.texto, 'stroke-width': 2.5 }, gHold);
const HBV = [0.58, 0.64, 0.61, 0.65, 0.62];
const HBARS = HBV.map((v, i) => { const x = 1130 + i * 120; const b = el('rect', { x, y: HB0, width: 74, height: 0, rx: 6, fill: H.verde }, gHold); tx(gHold, x + 37, HB0 + 30, `Porão ${i + 1}`, { 'font-size': 17, 'font-weight': 700, fill: H.texto, 'text-anchor': 'middle' }); return b; });
const hAvg = el('g', { opacity: 0 }, gHold); el('line', { x1: 1100, x2: 1720, y1: 0, y2: 0, stroke: H.azul, 'stroke-width': 3, 'stroke-dasharray': '4 6' }, hAvg); tx(hAvg, 1106, -10, 'média da carga', { 'font-size': 17, 'font-weight': 700, fill: H.azul });
const hStop = el('g', { opacity: 0 }, gHold); el('rect', { x: 1100, y: 818, width: 620, height: 48, rx: 24, fill: H.vermelho }, hStop); tx(hStop, 1410, 850, 'Folga menor que 0,2% → embarque interrompido', { 'font-size': 20, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
const hY = (v) => HB0 - v * (HB0 - 330);

/* ---- 22. precauções no embarque ---- */
const gPrec = panel(1060, 250, 800, 560, 'Precauções no embarque', 'regras de umidade · pátio e porto');
const PRECR = [['Inspeção visual das pilhas e dos porões', 'logo após a atracação do navio'], ['Com chuva, só o porão em carregamento fica aberto', 'os demais porões permanecem fechados'], ['Camada de fundo das pilhas retida', 'de 0,5 a 1,5 m, a parte mais úmida não embarca'], ['Filtros nos pocetos do navio', 'fornecidos pela Samarco antes do embarque']].map(([a, b], i) => {
  const g = el('g', { opacity: 0 }, gPrec), y = 380 + i * 104;
  el('circle', { cx: 1108, cy: y, r: 22, fill: H.amarelo }, g);
  el('path', { d: `M${1097},${y} l8,9 l15,-18`, fill: 'none', stroke: H.azul, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  tx(g, 1146, y + 2, a, { 'font-size': 24, 'font-weight': 800, fill: H.azul }); tx(g, 1146, y + 32, b, { 'font-size': 19, fill: H.texto });
  return g;
});

/* ---- 23. preparação da amostra ---- */
const gPrep = panel(1060, 220, 800, 740, 'Preparação da amostra', 'conforme o nosso procedimento');
const PREPR = [['Amostra ≥ 60 kg (≥ 20 L)', 'amostragem conforme a ISO 3082'], ['Divisor rotativo', 'homogeneização e redução para 40 a 60 kg'], ['Peneira de 5,0 mm', 'desagregação do material'], ['≥ 8 alíquotas de 5,0 a 5,1 kg', 'fechadas e identificadas, sem perder umidade'], ['1 alíquota para caracterização', 'química, física, mineralógica e densidade']].map(([a, b], i) => {
  const g = el('g', { opacity: 0 }, gPrep), y = 318 + i * 124;
  el('rect', { x: 1092, y, width: 736, height: 96, rx: 14, fill: i === 4 ? '#FFF4D6' : '#F1F5F8' }, g);
  el('circle', { cx: 1140, cy: y + 48, r: 26, fill: i === 4 ? H.ambar : H.azul }, g); tx(g, 1140, y + 58, String(i + 1), { 'font-size': 26, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
  tx(g, 1186, y + 42, a, { 'font-size': 25, 'font-weight': 800, fill: H.azul }); tx(g, 1186, y + 74, b, { 'font-size': 19, fill: H.texto });
  if (i < 4) el('path', { d: `M1140,${y + 98} L1140,${y + 122} M1132,${y + 112} L1140,${y + 122} L1148,${y + 112}`, fill: 'none', stroke: H.cinza, 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
  return g;
});

/* ---- 24. contador de golpes ---- */
const gCnt = panel(1400, 240, 460, 400, 'Compactação', 'Proctor-Fagerberg C70');
el('circle', { cx: 1510, cy: 470, r: 78, fill: '#EEE5DF', stroke: H.cinza, 'stroke-width': 6 }, gCnt);
tx(gCnt, 1510, 586, 'vista de cima', { 'font-size': 15, fill: H.cinza, 'text-anchor': 'middle' });
const CDOTS = []; for (let j = 0; j < 25; j++) { const [u, v] = blowPos(j); CDOTS.push(el('circle', { cx: f1(1510 + u / 0.026 * 54), cy: f1(470 + v / 0.026 * 54), r: 9, fill: H.minerio, opacity: 0 }, gCnt)); }
const cntHit = el('circle', { r: 14, fill: 'none', stroke: H.amarelo, 'stroke-width': 4, opacity: 0 }, gCnt);
tx(gCnt, 1622, 410, 'camada', { 'font-size': 18, fill: H.cinza }); const cntL = tx(gCnt, 1622, 462, '1 de 5', { 'font-size': 38, 'font-weight': 800, fill: H.azul });
tx(gCnt, 1622, 506, 'golpe', { 'font-size': 18, fill: H.cinza }); const cntB = tx(gCnt, 1622, 558, '0 de 25', { 'font-size': 38, 'font-weight': 800, fill: H.azul });
const cntFast = pill(gCnt, 1630, 610, 'imagem acelerada', H.ambar, '#fff', 16, 'middle'); cntFast.setAttribute('opacity', 0);

/* ---- 25. confiabilidade ---- */
const gQual = panel(1040, 230, 820, 600, 'Confiabilidade do ensaio', 'controles do nosso laboratório');
const QUALR = [['Aparato verificado todo mês', 'pesos e medidas do molde e do martelo'], ['Curva atualizada em até 6 meses', 'ou quando o material ou o processo mudam'], ['Prova de proficiência dos analistas', 'ensaios em duplicata · diferença média ≤ 0,2 p.p. no TML'], ['Balança e estufa verificadas', 'nível, calibração e temperatura']].map(([a, b], i) => {
  const g = el('g', { opacity: 0 }, gQual), y = 362 + i * 112;
  el('rect', { x: 1072, y: y - 44, width: 756, height: 96, rx: 14, fill: i === 2 ? '#FFF4D6' : '#F1F5F8' }, g);
  el('circle', { cx: 1118, cy: y + 4, r: 24, fill: H.amarelo }, g);
  el('path', { d: `M${1106},${y + 4} l8,9 l16,-19`, fill: 'none', stroke: H.azul, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
  tx(g, 1160, y - 2, a, { 'font-size': 25, 'font-weight': 800, fill: H.azul }); tx(g, 1160, y + 30, b, { 'font-size': 19, fill: H.texto });
  return g;
});

/* ---- etiquetas ancoradas no 3D ---- */
const PFTOP = new THREE.Vector3(0.05, 0.226, 0.0);
const TAGS = [
  { a: N['01'] + 1.5, b: E('01') + 0.4, k: () => proj(new THREE.Vector3(0, -2.6, 0), CHUTE), dx: 90, dy: -170, t: 'Shiploader (carregador de navios)', bg: '#c4542a' },
  { a: N['01'] + 3.5, b: E('01') + 0.4, k: () => proj(new THREE.Vector3(HOLDS[3], 2.6, 2.0), HULL), dx: 60, dy: 110, t: 'Porões do navio graneleiro', bg: H.minerio },
  { a: N['01'] + 2.2, b: E('01') + 0.4, k: () => proj(new THREE.Vector3(-22, PIERBELT.y, PIERBELT.z)), dx: -40, dy: 150, t: 'Píer de Ubu · correia transportadora', bg: H.azul },
  { a: N['05'] + 2.0, b: E('05') + 0.2, k: () => proj(shipAnchors.side, HULL), dx: 60, dy: 120, t: 'Balanço das ondas', bg: H.azul },
  { a: N['05'] + 3.6, b: E('05') + 0.2, k: () => proj(shipAnchors.engine, HULL), dx: -60, dy: 130, t: 'Vibração do motor', bg: H.azul },
  // pátio
  { a: N['y2'] + 0.8, b: N['y2'] + 7.6, k: () => proj(yardAnchors.bldg, YARD), dx: -60, dy: 60, t: 'Filtragem', bg: H.azul },
  { a: N['y2'] + 2.6, b: N['y2'] + 7.6, k: () => proj(yardAnchors.belt, YARD), dx: -40, dy: 130, t: 'Correia para o pátio', bg: H.cinza },
  { a: N['y2'] + 4.2, b: N['y2'] + 7.6, k: () => proj(yardAnchors.pileB, YARD), dx: 60, dy: -110, t: 'Pátio de estocagem · empilhadeira', bg: H.minerio },
  { a: N['y2'] + 8.6, b: E('y2') + 0.4, k: () => proj(yardAnchors.sampler, YARD), dx: -80, dy: -110, t: 'Amostrador automático · a cada 30 min', bg: H.azul },
  { a: N['y3'] + 1.2, b: E('y3') + 0.3, k: () => proj(yardAnchors.box, YARD), dx: 40, dy: 120, t: 'Amostra → laboratório a cada 2 h', bg: H.ambar },
  { a: N['y4'] + 2.0, b: E('y4') + 0.4, k: () => proj(yardAnchors.pileA, YARD), dx: -50, dy: -90, t: 'Pilha 1', bg: H.minerio },
  { a: N['y4'] + 2.4, b: E('y4') + 0.4, k: () => proj(yardAnchors.pileB, YARD), dx: -40, dy: -90, t: 'Pilha 2', bg: H.minerio },
  { a: N['y4'] + 2.8, b: E('y4') + 0.4, k: () => proj(yardAnchors.pileC, YARD), dx: 50, dy: -80, t: 'Pilha 3', bg: H.minerio },
  // embarque
  { a: N['u1'] + 4.6, b: N['u1'] + 9.6, k: () => proj(towerAnchors.top, TOWER), dx: -60, dy: -100, t: 'Torre de amostragem', bg: H.azul },
  { a: N['u1'] + 6.4, b: N['u1'] + 9.6, k: () => proj(towerAnchors.cut, TOWER), dx: -80, dy: 120, t: 'Cortadores automáticos', bg: H.cinza },
  // laboratório
  { a: E('13') - 5.6, b: E('13') + 0.3, k: () => proj(pfAnchors.mould, PF), dx: -120, dy: 90, t: 'Cilindro de compactação', bg: H.azul },
  { a: E('13') - 5.0, b: E('13') + 0.3, k: () => proj(pfAnchors.collar, PF), dx: 120, dy: 40, t: 'Colar (extensão removível)', bg: H.cinza },
  { a: E('13') - 4.2, b: E('13') + 0.3, k: () => proj(pfAnchors.hammer, HAMMER), dx: -140, dy: -70, t: 'Martelo de 350 g', bg: H.minerio },
  { a: E('13') - 3.2, b: E('13') + 0.3, k: () => proj(pfAnchors.tube, TUBE), dx: 120, dy: -80, t: 'Tubo-guia · queda livre de 20 cm', bg: H.azul },
  { a: N['pr'] + 9.4, b: E('pr') + 0.3, k: () => proj(labAnchors.trays, LAB), dx: 40, dy: 150, t: '8 alíquotas de 5,0 a 5,1 kg', bg: H.azul },
  { a: N['pr'] + 12.8, b: E('pr') + 0.3, k: () => proj(labAnchors.tray0, LAB), dx: -60, dy: -150, t: 'Caracterização', bg: H.ambar },
  { a: N['pr'] + 14.0, b: E('pr') + 0.3, k: () => proj(labAnchors.pyc, LAB), dx: 40, dy: -120, t: 'Picnômetro · densidade', bg: H.cinza },
  { a: N['14'] + 1.0, b: N['14'] + 4.2, k: () => proj(labAnchors.trays, LAB), dx: 40, dy: 150, t: 'Teores de umidade crescentes', bg: H.azul },
  { a: N['15'] + 1.0, b: N['15'] + 5.2, k: () => proj(PFTOP, PF), dx: 110, dy: -60, t: 'Excesso acima do molde: máx. 10 mm', bg: H.vermelho },
  { a: N['15'] + 6.8, b: E('15') + 0.4, k: () => proj(labAnchors.scale, LAB), dx: 140, dy: 90, t: 'Pesagem', bg: H.azul },
  { a: N['15'] + 8.8, b: E('15') + 0.4, k: () => proj(labAnchors.oven, LAB), dx: 60, dy: -140, t: 'Secagem em estufa', bg: H.ambar },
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
  { c: 0, a: C('pf'), b: N['01'] - 0.1, n: '01', t: 'Nossos produtos', d: ['Pelotas de minério de ferro e, cada vez mais, pellet feed.'] },
  { c: 0, a: C('01'), b: N['02'] - 0.1, n: '01', t: 'Embarque no porto de Ubu', d: ['O shiploader carrega os porões do navio, um a um.'] },
  { c: 0, a: C('02'), b: N['03'] - 0.1, n: '01', t: 'Água entre os grãos', d: ['No porto, a carga parece sólida e estável.'] },
  { c: 1, a: C('03'), b: N['04'] - 0.1, n: '02', t: 'Código IMSBC · IMO', d: ['Finos de minério de ferro: carga do Grupo A,', 'que pode se liquefazer.'] },
  { c: 1, a: C('04'), b: WIPE[0], n: '02', t: 'O que é o TML', d: ['Teor máximo de umidade para o transporte seguro da carga.'] },
  { c: 2, a: C('05'), b: N['06'] - 0.1, n: '03', t: 'No mar: balanço e vibração', d: ['As ondas e o motor sacodem e compactam a carga.'] },
  { c: 2, a: C('06'), b: N['07'] - 0.1, n: '03', t: 'Umidade abaixo do TML', d: ['Grãos em contato: a carga se mantém firme.'] },
  { c: 2, a: C('07'), b: N['08'] - 0.1, n: '!', t: 'Umidade acima do TML', d: ['A compactação expulsa a água para cima: a pressão', 'da água aumenta e os grãos perdem o contato.'] },
  { c: 2, a: C('08'), b: N['09'] - 0.1, n: '!', t: 'Liquefação', d: ['A carga passa a se comportar como um fluido.'] },
  { c: 2, a: C('09'), b: N['10'] - 0.1, n: '!', t: 'Perda de estabilidade', d: ['A carga escorre para o lado mais baixo e não volta:', 'inclinação permanente e risco de emborcamento.'] },
  { c: 3, a: C('y1'), b: N['y2'] - 0.1, n: '04', t: 'Do concentrado ao pátio', d: ['Germano (MG) → Ubu (ES): 3 minerodutos, 395 km.', 'Qualidade de cada remessa acompanhada a cada 2 h.'] },
  { c: 3, a: C('y2'), b: N['y3'] - 0.1, n: '04', t: 'Amostragem para o pátio', d: ['Amostrador automático na correia da filtragem:', 'uma amostra a cada 30 minutos.'] },
  { c: 3, a: C('y3'), b: N['y4'] - 0.1, n: '04', t: 'Amostra no laboratório', d: ['A cada 2 h: ensaios físicos e químicos', 'e composto para o ensaio de TML.'] },
  { c: 3, a: C('y4'), b: WIPE[2], n: '04', t: 'Material identificado', d: ['Umidade e qualidade de cada pilha conhecidas', 'antes do embarque.'] },
  { c: 4, a: C('u1'), b: N['u2'] - 0.1, n: '05', t: 'Amostragem no embarque', d: ['ISO 3082: torres de amostragem e cortadores automáticos.', 'Cortes, ritmo e massa acompanhados por porão.'] },
  { c: 4, a: C('u2'), b: N['u3'] - 0.1, n: '05', t: 'Plano amostral', d: ['Critérios da ISO 3082 e, no mínimo,', 'oito análises de umidade.'] },
  { c: 4, a: C('u3'), b: N['u4'] - 0.1, n: '05', t: 'Umidade oficial · ISO 3087', d: ['1 kg por bandeja, estufa a 105 ± 5 °C.', 'Análises intermediárias com analisador de umidade.'] },
  { c: 4, a: C('u4'), b: N['u5'] - 0.1, n: '05', t: 'Folga mínima de 0,2%', d: ['Média da carga e de cada porão abaixo do TML.', 'Folga menor: o embarque é interrompido.'] },
  { c: 4, a: C('u5'), b: N['11'] - 0.1, n: '05', t: 'Precauções no embarque', d: ['Inspeção das pilhas e dos porões, porões fechados', 'na chuva e camada de fundo retida.'] },
  { c: 4, a: C('11'), b: N['val'] - 0.1, n: '05', t: 'Dois certificados', d: ['TML: validade de 6 meses.', 'Umidade: média por porão, assinado pelo comandante.'] },
  { c: 4, a: C('val'), b: WIPE[3], n: '05', t: 'Não é um número qualquer', d: ['Cada certificado é a garantia de uma viagem segura.'] },
  { c: 5, a: C('12'), b: N['13'] - 0.1, n: '06', t: 'TML no nosso laboratório', d: ['Ensaio Proctor-Fagerberg: Código IMSBC,', 'Guia TML do Ibram e normas ISO.'] },
  { c: 5, a: C('13'), b: N['pr'] - 0.1, n: '06', t: 'Proctor-Fagerberg C70', d: ['Método do Código IMSBC para minérios concentrados.', 'Martelo de 350 g em queda livre de 20 cm.'] },
  { c: 5, a: C('pr'), b: N['14'] - 0.1, n: '06', t: 'Preparação da amostra', d: ['≥ 60 kg → divisor rotativo → peneira de 5,0 mm', '→ no mínimo 8 alíquotas de 5,0 a 5,1 kg.'] },
  { c: 5, a: C('14'), b: N['15'] - 0.1, n: '06', t: 'Compactação', d: ['Umidades crescentes, a partir de ~50% de saturação.', '5 camadas · 25 golpes por camada.'] },
  { c: 5, a: C('15'), b: N['16'] - 0.1, n: '06', t: 'Pesagem e secagem', d: ['Excesso acima do molde: no máximo 10 mm.', 'Umidade e massa seca de cada ponto.'] },
  { c: 6, a: C('16'), b: N['17'] - 0.1, n: '07', t: 'Índice de vazios e saturação', d: ['Quanto dos vazios entre os grãos está ocupado por água.'] },
  { c: 6, a: C('17'), b: WIPE[4], n: '07', t: 'TML: 70% de saturação', d: ['Cruzamento da curva de compactação', 'com a linha de 70% de grau de saturação.'] },
  { c: 6, a: C('18'), b: WIPE[5], n: '07', t: 'Controle de cada lote', d: ['Abaixo do TML, com a folga exigida: liberado.', 'Acima do TML: a carga não embarca.'] },
  { c: 7, a: C('q'), b: N['rig'] - 0.3, n: '08', t: 'Confiabilidade do ensaio', d: ['Aparato verificado todo mês · curva em até 6 meses.', 'Proficiência dos analistas: diferença ≤ 0,2 p.p.'] },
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
const bA = tx(badge, 0, 42, 'TML', { 'font-size': 23, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle', 'letter-spacing': 2 });
const bB = tx(badge, 0, 40, 'Laboratório Samarco', { 'font-size': 20, 'font-weight': 600, fill: '#fff' });

/* ---- barra de capítulos ---- */
const CHIPS = ['Embarque', 'O que é o TML', 'Riscos no mar', 'Controle no pátio', 'Umidade no embarque', 'Ensaio do TML', 'Curva e TML', 'Confiabilidade'];
const gProg = el('g', { opacity: 0 }, gHud), chipW = (1580 - (CHIPS.length - 1) * 8) / CHIPS.length;
const chips = CHIPS.map((c, i) => {
  const g = el('g', { transform: `translate(${f1(56 + i * (chipW + 8))},1018)` }, gProg);
  const r = el('rect', { width: f1(chipW), height: 40, rx: 20, fill: '#FFFFFF', stroke: H.linha, 'stroke-width': 2 }, g);
  const tt = tx(g, chipW / 2, 26, c, { 'font-size': 16, 'font-weight': 600, fill: H.cinza, 'text-anchor': 'middle' });
  return { r, tt };
});
const logo = el('image', { href: './logo-azul.svg', x: 1694, y: 1020, width: 172, height: 38, opacity: 0 }, gHud);
const logoBg = el('rect', { x: 1680, y: 1012, width: 200, height: 54, rx: 27, fill: '#fff', opacity: 0 }, gHud); gHud.insertBefore(logoBg, logo);

/* ---- transição (cortina azul) ---- */
const gWipe = el('g', { opacity: 0 }, gHud);
el('rect', { x: 0, y: 0, width: 2400, height: 1080, fill: H.azul }, gWipe);
el('rect', { x: 2390, y: 0, width: 26, height: 1080, fill: H.amarelo }, gWipe);
el('image', { href: './logo-branca.svg', x: 960, y: 510, width: 280, height: 61 }, gWipe);

/* ---- abertura ---- */
const gTitle = el('g', null, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gTitle);
el('image', { href: './logo-branca.svg', x: 130, y: 120, width: 280, height: 61 }, gTitle);
const tA = el('g', null, gTitle);
tx(tA, 130, 400, 'LABORATÓRIO SAMARCO · SEGURANÇA NO TRANSPORTE MARÍTIMO', { 'font-size': 24, 'font-weight': 800, fill: H.amarelo, 'letter-spacing': 3 });
tx(tA, 130, 540, 'TML', { 'font-size': 150, 'font-weight': 800, fill: '#fff', 'letter-spacing': 2 });
tx(tA, 130, 610, 'Limite de Umidade Transportável', { 'font-size': 44, 'font-weight': 700, fill: '#fff' });
tx(tA, 130, 662, 'Controle de umidade e ensaio Proctor-Fagerberg C70', { 'font-size': 30, fill: '#CFE3F1' });
// motivo: ondas + silhueta do navio
const tWave = el('path', { fill: 'none', stroke: H.amarelo, 'stroke-width': 4, opacity: .9 }, gTitle);
const tWaveLen = 1800; tWave.setAttribute('stroke-dasharray', `${tWaveLen} ${tWaveLen}`);
{ let d = ''; for (let x = 130; x <= 1790; x += 10) d += (d ? ' L' : 'M') + `${x},${f1(860 + 12 * Math.sin(x * 0.02))}`; tWave.setAttribute('d', d); }
const tShip = el('path', { d: 'M0,0 L330,0 L300,46 L22,46 Z M20,0 L20,-50 L80,-50 L80,0 M40,-50 L40,-72 L60,-72 L60,-50', fill: '#ffffff', opacity: .14 }, gTitle);

/* ---- encerramento ---- */
const gEnd = el('g', { opacity: 0 }, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gEnd);
el('image', { href: './logo-branca.svg', x: 820, y: 210, width: 280, height: 61 }, gEnd);
tx(gEnd, 960, 380, 'NÓS, DO LABORATÓRIO DA SAMARCO', { 'font-size': 26, 'font-weight': 800, fill: H.amarelo, 'text-anchor': 'middle', 'letter-spacing': 3 });
tx(gEnd, 960, 470, 'Esperamos que tenham compreendido', { 'font-size': 66, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
tx(gEnd, 960, 548, 'a importância do ensaio de TML', { 'font-size': 66, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
const endP = el('g', null, gEnd);
['Proctor-Fagerberg C70', 'IMSBC · ISO 3082 · ISO 3087', 'Segurança do porto ao destino'].forEach((s, i) => {
  const w = [400, 440, 460][i], x = [280, 710, 1180][i]; const g = el('g', null, endP);
  el('rect', { x, y: 640, width: w, height: 62, rx: 31, fill: 'none', stroke: H.amarelo, 'stroke-width': 2.5 }, g);
  tx(g, x + w / 2, 680, s, { 'font-size': 23, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
});
const endT = tx(gEnd, 960, 820, 'Obrigado pela visita!', { 'font-size': 40, 'font-weight': 700, fill: H.amarelo, 'text-anchor': 'middle' });

function layout() {
  TAGS.forEach(tg => { tg.w = tg.txt.getComputedTextLength() + 44; tg.rect.setAttribute('width', f1(tg.w)); });
  STEPS.forEach(s => s.bg.setAttribute('width', f1(Math.max(...s.tt.map(e => e.getComputedTextLength())) + 196)));
  const wa = bA.getComputedTextLength() + 44, wb = bB.getComputedTextLength(), w = wa + wb + 60;
  bR0.setAttribute('width', f1(w)); bR1.setAttribute('width', f1(wa)); bA.setAttribute('x', f1(10 + wa / 2)); bB.setAttribute('x', f1(10 + wa + 22));
  badge.setAttribute('transform', `translate(${f1(1864 - w)},46)`);
  FIT.forEach(f => f());
}
function setPill(p, s, bg) { if (p._t.textContent !== s) { p._t.textContent = s; p._fit(); } p._r.setAttribute('fill', bg); }

/* ============================================================
   quadro
   ============================================================ */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), _w = new THREE.Vector3();
const hide = (im) => { im.count = 0; im.instanceMatrix.needsUpdate = true; };
const SEA_SKY = new THREE.Color('#9fb3c2'), LAB_BG = new THREE.Color('#e6ebef'), _cw = new THREE.Color(), _cw2 = new THREE.Color();

function renderPort(t, plan, empty) {
  PORT.visible = true; COAST.visible = true; sea.visible = true; LAB.visible = false; YARD.visible = false;
  scene.background.copy(SKY); scene.fog.color.copy(SKY); scene.fog.near = 90; scene.fog.far = 260;
  sunFor(0, -4, 34);
  waves(t, 0.12, 0);
  const st = empty ? { f: [0, 0, 0, 0, 0], lx: HOLDS[2], on: 0 } : loadState(plan, t);
  const avg = st.f.reduce((a, b) => a + b, 0) / 5;
  SHIP.position.set(0, 0.9 * (1 - avg) + Math.sin(t * 0.7) * 0.03, 0); HULL.rotation.set(0, 0, 0);
  COVERS.forEach(c => c.visible = false);
  PILES.forEach((p, i) => { const f = st.f[i]; if (f < 0.01) { p.visible = false; return; } p.visible = true; p.scale.set(0.6 + 1.6 * f, 0.15 + 1.85 * f, 0.7 + 1.9 * f); });
  LOADER.position.x = st.lx;
  const deckY = SHIP.position.y + 2.0;
  LOADER.updateMatrixWorld(true);
  const len = Math.max(0.5, 11.8 - 0.3 - 1.4 - (deckY + 1.4)); CHUTE2.scale.y = len; CHUTE2.position.y = -1.4 - len / 2;
  // minério na correia da lança
  BOOM.updateMatrixWorld(true);
  let n = 0;
  for (let i = 0; i < BELTORE.count; i++) {
    const z = -5.0 + frac(rnd(i) + t * 0.25) * 13.0; if (!st.on) break;
    _p.set((rnd(i + 3) - .5) * 0.7, 0.58 + rnd(i + 5) * 0.08, z).applyMatrix4(BOOM.matrixWorld);
    _e.set(rnd(i) * 6, rnd(i + 1) * 6, 0); _q.setFromEuler(_e); _s.setScalar(0.8 + rnd(i + 2) * 0.8); _m.compose(_p, _q, _s); BELTORE.setMatrixAt(n++, _m);
  }
  BELTORE.count = n; BELTORE.instanceMatrix.needsUpdate = true;
  // jato caindo da bica até a pilha
  CHUTE.updateMatrixWorld(true); _w.set(0, -1.4 - len, 0).applyMatrix4(CHUTE.matrixWorld);
  const hi = HOLDS.indexOf(HOLDS.reduce((a, b) => Math.abs(b - st.lx) < Math.abs(a - st.lx) ? b : a));
  const topY = SHIP.position.y + 0.5 + PILES[hi].scale.y * (PILES[hi].visible ? 1 : 0);
  n = 0;
  if (st.on) for (let i = 0; i < STREAM.count; i++) {
    const ph = frac(rnd(i * 2.1) + t * 1.4), y = _w.y - ph * (_w.y - topY), sp = 0.12 + ph * 0.25;
    _p.set(_w.x + (rnd(i + 7) - .5) * sp, y, _w.z + (rnd(i + 9) - .5) * sp);
    _e.set(rnd(i) * 6 + t, rnd(i + 1) * 6, 0); _q.setFromEuler(_e); _s.setScalar(0.9 + rnd(i + 2)); _m.compose(_p, _q, _s); STREAM.setMatrixAt(n++, _m);
  }
  STREAM.count = n; STREAM.instanceMatrix.needsUpdate = true;
  n = 0;
  if (st.on) for (let i = 0; i < DUST.count; i++) {
    const ph = frac(rnd(i * 3.3) + t * 0.35); _p.set(_w.x + (rnd(i + 1) - .5) * 3 * ph, topY + 0.3 + ph * 2.2, _w.z + (rnd(i + 2) - .5) * 3 * ph);
    _s.setScalar(0.4 + ph * 1.1); _q.identity(); _m.compose(_p, _q, _s); DUST.setMatrixAt(n++, _m);
  }
  DUST.count = n; DUST.instanceMatrix.needsUpdate = true;
  // correia do cais (alimentação)
  n = 0;
  if (st.on) for (let i = 0; i < QBELT.count; i++) {
    const x = -110 + frac(rnd(i * 1.3) + t * 0.12) * (st.lx - 16 + 110); _p.set(x, PIERBELT.y + 0.06 + rnd(i + 4) * 0.08, PIERBELT.z + (rnd(i + 5) - .5) * 0.8);
    _e.set(rnd(i) * 6, rnd(i + 1) * 6, 0); _q.setFromEuler(_e); _s.setScalar(0.9 + rnd(i + 2) * 0.7); _m.compose(_p, _q, _s); QBELT.setMatrixAt(n++, _m);
  }
  QBELT.count = n; QBELT.instanceMatrix.needsUpdate = true;
  hide(FOAM);
}

function renderSea(t) {
  PORT.visible = false; COAST.visible = false; sea.visible = true; LAB.visible = false; YARD.visible = false;
  const storm = seg(t, N['08'], N['09'] + 2);
  scene.background.copy(SKY).lerp(SEA_SKY, storm); scene.fog.color.copy(scene.background); scene.fog.near = 60; scene.fog.far = 220;
  sunFor(0, 0, 30);
  const amp = 0.75 + 0.4 * storm, sx = t * 3.2; waves(t, amp, sx);
  const phi = rollAt(t);
  SHIP.position.set(0, -0.05 + 0.18 * Math.sin(t * 1.1) - 0.2 * storm, 0);
  HULL.rotation.set(phi, 0, 0.015 * Math.sin(t * 0.9 + 1));
  COVERS.forEach(c => c.visible = true);
  PILES.forEach(p => { p.visible = true; p.scale.set(2.2, 1.95, 2.6); });
  [BELTORE, STREAM, QBELT, DUST].forEach(hide);
  // espuma (esteira e onda de proa)
  let n = 0;
  for (let i = 0; i < FOAM.count; i++) {
    const r = rnd(i * 1.9), side = rnd(i + 4) < .5 ? -1 : 1, ph = frac(r + t * 0.22);
    let x, z, s;
    if (i < 90) { x = -22 - ph * 55; z = side * (1.5 + ph * 10 + rnd(i + 6) * 2); s = 0.4 + ph * 1.6; }
    else { x = 21 - ph * 40; z = side * (3.9 + ph * 1.2 + rnd(i + 6) * 0.6); s = 0.35 + rnd(i + 2) * 0.5; }
    _p.set(x, waveY(x + sx, z, t, amp) + 0.08, z); _q.identity(); _s.set(s, 1, s * 0.7); _m.compose(_p, _q, _s); FOAM.setMatrixAt(n++, _m);
  }
  FOAM.count = n; FOAM.instanceMatrix.needsUpdate = true;
  return phi;
}

function renderYard(t) {
  PORT.visible = false; COAST.visible = false; sea.visible = false; LAB.visible = false; SHIP.visible = false; YARD.visible = true;
  scene.background.copy(SKY); scene.fog.color.copy(SKY); scene.fog.near = 140; scene.fog.far = 420;
  sunFor(YX - 10, 12, 75);
  [BELTORE, FOAM].forEach(hide);
  const { YB, YZ, SMPX, STX, STY, STZ } = YARDP;
  // cortador do amostrador: atravessa a correia periodicamente
  const cp = frac((t - N['y2']) / 3.2), sw = cp < 0.22 ? ease(cp / 0.22) : 1 - ease(seg(cp, 0.5, 0.75));
  SCUT.position.z = YZ - 1.7 + 3.4 * (cp < 0.22 ? sw : (cp < 0.5 ? 1 : 1 - seg(cp, 0.5, 0.75)));
  // minério na correia
  let n = 0;
  for (let i = 0; i < QBELT.count; i++) {
    const x = -34 + frac(rnd(i * 1.3) + t * 0.09) * (STX - 1 + 34); _p.set(YX + x, YB + 0.08 + rnd(i + 4) * 0.08, YZ + (rnd(i + 5) - .5) * 0.8);
    _e.set(rnd(i) * 6, rnd(i + 1) * 6, 0); _q.setFromEuler(_e); _s.setScalar(1.1 + rnd(i + 2) * 0.9); _m.compose(_p, _q, _s); QBELT.setMatrixAt(n++, _m);
  }
  QBELT.count = n; QBELT.instanceMatrix.needsUpdate = true;
  // jato da empilhadeira sobre a pilha
  const topY = 4.4; n = 0;
  for (let i = 0; i < STREAM.count; i++) {
    const ph = frac(rnd(i * 2.1) + t * 1.2), y = STY - 0.6 - ph * (STY - 0.6 - topY), sp = 0.2 + ph * 0.5;
    _p.set(YX + STX + (rnd(i + 7) - .5) * sp, y, STZ + 0.6 + (rnd(i + 9) - .5) * sp);
    _e.set(rnd(i) * 6 + t, rnd(i + 1) * 6, 0); _q.setFromEuler(_e); _s.setScalar(1.3 + rnd(i + 2)); _m.compose(_p, _q, _s); STREAM.setMatrixAt(n++, _m);
  }
  STREAM.count = n; STREAM.instanceMatrix.needsUpdate = true;
  n = 0;
  for (let i = 0; i < DUST.count; i++) {
    const ph = frac(rnd(i * 3.3) + t * 0.3); _p.set(YX + STX + (rnd(i + 1) - .5) * 4 * ph, topY + 0.2 + ph * 2.4, STZ + 0.6 + (rnd(i + 2) - .5) * 4 * ph);
    _s.setScalar(0.5 + ph * 1.4); _q.identity(); _m.compose(_p, _q, _s); DUST.setMatrixAt(n++, _m);
  }
  DUST.count = n; DUST.instanceMatrix.needsUpdate = true;
}

function renderLab(t) {
  PORT.visible = false; COAST.visible = false; sea.visible = false; LAB.visible = true; SHIP.visible = false; YARD.visible = false;
  scene.background.copy(LAB_BG); scene.fog.color.copy(LAB_BG); scene.fog.near = 30; scene.fog.far = 80;
  sunFor(LABX, 0, 6);
  [BELTORE, STREAM, QBELT, DUST, FOAM].forEach(hide);
  const s = pfState(t);
  LAYERS.forEach((m, i) => { m.visible = s.vis[i] && s.th[i] > 0.001; m.position.y = s.bases[i]; m.scale.y = Math.max(0.001, s.th[i]); });
  // tubo-guia: repousa na superfície; muda de posição a cada golpe
  const [bu, bv] = s.blowK >= 0 ? blowPos(s.blowK) : [0, 0];
  const t15 = N['15'] + 0.3, lift = ease(seg(t, t15, t15 + 0.8)), cl = ease(seg(t, t15 + 0.5, t15 + 1.3));
  TUBE.position.set(bu * (1 - lift), s.surf + lift * 0.5, bv * (1 - lift));
  TUBE.visible = lift < 0.98; TUBE.children.forEach(c => { if (c.material && c.material.transparent) c.material.opacity = 0.32 * (1 - lift); });
  HAMMER.position.y = s.blowK >= 0 ? hammerY(s.blowPh) : (t < N['13'] + 2 ? 0.0 : 0);
  // demonstração da queda antes da 1ª camada
  if (t > N['13'] + 0.2 && t < Math.min(LT[0].fill, E('13') + 0.6)) HAMMER.position.y = hammerY(frac((t - N['13']) / 1.1));
  COLLAR.position.y = cl * 0.25; COLLAR.visible = cl < 0.98;
  // corpo de prova vai para a balança
  const mv = ease(seg(t, N['15'] + 5.5, N['15'] + 6.9));
  PF.position.set(lerp(0, 0.55, mv), lerp(0.95, 0.95 + 0.072, mv) + Math.sin(mv * Math.PI) * 0.08, lerp(0, -0.02, mv));
  scaleDisp.material.color.set(mv > 0.99 ? '#38e08a' : '#0d2a20');
  ovenWin.material.emissiveIntensity = seg(t, N['15'] + 8.4, N['15'] + 9.4) * (0.45 + 0.12 * Math.sin(t * 4));
  // alíquotas: iguais na preparação; a 1ª vai para a caracterização; as demais recebem umidades crescentes
  TRAYS.forEach((g, i) => {
    let y = 0.95;
    if (i === 0) y += 0.04 * Math.sin(Math.PI * seg(t, N['pr'] + 12.6, N['pr'] + 13.4));
    else { const a = N['14'] + 0.8 + (i - 1) * 0.45; y += 0.03 * Math.sin(Math.PI * seg(t, a, a + 0.6)); const u = seg(t, a + 0.2, a + 0.6); TRAYHEAP[i].color.set('#8a5a46').lerp(_cw.set('#9c6a54').lerp(_cw2.set('#3a2017'), (i - 1) / 6), u); }
    g.position.y = y;
  });
}

function render(t) {
  cam(t);
  const sc = sceneAt(t);
  SHIP.visible = sc !== 'lab' && sc !== 'yard';
  let phi = 0;
  if (sc === 'port1') renderPort(t, PLAN1, false);
  else if (sc === 'yard') renderYard(t);
  else if (sc === 'port2') renderPort(t, PLAN2, false);
  else if (sc === 'port3') renderPort(t, PLAN3, false);
  else if (sc === 'sea') phi = renderSea(t);
  else renderLab(t);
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
  const hudO = win(t, N['pf'] - 0.6, N['fim'] - 0.3, .6);
  op(badge, hudO); op(gProg, hudO); op(logo, hudO); op(logoBg, hudO);
  let act = -1; STEPS.forEach(s => { if (t >= s.a - .3) act = s.c; }); if (t >= N['rig'] - 0.5) act = -1;
  chips.forEach((c, i) => { const on = i === act, done = i < act;
    c.r.setAttribute('fill', on ? H.azul : (done ? '#E3ECF3' : '#FFFFFF')); c.r.setAttribute('stroke', on ? H.amarelo : H.linha); c.r.setAttribute('stroke-width', on ? 3 : 2); c.tt.setAttribute('fill', on ? '#FFFFFF' : (done ? H.azul : H.cinza)); });

  // grãos
  const mO = Math.max(win(t, N['02'] + 0.6, N['03'] - 0.1, .5), win(t, N['07'] + 0.1, N['08'] - 0.1, .5)); op(gMic, mO); tr(gMic, (1 - eo(mO)) * 40, 0);
  if (mO > 0) {
    const s7 = t > N['07'] - 1, cp = s7 ? ease(seg(t, N['07'] + 0.6, N['07'] + 3.6)) : 0, wu = s7 ? ease(seg(t, N['07'] + 2.6, N['07'] + 5.6)) : 0, sp = s7 ? ease(seg(t, N['07'] + 6.0, N['07'] + 9.0)) : 0;
    GRAINS.forEach(g => {
      const yc = GB - (GB - g.y) * lerp(1, 0.86, cp), ys = GB - (GB - g.y) * 1.2 + 7 * Math.sin(t * 2.2 + g.i);
      const x = g.x + sp * 9 * Math.sin(t * 1.4 + g.i * 1.7), y = lerp(yc, ys, sp) + (s7 ? 0 : 0.6 * Math.sin(t * 3 + g.i));
      g.c.setAttribute('cx', f1(x)); g.c.setAttribute('cy', f1(y)); g.c.setAttribute('r', f1(g.r * lerp(1, 0.9, sp)));
    });
    const topG = GB - 22 - 7 * 40 * lerp(1, 0.86, cp) - 26, wh = 46 * wu * (1 - sp);
    micFree.setAttribute('y', f1(topG - wh)); micFree.setAttribute('height', f1(Math.max(0, wh)));
    micWaterAll.setAttribute('fill', sp > 0 ? '#8fd0f0' : '#BFE3F6');
    ARROWS.forEach((a, i) => { op(a.g, wu * (1 - sp * 0.6)); tr(a.g, a.x, a.y - 14 * frac(t * 0.9 + i * 0.3)); });
    if (!s7) setPill(micLab, 'Grãos em contato · água nos vazios', H.azul);
    else if (sp > 0.3) setPill(micLab, 'Grãos sem contato: a carga se liquefaz', H.vermelho);
    else if (wu > 0.2) setPill(micLab, 'Água expulsa para cima · pressão da água ↑', H.ambar);
    else setPill(micLab, 'Balanço e vibração compactam a carga', H.azul);
  }

  // corte do porão
  const sO = Math.max(win(t, N['06'] + 0.8, N['07'] - 0.1, .5), win(t, N['08'] + 0.1, N['10'] + 2.2, .5)); op(gSec, sO); tr(gSec, (1 - eo(sO)) * 40, 0);
  if (sO > 0) {
    const liq = t > N['08'] - 0.5 ? ease(seg(t, N['08'] + 0.4, N['08'] + 3.0)) : 0;
    const ang = -phi;   // rotação SVG (anti-horário = bordo esquerdo desce)
    hullG.setAttribute('transform', `translate(${PVX},${PVY}) rotate(${f1(ang / DEG)})`);
    const rip = (x) => liq * 7 * Math.sin(x * 0.03 + t * 3.4);
    const slope = Math.tan(phi);
    let poly;
    if (liq <= 0) poly = cargoPoly(pileF);
    else { const c = fluidC(slope, rip); poly = cargoPoly(x => lerp(pileF(x), c + x * slope + rip(x), liq)); }
    const d = 'M' + poly.top.map(p => p.map(f1).join(',')).join(' L') + ' L' + poly.bot.slice().reverse().map(p => p.map(f1).join(',')).join(' L') + ' Z';
    cargoP.setAttribute('d', d); cargoTex.setAttribute('d', 'M' + poly.top.map(p => `${f1(p[0])},${f1(p[1] + 22)}`).join(' L'));
    tr(cgDot, poly.cx, poly.cy); op(cgDot, liq);
    // mar (frente e fundo)
    let sw = ''; for (let x = CX; x <= CX + CW; x += 20) sw += (sw ? ' L' : 'M') + `${x},${f1(PVY + 8 * Math.sin(x * 0.012 + t * 1.6))}`;
    secSeaF.setAttribute('d', sw + ` L${CX + CW},${CY + CH} L${CX},${CY + CH} Z`); secSeaB.setAttribute('d', sw + ` L${CX + CW},${CY + CH} L${CX},${CY + CH} Z`);
    const L = listAt(t), r = 200;
    secArc.setAttribute('d', L > 0.01 ? `M${PVX},${PVY - r} A${r},${r} 0 0 0 ${f1(PVX - r * Math.sin(phi))},${f1(PVY - r * Math.cos(phi))}` : '');
    op(secVert, L > 0.01 ? 1 : 0);
    if (liq <= 0) setPill(secLab, 'Umidade abaixo do TML · carga estável', H.verde);
    else if (L < 0.08) setPill(secLab, 'Umidade acima do TML · carga liquefeita', H.vermelho);
    else setPill(secLab, 'Inclinação permanente · perda de estabilidade', H.vermelho);
  }

  // IMSBC
  const iO = win(t, N['03'] + 0.6, N['04'] - 0.1, .5); op(gIm, iO); tr(gIm, (1 - eo(iO)) * 40, 0); op(imA, seg(t, N['03'] + 4.5, N['03'] + 5.1));
  // régua do TML
  const tO = win(t, N['04'] + 0.5, WIPE[0] - 0.1, .5); op(gTm, tO); tr(gTm, (1 - eo(tO)) * 40, 0);
  if (tO > 0) { const u = 0.5 + 0.5 * Math.sin((t - N['04']) * 0.9 - 1.4); const x = lerp(BX0 + 60, BX1 - 60, u); tr(tmPtr, x, BYb - 2); tmPtrT.setAttribute('fill', x < TMLX ? H.verde : H.vermelho); }
  // regra
  const rO = win(t, N['10'] + 4.6, WIPE[1] + 0.2, .6); op(gRule, rO); tr(ruleRow, 0, (1 - eo(seg(t, N['10'] + 4.6, N['10'] + 5.4))) * 20);
  // certificados
  const cO = win(t, N['11'] + 2.4, N['val'] - 0.1, .5); op(gCert, cO);
  CERTS.forEach((c, i) => { const a = N['11'] + [4.2, 11.0][i]; op(c.g, seg(t, a - 1.2, a - 0.6)); op(c.seal, seg(t, a, a + 0.4)); });
  // selo do laboratório
  const lO = win(t, N['12'] + 1.0, E('12') + 0.4, .5); op(gLabB, lO); tr(gLabB, (1 - eo(lO)) * 40, 0);
  LBP.forEach((g, i) => op(g, seg(t, N['12'] + 3.0 + i * 1.2, N['12'] + 3.5 + i * 1.2)));
  // fórmulas
  const fO = win(t, N['16'] + 0.4, N['17'] - 0.1, .5); op(gFm, fO); tr(gFm, (1 - eo(fO)) * 40, 0);
  FROWS.forEach((g, i) => op(g, seg(t, N['16'] + 0.6 + i * 0.35, N['16'] + 1.0 + i * 0.35))); FEQ.forEach((g, i) => op(g, seg(t, N['16'] + [2.2, 2.8, 3.6, 5.0][i], N['16'] + [2.6, 3.2, 4.0, 5.4][i])));
  // curva
  const kO = win(t, N['17'] - 0.1, WIPE[4], .5); op(gCv, kO); tr(gCv, (1 - eo(kO)) * 40, 0);
  if (kO > 0) {
    cvPts.forEach((p, i) => op(p, seg(t, N['17'] + 0.4 + i * 0.35, N['17'] + 0.7 + i * 0.35)));
    cvLine.setAttribute('stroke-dashoffset', f1(cvLen * (1 - ease(seg(t, N['17'] + 2.0, N['17'] + 3.6)))));
    op(s80, seg(t, N['17'] + 3.8, N['17'] + 4.4)); op(s80L, seg(t, N['17'] + 3.8, N['17'] + 4.4)); op(s100, 0.25 + 0.75 * seg(t, N['17'] + 3.8, N['17'] + 4.4)); op(s100L, seg(t, N['17'] + 3.8, N['17'] + 4.4));
    op(cvX, seg(t, N['17'] + 6.2, N['17'] + 6.8)); op(cvF, seg(t, N['17'] + 7.4, N['17'] + 8.0));
  }
  // lotes
  const qO = win(t, N['18'] + 0.6, WIPE[5], .5); op(gLot, qO); tr(gLot, (1 - eo(qO)) * 40, 0);
  LOTS.forEach((l, i) => { const a = N['18'] + 1.4 + i * 1.6; op(l.g, seg(t, a - 0.3, a)); l.b.setAttribute('width', f1(l.v * (LX1 - LX0) * eo(seg(t, a, a + 1.0)))); op(l.p, seg(t, a + 1.0, a + 1.4)); });

  // transições
  let wp = -1; WIPE.forEach(w => { if (t > w - 0.55 && t < w + 0.55) wp = (t - (w - 0.55)) / 1.1; });
  if (wp >= 0) { op(gWipe, 1); tr(gWipe, lerp(-2420, 1920, ease(wp)), 0); } else op(gWipe, 0);
  // abertura / encerramento
  op(gTitle, 1 - ease(seg(t, N['pf'] - 1.2, N['pf'] - 0.2)));
  op(tA, eo(seg(t, .3, 1.4))); tr(tA, (1 - eo(seg(t, .3, 1.4))) * -60, 0);
  tWave.setAttribute('stroke-dashoffset', f1(tWaveLen * (1 - ease(seg(t, 0.8, 4.5)))));
  tr(tShip, lerp(1500, 1380, seg(t, 0, 10)), 840 - 46 + 4 * Math.sin(t * 1.5));
  op(gEnd, ease(seg(t, N['fim'] - 0.4, N['fim'] + 0.6)));
  op(endP, seg(t, N['fim'] + 1.4, N['fim'] + 2.0)); op(endT, seg(t, N['fim'] + 5.6, N['fim'] + 6.2));
  // produtos
  const pO = win(t, N['pf'] + 0.4, N['01'] - 0.2, .5); op(gPf, pO); tr(gPf, (1 - eo(pO)) * 40, 0);
  op(pfR, seg(t, N['pf'] + 5.0, N['pf'] + 5.6)); op(pfRing, seg(t, N['pf'] + 10.0, N['pf'] + 10.5)); op(pfWarn, seg(t, N['pf'] + 10.3, N['pf'] + 10.8));
  // garantia
  op(gVal, win(t, N['val'] + 0.1, WIPE[3] + 0.1, .5)); VALI.forEach((g, i) => { const a = N['val'] + 7.6 + i * 1.0; op(g, seg(t, a, a + 0.4)); tr(g, 0, (1 - eo(seg(t, a, a + 0.4))) * 20); });
  // método
  const meO = win(t, N['13'] + 0.4, E('13') - 5.8, .5); op(gMet, meO); tr(gMet, (1 - eo(meO)) * 40, 0); METR.forEach((g, i) => op(g, seg(t, N['13'] + [1.4, 4.4, 7.0][i], N['13'] + [1.8, 4.8, 7.4][i])));
  // trabalho do laboratório
  op(gRig, win(t, N['rig'] + 0.3, N['fim'] - 0.2, .6)); RIGR.forEach((g, i) => { const a = N['rig'] + [2.0, 3.8, 10.0, 13.4][i]; op(g, seg(t, a, a + 0.4)); });

  // --- pátio ---
  const mpO = win(t, N['y1'] + 2.4, N['y2'] - 0.2, .5); op(gMap, mpO); tr(gMap, (1 - eo(mpO)) * 40, 0);
  if (mpO > 0) {
    const dr = ease(seg(t, N['y1'] + 5.2, N['y1'] + 7.6)); mapPipes.forEach(e => e.setAttribute('stroke-dashoffset', f1(700 * (1 - dr))));
    const L = mapRef.getTotalLength();
    mapDots.forEach((d, i) => { const u = frac((t - N['y1']) * 0.09 + i / 3); const q = mapRef.getPointAtLength(u * L); d.setAttribute('cx', f1(q.x)); d.setAttribute('cy', f1(q.y)); op(d, dr * Math.min(1, u * 8, (1 - u) * 8)); });
    MST.forEach((g, i) => { const a = N['y1'] + [7.4, 8.6, 11.6, 14.0][i]; op(g, seg(t, a, a + 0.4)); tr(g, 0, (1 - eo(seg(t, a, a + 0.4))) * 16); });
  }
  const inO = win(t, N['y3'] + 0.3, N['y4'] - 0.2, .5); op(gInc, inO); tr(gInc, (1 - eo(inO)) * 40, 0);
  if (inO > 0) {
    const pr = seg(t, N['y3'] + 0.6, N['y3'] + 3.0); incT.setAttribute('x2', f1(1090 + 400 * pr));
    CUPS.forEach((c, i) => { const f = seg(pr, i / 4, (i + 1) / 4); c.f.setAttribute('y', f1(434 - 50 * f)); c.f.setAttribute('height', f1(50 * f)); });
    op(incArr, seg(t, N['y3'] + 3.0, N['y3'] + 3.4)); op(incLab, seg(t, N['y3'] + 3.2, N['y3'] + 3.6));
    INCR.forEach((g, i) => { const a = N['y3'] + [5.0, 6.8, 8.8][i]; op(g, seg(t, a, a + 0.4)); tr(g, (1 - eo(seg(t, a, a + 0.4))) * 30, 0); });
  }
  const paO = win(t, N['y4'] + 0.4, WIPE[2] - 0.1, .5); op(gPat, paO); tr(gPat, (1 - eo(paO)) * 40, 0);
  PATR.forEach((r, i) => { const a = N['y4'] + 0.8 + i * 0.5; op(r.g, seg(t, a, a + 0.4)); r.chips.forEach((c, k) => op(c, seg(t, a + 1.2 + k * 0.6, a + 1.5 + k * 0.6))); op(r.st, seg(t, N['y4'] + 5.4 + i * 0.6, N['y4'] + 5.8 + i * 0.6)); });
  // --- embarque ---
  const i1 = win(t, N['u1'] + 0.8, N['u1'] + 9.4, .5); op(gISO1, i1); tr(gISO1, (1 - eo(i1)) * 40, 0);
  const suO = win(t, N['u1'] + 9.6, N['u2'] - 0.1, .5); op(gSup, suO); tr(gSup, (1 - eo(suO)) * 40, 0);
  if (suO > 0) {
    const st = loadState(PLAN2, t);
    SUPB.forEach((h, i) => { const v = st.f[i]; h.b.setAttribute('y', f1(720 - 250 * v)); h.b.setAttribute('height', f1(250 * v));
      const nc = Math.min(6, Math.floor(v * 6.5)); h.dots.forEach((d, k) => d.setAttribute('fill', k < nc ? H.amarelo : '#2d5470')); });
  }
  const plO = win(t, N['u2'] + 0.4, N['u3'] - 0.1, .5); op(gPlan, plO); tr(gPlan, (1 - eo(plO)) * 40, 0);
  op(planPlus, seg(t, N['u2'] + 6.8, N['u2'] + 7.2)); PLN.forEach(([c, x], i) => { const a = N['u2'] + 8.2 + i * 0.32; op(c, seg(t, a, a + 0.25)); op(x, seg(t, a, a + 0.25)); }); op(planTx, seg(t, N['u2'] + 10.6, N['u2'] + 11.0));
  const isO = win(t, N['u3'] + 0.4, N['u4'] - 0.1, .5); op(gIso, isO); tr(gIso, (1 - eo(isO)) * 40, 0);
  ISOR.forEach((g, i) => { const a = N['u3'] + [5.4, 8.2, 13.0][i]; op(g, seg(t, a, a + 0.4)); tr(g, (1 - eo(seg(t, a, a + 0.4))) * 30, 0); }); op(isoNote, seg(t, N['u3'] + 15.6, N['u3'] + 16.0));
  const hoO = win(t, N['u4'] + 0.4, N['u5'] - 0.1, .5); op(gHold, hoO); tr(gHold, (1 - eo(hoO)) * 40, 0);
  if (hoO > 0) {
    const up = ease(seg(t, N['u4'] + 8.8, N['u4'] + 10.0)); let av = 0;
    HBARS.forEach((b, i) => { const g0 = eo(seg(t, N['u4'] + 1.0 + i * 0.3, N['u4'] + 1.8 + i * 0.3)); let v = HBV[i] * g0; if (i === 3) v += up * 0.075; av += v / 5;
      const y = hY(v); b.setAttribute('y', f1(y)); b.setAttribute('height', f1(HB0 - y)); b.setAttribute('fill', y < HMG + 1 ? (y < HTML + 1 ? H.vermelho : H.ambar) : H.verde); });
    tr(hAvg, 0, hY(av)); op(hAvg, seg(t, N['u4'] + 2.8, N['u4'] + 3.3)); op(hMg, seg(t, N['u4'] + 6.0, N['u4'] + 6.4)); op(hStop, seg(t, N['u4'] + 9.8, N['u4'] + 10.2));
  }
  const peO = win(t, N['u5'] + 0.4, N['11'] - 0.1, .5); op(gPrec, peO); tr(gPrec, (1 - eo(peO)) * 40, 0);
  PRECR.forEach((g, i) => { const a = N['u5'] + [0.8, 3.8, 7.2, 11.2][i]; op(g, seg(t, a, a + 0.4)); tr(g, (1 - eo(seg(t, a, a + 0.4))) * 30, 0); });
  // --- laboratório ---
  const ppO = win(t, N['pr'] + 0.3, E('pr') + 0.4, .5); op(gPrep, ppO); tr(gPrep, (1 - eo(ppO)) * 40, 0);
  PREPR.forEach((g, i) => { const a = N['pr'] + [0.6, 3.6, 6.2, 9.2, 12.8][i]; op(g, seg(t, a, a + 0.4)); tr(g, (1 - eo(seg(t, a, a + 0.4))) * 30, 0); });
  const cnO = win(t, LT[0].fill - 0.2, N['15'] + 0.4, .5); op(gCnt, cnO); tr(gCnt, (1 - eo(cnO)) * 40, 0);
  if (cnO > 0) {
    const ps = pfState(t), L = Math.max(0, ps.curL), B = ps.curL < 0 ? 0 : ps.curB;
    cntL.textContent = `${L + 1} de 5`; cntB.textContent = `${B} de 25`;
    CDOTS.forEach((d, j) => op(d, j < B ? 1 : 0));
    if (ps.blowK >= 0 && !ps.fast) { const [u, v] = blowPos(ps.blowK); cntHit.setAttribute('cx', f1(1510 + u / 0.026 * 54)); cntHit.setAttribute('cy', f1(470 + v / 0.026 * 54)); op(cntHit, 1 - ps.blowPh); } else op(cntHit, 0);
    op(cntFast, seg(t, LT[1].fill - 0.2, LT[1].fill + 0.2));
  }
  const quO = win(t, N['q'] + 0.4, N['rig'] - 0.1, .5); op(gQual, quO); tr(gQual, (1 - eo(quO)) * 40, 0);
  QUALR.forEach((g, i) => { const a = N['q'] + [2.6, 7.2, 12.0, 16.2][i]; op(g, seg(t, a, a + 0.4)); tr(g, (1 - eo(seg(t, a, a + 0.4))) * 30, 0); });
}

function imgsLoaded() { return Promise.all([...ov.querySelectorAll('image')].map(im => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = new URL(im.getAttribute('href'), location.href).href; }))); }
window.TOTAL = TOTAL;
window.renderAt = (t) => render(t);
(async () => { await document.fonts.ready; await imgsLoaded(); await logoReady; layout(); render(0); window.__ready = true; })();
