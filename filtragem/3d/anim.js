/* ============================================================
   Área de Filtragem — animação "Hoje × Proposta"
   renderAt(t) desenha o quadro do instante t (segundos)
   ============================================================ */
import { THREE, scene, camera, renderer, anchors, A, gToday, gProp, mat, FX, FZ, L1, L2, HY, RX, RZ, TY, TOWER, BOX, COLD, DIL, W, Hh, proj, ov, C } from './main.js';

const TOTAL = 93;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const eo = (x) => 1 - Math.pow(1 - x, 3);
const win = (t, a, b, f = .5) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));
const frac = (x) => x - Math.floor(x);
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const INF = 1e9;

/* ---------------- fluxo dentro dos tubos (pulsos luminosos) ---------------- */
const pulseMat = {
  hot: new THREE.MeshStandardMaterial({ color: '#ff6a3d', emissive: '#ff2a00', emissiveIntensity: .6, roughness: .3 }),
  cold: new THREE.MeshStandardMaterial({ color: '#62c0ff', emissive: '#0a70ff', emissiveIntensity: .55, roughness: .3 }),
  pulp: new THREE.MeshStandardMaterial({ color: '#c29268', emissive: '#5a3410', emissiveIntensity: .4, roughness: .4 }),
  dil: new THREE.MeshStandardMaterial({ color: '#c08aff', emissive: '#7a2be0', emissiveIntensity: .55, roughness: .3 }),
  mk: new THREE.MeshStandardMaterial({ color: '#5fe3f0', emissive: '#0a9fb0', emissiveIntensity: .55, roughness: .3 }),
};
const sphere = new THREE.SphereGeometry(1, 14, 10);
const inst = {};
for (const k in pulseMat) { inst[k] = new THREE.InstancedMesh(sphere, pulseMat[k], 2500); inst[k].frustumCulled = false; scene.add(inst[k]); }

const FLOWS = [];
function flow(pts, r, col, wins, sp = 0.62, v = 2.4) {
  const P = pts.map(p => new THREE.Vector3(...p)), cum = [0];
  for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1]));
  FLOWS.push({ P, cum, L: cum[cum.length - 1], r, col, wins, sp, v });
}
const UP = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _d = new THREE.Vector3();
function at(f, s) {
  let i = 1; while (i < f.cum.length - 1 && f.cum[i] < s) i++;
  const a = f.P[i - 1], b = f.P[i], u = (s - f.cum[i - 1]) / Math.max(1e-6, f.cum[i] - f.cum[i - 1]);
  _p.copy(a).lerp(b, clamp(u)); _d.copy(b).sub(a).normalize();
}
function fillOf(f, t) {
  let v = 0; for (const [a, b, e] of f.wins) if (t >= a && t < e) v = Math.max(v, seg(t, a, b)); return v;
}
function updateFlows(t) {
  const cnt = {}; for (const k in inst) cnt[k] = 0;
  for (const f of FLOWS) {
    const fl = fillOf(f, t) * f.L; if (fl <= 0) continue;
    const im = inst[f.col], ph = frac(t * f.v / f.sp) * f.sp;
    for (let s = ph; s < fl; s += f.sp) {
      at(f, s); _q.setFromUnitVectors(UP, _d); _s.set(f.r, 0.2, f.r); _m.compose(_p, _q, _s); im.setMatrixAt(cnt[f.col]++, _m);
    }
    if (fl < f.L) { at(f, fl); _q.setFromUnitVectors(UP, _d); _s.set(f.r * 1.12, f.r * 1.4, f.r * 1.12); _m.compose(_p, _q, _s); im.setMatrixAt(cnt[f.col]++, _m); }
  }
  for (const k in inst) { inst[k].count = cnt[k]; inst[k].instanceMatrix.needsUpdate = true; }
}

