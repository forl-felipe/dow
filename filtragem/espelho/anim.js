/* ============================================================
   Filtro Espelho — animação narrada
   renderAt(t) desenha o quadro do instante t (segundos)
   ============================================================ */
import { THREE, scene, camera, renderer, anchors, mat, F, OTHERS, WASH, HALO, MOIST, FALL, BELTCAKE, OCAKE, OBELT, OCX, LEN, HDY, HDZ, PX as VPX, PZ as VPZ, NDISC, NSEC, DISC_X, YC, L1, BELT, BELT_Y, BZ, FEED, HOT0, HOTA, HOTB, VACP, proj, rnd, W, Hh, HQ } from './cena.js';

const TOTAL = 122;          // linha do tempo original ("tempo antigo"); o vídeo final é montado em PIECES
const OLDMAX = 420;
let NT = 0;                 // tempo do vídeo final (s)
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ease = (x) => x * x * (3 - 2 * x);
const eo = (x) => 1 - Math.pow(1 - x, 3);
const win = (t, a, b, f = .5) => Math.min(seg(t, a, a + f), 1 - seg(t, b - f, b));
const frac = (x) => x - Math.floor(x);
const lerp = (a, b, u) => a + (b - a) * u;
const f1 = (v) => (Math.round(v * 10) / 10).toString();
const br = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });

/* ---------------- modelo de produtividade (mesmas premissas de tools/ganhos_espelho.py) ---------------- */
const P0 = 100, PLIM = 70, CW = 25 / 60;
const KX = Math.log(P0 / PLIM);
const K = (P0 - PLIM - PLIM * KX) / (PLIM * CW);          // ~0.1726 /h → 70 t/h é o ponto ótimo
const Tat = (p, cap = 100) => Math.log(cap / p) / K;

// roteiro simulado do painel (horas de operação): ciclos, limpezas e troca geral
const SIM = []; (function () {
  let s = 0; const add = (type, dur, cap, after) => { SIM.push({ type, a: s, b: s + dur, cap, after }); s += dur; };
  add('run', Tat(70, 100), 100); add('wash', CW, 100, 100);
  add('run', Tat(70, 100), 100); add('wash', CW, 100, 88);
  add('run', Tat(70, 88), 88);   add('wash', CW, 88, 76);
  add('run', Tat(70, 76), 76);   add('troca', 1.5, 76, 100);
  add('run', 3, 100);
})();
function simAt(s) {
  for (const e of SIM) if (s < e.b || e === SIM[SIM.length - 1]) {
    const u = clamp((s - e.a) / (e.b - e.a));
    if (e.type === 'run') return { P: e.cap * Math.exp(-K * (s - e.a)), cap: e.cap, mode: 'run', u };
    return { P: 0, cap: e.cap, mode: e.type, u, after: e.after, before: e.cap };
  }
}
// relógio simulado (s) em função do tempo do vídeo (t) — painel ao vivo
const SK = [[52.4, 0], [58.6, SIM[0].b], [60.4, SIM[0].b], [63.0, SIM[1].b], [67.6, 3.3], [69.4, SIM[3].b], [71.0, SIM[5].b], [72.0, SIM[6].b], [74.6, SIM[7].b], [76.4, SIM[7].b + 0.9]];
function sOf(t) {
  if (t <= SK[0][0]) return 0; if (t >= SK[SK.length - 1][0]) return SK[SK.length - 1][1] + (t - SK[SK.length - 1][0]) * 0.05;
  let i = 0; while (SK[i + 1][0] < t) i++; const [ta, sa] = SK[i], [tb, sb] = SK[i + 1]; return lerp(sa, sb, (t - ta) / (tb - ta));
}

/* ---------------- roteiro de tempos (narração) ---------------- */
const N = { f00: 1.2, f01: 7.0, f02: 13.0, f03: 19.2, f04: 28.6, f05: 41.2, f06: 50.2, f07: 60.6, f08: 68.0, f09: 76.2, f10: 84.6, f11: 97.4, f12: 103.8, f13: 113.4 };
const WASH0 = [19.8, 25.6];   // limpeza ilustrativa do "limpar toda hora"

/* estado do filtro espelho em t: produtividade P (t/h), modo, condição da tela */
function stateAt(t) {
  if (t >= SK[0][0] && t <= SK[SK.length - 1][0] + 0.001) {
    const st = simAt(sOf(t));
    const capB = st.mode === 'run' ? st.cap : st.before;
    return Object.assign(st, { sim: true, s: sOf(t), cloth: clothOf(st.mode === 'run' ? st.P : 0, st.cap, st.mode, st.u, st.after) });
  }
  if (t > SK[SK.length - 1][0]) { const P = 100 - 4 * seg(t, 76.4, TOTAL); return { P, cap: 100, mode: 'run', cloth: -0.12 + (100 - P) / 45 }; }
  if (t < N.f02) return { P: 98, cap: 100, mode: 'run', cloth: 0.05 };
  if (t < WASH0[0]) { const P = lerp(98, 58, ease(seg(t, 13.2, 18.6))); return { P, cap: 100, mode: 'run', cloth: (100 - P) / 45 }; }
  if (t < WASH0[1]) { const u = seg(t, WASH0[0], WASH0[1]); return { P: 0, cap: 100, mode: 'wash', u, cloth: lerp(42 / 45, 0.05, ease(seg(u, 0.15, 0.95))) }; }
  const P = lerp(0, 100, ease(seg(t, WASH0[1], 27.0))); return { P, cap: 100, mode: 'run', cloth: 0.05 };
}
function clothOf(P, cap, mode, u, after) {
  const base = (c) => c >= 100 ? 0.05 : (100 - c) / 40;
  if (mode === 'run') return (cap >= 100 && P > 0 && SIM_NEW(cap) ? -0.12 : base(cap)) + (cap - P) / 45;
  if (mode === 'wash') return lerp(base(cap) + (cap - 70) / 45, base(after), ease(seg(u, 0.1, 0.95)));
  if (mode === 'troca') return u < 0.55 ? base(cap) + (cap - 70) / 45 : lerp(0.9, -0.12, ease(seg(u, 0.55, 0.95)));
  return 0.1;
}
let _lastTroca = false; const SIM_NEW = () => _lastTroca;
const washing = (t) => { const m = stateAt(t).mode; return m === 'wash' || m === 'troca'; };

/* ---------------- rotação dos discos (integral da velocidade) ---------------- */
function speedAt(t) { const m = stateAt(t).mode; return m === 'troca' ? 0 : m === 'wash' ? 0.32 : 0.5; }
const ROT = []; for (let t = 0, r = 0; t <= OLDMAX + 0.1; t += 0.05) { ROT.push(r); r += speedAt(t) * 0.05; }
const rotAt = (t) => { const i = clamp(Math.floor(t / 0.05), 0, ROT.length - 2), u = t / 0.05 - i; return lerp(ROT[i], ROT[i + 1], u); };
const WASHMAP = []; for (let t = 0; t <= OLDMAX + 0.1; t += 0.05) WASHMAP.push(washing(t) ? 1 : 0);
const drainAt = (t) => { let s = 0, n = 0; for (let d = 0; d <= 0.9; d += 0.1) { const i = Math.round((t - d) / 0.05); s += i >= 0 && i < WASHMAP.length ? WASHMAP[i] : 0; n++; } return ease(s / n); };

/* ---------------- cores das telas / torta ---------------- */
const C_NEW = new THREE.Color('#e4edf3'), C_CLEAN = new THREE.Color('#b6c6d2'), C_BLIND = new THREE.Color('#4c5257');
const C_WET = new THREE.Color('#3b2a20'), C_DRY = new THREE.Color('#6d5240'), C_SUB = new THREE.Color('#3a2b22');
const _c = new THREE.Color(), _k = new THREE.Color();
function clothColor(b, out) { if (b < 0) return out.copy(C_CLEAN).lerp(C_NEW, clamp(-b / 0.12)); return out.copy(C_CLEAN).lerp(C_BLIND, clamp(b)); }
const DSEC = Math.PI * 2 / NSEC, RC = 0.95, TH_D = 0.12;
// matrizes fixas dos setores (o InstancedMesh inteiro gira em torno de X)
function initSectors(f) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  for (let d = 0; d < NDISC; d++) for (let j = 0; j < NSEC; j++) { q.setFromAxisAngle(X, -j * DSEC); p.set(DISC_X[d], 0, 0); m.compose(p, q, s); f.inst.setMatrixAt(d * NSEC + j, m); }
  f.inst.instanceMatrix.needsUpdate = true;
}
[F, ...OTHERS].forEach(initSectors);
function paint(f, rot, P, cloth, mode, pulpY, wu) {
  f.inst.rotation.x = rot;
  const h = YC - pulpY, a = Math.asin(clamp(h / RC, -1, 1)), cover = clamp((P - 30) / 70), Lp = Math.PI + a - TH_D;
  for (let d = 0; d < NDISC; d++) {
    const stag = mode === 'wash' ? clamp(wu * 1.5 - d / NDISC * 0.5) : 1;
    for (let j = 0; j < NSEC; j++) {
      let th = j * DSEC - rot; th = th - Math.PI * 2 * Math.floor((th + Math.PI) / (Math.PI * 2));
      if (mode !== 'run') { clothColor(cloth + (mode === 'wash' ? (1 - stag) * 0.25 : 0), _c); }
      else if (th > -Math.PI + a && th < -a) _c.copy(C_SUB);
      else if (th >= -a && th < TH_D) clothColor(cloth, _c);
      else { const tr = th >= TH_D ? Math.PI + a - th : Math.PI + a - (th + Math.PI * 2), u = clamp(tr / Lp); _k.copy(C_WET).lerp(C_DRY, u * 0.85); clothColor(cloth, _c).lerp(_k, 0.3 + 0.7 * cover); }
      f.inst.setColorAt(d * NSEC + j, _c);
    }
  }
  f.inst.instanceColor.needsUpdate = true;
  f.pulp.position.y = pulpY;
}

/* ---------------- partículas ---------------- */
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler();
function updateFall(t, st) {
  const on = st.mode === 'run' ? clamp((st.P - 20) / 80) : 0; let n = 0;
  for (let i = 0; i < FALL.count; i++) {
    const pr = 0.55 + rnd(i) * 0.3, ph = frac(rnd(i + 1) + t / pr), d = Math.floor(rnd(i + 2) * NDISC), side = rnd(i + 3) < .5 ? -1 : 1, r = 0.55 + rnd(i + 4) * 0.9;
    if (rnd(i + 5) > on) { _s.setScalar(0.0001); }
    else { _s.set(0.8 + rnd(i + 6) * 0.7, 0.45, 0.8 + rnd(i + 7) * 0.6); }
    const y = YC + r * Math.sin(TH_D) - 2.8 * ph * ph, z = r * Math.cos(TH_D) - 0.15 * ph;
    if (y < YC - 1.25) _s.setScalar(0.0001);
    _p.set(DISC_X[d] + side * (0.1 + rnd(i + 8) * 0.06), y, z); _e.set(ph * 4 + i, ph * 3, 0); _q.setFromEuler(_e); _m.compose(_p, _q, _s); FALL.setMatrixAt(n++, _m);
  }
  FALL.instanceMatrix.needsUpdate = true;
}
const BCX0 = 0.0, BCL = BELT.x1 - 0.3 - BCX0, BV = 1.15;
function updateBelt(t) {
  for (let i = 0; i < BELTCAKE.count; i++) {
    const x = frac(rnd(i * 1.7) + t * BV / BCL) * BCL, tau = t - x / BV, st = tau > 0 ? stateAt(tau) : { P: 98, mode: 'run' };
    const P = st.mode === 'run' ? st.P : 0, vis = rnd(i * 1.7 + 1) < P / 100 * 0.95;
    const layer = Math.floor(rnd(i * 1.7 + 2) * 3);
    _p.set(BCX0 + x, BELT_Y + 0.07 + layer * 0.04 + rnd(i * 1.7 + 3) * 0.05, BZ + (rnd(i * 1.7 + 4) - .5) * 0.62 * (1 - 0.3 * layer / 2));
    _e.set(rnd(i + 5) * 6, rnd(i + 6) * 6, 0); _q.setFromEuler(_e); _s.setScalar(vis ? 0.7 + rnd(i + 7) * 0.6 : 0.0001); _m.compose(_p, _q, _s); BELTCAKE.setMatrixAt(i, _m);
  }
  BELTCAKE.instanceMatrix.needsUpdate = true;
}
function updateOthers(t) {
  let n = 0;
  OBELT.forEach(({ x0, x1 }, b) => {
    const c0 = x0 + 0.8, L = x1 - 0.3 - c0;
    for (let i = 0; i < 1400; i++) {
      const r = rnd(i * 2.3 + b * 977), x = frac(r + t * BV / L) * L, vis = rnd(i * 2.3 + b * 977 + 1) < 0.9, layer = Math.floor(rnd(i * 2.3 + b * 977 + 2) * 3);
      _p.set(c0 + x, BELT_Y + 0.07 + layer * 0.04 + rnd(i * 2.3 + b * 977 + 3) * 0.05, BZ + (rnd(i * 2.3 + b * 977 + 4) - .5) * 0.62 * (1 - 0.3 * layer / 2));
      _e.set(rnd(i + 5) * 6, rnd(i + 6) * 6, 0); _q.setFromEuler(_e); _s.setScalar(vis ? 0.7 + rnd(i + 7) * 0.6 : 0.0001); _m.compose(_p, _q, _s); OCAKE.setMatrixAt(n++, _m);
    }
  });
  OCAKE.instanceMatrix.needsUpdate = true;
}
function updateWash(t, on) {
  const k = on ? clamp(on) : 0;
  WASH.cones.forEach(c => { c.visible = k > 0.02; c.scale.set(0.5 + 0.5 * k, k, 0.5 + 0.5 * k); });
  mat.water.opacity = 0.38 * k;
  WASH.drops.forEach(d => { const p = frac(d.ph + t * 1.6), vis = k > 0.02; d.m.visible = vis; if (!vis) return; const r = p * 0.25; d.m.position.set(d.x + Math.cos(d.a) * r * 0.6, YC + 1.75 - p * 1.25, d.z * (1 - p * 0.25) + Math.sin(d.a) * r); });
}