/* ---------------- roteiro ---------------- */
const T = {
  propIn: 43.6, end: 81.6,
};
const yb = A.yb, PY = A.PY, PZ = A.PZ;
const H1 = [[-6.55, 1.1, 2.75], [-6.55, L1 - 1.1, 2.75], [RX, L1 - 1.1, RZ], [RX, HY, RZ]];
const H3 = [[RX, 12.6, RZ], [RX, TY, RZ], [TOWER.x, TY, RZ], [TOWER.x, TY, TOWER.z + 1.42]];
// polpa — contínua (processo em operação)
flow([[13.2, yb + 1.9, -2.6], [13.2, yb + 1.9, BOX.z], [BOX.x + BOX.w / 2, yb + 1.9, BOX.z]], 0.17, 'pulp', [[6.0, 7.8, INF]]);
flow([[BOX.x, yb - 0.7, BOX.z], [BOX.x, PY, PZ]], 0.16, 'pulp', [[7.8, 8.4, INF]]);
flow([[BOX.x, PY, PZ], [FX[0] + 2.15, PY, PZ]], 0.15, 'pulp', [[8.4, 10.4, INF]]);
flow([[BOX.x, PY, PZ], [FX[2] + 2.15, PY, PZ]], 0.15, 'pulp', [[8.4, 10.4, INF]]);
FX.forEach(cx => flow([[cx + 2.15, PY, PZ], [cx + 2.15, L1 + 2.0, PZ]], 0.125, 'pulp', [[10.4, 11.4, INF]]));
// circuito: torre → bomba de vácuo (aquece) → bomba elétrica → recalque → torre
flow(COLD, 0.155, 'cold', [[8.4, 11.2, INF]]);
flow(A.VH, 0.12, 'hot', [[12.6, 14.0, INF]], 0.5);
flow([...H1.slice(0, 3), [RX, L2 + 0.45, RZ]], 0.18, 'hot', [[18.2, 19.8, INF]]);
flow([[RX, L2 + 0.45, RZ], [RX, 12.6, RZ]], 0.18, 'hot', [[19.8, 21.0, INF]]);
flow(H3, 0.18, 'hot', [[21.0, 23.2, INF]]);
flow(DIL, 0.085, 'dil', [[22.8, 24.2, INF]], 0.5);
flow(A.MK, 0.1, 'mk', [[36.6, 37.9, INF]], 0.5);
// PROPOSTA: derivação → barrilete de aspersão
flow([[RX, HY, RZ], [RX, HY, FZ]], 0.12, 'hot', [[56.0, 56.8, INF]], 0.5);
flow([[RX, HY, FZ], [FX[0] - 2.2, HY, FZ]], 0.108, 'hot', [[56.8, 58.4, INF]], 0.55);
flow([[RX, HY, FZ], [FX[2] + 1.95, HY, FZ]], 0.108, 'hot', [[56.8, 59.6, INF]], 0.55);
const SPRAY_ON = [62.0, 61.5, 62.6];