// fluxo nos tubos (pulsos) — polpa e diluição
const FL = []; const flowMat = { pulp: M2('#c29268', '#5a3410', .4), hot: M2('#ffb08a', '#e0521c', .7), vac: M2('#a9bccb', '#3d6a8c', .25) };
function M2(c, e, i) { return new THREE.MeshStandardMaterial({ color: c, emissive: e, emissiveIntensity: i, roughness: .35 }); }
const fInst = {}; for (const k in flowMat) { fInst[k] = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), flowMat[k], 300); fInst[k].frustumCulled = false; scene.add(fInst[k]); }
function flow(pts, r, col, on) { const P = pts.map(p => new THREE.Vector3(...p)), cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); FL.push({ P, cum, L: cum[cum.length - 1], r, col, on }); }
flow(FEED, 0.15, 'pulp', (t) => seg(t, 6.0, 8.0));
flow(VACP, 0.168, 'vac', () => seg(NT, PC.B + 1.2, PC.B + 3.0));
OCX.forEach(cx => { const x = cx + LEN / 2 + 1.1; flow([[x, L1 + 0.1, 0], [x, 3.25, 0], [x, 3.25, HDZ], [x, HDY, HDZ]], 0.168, 'vac', () => seg(NT, PC.B + 1.6, PC.B + 3.4)); });
flow([[-16 + LEN / 2 + 1.1, HDY, HDZ], [-8.6, HDY, HDZ], [-8.6, HDY - 1.6, HDZ]], 0.2, 'vac', () => seg(NT, PC.B + 2.6, PC.B + 4.0));
flow([[16 + LEN / 2 + 1.1, HDY, HDZ], [12.6, HDY, HDZ], [12.6, HDY - 1.6, HDZ]], 0.2, 'vac', () => seg(NT, PC.B + 2.6, PC.B + 4.0));
flow(HOT0, 0.095, 'hot', () => seg(NT, PC.C + 1.6, PC.C + 5.0));
flow(HOTA, 0.095, 'hot', () => seg(NT, PC.C + 11.4, PC.C + 13.0));
flow(HOTB, 0.095, 'hot', () => seg(NT, PC.C + 25.6, PC.C + 27.2));
function updateFlows(t) {
  const cnt = { pulp: 0, hot: 0, vac: 0 }, d = new THREE.Vector3();
  for (const f of FL) {
    const fill = f.on(t) * f.L; if (fill <= 0) continue; const sp = 0.5, ph = frac(t * 2.2 / sp) * sp;
    for (let s = ph; s < fill; s += sp) {
      let i = 1; while (i < f.cum.length - 1 && f.cum[i] < s) i++;
      const a = f.P[i - 1], b = f.P[i], u = (s - f.cum[i - 1]) / (f.cum[i] - f.cum[i - 1]); _p.copy(a).lerp(b, u); d.copy(b).sub(a).normalize();
      _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d); _s.set(f.r, 0.2, f.r); _m.compose(_p, _q, _s); fInst[f.col].setMatrixAt(cnt[f.col]++, _m);
    }
  }
  for (const k in fInst) { fInst[k].count = cnt[k]; fInst[k].instanceMatrix.needsUpdate = true; }
}

/* ---------------- câmera ---------------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SH = {
  HERO_A: [V(-8.6, 7.9, 11.6), V(0, 5.3, 0)],
  HERO_B: [V(-4.4, 7.1, 12.6), V(0.3, 5.4, 0)],
  PROB: [V(3.4, 7.5, 10.6), V(-0.8, 5.4, 0)],
  WASHV: [V(1.8, 8.7, 7.8), V(-0.5, 6.1, 0)],
  HALO: [V(3.2, 9.6, 13.2), V(-1.2, 5.7, 0)],
  SCALE: [V(2.7, 2.7, 5.4), V(5.0, 1.45, 0.3)],
  INST: [V(0.4, 5.75, 5.7), V(0, 5.45, 1.4)],
  DASH: [V(4.8, 7.9, 11.4), V(2.7, 5.0, 0)],
  REPL: [V(0, 13.6, 34), V(0, 4.4, 0)],
  GAIN: [V(-5.5, 8.0, 14.0), V(0, 5.2, 0)],
  DIL: [V(8.6, 10.2, 9.0), V(1.2, 6.6, -1.4)],
  FUT: [V(10.6, 3.95, 7.6), V(7.3, 1.7, 0.2)],
};
const KEYS = [[0, 'HERO_A'], [7.0, 'HERO_A'], [12.6, 'HERO_B'], [14.2, 'PROB'], [18.8, 'PROB'], [20.0, 'WASHV'], [27.4, 'WASHV'], [29.8, 'HALO'], [40.6, 'HALO'], [42.0, 'SCALE'], [45.4, 'SCALE'], [46.6, 'INST'], [49.6, 'INST'], [51.2, 'DASH'], [76.0, 'DASH'], [78.0, 'REPL'], [84.0, 'REPL'], [86.0, 'GAIN'], [96.6, 'GAIN'], [98.4, 'DIL'], [103.2, 'DIL'], [104.8, 'FUT'], [112.6, 'FUT'], [114.6, 'HERO_A'], [TOTAL, 'HERO_A']];
const _pos = new THREE.Vector3(), _tg = new THREE.Vector3();
function cam(t) {
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= t) i++;
  const [ta, a] = KEYS[i], [tb, b] = KEYS[i + 1], u = ease(seg(t, ta, tb));
  _pos.copy(SH[a][0]).lerp(SH[b][0], u); _tg.copy(SH[a][1]).lerp(SH[b][1], u);
  if (a === b) { _pos.x += Math.sin(t * 0.23) * 0.3; _pos.y += Math.sin(t * 0.17 + 1) * 0.12; }
  camera.position.copy(_pos); camera.lookAt(_tg); camera.updateMatrixWorld();
}

/* ============================================================
   HUD (SVG)
   ============================================================ */
const ov = document.getElementById('ov'), NS = 'http://www.w3.org/2000/svg';
const H = { azul: '#00335A', medio: '#004070', titulo: '#003B6C', amarelo: '#FFC000', claro: '#59C6F2', cinza: '#61889B', linha: '#C9D5DE', texto: '#3C4F5D', verde: '#1E9E5A', vermelho: '#D23C3C', ambar: '#E08A00', fundo: '#F4F7FA' };
function el(tag, a, p) { const e = document.createElementNS(NS, tag); if (a) for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; }
function tx(p, x, y, s, a) { const e = el('text', Object.assign({ x, y }, a), p); e.textContent = s; return e; }
const op = (e, v) => e.setAttribute('opacity', f1(clamp(v)));
const tr = (e, x, y, s) => e.setAttribute('transform', `translate(${f1(x)},${f1(y)})` + (s ? ` scale(${s})` : ''));
ov.innerHTML = '';
const defs = el('defs', null, ov);
defs.innerHTML = `<filter id="sh" x="-10%" y="-20%" width="120%" height="160%"><feDropShadow dx="0" dy="4" stdDeviation="7" flood-color="#002643" flood-opacity=".22"/></filter>
<filter id="sh2" x="-10%" y="-30%" width="120%" height="180%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#002643" flood-opacity=".3"/></filter>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#E9EEF2"/><rect width="3" height="8" fill="#C9D5DE"/></pattern>
<pattern id="hatchR" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#FBE3E3"/><rect width="3" height="8" fill="#F0B4B4"/></pattern>
<linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#59C6F2" stop-opacity=".55"/><stop offset="1" stop-color="#59C6F2" stop-opacity=".05"/></linearGradient>
<linearGradient id="gNavy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00335A" stop-opacity=".35"/><stop offset="1" stop-color="#00335A" stop-opacity=".04"/></linearGradient>
<linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D23C3C" stop-opacity=".35"/><stop offset="1" stop-color="#D23C3C" stop-opacity=".08"/></linearGradient>
<linearGradient id="gGray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8E9AAF" stop-opacity=".45"/><stop offset="1" stop-color="#8E9AAF" stop-opacity=".06"/></linearGradient>
<linearGradient id="vign" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E6ECF1" stop-opacity="0"/><stop offset="1" stop-color="#E6ECF1" stop-opacity=".0"/></linearGradient>`;
const gTags = el('g', null, ov), gHud = el('g', null, ov);