/* ---------------- câmera ---------------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SH = {
  OV: [V(-2, 12.2, 50), V(1.5, 8.1, 0)],
  TODAY: [V(0, 14.8, 39), V(-0.8, 10.6, 0)],
  MANG: [V(4.0, 14.6, 23), V(0.0, 10.6, 1.6)],
  HEAD: [V(-1.5, 11.0, 27), V(-1.2, 8.2, 0.6)],
  SPRAY: [V(2.2, 11.0, 15.5), V(0.1, 8.35, 0.4)],
  F9: [V(0.6, 8.6, 10.5), V(-0.1, 7.15, 1.2)],
  TOWER: [V(-1.5, 11.2, 37), V(-7.2, 8.6, 0)],
  CIRC: [V(-0.5, 9.6, 35), V(-7.2, 7.0, 1.5)],
  PUMP: [V(-4.2, 4.6, 14.5), V(-8.4, 1.6, 3.2)],
};
const KEYS = [[0, 'OV'], [6.5, 'OV'], [8.2, 'CIRC'], [16.8, 'CIRC'], [18.6, 'TODAY'], [26.8, 'TODAY'], [28.6, 'TOWER'], [33.8, 'TOWER'], [35.8, 'PUMP'], [41.8, 'PUMP'], [44.4, 'OV'], [46.0, 'OV'], [48.0, 'MANG'], [54.6, 'MANG'], [56.4, 'HEAD'], [60.4, 'HEAD'], [62.0, 'SPRAY'], [66.0, 'SPRAY'], [67.8, 'F9'], [74.4, 'F9'], [76.6, 'TOWER'], [TOTAL, 'TOWER']];
const _pos = new THREE.Vector3(), _tg = new THREE.Vector3();
function cam(t) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++;
  const [ta, a] = KEYS[i], [tb, b] = KEYS[i + 1], u = ease(seg(t, ta, tb));
  _pos.copy(SH[a][0]).lerp(SH[b][0], u); _tg.copy(SH[a][1]).lerp(SH[b][1], u);
  // leve deriva para dar vida às tomadas paradas
  _pos.x += Math.sin(t * 0.21) * 0.35; _pos.y += Math.sin(t * 0.17 + 1) * 0.15;
  camera.position.copy(_pos); camera.lookAt(_tg); camera.updateMatrixWorld();
}

/* ---------------- materiais com fade (grupos Hoje / Proposta) ---------------- */
function fadeable(g, skip) {
  const list = [];
  g.traverse(o => { if (!o.isMesh || skip.has(o)) return; o.material = o.material.clone(); list.push(o.material); });
  return (op) => { g.visible = op > 0.001; list.forEach(m => { m.transparent = op < 0.999; m.opacity = op; m.depthWrite = op > 0.5; }); };
}
const sprayObjs = new Set(); A.sprays.forEach(sp => { sp.cones.forEach(c => sprayObjs.add(c)); sp.drops.forEach(d => sprayObjs.add(d.m)); });
const fadeToday = fadeable(gToday, new Set()), fadeProp = fadeable(gProp, sprayObjs);
A.sprays.forEach(sp => { sp.mat = mat.spray.clone(); sp.mat.color.set('#c6ecff'); sp.mat.emissive = new THREE.Color('#2a8ad0'); sp.mat.emissiveIntensity = .35; sp.cones.forEach(c => c.material = sp.mat); sp.drops.forEach(d => d.m.scale.setScalar(1.5)); });

/* ---------------- partes móveis ---------------- */
const belt = A.belt, beltPieces = [];
if (belt) for (let i = 0; i < 3; i++) for (let x = belt.x0; x < belt.x1; x += 0.055) for (let k = 0; k < 3; k++) {
  const id = beltPieces.length * 7.31 + 3;
  beltPieces.push({ L: i, x: x + rnd(id) * .05, y: 1.25 + 0.06 + i * 0.035 + rnd(id + 1) * 0.06, z: FZ + (rnd(id + 2) - .5) * 0.62 * (1 - 0.25 * rnd(id + 5)), e: new THREE.Euler(rnd(id + 3) * 6, rnd(id + 4) * 6, 0), s: 0.7 + rnd(id + 6) * 0.6 });
}
if (belt) belt.inst.count = Math.min(beltPieces.length, 5200);
const _e = new THREE.Quaternion();
function updateBelt(t) {
  if (!belt) return;
  const span = belt.x1 - belt.x0, off = t * 0.7;
  for (let n = 0; n < belt.inst.count; n++) {
    const b = beltPieces[n], x = belt.x0 + frac((b.x - belt.x0 + off) / span) * span, vis = x >= FX[b.L] - 0.3;
    _e.setFromEuler(b.e); _p.set(x, b.y, b.z); _s.setScalar(vis ? b.s : 0.0001); _m.compose(_p, _e, _s); belt.inst.setMatrixAt(n, _m);
  }
  belt.inst.instanceMatrix.needsUpdate = true;
}
function updateSprays(t, propOn) {
  A.sprays.forEach((sp, i) => {
    const on = propOn ? seg(t, SPRAY_ON[i], SPRAY_ON[i] + 0.9) : 0;
    sp.mat.opacity = 0.5 * on; sp.cones.forEach(c => { c.visible = on > 0; c.scale.set(0.4 + 0.6 * on, on, 0.4 + 0.6 * on); });
    sp.drops.forEach(d => {
      const p = frac(d.ph + t * 1.35), vis = on > 0 && p < on * 1.05;
      d.m.visible = vis; if (!vis) return;
      const r = p * 0.42; d.m.position.set(d.x + Math.cos(d.a) * r * .7, HY - 0.4 - p * 0.66, FZ + Math.sin(d.a) * r);
    });
  });
}
function updateSteam(t, k) {
  A.steam.forEach(s => {
    const p = frac(s.ph + t * 0.22), sc = s.r * (0.55 + p * 1.3) * Math.max(0.0001, k);
    s.m.position.set(s.x + Math.sin(t * 0.4 + s.ph * 9) * 0.3 * p, s.y + p * 5.0, s.z); s.m.scale.setScalar(sc / s.r);
    s.m.material.opacity = 0.55 * Math.sin(Math.PI * p) * k; s.m.visible = k > 0.01;
  });
}

/* ---------------- HUD (SVG) ---------------- */
const NS = 'http://www.w3.org/2000/svg';
const H = { azul: '#00335A', medio: '#004070', titulo: '#003B6C', amarelo: '#FFC000', claro: '#59C6F2', cinza: '#61889B', linha: '#C9D5DE', texto: '#3C4F5D' };
function el(tag, a, p) { const e = document.createElementNS(NS, tag); if (a) for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function tx(p, x, y, s, a) { const e = el('text', Object.assign({ x, y }, a), p); e.textContent = s; return e; }
const f1 = (v) => (Math.round(v * 10) / 10).toString();
ov.innerHTML = '';
const defs = el('defs', null, ov);
defs.innerHTML = `<filter id="sh" x="-10%" y="-20%" width="120%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#002643" flood-opacity=".25"/></filter>
<filter id="sh2" x="-10%" y="-30%" width="120%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#002643" flood-opacity=".3"/></filter>`;
const gTags = el('g', null, ov), gHud = el('g', null, ov);

// etiquetas no mundo
const TAGS = [
  // HOJE · bomba de vácuo
  { a: 8.6, b: 17.0, k: anchors.coldOut, dx: 160, dy: 30, t: 'Água fria sai por baixo da torre', bg: C.fria },
  { a: 9.8, b: 17.0, k: anchors.cold, dx: -60, dy: 40, t: 'Água fria → bomba de vácuo', bg: C.fria },
  { a: 12.4, b: 17.0, k: anchors.vacPump, dx: 60, dy: 110, t: 'Bomba de vácuo: aquece +10 a 15 °C', bg: C.quente },
  // HOJE · recalque + mangote
  { a: 18.6, b: 27.0, k: anchors.hotPump, dx: 70, dy: 80, t: 'Bomba elétrica (recalque)', bg: H.azul },
  { a: 20.0, b: 27.0, k: [RX, 14.4, RZ], dx: 60, dy: -90, t: 'Água quente → topo da torre', bg: C.quente },
  { a: 22.6, b: 27.0, k: [-1.2, L2 + 0.45, RZ], dx: 150, dy: -100, t: 'Água quente dilui a polpa no mangote abaixo da caixa', bg: '#8B4FC9' },
  // HOJE · circuito fechado
  { a: 28.8, b: 33.8, k: anchors.tower, dx: 140, dy: -40, t: 'Torre: água perde 5 a 7 °C', bg: C.fria },
  { a: 30.4, b: 33.8, k: anchors.cold, dx: 70, dy: 60, t: 'Volta para a bomba de vácuo', bg: C.fria },
  { a: 36.4, b: 41.8, k: anchors.mk, dx: 80, dy: 60, t: 'Água de reposição', bg: '#1FA7B8' },
  { a: 37.4, b: 41.8, k: anchors.vacPump, dx: -60, dy: -120, t: 'Antes da alimentação da bomba de vácuo', bg: H.azul },
  // 01 mangote + TT
  { a: 48.2, b: 54.8, k: anchors.boxHose, dx: 110, dy: 90, t: 'Mangote de saída da caixa', bg: '#1d2226' },
  { a: 49.0, b: 54.8, k: anchors.ttM, dx: -60, dy: -110, t: 'Medidor de temperatura da água (novo)', bg: H.azul },
  { a: 49.6, b: 54.8, k: [-1.6, L2 + 0.45, RZ], dx: -80, dy: 80, t: 'Água quente → mangote', bg: '#8B4FC9' },
  // 02 barrilete
  { a: 56.6, b: 60.6, k: [RX, HY, 1.6], dx: 60, dy: -120, t: 'Derivação do recalque', bg: C.quente },
  { a: 57.4, b: 60.6, k: [FX[1] + 1.6, HY, FZ], dx: 80, dy: -150, t: 'Barrilete de aspersão (novo)', bg: C.quente },
  // 03 sprays
  { a: 62.6, b: 66.2, k: [FX[1] + 0.9, HY - 0.6, FZ + 0.3], dx: 90, dy: -170, t: 'Sprays de água quente sobre os discos', bg: C.quente },
  { a: 63.2, b: 66.2, k: [FX[1] - 0.5, L1 + 1.6, FZ + 1.4], dx: -60, dy: 150, t: 'Discos girando — filtragem', bg: H.azul },
  // 04 filtro espelho
  { a: 68.6, b: 74.6, k: anchors.tt9, dx: -90, dy: 160, t: 'Medidor de temperatura da polpa', bg: H.azul },
  { a: 69.4, b: 74.6, k: anchors.dt9, dx: 90, dy: 160, t: 'Medidor de densidade da polpa', bg: H.azul },
  // 05 retorno
  { a: 77.0, b: 81.6, k: [TOWER.x + 1.6, TY, RZ], dx: 120, dy: 35, t: 'Sobra de água quente → torre', bg: C.quente },
  { a: 78.0, b: 81.6, k: anchors.tower, dx: -60, dy: 90, t: 'Resfria 5 a 7 °C', bg: C.fria },
  { a: 79.0, b: 81.6, k: anchors.vacPump, dx: 140, dy: -70, t: 'Volta à bomba de vácuo', bg: H.azul },
];
TAGS.forEach(tg => {
  tg.g = el('g', { opacity: 0 }, gTags);
  tg.ln = el('line', { stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.dot = el('circle', { r: 6, fill: H.amarelo, stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.box = el('g', null, tg.g);
  tg.rect = el('rect', { height: 44, rx: 22, fill: tg.bg, filter: 'url(#sh2)' }, tg.box);
  tg.txt = tx(tg.box, 20, 29, tg.t, { 'font-size': 20, 'font-weight': 600, fill: '#fff' });
});

// cartões
const STEPS = [
  { c: 0, a: 7.6, b: 17.4, n: 'HOJE', t: 'Bomba de vácuo aquece a água', d: ['A água fria da torre de resfriamento alimenta a bomba de vácuo.', 'A bomba gera calor: a água sai de 10 a 15 °C mais quente.'] },
  { c: 0, a: 17.7, b: 27.5, n: 'HOJE', t: 'Recalque e diluição no mangote', d: ['A bomba elétrica recalca a água quente até o topo da torre.', 'Parte dela dilui a polpa no mangote que sai da caixa de alimentação.'] },
  { c: 0, a: 27.8, b: 42.2, n: 'HOJE', t: 'Circuito fechado', d: ['Na torre, a água perde de 5 a 7 °C e volta para a bomba de vácuo.', 'A água retirada é compensada pela reposição, antes da bomba de vácuo.'] },
  { c: 1, a: 46.8, b: 55.2, n: '01', t: 'Mangote da caixa · medição de temperatura', d: ['Primeira opção: diluição no mangote abaixo da caixa.', 'Um medidor de temperatura mostra quantos graus de água estão entrando.'] },
  { c: 2, a: 55.4, b: 60.9, n: '02', t: 'Barrilete de aspersão', d: ['Segunda opção: barrilete de água quente sobre os Filtros 8, 9 e 10.'] },
  { c: 3, a: 61.1, b: 66.5, n: '03', t: 'Aspersão de água quente sobre os discos', d: ['Sprays aplicam a água quente diretamente sobre os discos.'] },
  { c: 4, a: 66.7, b: 75.0, n: '04', t: 'Filtro 9 · filtro espelho', d: ['Medidores de temperatura e densidade da polpa.', 'O Filtro 9 serve de referência para os Filtros 8 e 10.'] },
  { c: 5, a: 75.2, b: 81.8, n: '05', t: 'Retorno à torre · circuito fechado', d: ['A água não utilizada volta à torre, resfria e retorna à bomba de vácuo.'] },
];
STEPS.forEach(s => {
  s.g = el('g', { opacity: 0 }, gHud);
  const h = s.d.length > 1 ? 146 : 118;
  s.bg = el('rect', { x: 0, y: 0, width: 1100, height: h, rx: 10, fill: '#FFFFFF', filter: 'url(#sh)' }, s.g);
  const nb = s.n === 'HOJE' ? H.cinza : H.azul;
  el('rect', { x: 0, y: 0, width: 128, height: h, rx: 10, fill: nb }, s.g);
  el('rect', { x: 118, y: 0, width: 10, height: h, fill: nb }, s.g);
  el('rect', { x: 0, y: h - 8, width: 128, height: 8, fill: H.amarelo }, s.g);
  tx(s.g, 64, h / 2 + (s.n.length > 2 ? 11 : 17), s.n, { 'font-size': s.n.length > 2 ? 30 : 50, 'font-weight': 800, fill: H.amarelo, 'text-anchor': 'middle' });
  s.tt = [tx(s.g, 158, 50, s.t, { 'font-size': 34, 'font-weight': 700, fill: H.azul })];
  s.d.forEach((d, i) => s.tt.push(tx(s.g, 158, 88 + i * 30, d, { 'font-size': 20, fill: H.texto })));
});

// selo de seção (canto superior direito)
function badge(label, sub, fill, fg) {
  const g = el('g', { opacity: 0 }, gHud);
  el('rect', { x: 0, y: 0, width: 10, height: 64, rx: 32, fill: H.azul, filter: 'url(#sh)' }, g);
  el('rect', { x: 10, y: 10, width: 10, height: 44, rx: 22, fill }, g);
  const a = tx(g, 0, 41, label, { 'font-size': 21, 'font-weight': 800, fill: fg, 'text-anchor': 'middle', 'letter-spacing': 2 });
  const b = tx(g, 0, 40, sub, { 'font-size': 20, 'font-weight': 600, fill: '#fff' });
  return { g, a, b };
}
const bHoje = badge('HOJE', 'Circuito da água quente', '#B5BEC4', H.azul), bProp = badge('PROPOSTA', 'Mangote da caixa + aspersão', H.amarelo, H.azul);

// barra de etapas
const CHIPS = ['Hoje', 'Mangote', 'Barrilete', 'Aspersão', 'Filtro espelho', 'Circuito fechado'];
const gProg = el('g', { opacity: 0 }, gHud);
const chipW = (1560 - 5 * 10) / 6;
const chips = CHIPS.map((c, i) => {
  const g = el('g', { transform: `translate(${f1(60 + i * (chipW + 10))},1018)` }, gProg);
  const r = el('rect', { width: f1(chipW), height: 42, rx: 21, fill: '#FFFFFF', stroke: H.linha, 'stroke-width': 2 }, g);
  const tt = tx(g, chipW / 2, 27, i ? `${i}  ${c}` : c, { 'font-size': 17, 'font-weight': 600, fill: H.cinza, 'text-anchor': 'middle' });
  return { r, tt };
});
const logo = el('image', { href: '../logo-azul.svg', x: 1690, y: 1020, width: 176, height: 39, opacity: 0 }, gHud);

// transição PROPOSTA
const gTr = el('g', { opacity: 0 }, gHud);
el('rect', { x: 460, y: 440, width: 1000, height: 200, rx: 18, fill: H.azul, opacity: .94, filter: 'url(#sh)' }, gTr);
el('rect', { x: 840, y: 474, width: 240, height: 56, rx: 28, fill: H.amarelo }, gTr);
tx(gTr, 960, 513, 'PROPOSTA', { 'font-size': 30, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle', 'letter-spacing': 3 });
tx(gTr, 960, 586, 'Mangote da caixa + aspersão de água quente nos filtros', { 'font-size': 30, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });

// título de abertura
const gTitle = el('g', null, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gTitle);
el('image', { href: '../logo-branca.svg', x: 130, y: 120, width: 280, height: 61 }, gTitle);
const tA = el('g', null, gTitle);
tx(tA, 130, 520, 'Área de Filtragem', { 'font-size': 96, 'font-weight': 800, fill: '#fff', 'letter-spacing': -1 });
tx(tA, 130, 595, 'Filtros 8, 9 e 10: aproveitamento da água quente da bomba de vácuo', { 'font-size': 36, fill: '#CFE3F1' });
const tB = el('g', null, gTitle);
[['Hoje', 'none', '#fff'], ['Proposta', H.amarelo, H.azul]].forEach(([s, f, c], i) => {
  const x = 130 + i * 330;
  el('rect', { x, y: 730, width: 280, height: 64, rx: 32, fill: f, stroke: i ? H.amarelo : H.claro, 'stroke-width': 2 }, tB);
  tx(tB, x + 140, 772, s, { 'font-size': 26, 'font-weight': 700, fill: c, 'text-anchor': 'middle' });
  if (!i) tx(tB, x + 305, 773, '›', { 'font-size': 34, fill: H.amarelo, 'text-anchor': 'middle' });
});

// encerramento
const gEnd = el('g', { opacity: 0 }, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gEnd);
el('image', { href: '../logo-branca.svg', x: 820, y: 300, width: 280, height: 61 }, gEnd);
tx(gEnd, 960, 520, 'Área de Filtragem', { 'font-size': 84, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
tx(gEnd, 960, 590, 'Proposta: água quente no mangote da caixa e por aspersão nos filtros', { 'font-size': 32, fill: '#CFE3F1', 'text-anchor': 'middle' });
const endPills = el('g', null, gEnd);
['Mangote da caixa', 'Sprays sobre os discos', 'Medidor de temperatura', 'Filtro 9 espelho'].forEach((s, i) => {
  const x = 285 + i * 345; el('rect', { x, y: 680, width: 315, height: 56, rx: 28, fill: 'none', stroke: H.amarelo, 'stroke-width': 2 }, endPills);
  tx(endPills, x + 157, 716, s, { 'font-size': 21, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
});

function layout() {
  TAGS.forEach(tg => { tg.w = tg.txt.getComputedTextLength() + 40; tg.rect.setAttribute('width', f1(tg.w)); });
  STEPS.forEach(s => s.bg.setAttribute('width', f1(Math.max(...s.tt.map(e => e.getComputedTextLength())) + 196)));
  [bHoje, bProp].forEach(b => {
    const wa = b.a.getComputedTextLength() + 44, wb = b.b.getComputedTextLength(), w = wa + wb + 60;
    const r = b.g.querySelectorAll('rect'); r[0].setAttribute('width', f1(w)); r[1].setAttribute('width', f1(wa));
    b.a.setAttribute('x', f1(10 + wa / 2)); b.b.setAttribute('x', f1(10 + wa + 22));
    b.g.setAttribute('transform', `translate(${f1(1864 - w)},46)`);
  });
}

/* ---------------- quadro ---------------- */
function render(t) {
  cam(t);
  const todayOp = 1 - seg(t, 42.4, 43.4), propOp = seg(t, T.propIn, T.propIn + 1.4);
  fadeToday(t < 43.4 ? todayOp : 0); fadeProp(propOp);
  updateFlows(t); updateBelt(t); updateSprays(t, propOp > 0.99);
  A.discs.forEach((d, i) => d.rotation.x = -t * 0.45 - i);
  A.fan.rotation.y = t * 5;
  updateSteam(t, seg(t, 22.0, 23.5));
  renderer.render(scene, camera);

  // etiquetas
  TAGS.forEach(tg => {
    const op = win(t, tg.a, tg.b, .45); if (op <= 0) { tg.g.setAttribute('opacity', 0); return; }
    const [sx, sy] = proj(tg.k), bx = sx + tg.dx, by = sy + tg.dy, left = tg.dx < 0, rx = left ? bx - tg.w : bx;
    tg.ln.setAttribute('x1', f1(sx)); tg.ln.setAttribute('y1', f1(sy)); tg.ln.setAttribute('x2', f1(bx)); tg.ln.setAttribute('y2', f1(by));
    tg.dot.setAttribute('cx', f1(sx)); tg.dot.setAttribute('cy', f1(sy));
    tg.box.setAttribute('transform', `translate(${f1(rx)},${f1(by - 22 + (1 - eo(op)) * 10)})`);
    tg.g.setAttribute('opacity', f1(op));
  });
  STEPS.forEach(s => { const op = win(t, s.a, s.b, .5); s.g.setAttribute('opacity', f1(op)); s.g.setAttribute('transform', `translate(${f1(56 - (1 - eo(op)) * 40)},46)`); });
  bHoje.g.setAttribute('opacity', f1(win(t, 7.2, 42.6, .6)));
  bProp.g.setAttribute('opacity', f1(win(t, 46.0, 82.2, .6)));
  gTr.setAttribute('opacity', f1(win(t, 42.6, 46.9, .5)));
  gProg.setAttribute('opacity', f1(win(t, 7.4, 82.2, .6))); logo.setAttribute('opacity', f1(win(t, 7.2, 82.2, .6)));
  let act = -1; STEPS.forEach(s => { if (t >= s.a - .3) act = s.c; });
  chips.forEach((c, i) => {
    const on = i === act, done = i < act || t > 81.4;
    c.r.setAttribute('fill', on && t <= 81.4 ? H.azul : (done ? '#E3ECF3' : '#FFFFFF')); c.r.setAttribute('stroke', on && t <= 81.4 ? H.amarelo : H.linha); c.r.setAttribute('stroke-width', on ? 3 : 2);
    c.tt.setAttribute('fill', on && t <= 81.4 ? '#FFFFFF' : (done ? H.titulo : H.cinza));
  });
  gTitle.setAttribute('opacity', f1(1 - ease(seg(t, 6.4, 7.6))));
  tA.setAttribute('opacity', f1(eo(seg(t, .2, 1.2)))); tA.setAttribute('transform', `translate(${f1((1 - eo(seg(t, .2, 1.2))) * -60)},0)`);
  tB.setAttribute('opacity', f1(eo(seg(t, 1.2, 2.2))));
  gEnd.setAttribute('opacity', f1(ease(seg(t, T.end, T.end + 1))));
}

function imgsLoaded() { return Promise.all([...ov.querySelectorAll('image')].map(im => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = new URL(im.getAttribute('href'), location.href).href; }))); }
window.TOTAL = TOTAL;
window.renderAt = (t) => render(t);
(async () => { await document.fonts.ready; await imgsLoaded(); layout(); render(0); window.__ready = true; })();