/* ---- etiquetas ancoradas no 3D ---- */
const TAGS = [
  { a: 42.2, b: 45.6, k: anchors.scale, dx: 90, dy: 110, t: 'Balança: produção do Filtro 9 (t/h)', bg: H.azul, live: true },
  { a: 46.8, b: 49.8, k: anchors.tt, dx: -90, dy: 150, t: 'Medidor de temperatura da polpa', bg: H.azul },
  { a: 47.4, b: 49.8, k: anchors.dt, dx: 90, dy: 150, t: 'Medidor de densidade da polpa', bg: H.azul },
  { a: 98.2, b: 103.0, k: anchors.dil, dx: 70, dy: -90, t: 'Diluição da polpa', bg: '#8B4FC9' },
  { a: 98.8, b: 103.0, k: anchors.feed, dx: -80, dy: 60, t: 'Alimentação de polpa', bg: '#8A6B58' },
  { a: 105.0, b: 112.4, k: anchors.moist, dx: 90, dy: -120, t: 'Sensor de umidade (futuro)', bg: '#0aa5d6' },
  { a: 105.6, b: 112.4, k: anchors.scale, dx: -60, dy: 110, t: 'Balança', bg: H.azul },
];
TAGS.forEach(tg => {
  tg.g = el('g', { opacity: 0 }, gTags);
  tg.ln = el('line', { stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.dot = el('circle', { r: 6, fill: H.amarelo, stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.box = el('g', null, tg.g);
  tg.rect = el('rect', { height: 46, rx: 23, fill: tg.bg, filter: 'url(#sh2)' }, tg.box);
  tg.txt = tx(tg.box, 22, 30, tg.t, { 'font-size': 21, 'font-weight': 600, fill: '#fff' });
  if (tg.live) { tg.val = tx(tg.box, 0, 30, '', { 'font-size': 21, 'font-weight': 800, fill: H.amarelo }); }
});

/* ---- cartões de etapa ---- */
const STEPS = [
  { c: 0, a: 7.4, b: 12.7, n: '?', t: 'Qual é o melhor momento para limpar?', d: ['Hoje, não sabemos responder.'] },
  { c: 0, a: 12.9, b: 18.9, n: '!', t: 'Limpar tarde demais', d: ['A produtividade cai e o filtro produz abaixo do potencial.'] },
  { c: 0, a: 19.1, b: 28.0, n: '!', t: 'Limpar toda hora', d: ['Cada limpeza: 20 a 30 min de filtro parado.', 'Em vários filtros, todos os dias.'] },
  { c: 1, a: 28.6, b: 40.7, n: '01', t: 'Filtro espelho', d: ['Um filtro instrumentado: o tempo de limpeza definido nele', 'é replicado para todos os outros filtros.'] },
  { c: 2, a: 41.1, b: 49.8, n: '02', t: 'Instrumentação', d: ['Balança logo abaixo do filtro: produção em t/h.', 'Medidores de temperatura e de densidade da polpa.'] },
  { c: 3, a: 50.1, b: 60.4, n: '03', t: 'A produtividade dita a limpeza', d: ['Filtro limpo: 100 t/h. Ao chegar a 70 t/h, é hora de limpar.'] },
  { c: 3, a: 60.6, b: 67.8, n: '03', t: 'A balança valida a limpeza', d: ['A produtividade voltou? Limpeza boa.', 'Não voltou? A limpeza perdeu efeito.'] },
  { c: 3, a: 68.0, b: 76.1, n: '03', t: 'Hora da troca geral', d: ['Quando a limpeza já não recupera a produtividade,', 'não adianta mais limpar: troca geral.'] },
  { c: 4, a: 76.3, b: 84.0, n: '04', t: 'Replicação para os demais filtros', d: ['A decisão tomada no filtro espelho vale para todos:', 'com base em dados, e não em tentativa.'] },
  { c: 6, a: 97.2, b: 103.4, n: '06', t: 'Diluição × produtividade', d: ['Com a balança, medimos o efeito da diluição', 'na produtividade do filtro.'] },
  { c: 7, a: 103.7, b: 112.9, n: '08', t: 'Futuro: sensor de umidade', d: ['Produtividade, temperatura, densidade, pressão e vazão de vácuo', 'e umidade: a gente cerca tudo.'] },
];
STEPS.forEach(s => {
  s.g = el('g', { opacity: 0 }, gHud);
  const h = s.d.length > 1 ? 148 : 118, warn = s.n === '!' || s.n === '?';
  s.bg = el('rect', { x: 0, y: 0, width: 1100, height: h, rx: 10, fill: '#FFFFFF', filter: 'url(#sh)' }, s.g);
  const nb = warn ? (s.n === '!' ? H.vermelho : H.cinza) : H.azul;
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
const bA = tx(badge, 0, 41, 'FILTRO 9', { 'font-size': 21, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle', 'letter-spacing': 2 });
const bB = tx(badge, 0, 40, 'Filtro espelho', { 'font-size': 20, 'font-weight': 600, fill: '#fff' });

/* ---- barra de capítulos ---- */
const CHIPS = ['O problema', 'O prédio', 'Filtro espelho', 'Instrumentação', 'Regra de limpeza', 'Replicação', 'Bomba de vácuo', 'Água quente', 'Balança', 'Futuro', 'Ganhos'];
const CHIP_OLD = { 0: 0, 1: 2, 2: 3, 3: 4, 4: 5, 5: 10, 6: 7, 7: 9 };
const gProg = el('g', { opacity: 0 }, gHud), chipW = (1580 - (CHIPS.length - 1) * 8) / CHIPS.length;
const chips = CHIPS.map((c, i) => {
  const g = el('g', { transform: `translate(${f1(56 + i * (chipW + 8))},1018)` }, gProg);
  const r = el('rect', { width: f1(chipW), height: 40, rx: 20, fill: '#FFFFFF', stroke: H.linha, 'stroke-width': 2 }, g);
  const tt = tx(g, chipW / 2, 26, c, { 'font-size': 14, 'font-weight': 600, fill: H.cinza, 'text-anchor': 'middle' });
  return { r, tt };
});
const logo = el('image', { href: '../logo-azul.svg', x: 1694, y: 1020, width: 172, height: 38, opacity: 0 }, gHud);

/* ---- pílulas "duas usinas" ---- */
const gUs = el('g', { opacity: 0 }, gHud);
[['Filtro 9', 'Usina 3', '9'], ['Filtro 19', 'Usina 4', '19']].forEach(([f, u, n], i) => {
  const x = 660 + i * 320; el('rect', { x, y: 880, width: 290, height: 92, rx: 16, fill: H.azul, filter: 'url(#sh)' }, gUs);
  el('circle', { cx: x + 46, cy: 926, r: 26, fill: H.amarelo }, gUs); tx(gUs, x + 46, 935, n, { 'font-size': 24, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });
  tx(gUs, x + 88, 918, f, { 'font-size': 26, 'font-weight': 800, fill: '#fff' }); tx(gUs, x + 88, 948, u + ' · filtro espelho', { 'font-size': 19, fill: '#CFE3F1' });
});

/* ---- gráfico do "problema" (limpar tarde / toda hora) ---- */
const PX = 1150, PY = 600, PW = 714, PH = 360;
const gPb = el('g', { opacity: 0 }, gHud);
el('rect', { x: PX, y: PY, width: PW, height: PH, rx: 14, fill: '#FFFFFF', filter: 'url(#sh)' }, gPb);
const pbTitle = tx(gPb, PX + 28, PY + 46, '', { 'font-size': 24, 'font-weight': 700, fill: H.azul });
const pbSub = tx(gPb, PX + 28, PY + 76, '', { 'font-size': 18, fill: H.texto });
const cx0 = PX + 70, cx1 = PX + PW - 30, cy0 = PY + 110, cy1 = PY + PH - 50;
const yv = (p) => cy1 - (p - 0) / 110 * (cy1 - cy0);
[0, 50, 100].forEach(p => { el('line', { x1: cx0, x2: cx1, y1: yv(p), y2: yv(p), stroke: H.linha, 'stroke-width': 1.5 }, gPb); tx(gPb, cx0 - 12, yv(p) + 6, String(p), { 'font-size': 15, fill: H.cinza, 'text-anchor': 'end' }); });
tx(gPb, cx0 - 12, cy0 - 14, 't/h', { 'font-size': 14, fill: H.cinza, 'text-anchor': 'end' });
tx(gPb, cx1, cy1 + 30, 'tempo de operação →', { 'font-size': 15, fill: H.cinza, 'text-anchor': 'end' });
const clipPb = el('clipPath', { id: 'clipPb' }, defs), clipPbR = el('rect', { x: cx0, y: cy0 - 30, width: 0, height: cy1 - cy0 + 60 }, clipPb);
// limpar tarde: queda longa até ~50 t/h; área perdida em vermelho
const lateG = el('g', { 'clip-path': 'url(#clipPb)' }, gPb), freqG = el('g', { 'clip-path': 'url(#clipPb)', opacity: 0 }, gPb);
(function () {
  const xs = (h) => cx0 + h / 6.5 * (cx1 - cx0); let top = '', cur = '';
  const pts = []; for (let h = 0; h <= 6.5; h += 0.05) pts.push([xs(h), yv(100 * Math.exp(-0.105 * h))]);
  cur = 'M' + pts.map(p => p.map(f1).join(',')).join(' L');
  el('path', { d: `M${f1(cx0)},${f1(yv(100))} L${f1(cx1)},${f1(yv(100))} ` + pts.slice().reverse().map(p => 'L' + p.map(f1).join(',')).join(' ') + 'Z', fill: 'url(#hatchR)' }, lateG);
  el('line', { x1: cx0, x2: cx1, y1: yv(100), y2: yv(100), stroke: H.verde, 'stroke-width': 2, 'stroke-dasharray': '6 5' }, lateG);
  el('path', { d: cur, fill: 'none', stroke: H.vermelho, 'stroke-width': 4, 'stroke-linejoin': 'round' }, lateG);
  tx(lateG, xs(4.4), yv(84), 'produção perdida', { 'font-size': 19, 'font-weight': 700, fill: H.vermelho, 'text-anchor': 'middle' });
  tx(lateG, xs(0.15), yv(100) - 10, 'potencial', { 'font-size': 15, fill: H.verde });
  // limpar toda hora: ciclos curtos com paradas
  const ys = (h) => cx0 + h / 6.5 * (cx1 - cx0); let d = ''; let h = 0; const run = 0.62, stop = 0.42;
  while (h < 6.5) { const a = h, b = Math.min(6.5, h + run); d += (d ? ' L' : 'M') + `${f1(ys(a))},${f1(yv(100))}`; for (let s = a; s <= b; s += 0.05) d += ` L${f1(ys(s))},${f1(yv(100 * Math.exp(-0.105 * (s - a))))}`; if (b >= 6.5) break;
    const c = Math.min(6.5, b + stop); el('rect', { x: f1(ys(b)), y: f1(cy0 - 4), width: f1(ys(c) - ys(b)), height: f1(cy1 - cy0 + 4), fill: 'url(#hatch)' }, freqG);
    d += ` L${f1(ys(b))},${f1(yv(0))} L${f1(ys(c))},${f1(yv(0))}`; h = c; }
  el('path', { d, fill: 'none', stroke: H.azul, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, freqG);
  const lab = el('g', null, freqG); el('rect', { x: f1(ys(2.0) - 6), y: f1(yv(52) - 26), width: 262, height: 36, rx: 18, fill: H.vermelho }, lab);
  tx(lab, f1(ys(2.0) + 125), f1(yv(52) - 2), 'parado 20 a 30 min a cada limpeza', { 'font-size': 15, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
})();

/* ---- painel ao vivo (produtividade) ---- */
const DX = 1166, DY = 150, DW = 700, DH = 640;
const gD = el('g', { opacity: 0 }, gHud);
el('rect', { x: DX, y: DY, width: DW, height: DH, rx: 16, fill: '#FFFFFF', filter: 'url(#sh)' }, gD);
el('rect', { x: DX, y: DY, width: DW, height: 64, rx: 16, fill: H.azul }, gD); el('rect', { x: DX, y: DY + 48, width: DW, height: 16, fill: H.azul }, gD);
tx(gD, DX + 26, DY + 41, 'Filtro 9 · produtividade medida pela balança', { 'font-size': 21, 'font-weight': 700, fill: '#fff' });
const live = el('g', null, gD); el('circle', { cx: DX + DW - 96, cy: DY + 33, r: 7, fill: '#3DDC84' }, live); tx(live, DX + DW - 82, DY + 40, 'AO VIVO', { 'font-size': 16, 'font-weight': 800, fill: '#3DDC84', 'letter-spacing': 1 });
const dNum = tx(gD, DX + 30, DY + 160, '100', { 'font-size': 84, 'font-weight': 800, fill: H.azul });
const dUnit = tx(gD, DX + 30, DY + 160, 't/h', { 'font-size': 30, 'font-weight': 700, fill: H.cinza });
const dStat = el('g', null, gD), dStatR = el('rect', { x: 0, y: 0, width: 200, height: 46, rx: 23, fill: H.verde }, dStat), dStatT = tx(dStat, 20, 31, 'PRODUZINDO', { 'font-size': 19, 'font-weight': 800, fill: '#fff', 'letter-spacing': .5 });
const dClock = el('g', { opacity: 0 }, gD); el('circle', { cx: 0, cy: 0, r: 24, fill: 'none', stroke: '#DCE6EE', 'stroke-width': 7 }, dClock);
const dClockArc = el('path', { d: '', fill: 'none', stroke: H.claro, 'stroke-width': 7, 'stroke-linecap': 'round' }, dClock);
const dClockT = tx(dClock, 36, 8, '', { 'font-size': 19, 'font-weight': 700, fill: H.azul });
const gx0 = DX + 74, gx1 = DX + DW - 30, gy0 = DY + 230, gy1 = DY + DH - 60, SMAX = SIM[SIM.length - 1].b - 2.1;
const gxv = (s) => gx0 + s / SMAX * (gx1 - gx0), gyv = (p) => gy1 - (p - 40) / 70 * (gy1 - gy0);
[50, 70, 100].forEach(p => { if (p !== 70) el('line', { x1: gx0, x2: gx1, y1: gyv(p), y2: gyv(p), stroke: H.linha, 'stroke-width': 1.5 }, gD); tx(gD, gx0 - 12, gyv(p) + 6, String(p), { 'font-size': 16, fill: p === 70 ? '#B07A00' : H.cinza, 'text-anchor': 'end', 'font-weight': p === 70 ? 800 : 400 }); });
tx(gD, gx0 - 12, gy0 - 14, 't/h', { 'font-size': 14, fill: H.cinza, 'text-anchor': 'end' });
tx(gD, gx1, gy1 + 34, 'tempo de operação (ilustrativo) →', { 'font-size': 15, fill: H.cinza, 'text-anchor': 'end' });
const gShade = el('g', null, gD);
SIM.forEach(e => { if (e.type === 'run' || e.a > SMAX) return; e.r = el('rect', { x: f1(gxv(e.a)), y: f1(gy0), width: 0, height: f1(gy1 - gy0), fill: e.type === 'troca' ? 'url(#hatchR)' : 'url(#hatch)' }, gShade);
  e.l = tx(gShade, f1(gxv(e.a)), f1(gy1 - 10), e.type === 'troca' ? 'troca geral' : '', { 'font-size': 14, 'font-weight': 700, fill: H.vermelho, opacity: 0 }); });
el('line', { x1: gx0, x2: gx1, y1: gyv(70), y2: gyv(70), stroke: H.amarelo, 'stroke-width': 3, 'stroke-dasharray': '10 7' }, gD);
const thrLab = el('g', null, gD); el('rect', { x: gx0 + 8, y: gyv(70) + 8, width: 214, height: 30, rx: 15, fill: '#FFF4D1' }, thrLab); tx(thrLab, gx0 + 115, gyv(70) + 29, 'limpar ao chegar em 70 t/h', { 'font-size': 15, 'font-weight': 700, fill: '#8A6200', 'text-anchor': 'middle' });
const dArea = el('path', { d: '', fill: 'url(#gBlue)' }, gD), dLine = el('path', { d: '', fill: 'none', stroke: H.azul, 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, gD);
const dHead = el('circle', { r: 8, fill: H.amarelo, stroke: H.azul, 'stroke-width': 3 }, gD);
// marcações de resultado da limpeza
const MARKS = [
  { s: SIM[1].b, p: 100, t: '✓ voltou a 100', c: H.verde },
  { s: SIM[3].b, p: 88, t: 'voltou só a 88', c: H.ambar },
  { s: SIM[5].b, p: 76, t: 'só 76: não recupera', c: H.vermelho },
  { s: SIM[7].b, p: 100, t: '✓ telas novas', c: H.verde },
];
MARKS.forEach(m => { m.g = el('g', { opacity: 0 }, gD); const w = m.t.length * 8.6 + 26; el('rect', { x: -w / 2, y: -46, width: w, height: 30, rx: 15, fill: m.c }, m.g); tx(m.g, 0, -25, m.t, { 'font-size': 15, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' }); el('circle', { cx: 0, cy: 0, r: 6, fill: '#fff', stroke: m.c, 'stroke-width': 3 }, m.g); });

/* ---- replicação: arcos de dados ---- */
const gRep = el('g', { opacity: 0 }, gHud);
const REP = [anchors.f8, anchors.f10, anchors.o2, anchors.o3].map((k, i) => {
  const g = el('g', null, gRep); const path = el('path', { d: '', fill: 'none', stroke: H.amarelo, 'stroke-width': 4, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round', filter: 'url(#glow)' }, g);
  const dots = [0, 1, 2].map(() => el('circle', { r: 7, fill: H.amarelo, stroke: H.azul, 'stroke-width': 2.5 }, g));
  const ok = el('g', { opacity: 0 }, g); el('rect', { x: -112, y: -22, width: 224, height: 44, rx: 22, fill: H.verde, filter: 'url(#sh2)' }, ok); tx(ok, 0, 7, '✓ ciclo replicado', { 'font-size': 18, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });
  return { k, path, dots, ok, t0: 78.4 + i * 0.55 };
});
const repSrc = el('g', { opacity: 0 }, gRep); el('rect', { x: -170, y: -24, width: 340, height: 48, rx: 24, fill: H.azul, filter: 'url(#sh2)' }, repSrc); tx(repSrc, 0, 8, 'Filtro espelho define o ciclo', { 'font-size': 19, 'font-weight': 700, fill: '#fff', 'text-anchor': 'middle' });

/* ---- painel de ganhos (simulação) ---- */
const gG = el('g', { opacity: 0 }, gHud);
el('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#E6ECF1', opacity: .82 }, gG);
el('rect', { x: 70, y: 60, width: 1780, height: 930, rx: 20, fill: '#FFFFFF', filter: 'url(#sh)' }, gG);
tx(gG, 120, 136, 'Quanto vale limpar no ponto certo?', { 'font-size': 44, 'font-weight': 800, fill: H.azul });
tx(gG, 120, 178, 'Simulação ilustrativa · 1 filtro · 24 horas de operação', { 'font-size': 22, fill: H.texto });
const GS = [
  { n: 'Limpeza tardia', s: 'limpa só quando cai a 50 t/h', T: Tat(50), col: '#E07A5F', fill: 'url(#gRed)' },
  { n: 'Limpeza toda hora', s: 'limpa a cada 1 hora', T: 1.0, col: '#8E9AAF', fill: 'url(#gGray)' },
  { n: 'Filtro espelho', s: 'limpa ao chegar em 70 t/h', T: Tat(70), col: H.azul, fill: 'url(#gNavy)' },
];
const LX0 = 410, LX1 = 1080, LH = 150, LY0 = 240;
GS.forEach((g, i) => {
  const y0 = LY0 + i * (LH + 62), yy = (p) => y0 + LH - p / 110 * LH, xx = (h) => LX0 + h / 24 * (LX1 - LX0);
  g.avg = (P0 / K * (1 - Math.exp(-K * g.T))) / (g.T + CW); g.day = g.avg * 24;
  const grp = el('g', null, gG); g.grp = grp;
  tx(grp, 120, y0 + 52, g.n, { 'font-size': 26, 'font-weight': 800, fill: i === 2 ? H.azul : H.texto });
  tx(grp, 120, y0 + 82, g.s, { 'font-size': 18, fill: H.cinza });
  if (i === 2) el('rect', { x: 100, y: y0 + 18, width: 6, height: 76, rx: 3, fill: H.amarelo }, grp);
  el('line', { x1: LX0, x2: LX1, y1: yy(0), y2: yy(0), stroke: H.linha, 'stroke-width': 2 }, grp);
  el('line', { x1: LX0, x2: LX1, y1: yy(100), y2: yy(100), stroke: H.linha, 'stroke-width': 1.5, 'stroke-dasharray': '4 5' }, grp);
  let d = '', area = `M${f1(xx(0))},${f1(yy(0))}`, h = 0, cum = [[0, 0]], tons = 0; const stops = [];
  while (h < 24) {
    const a = h, b = Math.min(24, h + g.T);
    for (let s = a; s <= b + 1e-6; s += 0.04) { const p = P0 * Math.exp(-K * (s - a)); d += (d ? ' L' : 'M') + `${f1(xx(s))},${f1(yy(p))}`; area += ` L${f1(xx(s))},${f1(yy(p))}`; }
    tons += P0 / K * (1 - Math.exp(-K * (b - a))); cum.push([b, tons]); if (b >= 24) break;
    const c = Math.min(24, b + CW); stops.push([b, c]); d += ` L${f1(xx(b))},${f1(yy(0))} L${f1(xx(c))},${f1(yy(0))}`; area += ` L${f1(xx(b))},${f1(yy(0))} L${f1(xx(c))},${f1(yy(0))}`; cum.push([c, tons]); h = c;
  }
  area += ` L${f1(xx(24))},${f1(yy(0))}Z`;
  const clip = el('clipPath', { id: 'cg' + i }, defs); g.clipR = el('rect', { x: LX0, y: y0 - 10, width: 0, height: LH + 20 }, clip);
  const cg = el('g', { 'clip-path': `url(#cg${i})` }, grp);
  stops.forEach(([b, c]) => el('rect', { x: f1(xx(b)), y: f1(y0 + 4), width: f1(Math.max(2, xx(c) - xx(b))), height: f1(LH - 4), fill: 'url(#hatch)' }, cg));
  el('path', { d: area, fill: g.fill }, cg); el('path', { d, fill: 'none', stroke: g.col, 'stroke-width': i === 2 ? 3.5 : 3, 'stroke-linejoin': 'round' }, cg);
  g.cum = cum; g.scaleK = g.day / tons;
  g.cnt = tx(grp, LX1 + 30, y0 + 70, '0 t', { 'font-size': 30, 'font-weight': 800, fill: i === 2 ? H.azul : H.texto });
  tx(grp, LX1 + 30, y0 + 98, `${br(24 / (g.T + CW), 1)} limpezas · ${br(24 / (g.T + CW) * CW, 1)} h parado`, { 'font-size': 16, fill: H.cinza });
});
const gCur = el('line', { x1: 0, x2: 0, y1: LY0 - 14, y2: LY0 + 3 * LH + 2 * 62 + 10, stroke: H.amarelo, 'stroke-width': 3 }, gG);
tx(gG, LX0, LY0 + 3 * LH + 2 * 62 + 36, '0 h', { 'font-size': 15, fill: H.cinza }); tx(gG, LX1, LY0 + 3 * LH + 2 * 62 + 36, '24 h', { 'font-size': 15, fill: H.cinza, 'text-anchor': 'end' });
// barras: produção média
const BX = 1440, BW = 92, BY1 = 690, BHmax = 380;
const gBars = el('g', { opacity: 0 }, gG);
tx(gBars, 1560, 236, 'Produção média (t/h)', { 'font-size': 22, 'font-weight': 700, fill: H.azul, 'text-anchor': 'middle' });
el('line', { x1: BX - 50, x2: BX + 3 * 120 - 10, y1: BY1, y2: BY1, stroke: H.linha, 'stroke-width': 2 }, gBars);
GS.forEach((g, i) => {
  const x = BX - 34 + i * 120; g.bar = el('rect', { x, y: BY1, width: BW, height: 0, rx: 6, fill: i === 2 ? H.azul : g.col }, gBars);
  g.bv = tx(gBars, x + BW / 2, BY1, br(g.avg, 1), { 'font-size': 22, 'font-weight': 800, fill: i === 2 ? H.azul : H.texto, 'text-anchor': 'middle' });
  tx(gBars, x + BW / 2, BY1 + 30, ['Tardia', 'Toda hora', 'Espelho'][i], { 'font-size': 17, 'font-weight': 600, fill: H.texto, 'text-anchor': 'middle' });
});
const bh = (v) => (v - 0) / 75 * BHmax;
const gain1 = GS[2].avg / GS[0].avg - 1, gain2 = GS[2].avg / GS[1].avg - 1;
function callout(txt, sub, x, y) { const g = el('g', { opacity: 0 }, gG); el('rect', { x, y, width: 196, height: 92, rx: 14, fill: H.amarelo, filter: 'url(#sh2)' }, g); tx(g, x + 98, y + 50, txt, { 'font-size': 40, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' }); tx(g, x + 98, y + 78, sub, { 'font-size': 16, 'font-weight': 600, fill: H.azul, 'text-anchor': 'middle' }); return g; }
const co1 = callout(`+${br(gain1 * 100, 0)}%`, 'vs. limpeza tardia', 1338, 750), co2 = callout(`+${br(gain2 * 100, 0)}%`, 'vs. limpeza toda hora', 1562, 750);
const gBig = el('g', { opacity: 0 }, gG);
el('rect', { x: 1240, y: 864, width: 580, height: 92, rx: 16, fill: H.azul }, gBig);
tx(gBig, 1530, 908, `+${br(GS[2].day - GS[0].day, 0)} a +${br(GS[2].day - GS[1].day, 0)} t por dia`, { 'font-size': 32, 'font-weight': 800, fill: H.amarelo, 'text-anchor': 'middle' });
tx(gBig, 1530, 940, 'em cada filtro, só com a limpeza no ponto certo', { 'font-size': 18, fill: '#fff', 'text-anchor': 'middle' });
tx(gG, 120, 958, 'Premissas: 100 t/h com telas limpas · limpeza em 70 t/h · 25 min por limpeza · queda exponencial da produtividade (100 → 70 t/h em ~2 h).', { 'font-size': 15, fill: H.cinza });
tx(gG, 120, 980, 'Os valores reais serão medidos pelo próprio filtro espelho.', { 'font-size': 15, fill: H.cinza });

/* ---- diluição: teste com e sem ---- */
const gDil = el('g', { opacity: 0 }, gHud);
el('rect', { x: 1150, y: 640, width: 714, height: 320, rx: 14, fill: '#FFFFFF', filter: 'url(#sh)' }, gDil);
tx(gDil, 1178, 688, 'A balança responde: a diluição ajuda?', { 'font-size': 23, 'font-weight': 700, fill: H.azul });
const dilCards = ['Sem diluição', 'Com diluição'].map((s, i) => {
  const x = 1178 + i * 344, g = el('g', null, gDil);
  el('rect', { x, y: 712, width: 318, height: 220, rx: 12, fill: H.fundo, stroke: i ? '#C8A8EE' : H.linha, 'stroke-width': 2 }, g);
  tx(g, x + 20, 748, s, { 'font-size': 20, 'font-weight': 700, fill: i ? '#6A35A8' : H.texto });
  const sp = el('path', { d: '', fill: 'none', stroke: i ? '#8B4FC9' : H.cinza, 'stroke-width': 3 }, g);
  tx(g, x + 20, 912, 'produtividade medida (t/h)', { 'font-size': 16, fill: H.cinza });
  tx(g, x + 298, 752, '? t/h', { 'font-size': 30, 'font-weight': 800, fill: i ? '#6A35A8' : H.azul, 'text-anchor': 'end' });
  return { x, sp, ph: i * 1.7 };
});
tx(gDil, 1521, 830, 'vs', { 'font-size': 22, 'font-weight': 800, fill: H.cinza, 'text-anchor': 'middle' });

/* ---- futuro: quatro sensores e o "cerco" ---- */
const gFut = el('g', { opacity: 0 }, gHud);
const SENS = [
  { t: 'Produtividade', s: 'balança · t/h', ic: 'scale' }, { t: 'Temperatura', s: 'polpa · TT', ic: 'temp' },
  { t: 'Densidade', s: 'polpa · DT', ic: 'dens' }, { t: 'Vácuo', s: 'pressão · PT', ic: 'vac' }, { t: 'Vácuo', s: 'vazão · FT', ic: 'flow' }, { t: 'Umidade', s: 'torta · futuro', ic: 'moist' },
];
const SX0 = 196, SY = 812, SWd = 242, SG = 14;
const sens = SENS.map((s, i) => {
  const x = SX0 + i * (SWd + SG), g = el('g', { opacity: 0.25 }, gFut), fu = i === 5;
  el('rect', { x, y: SY, width: SWd, height: 120, rx: 16, fill: '#FFFFFF', filter: 'url(#sh)', stroke: fu ? '#0aa5d6' : 'none', 'stroke-width': 2.5, 'stroke-dasharray': fu ? '9 6' : '' }, g);
  const c = el('circle', { cx: x + 56, cy: SY + 60, r: 36, fill: fu ? '#E3F6FC' : '#E6EEF5' }, g);
  icon(g, s.ic, x + 56, SY + 60, fu ? '#0aa5d6' : H.azul);
  tx(g, x + 104, SY + 56, s.t, { 'font-size': 22, 'font-weight': 800, fill: H.azul }); tx(g, x + 104, SY + 84, s.s, { 'font-size': 16, fill: H.cinza });
  return { g, t0: [106.5, 107.05, 107.6, 108.15, 108.7, 109.3][i] };
});
function icon(g, k, x, y, c) {
  const s = { stroke: c, 'stroke-width': 3.2, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
  if (k === 'scale') { el('path', Object.assign({ d: `M${x - 18},${y + 12} L${x + 18},${y + 12} L${x + 14},${y - 2} L${x - 14},${y - 2} Z` }, s), g); el('path', Object.assign({ d: `M${x - 9},${y - 8} L${x + 9},${y - 8} M${x},${y - 8} L${x},${y - 16}` }, s), g); }
  if (k === 'temp') { el('path', Object.assign({ d: `M${x - 4},${y + 6} L${x - 4},${y - 16} A4,4 0 0 1 ${x + 4},${y - 16} L${x + 4},${y + 6}` }, s), g); el('circle', Object.assign({ cx: x, cy: y + 12, r: 8 }, s), g); el('circle', { cx: x, cy: y + 12, r: 4, fill: c }, g); }
  if (k === 'dens') { el('path', Object.assign({ d: `M${x},${y - 18} C${x + 14},${y - 2} ${x + 14},${y + 16} ${x},${y + 16} C${x - 14},${y + 16} ${x - 14},${y - 2} ${x},${y - 18} Z` }, s), g); el('path', Object.assign({ d: `M${x - 6},${y + 4} L${x + 6},${y + 4} M${x - 5},${y + 9} L${x + 5},${y + 9}` }, s), g); }
  if (k === 'vac') { el('circle', Object.assign({ cx: x, cy: y + 2, r: 16 }, s), g); el('path', Object.assign({ d: `M${x},${y + 2} L${x + 9},${y - 7} M${x - 10},${y + 12} L${x + 10},${y + 12}` }, s), g); }
  if (k === 'flow') { el('path', Object.assign({ d: `M${x - 18},${y - 6} L${x + 18},${y - 6} M${x - 18},${y + 8} L${x + 18},${y + 8} M${x + 8},${y - 14} L${x + 18},${y - 6} L${x + 8},${y + 2}` }, s), g); }
  if (k === 'moist') { el('path', Object.assign({ d: `M${x - 6},${y - 16} C${x + 4},${y - 4} ${x + 4},${y + 6} ${x - 6},${y + 6} C${x - 16},${y + 6} ${x - 16},${y - 4} ${x - 6},${y - 16} Z` }, s), g); tx(g, x + 10, y + 16, '%', { 'font-size': 20, 'font-weight': 800, fill: c }); }
}
const fence = el('rect', { x: SX0 - 22, y: SY - 22, width: 6 * SWd + 5 * SG + 44, height: 164, rx: 26, fill: 'none', stroke: H.amarelo, 'stroke-width': 5, filter: 'url(#glow)' }, gFut);
const fenceLen = 2 * (6 * SWd + 5 * SG + 44 + 164); fence.setAttribute('stroke-dasharray', `${fenceLen} ${fenceLen}`);
const fenceTag = el('g', { opacity: 0 }, gFut); el('rect', { x: 790, y: SY - 72, width: 340, height: 46, rx: 23, fill: H.azul, filter: 'url(#sh2)' }, fenceTag); tx(fenceTag, 960, SY - 41, 'A gente cerca tudo', { 'font-size': 22, 'font-weight': 800, fill: H.amarelo, 'text-anchor': 'middle' });

/* ---- abertura ---- */
const gTitle = el('g', null, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gTitle);
el('image', { href: '../logo-branca.svg', x: 130, y: 120, width: 280, height: 61 }, gTitle);
const tA = el('g', null, gTitle);
tx(tA, 130, 430, 'ÁREA DE FILTRAGEM · USINAS 3 E 4', { 'font-size': 24, 'font-weight': 800, fill: H.amarelo, 'letter-spacing': 3 });
tx(tA, 130, 530, 'Filtro Espelho', { 'font-size': 110, 'font-weight': 800, fill: '#fff', 'letter-spacing': -1 });
tx(tA, 130, 600, 'O filtro que dita o momento certo da limpeza', { 'font-size': 38, fill: '#CFE3F1' });
// motivo: curva dente-de-serra (produtividade x limpeza)
const tSaw = el('path', { d: '', fill: 'none', stroke: H.amarelo, 'stroke-width': 4, 'stroke-linejoin': 'round', opacity: .9 }, gTitle);
const tSawD = (() => { let d = '', x = 130; const y0 = 820, sc = 2.2; for (let c = 0; c < 6; c++) { for (let s = 0; s <= 1; s += 0.05) { const xx = x + s * 230, yy = y0 - (100 * Math.exp(-0.36 * s) - 60) * sc; d += (d ? ' L' : 'M') + `${f1(xx)},${f1(yy)}`; } x += 230; d += ` L${f1(x + 40)},${f1(y0 + 50)}`; x += 40; } return d; })();
tSaw.setAttribute('d', tSawD); const tSawLen = 3400; tSaw.setAttribute('stroke-dasharray', `${tSawLen} ${tSawLen}`);
el('line', { x1: 130, x2: 1790, y1: f1(820 - 10 * 2.2), y2: f1(820 - 10 * 2.2), stroke: '#FFC000', 'stroke-width': 2, 'stroke-dasharray': '8 8', opacity: .35 }, gTitle);

/* ---- encerramento ---- */
const gEnd = el('g', { opacity: 0 }, gHud);
el('rect', { width: 1920, height: 1080, fill: H.azul }, gEnd);
el('image', { href: '../logo-branca.svg', x: 820, y: 250, width: 280, height: 61 }, gEnd);
tx(gEnd, 960, 470, 'Filtro Espelho', { 'font-size': 92, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
tx(gEnd, 960, 540, 'Limpeza no momento certo · mais produção · decisões baseadas em dados', { 'font-size': 30, fill: '#CFE3F1', 'text-anchor': 'middle' });
const endPills = el('g', null, gEnd);
['Limpeza ao chegar em 70 t/h', 'Vácuo isolado: pressão e vazão', 'Água quente: diluição e spray', 'Ciclo replicado para todos'].forEach((s, i) => {
  const x = 150 + i * 412; el('rect', { x, y: 640, width: 390, height: 60, rx: 30, fill: 'none', stroke: H.amarelo, 'stroke-width': 2 }, endPills);
  tx(endPills, x + 195, 678, s, { 'font-size': 21, 'font-weight': 600, fill: '#fff', 'text-anchor': 'middle' });
});
const endGain = el('g', null, gEnd); el('rect', { x: 610, y: 760, width: 700, height: 74, rx: 37, fill: H.amarelo }, endGain);
tx(endGain, 960, 807, `+${br(gain1 * 100, 0)} a ${br(gain2 * 100, 0)}% de produção por filtro (simulação)`, { 'font-size': 27, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' });

function layout() {
  TAGS.forEach(tg => { tg.w = tg.txt.getComputedTextLength() + 44 + (tg.live ? 92 : 0); tg.rect.setAttribute('width', f1(tg.w)); if (tg.live) tg.val.setAttribute('x', f1(tg.txt.getComputedTextLength() + 34)); });
  STEPS.forEach(s => s.bg.setAttribute('width', f1(Math.max(...s.tt.map(e => e.getComputedTextLength())) + 196)));
  const wa = bA.getComputedTextLength() + 44, wb = bB.getComputedTextLength(), w = wa + wb + 60;
  bR0.setAttribute('width', f1(w)); bR1.setAttribute('width', f1(wa)); bA.setAttribute('x', f1(10 + wa / 2)); bB.setAttribute('x', f1(10 + wa + 22));
  badge.setAttribute('transform', `translate(${f1(1864 - w)},46)`);
}

/* ============================================================
   quadro
   ============================================================ */
let lastT = -1;
function render(t, ctx = {}) {
  if (ctx.cam) ctx.cam(); else cam(t);
  const st = stateAt(t);
  _lastTroca = t > 74.6;
  const drain = drainAt(t), pulpY = lerp(YC - 0.35, YC - 1.6, drain);
  paint(F, rotAt(t), st.mode === 'run' ? st.P : 0, st.cloth, st.mode, pulpY, st.u || 0);
  updateFall(t, st); updateBelt(t); updateOthers(t); updateFlows(t);
  updateWash(t, ctx.wash != null ? ctx.wash : st.mode === 'wash' ? Math.min(seg(st.u, 0, 0.06), 1 - seg(st.u, 0.94, 1)) * 1 : 0);
  // demais filtros: aparecem e recebem o ciclo
  const rt = ctx.repT != null ? ctx.repT : t;
  OTHERS.forEach((o, i) => {
    o.g.visible = true;
    o.fadeMats.forEach(m => { m.transparent = false; m.opacity = 1; m.depthWrite = true; });
    const ta = REP[i].t0 + 1.2, cl = lerp(0.35, -0.05, ease(seg(rt, ta, ta + 0.9)));
    paint(o, rotAt(t) + i * 0.7, 100 - clamp(cl) * 40, cl, 'run', YC - 0.35, 0);
  });
  // destaque do espelho
  const hOp = ctx.halo != null ? ctx.halo : seg(t, 29.4, 30.6);
  HALO.visible = hOp > 0.01; mat.halo.opacity = hOp; mat.halo.emissiveIntensity = 0.7 + 0.5 * (0.5 + 0.5 * Math.sin(t * 3.2));
  HALO.children.forEach(c => { if (c.material && c.material !== mat.halo && c.material !== mat.steelD) { c.material.transparent = true; c.material.opacity = hOp; } });
  // sensor de umidade (futuro)
  const mOp = seg(t, 104.4, 105.8) * (1 - seg(t, 113.0, 113.6));
  MOIST.visible = mOp > 0.01; mat.holo.opacity = 0.42 * mOp; MOIST.userData.line.material.opacity = mOp; MOIST.userData.beam.material.opacity = mOp * (0.12 + 0.1 * Math.sin(t * 5));
  renderer.render(scene, camera);

  /* ---- HUD ---- */
  TAGS.forEach(tg => {
    const o = win(t, tg.a, tg.b, .45); if (o <= 0) { tg.g.setAttribute('opacity', 0); return; }
    const [sx, sy] = proj(tg.k), bx = sx + tg.dx, by = sy + tg.dy, rx = tg.dx < 0 ? bx - tg.w : bx;
    tg.ln.setAttribute('x1', f1(sx)); tg.ln.setAttribute('y1', f1(sy)); tg.ln.setAttribute('x2', f1(bx)); tg.ln.setAttribute('y2', f1(by));
    tg.dot.setAttribute('cx', f1(sx)); tg.dot.setAttribute('cy', f1(sy));
    tr(tg.box, rx, by - 23 + (1 - eo(o)) * 10); op(tg.g, o);
    if (tg.live) tg.val.textContent = `· ${br(stateAt(t - 4).P, 0)} t/h`;
  });
  STEPS.forEach(s => { const o = win(t, s.a, s.b, .5); op(s.g, o); tr(s.g, 56 - (1 - eo(o)) * 40, 46); });
  op(badge, win(t, 7.2, 113.2, .6)); op(gProg, win(t, 7.4, 113.2, .6) * (1 - win(t, 84.6, 96.8, .5))); op(logo, win(t, 7.2, 113.2, .6) * (1 - win(t, 84.6, 96.8, .5)));
  let act = -1; STEPS.forEach(s => { if (t >= s.a - .3) act = s.c; }); if (t >= 84.4 && t < 97.0) act = 5; act = ctx.chip != null ? ctx.chip : (CHIP_OLD[act] ?? act);
  chips.forEach((c, i) => { const on = i === act, done = i < act;
    c.r.setAttribute('fill', on ? H.azul : (done ? '#E3ECF3' : '#FFFFFF')); c.r.setAttribute('stroke', on ? H.amarelo : H.linha); c.r.setAttribute('stroke-width', on ? 3 : 2); c.tt.setAttribute('fill', on ? '#FFFFFF' : (done ? H.titulo : H.cinza)); });
  op(gUs, win(t, 36.2, 40.6, .5)); tr(gUs, 0, (1 - eo(seg(t, 36.2, 36.9))) * 30);
  // problema
  const pbO = win(t, 13.6, 27.8, .5); op(gPb, pbO);
  if (pbO > 0) {
    const late = t < 19.0; pbTitle.textContent = late ? 'Limpar tarde demais' : 'Limpar toda hora'; pbSub.textContent = late ? 'a produtividade cai e a produção se perde' : 'o filtro passa boa parte do tempo parado';
    pbTitle.setAttribute('fill', H.azul); op(lateG, late ? 1 : 0); op(freqG, late ? 0 : 1);
    const u = late ? ease(seg(t, 13.8, 17.6)) : ease(seg(t, 19.4, 24.0)); clipPbR.setAttribute('width', f1(u * (cx1 - cx0 + 10)));
  }
  // painel ao vivo
  const dO = win(t, 50.6, 76.6, .6); op(gD, dO); tr(gD, (1 - eo(seg(t, 50.6, 51.4))) * 60, 0);
  if (dO > 0) {
    const s = sOf(t), stt = simAt(s); const P = stt.mode === 'run' ? stt.P : 0;
    dNum.textContent = br(P, 0); dUnit.setAttribute('x', f1(DX + 34 + dNum.getComputedTextLength() + 10));
    let lab = 'PRODUZINDO', col = H.verde;
    if (stt.mode === 'run' && P <= 70.5 && t > 57) { lab = 'HORA DE LIMPAR'; col = (Math.floor(t * 3) % 2) ? H.ambar : '#C77700'; }
    if (stt.mode === 'wash') { lab = 'LIMPEZA DAS TELAS'; col = H.claro; }
    if (stt.mode === 'troca') { lab = 'TROCA GERAL'; col = H.vermelho; }
    if (stt.mode === 'run' && stt.cap < 100 && P > 70.5) { lab = stt.cap > 80 ? 'RECUPERAÇÃO PARCIAL' : 'NÃO ADIANTA MAIS LIMPAR'; col = stt.cap > 80 ? H.ambar : H.vermelho; }
    if (stt.mode === 'run' && stt.cap < 80 && P <= 70.5) { lab = 'NÃO ADIANTA MAIS LIMPAR'; col = H.vermelho; }
    dStatT.textContent = lab; dStatR.setAttribute('fill', col); dStatR.setAttribute('width', f1(dStatT.getComputedTextLength() + 40));
    tr(dStat, DX + DW - 30 - (dStatT.getComputedTextLength() + 40), DY + 112);
    // relógio da limpeza
    const wOn = stt.mode === 'wash' || stt.mode === 'troca'; op(dClock, wOn ? 1 : 0); tr(dClock, DX + DW - 220, DY + 196);
    if (wOn) { const u = stt.u, a = -Math.PI / 2 + u * Math.PI * 2, r = 24; dClockArc.setAttribute('d', `M0,${-r} A${r},${r} 0 ${u > 0.5 ? 1 : 0} 1 ${f1(Math.cos(a) * r)},${f1(Math.sin(a) * r)}`); dClockT.textContent = stt.mode === 'wash' ? `${br(u * 25, 0)} / 25 min` : 'troca das telas'; }
    // curva
    let d = '', ar = ''; const sEnd = Math.min(s, SMAX);
    for (let x = 0; x <= sEnd + 1e-6; x += 0.02) { const q = simAt(x), p = q.mode === 'run' ? q.P : 40; const X = gxv(x), Y = gyv(Math.max(40, p)); d += (d ? ' L' : 'M') + `${f1(X)},${f1(Y)}`; }
    const q = simAt(sEnd), pE = q.mode === 'run' ? q.P : 40;
    d += ` L${f1(gxv(sEnd))},${f1(gyv(Math.max(40, pE)))}`; dLine.setAttribute('d', d); dArea.setAttribute('d', d + ` L${f1(gxv(sEnd))},${f1(gy1)} L${f1(gx0)},${f1(gy1)} Z`);
    dHead.setAttribute('cx', f1(gxv(sEnd))); dHead.setAttribute('cy', f1(gyv(Math.max(40, pE))));
    SIM.forEach(e => { if (!e.r) return; const w = clamp((sEnd - e.a) / (e.b - e.a)) * (gxv(e.b) - gxv(e.a)); e.r.setAttribute('width', f1(Math.max(0, w))); if (e.l) op(e.l, sEnd > e.a + 0.3 ? 1 : 0); });
    MARKS.forEach(m => { const o2 = seg(s, m.s + 0.05, m.s + 0.35); op(m.g, o2); tr(m.g, gxv(m.s + 0.05), gyv(m.p)); });
    op(thrLab, 1);
  }
  // replicação
  const rO = win(t, 77.6, 84.2, .5); op(gRep, rO);
  if (rO > 0) {
    const [sx, sy] = proj(anchors.f9top); tr(repSrc, sx, sy - 70); op(repSrc, seg(t, 77.8, 78.4));
    REP.forEach(r => {
      const [ex, ey] = proj(r.k), mx = (sx + ex) / 2, my = Math.min(sy, ey) - 170;
      r.path.setAttribute('d', `M${f1(sx)},${f1(sy - 40)} Q${f1(mx)},${f1(my)} ${f1(ex)},${f1(ey - 20)}`);
      const u = seg(t, r.t0, r.t0 + 1.2); op(r.path, seg(t, r.t0 - 0.3, r.t0)); r.path.setAttribute('stroke-dashoffset', f1(-t * 40));
      r.dots.forEach((dt, j) => { const v = clamp(u - j * 0.12); const q1 = 1 - v; const x = q1 * q1 * sx + 2 * q1 * v * mx + v * v * ex, y = q1 * q1 * (sy - 40) + 2 * q1 * v * my + v * v * (ey - 20); dt.setAttribute('cx', f1(x)); dt.setAttribute('cy', f1(y)); op(dt, u > 0 && u < 1 + j * 0.12 ? 1 : 0); });
      op(r.ok, seg(t, r.t0 + 1.2, r.t0 + 1.6)); tr(r.ok, ex, ey - 64, f1(0.85 + 0.15 * eo(seg(t, r.t0 + 1.2, r.t0 + 1.6))));
    });
  }
  // ganhos
  const gO = win(t, 84.8, 96.8, .7); op(gG, gO);
  if (gO > 0) {
    const u = ease(seg(t, 85.4, 88.6)), hNow = u * 24;
    gCur.setAttribute('x1', f1(LX0 + u * (LX1 - LX0))); gCur.setAttribute('x2', f1(LX0 + u * (LX1 - LX0))); op(gCur, u > 0 && u < 1 ? 1 : 0);
    GS.forEach(g => { g.clipR.setAttribute('width', f1(u * (LX1 - LX0) + 4)); let tn = 0; for (let i = 1; i < g.cum.length; i++) { const [h0, t0] = g.cum[i - 1], [h1, t1] = g.cum[i]; if (hNow >= h1) tn = t1; else if (hNow > h0) { tn = lerp(t0, t1, (hNow - h0) / (h1 - h0)); break; } } g.cnt.textContent = `${br(tn * g.scaleK, 0)} t`; });
    const bU = eo(seg(t, 88.0, 89.0)); op(gBars, seg(t, 87.8, 88.2));
    GS.forEach(g => { const hgt = bh(g.avg) * bU; g.bar.setAttribute('y', f1(BY1 - hgt)); g.bar.setAttribute('height', f1(hgt)); g.bv.setAttribute('y', f1(BY1 - hgt - 12)); g.bv.textContent = br(g.avg * bU, 1); });
    op(co1, seg(t, 88.8, 89.3)); tr(co1, 0, (1 - eo(seg(t, 88.8, 89.3))) * 16);
    op(co2, seg(t, 90.6, 91.1)); tr(co2, 0, (1 - eo(seg(t, 90.6, 91.1))) * 16);
    op(gBig, seg(t, 92.8, 93.4)); tr(gBig, 0, (1 - eo(seg(t, 92.8, 93.4))) * 16);
  }
  // diluição
  const dlO = win(t, 98.0, 103.4, .5); op(gDil, dlO);
  if (dlO > 0) dilCards.forEach((c, i) => { let d = ''; const u = seg(t, 98.4 + i * 0.5, 101.4 + i * 0.5); for (let k = 0; k <= 60 * u; k++) { const x = c.x + 22 + k * 4.6, y = 840 - 18 * Math.sin(k * 0.21 + c.ph) * Math.exp(-0.01 * k) - 30 * (k / 60) * (i ? 1 : 0.3) + 8 * Math.sin(k * 0.9 + c.ph); d += (d ? ' L' : 'M') + `${f1(x)},${f1(y)}`; } c.sp.setAttribute('d', d); });
  // futuro
  const fO = win(t, 104.6, 113.0, .5); op(gFut, fO);
  if (fO > 0) { sens.forEach(s => op(s.g, 0.25 + 0.75 * seg(t, s.t0, s.t0 + 0.4))); fence.setAttribute('stroke-dashoffset', f1(fenceLen * (1 - ease(seg(t, 110.3, 111.6))))); op(fence, seg(t, 110.2, 110.4)); op(fenceTag, seg(t, 110.9, 111.4)); }
  // abertura / encerramento
  op(gTitle, 1 - ease(seg(t, 6.0, 7.2)));
  op(tA, eo(seg(t, .3, 1.4))); tr(tA, (1 - eo(seg(t, .3, 1.4))) * -60, 0);
  tSaw.setAttribute('stroke-dashoffset', f1(tSawLen * (1 - ease(seg(t, 1.0, 5.2)))));
  op(gEnd, ease(seg(t, 113.0, 114.0)));
  op(endGain, seg(t, 116.2, 116.8));
}

/* ============================================================
   VERSÃO 2 — linha do tempo final (tempo do vídeo NT) montada em trechos
   trechos "old": reaproveitam a animação original (tempo antigo, com ajuste de ritmo)
   trechos novos: B (bomba de vácuo dedicada), C (água aquecida: mangote × spray), D (balança)
   ============================================================ */
// v3: abertura "o prédio" (O) entre o problema e o filtro espelho; seção B ampliada (pressão e vazão no vácuo)
const PC = { O: 28.6, A2: 43.0, A3: 56.9, B: 100.3, C: 135.5, D: 175.4, E: 186.2, F: 197.6, G: 210.8, END: 219.4 };
const PIECES = [
  { n0: 0, n1: PC.O, o0: 0, o1: 28.6 },
  { n0: PC.O, n1: PC.A2, sec: 'O', chip: 1 },
  { n0: PC.A2, n1: PC.A3, o0: 28.6, o1: 41.2 },
  { n0: PC.A3, n1: PC.B, o0: 41.2, o1: 84.6 },
  { n0: PC.B, n1: PC.C, sec: 'B', chip: 6 },
  { n0: PC.C, n1: PC.D, sec: 'C', chip: 7 },
  { n0: PC.D, n1: PC.E, sec: 'D', chip: 8 },
  { n0: PC.E, n1: PC.F, o0: 103.6, o1: 113.0 },
  { n0: PC.F, n1: PC.G, o0: 84.6, o1: 96.6 },
  { n0: PC.G, n1: PC.END, o0: 113.4, o1: 122.0 },
];
const CUTS = [PC.B, PC.E, PC.F, PC.G];
// falas no tempo final (chaves de tools/narracao-espelho-v3.txt)
const NARR = { f00: 1.2, f01: 7.0, f02: 13.0, f03: 19.2, p1: 29.3, f04: 43.0, f05: 56.9, f06: 65.9, f07: 76.3, f08: 83.7, f09: 91.9, b1: 101.1, b2: 111.9, b3: 127.2, h1: 136.3, h2: 145.1, h3: 153.9, h4: 160.8, k1: 176.1, f12: 186.6, f10: 198.1, f13: 211.2 };

// câmera única do vídeo, sempre na escala do prédio
const SH3 = {
  TOP_A: [V(-7.5, 9.0, 19.5), V(0.8, 5.8, 0)],
  TOP_B: [V(5.5, 8.6, 17.5), V(-0.6, 5.9, 0)],
  TOP_W: [V(2.5, 10.0, 16.0), V(-0.3, 6.3, 0)],
  BLD: [V(2.0, 5.6, 44.0), V(1.0, 3.6, 0)],
  HALO_T: [V(4.5, 9.8, 22.0), V(-0.6, 6.0, 0)],
  MIDS: [V(9.0, 2.8, 7.8), V(3.6, 1.3, 0)],
  INST: [V(4.0, 7.6, 15.0), V(0, 5.4, 1.2)],
  DASH: [V(7.0, 6.2, 28.0), V(5.4, 3.2, 0)],
  REPL: [V(0.0, 8.0, 43.0), V(0.0, 4.2, 0)],
  BOTW: [V(2.0, 0.6, 34.0), V(2.0, -1.0, 0)],
  BOTW_P: [V(5.0, 0.8, 37.0), V(6.5, -0.6, 0)],
  VACR_P: [V(11.0, -0.4, 13.0), V(6.8, -1.2, 0.8)],
  BAYP: [V(9.0, 4.8, 29.0), V(7.2, 2.8, 0)],
  HOTW: [V(15.0, 3.6, 24.0), V(3.6, 2.6, 0)],
  DSV: [V(12.0, 10.8, 15.5), V(2.3, 7.4, -1.4)],
  CTRL: [V(8.0, 8.8, 14.0), V(2.8, 6.3, -0.3)],
  SPRAYV: [V(11.0, 10.4, 15.0), V(5.0, 7.0, -0.6)],
  BAL: [V(10.6, 3.0, 6.8), V(4.7, 1.6, -1.0)],
  FUT: [V(12.0, 4.4, 17.0), V(4.6, 2.0, 0)],
};
const KEYS3 = [[0, 'TOP_A'], [7.0, 'TOP_A'], [12.6, 'TOP_A'], [14.2, 'TOP_B'], [18.8, 'TOP_B'], [20.0, 'TOP_W'], [27.4, 'TOP_W'],
  [30.6, 'BLD'], [41.0, 'BLD'], [43.4, 'HALO_T'], [55.2, 'HALO_T'], [57.6, 'MIDS'], [61.3, 'MIDS'], [62.4, 'INST'], [65.5, 'INST'], [67.0, 'DASH'], [91.6, 'DASH'], [93.6, 'REPL'], [PC.B, 'REPL'],
  [PC.B + 0.001, 'BOTW'], [103.6, 'BOTW'], [105.0, 'BOTW_P'], [111.0, 'BOTW_P'], [113.0, 'VACR_P'], [125.8, 'VACR_P'], [127.6, 'BAYP'], [134.8, 'BAYP'],
  [136.8, 'HOTW'], [143.6, 'HOTW'], [145.8, 'DSV'], [153.0, 'DSV'], [154.6, 'CTRL'], [160.0, 'CTRL'], [161.8, 'SPRAYV'], [174.2, 'SPRAYV'],
  [175.8, 'BAL'], [PC.E, 'BAL'], [PC.E + 0.001, 'FUT'], [PC.F, 'FUT'], [PC.F + 0.001, 'BLD'], [PC.END, 'BLD']];
function cam3(T) {
  let i = 0; while (i < KEYS3.length - 2 && KEYS3[i + 1][0] <= T) i++;
  const [ta, a] = KEYS3[i], [tb, b] = KEYS3[i + 1], u = ease(seg(T, ta, tb));
  _pos.copy(SH3[a][0]).lerp(SH3[b][0], u); _tg.copy(SH3[a][1]).lerp(SH3[b][1], u);
  if (a === b) { _pos.x += Math.sin(T * 0.23) * 0.3; _pos.y += Math.sin(T * 0.17 + 1) * 0.12; }
  camera.position.copy(_pos); camera.lookAt(_tg); camera.updateMatrixWorld();
}

const gNew = el('g', null, ov);
const HOT = '#D9480F';
// etiquetas e cartões das seções novas (mesmo visual dos originais)
function mkTag(tg, parent) {
  tg.g = el('g', { opacity: 0 }, parent); tg.bg = tg.bg || H.azul;
  tg.ln = el('line', { stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.dot = el('circle', { r: 6, fill: H.amarelo, stroke: tg.bg, 'stroke-width': 2.5 }, tg.g);
  tg.box = el('g', null, tg.g);
  tg.rect = el('rect', { height: 46, rx: 23, fill: tg.bg, filter: 'url(#sh2)' }, tg.box);
  tg.txt = tx(tg.box, 22, 30, tg.t, { 'font-size': 21, 'font-weight': 600, fill: '#fff' });
  if (tg.live) tg.val = tx(tg.box, 0, 30, '', { 'font-size': 21, 'font-weight': 800, fill: H.amarelo });
  return tg;
}
const RED = '#A50E26';
const NTAGS = [
  // O: o prédio
  { a: 35.0, b: 40.9, k: anchors.lvF, dx: 30, dy: -40, t: 'Andar dos filtros' },
  { a: 36.8, b: 40.9, k: anchors.lvC, dx: 30, dy: -40, t: 'Andar das correias' },
  { a: 38.4, b: 40.9, k: anchors.lvB, dx: 30, dy: -40, t: 'Andar das bombas de vácuo', bg: RED },
  { a: 39.8, b: 42.8, k: anchors.f9top, dx: 70, dy: -90, t: 'Filtro 9 · filtro espelho', bg: '#B07A00' },
  // B: vácuo
  { a: 100.8, b: 104.4, k: anchors.lvB, dx: 30, dy: -50, t: 'Andar das bombas de vácuo', bg: RED },
  { a: 101.8, b: 111.0, k: anchors.opump, dx: 40, dy: -150, t: 'Hoje: bombas compartilhadas' },
  { a: 102.4, b: 111.0, k: anchors.hdr, dx: -60, dy: 110, t: 'Vácuo interligado' },
  { a: 105.6, b: 111.0, k: anchors.xvac, dx: 40, dy: 120, t: 'Interligação fechada', bg: H.vermelho },
  { a: 106.6, b: 111.0, k: anchors.pump, dx: 60, dy: -190, t: 'Bomba própria do Filtro 9', bg: RED },
  { a: 112.4, b: 126.2, k: anchors.vacp, dx: 90, dy: 30, t: 'Linha de vácuo até o filtro' },
  { a: 114.6, b: 126.2, k: anchors.ftv, dx: -90, dy: -20, t: 'FT · vazão de vácuo' },
  { a: 115.4, b: 126.2, k: anchors.ptv, dx: -90, dy: 60, t: 'PT · pressão de vácuo' },
  { a: 127.6, b: 134.8, k: anchors.pump, dx: -60, dy: -130, t: 'Bomba isolada · Filtro 9', bg: RED },
  // C: água aquecida (tempos da v2 + 27,6 s)
  { a: 137.4, b: 141.6, k: anchors.sep, dx: -60, dy: -140, t: 'Água aquecida que sai da bomba', bg: HOT },
  { a: 139.8, b: 144.6, k: anchors.riser, dx: 80, dy: -150, t: 'Sobe direto ao andar dos filtros', bg: HOT },
  { a: 146.4, b: 153.2, k: anchors.ds, dx: -130, dy: -60, t: 'DS · alimentação de polpa' },
  { a: 147.2, b: 153.2, k: anchors.hose, dx: -150, dy: 50, t: 'Mangote', bg: '#3C4F5D' },
  { a: 149.2, b: 153.2, k: anchors.inj, dx: 160, dy: 120, t: 'Diluição na saída do mangote', bg: HOT },
  { a: 154.8, b: 160.2, k: anchors.dt, dx: -130, dy: 120, t: 'DT · densidade da polpa' },
  { a: 155.4, b: 160.2, k: anchors.fv, dx: 130, dy: -100, t: 'Válvula de controle da vazão', bg: HOT },
  { a: 162.2, b: 174.2, k: anchors.spray, dx: -170, dy: -100, t: 'Spray', bg: HOT },
  { a: 162.8, b: 174.2, k: anchors.inj, dx: -60, dy: -170, t: 'Mangote', bg: HOT },
  // D: balança
  { a: 176.4, b: 185.4, k: anchors.scale, dx: -60, dy: -250, t: 'Balança: produção do Filtro 9 (t/h)', live: true },
].map(tg => mkTag(tg, gNew));
const NSTEPS = [
  { a: 29.0, b: 42.9, n: '', icon: 'bld', t: 'O prédio da filtragem', d: ['Três andares: filtros em cima, correias no meio', 'e bombas de vácuo embaixo.'] },
  { a: 100.8, b: 111.6, n: '05', t: 'Bomba de vácuo dedicada', d: ['Hoje o vácuo é interligado. No filtro espelho, a interligação', 'é fechada: bomba própria, isolada, no andar de baixo.'] },
  { a: 111.8, b: 126.9, n: '05', t: 'Pressão e vazão na linha de vácuo', d: ['Medidores de pressão (PT) e de vazão (FT) na linha', 'que sobe da bomba de vácuo até o filtro.'] },
  { a: 127.1, b: 135.2, n: '05', t: 'O que a bomba isolada mostra', d: ['Superfície × pressão de vácuo e eficiência da bomba.'] },
  { a: 136.0, b: 144.7, n: '06', t: 'Água aquecida da bomba de vácuo', d: ['Não alimenta a torre: sobe direto', 'até o andar dos filtros.'] },
  { a: 144.9, b: 153.5, n: '06', t: 'Diluição na saída do mangote', d: ['A polpa desce da DS por um mangote até o Filtro 9;', 'a água aquecida dilui a polpa na saída do mangote.'] },
  { a: 153.7, b: 160.5, n: '06', t: 'Malha de controle da diluição', d: ['O medidor de densidade (DT) do filtro', 'controla a vazão de água aquecida.'] },
  { a: 160.7, b: 175.0, n: '06', t: 'Mangote ou spray', d: ['A mesma água aquecida também pode ir para o spray.'] },
  { a: 175.8, b: 185.8, n: '07', t: 'A balança fecha o circuito', d: ['Controle da limpeza e produtividade em função', 'da densidade e da mudança de superfície.'] },
];
NSTEPS.forEach(s => {
  s.g = el('g', { opacity: 0 }, gNew);
  const h = s.d.length > 1 ? 148 : 118;
  s.bg = el('rect', { x: 0, y: 0, width: 1100, height: h, rx: 10, fill: '#FFFFFF', filter: 'url(#sh)' }, s.g);
  el('rect', { x: 0, y: 0, width: 128, height: h, rx: 10, fill: H.azul }, s.g); el('rect', { x: 118, y: 0, width: 10, height: h, fill: H.azul }, s.g);
  el('rect', { x: 0, y: h - 8, width: 128, height: 8, fill: H.amarelo }, s.g);
  tx(s.g, 64, h / 2 + 18, s.n, { 'font-size': 52, 'font-weight': 800, fill: H.amarelo, 'text-anchor': 'middle' });
  if (s.icon) { const c = { stroke: H.amarelo, 'stroke-width': 4, fill: 'none', 'stroke-linejoin': 'round' }, y0 = h / 2 - 4;
    el('path', Object.assign({ d: `M30,${y0 + 34} L98,${y0 + 34} M36,${y0 + 34} L36,${y0 - 26} L92,${y0 - 26} L92,${y0 + 34} M36,${y0 - 6} L92,${y0 - 6} M36,${y0 + 14} L92,${y0 + 14}` }, c), s.g); }
  s.tt = [tx(s.g, 158, 52, s.t, { 'font-size': 34, 'font-weight': 700, fill: H.azul })];
  s.d.forEach((d, i) => s.tt.push(tx(s.g, 158, 90 + i * 31, d, { 'font-size': 21, fill: H.texto })));
});
function panel(x, y, w, h, title) {
  const g = el('g', { opacity: 0 }, gNew);
  el('rect', { x, y, width: w, height: h, rx: 14, fill: '#FFFFFF', filter: 'url(#sh)' }, g);
  if (title) tx(g, x + 28, y + 48, title, { 'font-size': 24, 'font-weight': 700, fill: H.azul });
  return g;
}
function rowItem(parent, x, y, w, ic, t, sub, col) {
  const g = el('g', { opacity: 0 }, parent);
  el('rect', { x, y, width: w, height: 84, rx: 12, fill: H.fundo }, g);
  el('circle', { cx: x + 46, cy: y + 42, r: 28, fill: '#fff', stroke: col || H.azul, 'stroke-width': 3 }, g);
  tx(g, x + 46, y + 52, ic, { 'font-size': 26, 'font-weight': 800, fill: col || H.azul, 'text-anchor': 'middle' });
  tx(g, x + 92, y + 38, t, { 'font-size': 22, 'font-weight': 800, fill: H.azul });
  tx(g, x + 92, y + 66, sub, { 'font-size': 17, fill: H.texto });
  return g;
}
// B1: hoje (vácuo interligado) × filtro espelho (bomba isolada)
const pB1 = panel(1150, 590, 714, 380, 'Vácuo: hoje × filtro espelho');
(function () {
  const g = pB1, fx = (x, y, s, c) => { el('rect', { x: x - 34, y: y - 20, width: 68, height: 40, rx: 8, fill: c || '#E6EEF5', stroke: H.azul, 'stroke-width': 2 }, g); tx(g, x, y + 7, s, { 'font-size': 17, 'font-weight': 800, fill: H.azul, 'text-anchor': 'middle' }); };
  const pump = (x, y, c) => { el('circle', { cx: x, cy: y, r: 22, fill: c, stroke: '#7a0a1c', 'stroke-width': 2 }, g); el('path', { d: `M${x - 10},${y + 4} L${x},${y - 8} L${x + 10},${y + 4}`, fill: 'none', stroke: '#fff', 'stroke-width': 3 }, g); };
  const L = (d, c, w, da) => el('path', { d, fill: 'none', stroke: c || H.cinza, 'stroke-width': w || 4, 'stroke-dasharray': da || '' }, g);
  // hoje
  tx(g, 1178, 680, 'Hoje', { 'font-size': 21, 'font-weight': 800, fill: H.texto });
  tx(g, 1178, 704, 'vácuo interligado', { 'font-size': 16, fill: H.cinza });
  [1222, 1322, 1422].forEach((x, i) => { L(`M${x},${760} L${x},${830}`); fx(x, 750, ['F 8', 'F 9', 'F 10'][i]); });
  L('M1196,830 L1448,830', H.cinza, 6);
  [1262, 1382].forEach(x => { L(`M${x},830 L${x},880`); pump(x, 902, '#C8102E'); });
  el('line', { x1: 1490, x2: 1490, y1: 660, y2: 940, stroke: H.linha, 'stroke-width': 2 }, g);
  // espelho
  tx(g, 1520, 680, 'Filtro espelho', { 'font-size': 21, 'font-weight': 800, fill: H.azul });
  tx(g, 1520, 704, 'bomba isolada', { 'font-size': 16, fill: H.cinza });
  L('M1580,770 L1580,880', H.azul, 5); fx(1580, 750, 'F 9', '#FFF4D1'); pump(1580, 902, '#C8102E');
  L('M1614,750 L1700,750 L1700,830 L1820,830', H.cinza, 4, '8 6'); tx(g, 1760, 856, 'demais filtros', { 'font-size': 14, fill: H.cinza, 'text-anchor': 'middle' });
  el('path', { d: 'M1688,780 L1712,796 L1712,780 L1688,796 Z', fill: H.vermelho, stroke: '#7a0a1c', 'stroke-width': 1.5 }, g);
  el('rect', { x: 1630, y: 802, width: 70, height: 0 }, g);
  const t = tx(g, 1722, 794, 'fechada', { 'font-size': 16, 'font-weight': 800, fill: H.vermelho });
  tx(g, 1610, 950, 'Filtro 9: só ele na bomba', { 'font-size': 15, 'font-weight': 700, fill: H.azul, 'text-anchor': 'middle' });
})();
// B2: pressão × vazão na linha de vácuo (curvas ilustrativas, sem valores)
const pB2 = panel(1150, 560, 714, 420, 'Linha de vácuo: pressão × vazão');
const B2 = (function () {
  const g = pB2, x0 = 1190, x1 = 1830, yP = 680, yQ = 800, n = 80, X = (k) => x0 + k / n * (x1 - x0);
  const leg = (y, c, t) => { el('line', { x1: x0, x2: x0 + 28, y1: y, y2: y, stroke: c, 'stroke-width': 4 }, g); tx(g, x0 + 38, y + 6, t, { 'font-size': 17, 'font-weight': 700, fill: c }); };
  leg(yP - 34 + 0, H.azul, 'Pressão de vácuo (PT)'); leg(yQ - 34, '#0aa5d6', 'Vazão de vácuo (FT)');
  const dP = [], dQ = [];
  for (let k = 0; k <= n; k++) { const u = k / n, d = clamp((u - 0.45) / 0.18);
    dP.push(`${f1(X(k))},${f1(yP + 18 + 3 * Math.sin(k * 0.9))}`); dQ.push(`${f1(X(k))},${f1(yQ + 10 + 54 * ease(d) + 3 * Math.sin(k * 1.1 + 1))}`); }
  const pP = el('path', { d: 'M' + dP.join(' L'), fill: 'none', stroke: H.azul, 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  const pQ = el('path', { d: 'M' + dQ.join(' L'), fill: 'none', stroke: '#0aa5d6', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g);
  const clip = el('clipPath', { id: 'cB2' }, defs), cr = el('rect', { x: x0 - 6, y: 600, width: 0, height: 320 }, clip);
  pP.setAttribute('clip-path', 'url(#cB2)'); pQ.setAttribute('clip-path', 'url(#cB2)');
  const zone = el('g', { opacity: 0 }, g);
  el('rect', { x: X(n * 0.5), y: yP - 6, width: f1(X(n) - X(n * 0.5)), height: yQ + 78 - yP, rx: 10, fill: '#FFF4D1', opacity: .7 }, zone);
  tx(zone, X(n * 0.75), yP + 64, 'pressão se mantém, vazão menor', { 'font-size': 16, 'font-weight': 700, fill: '#8A6200', 'text-anchor': 'middle' });
  g.insertBefore(zone, pP);
  const q = el('g', { opacity: 0 }, g); el('rect', { x: 1196, y: 896, width: 634, height: 54, rx: 27, fill: H.azul }, q);
  tx(q, 1513, 930, 'Hoje ninguém sabe o que acontece · vamos simular', { 'font-size': 19, 'font-weight': 700, fill: H.amarelo, 'text-anchor': 'middle' });
  tx(g, 1836, 588 + 0, 'curvas ilustrativas', { 'font-size': 14, fill: H.cinza, 'text-anchor': 'end' });
  return { cr, zone, q, w: x1 - x0 + 12 };
})();
// B3: o que a bomba isolada mostra
const pB3 = panel(1150, 640, 714, 320, 'O que a bomba isolada mostra');
const rB3 = [
  rowItem(pB3, 1178, 712, 658, '?', 'A superfície mudou?', 'vemos o que acontece com a pressão de vácuo', H.ambar),
  rowItem(pB3, 1178, 812, 658, '✓', 'Eficiência da bomba de vácuo', 'passa a ser rastreada', H.verde),
];
// C3: malha de controle DT → válvula
const gLoop = el('g', { opacity: 0 }, gNew);
const loopPath = el('path', { d: '', fill: 'none', stroke: H.amarelo, 'stroke-width': 4, 'stroke-dasharray': '3 11', 'stroke-linecap': 'round', filter: 'url(#glow)' }, gLoop);
const loopDots = [0, 1, 2].map(() => el('circle', { r: 7, fill: H.amarelo, stroke: H.azul, 'stroke-width': 2.5 }, gLoop));
const loopLab = el('g', null, gLoop); el('rect', { x: -170, y: -24, width: 340, height: 48, rx: 24, fill: H.azul, filter: 'url(#sh2)' }, loopLab);
tx(loopLab, 0, 8, 'densidade comanda a vazão', { 'font-size': 19, 'font-weight': 700, fill: H.amarelo, 'text-anchor': 'middle' });
// C4: mangote × spray
const pC4 = panel(1150, 560, 714, 420, 'Água aquecida: mangote × spray');
function colCard(parent, x, head, hc, lines) {
  const g = el('g', { opacity: 0 }, parent);
  el('rect', { x, y: 630, width: 318, height: 320, rx: 12, fill: H.fundo, stroke: hc, 'stroke-width': 2 }, g);
  el('rect', { x, y: 630, width: 318, height: 56, rx: 12, fill: hc }, g); el('rect', { x, y: 670, width: 318, height: 16, fill: hc }, g);
  tx(g, x + 159, 667, head, { 'font-size': 23, 'font-weight': 800, fill: '#fff', 'text-anchor': 'middle' });
  lines.forEach(([t, c, b], i) => tx(g, x + 22, 730 + i * 34, t, { 'font-size': 19, 'font-weight': b ? 800 : 400, fill: c || H.texto }));
  return g;
}
const cMang = colCard(pC4, 1178, 'Mangote', '#8A6B58', [['Dilui a polpa na saída', null], ['do mangote.', null], ['', null], ['▼ Reduz a', H.vermelho, 1], ['produtividade.', H.vermelho, 1]]);
const cSpray = colCard(pC4, 1522, 'Spray', HOT, [['Sem redução de', H.verde, 1], ['produtividade.', H.verde, 1], ['', null], ['Usado principalmente', null], ['para eliminar as', null], ['trincas da torta.', null]]);
// D: a balança responde
const pD = panel(1150, 560, 714, 420, 'O que a balança vai responder');
const rD = [
  rowItem(pD, 1178, 632, 658, '1', 'Quando limpar', 'controle da limpeza pela produtividade (t/h)'),
  rowItem(pD, 1178, 732, 658, '2', 'Produtividade × densidade', 'efeito da densidade da polpa (DT)'),
  rowItem(pD, 1178, 832, 658, '3', 'Produtividade × superfície', 'efeito da mudança de superfície'),
];
// transição (corte suave entre trechos)
const dip = el('rect', { x: 0, y: 0, width: 1920, height: 1080, fill: '#E6ECF1', opacity: 0 }, ov);

const OLDHUD = [gTags, gHud];
function renderNew(T, ot) {
  NTAGS.forEach(tg => {
    const o = win(T, tg.a, tg.b, .45); if (o <= 0) { tg.g.setAttribute('opacity', 0); return; }
    const [sx, sy] = proj(tg.k), bx = sx + tg.dx, by = sy + tg.dy, rx = tg.dx < 0 ? bx - tg.w : bx;
    tg.ln.setAttribute('x1', f1(sx)); tg.ln.setAttribute('y1', f1(sy)); tg.ln.setAttribute('x2', f1(bx)); tg.ln.setAttribute('y2', f1(by));
    tg.dot.setAttribute('cx', f1(sx)); tg.dot.setAttribute('cy', f1(sy));
    tr(tg.box, rx, by - 23 + (1 - eo(o)) * 10); op(tg.g, o);
    if (tg.live) tg.val.textContent = `· ${br(stateAt(ot - 4).P, 0)} t/h`;
  });
  NSTEPS.forEach(s => { const o = win(T, s.a, s.b, .5); op(s.g, o); tr(s.g, 56 - (1 - eo(o)) * 40, 46); });
  const slide = (g, a, b) => { const o = win(T, a, b, .55); op(g, o); tr(g, (1 - eo(seg(T, a, a + 0.8))) * 60, 0); return o; };
  slide(pB1, 104.6, 111.2);
  if (slide(pB2, 113.0, 126.6) > 0) { B2.cr.setAttribute('width', f1(B2.w * ease(seg(T, 116.4, 121.4)))); op(B2.zone, seg(T, 120.6, 121.2)); op(B2.q, seg(T, 122.6, 123.1)); }
  if (slide(pB3, 127.6, 134.9) > 0) rB3.forEach((r, i) => { const t0 = [128.2, 131.4][i]; op(r, seg(T, t0, t0 + 0.4)); tr(r, (1 - eo(seg(T, t0, t0 + 0.4))) * 24, 0); });
  if (slide(pC4, 162.0, 174.4) > 0) { [[cMang, 165.2], [cSpray, 168.9]].forEach(([g, t0]) => { op(g, seg(T, t0, t0 + 0.45)); tr(g, 0, (1 - eo(seg(T, t0, t0 + 0.45))) * 20); }); }
  if (slide(pD, 176.4, 185.4) > 0) rD.forEach((r, i) => { const t0 = [178.2, 180.8, 183.0][i]; op(r, seg(T, t0, t0 + 0.4)); tr(r, (1 - eo(seg(T, t0, t0 + 0.4))) * 24, 0); });
  const lo = win(T, 156.0, 160.2, .5); op(gLoop, lo);
  if (lo > 0) {
    const [ax, ay] = proj(anchors.dt), [bx, by] = proj(anchors.fv), mx = (ax + bx) / 2 + 120, my = Math.min(ay, by) - 40;
    loopPath.setAttribute('d', `M${f1(ax)},${f1(ay)} Q${f1(mx)},${f1(my)} ${f1(bx)},${f1(by)}`); loopPath.setAttribute('stroke-dashoffset', f1(-T * 40));
    loopDots.forEach((d, j) => { const v = frac((T - 156.0) * 0.45 - j * 0.33), q = 1 - v; d.setAttribute('cx', f1(q * q * ax + 2 * q * v * mx + v * v * bx)); d.setAttribute('cy', f1(q * q * ay + 2 * q * v * my + v * v * by)); });
    tr(loopLab, (ax + 2 * mx + bx) / 4 + 40, (ay + 2 * my + by) / 4 - 30);
  }
}
function hideNew() { NTAGS.forEach(t => t.g.setAttribute('opacity', 0)); NSTEPS.forEach(s => op(s.g, 0)); [pB1, pB2, pB3, pC4, pD, gLoop].forEach(g => op(g, 0)); }

function renderFinal(T) {
  NT = T;
  const pc = PIECES.find(p => T < p.n1) || PIECES[PIECES.length - 1], camF = () => cam3(T);
  if (pc.sec) {
    const ot = pc.sec === 'O' ? 300 + (T - PC.O) : 130 + (T - PC.B);   // filtro operando normalmente (fora do roteiro antigo)
    const wash = pc.sec === 'C' ? 0.6 * win(T, 163.2, 173.8, .8) : 0;
    const halo = pc.sec === 'O' ? seg(T, 40.4, 41.4) : undefined;
    render(ot, { cam: camF, chip: pc.chip, wash, halo, repT: pc.sec === 'O' ? 30 : undefined });
    OLDHUD.forEach(g => g.childNodes.forEach(c => { if (c !== badge && c !== gProg && c !== logo) c.setAttribute('opacity', 0); }));
    op(badge, 1); op(gProg, 1); op(logo, 1);
    renderNew(T, ot);
  } else {
    const ot = pc.o0 + (T - pc.n0) * (pc.o1 - pc.o0) / (pc.n1 - pc.n0);
    render(ot, { cam: camF, halo: pc.o0 === 28.6 ? 1 : undefined });
    hideNew();
  }
  let d = 0; CUTS.forEach(c => { d = Math.max(d, 1 - Math.abs(T - c) / 0.4); }); op(dip, ease(clamp(d)));
}

function imgsLoaded() { return Promise.all([...ov.querySelectorAll('image')].map(im => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = new URL(im.getAttribute('href'), location.href).href; }))); }
window.TOTAL = PC.END;
window.NARR = NARR;
window.renderAt = (t) => renderFinal(t);
(async () => { await document.fonts.ready; await imgsLoaded(); layout();
  NTAGS.forEach(tg => { tg.w = tg.txt.getComputedTextLength() + 44 + (tg.live ? 92 : 0); tg.rect.setAttribute('width', f1(tg.w)); if (tg.live) tg.val.setAttribute('x', f1(tg.txt.getComputedTextLength() + 34)); });
  NSTEPS.forEach(s => s.bg.setAttribute('width', f1(Math.max(...s.tt.map(e => e.getComputedTextLength())) + 196)));
  renderFinal(0); window.__ready = true; })();
