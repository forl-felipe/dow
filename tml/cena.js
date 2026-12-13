import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   TML — cena 3D (porto, navio graneleiro e laboratório)
   Navio: X = proa (+) / popa (−) | Y = altura (água em y = 0) | Z = boreste (+) / bombordo (−, lado do cais)
   Laboratório: grupo LAB deslocado em X (unidades em metros)
   ============================================================ */
export const W = 1920, Hh = 1080;
const Q = new URLSearchParams(location.search);
export const HQ = Q.has('hq');
const canvas = document.getElementById('c');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(HQ ? 2 : 1);
renderer.setSize(W, Hh, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

export const scene = new THREE.Scene();
export const SKY = new THREE.Color('#cfe0ec');
scene.background = SKY.clone();
scene.fog = new THREE.Fog('#cfe0ec', 90, 260);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.4;

export const camera = new THREE.PerspectiveCamera(32, W / Hh, 0.05, 600);

scene.add(new THREE.HemisphereLight('#ffffff', '#7d8f9b', 0.55));
export const sun = new THREE.DirectionalLight('#fff3e2', 3.3);
sun.castShadow = true;
sun.shadow.mapSize.set(HQ ? 4096 : 3072, HQ ? 4096 : 3072);
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
const fillL = new THREE.DirectionalLight('#dfeaff', 0.5); scene.add(fillL); scene.add(fillL.target);
export function sunFor(cx, cz, half) {
  sun.position.set(cx - 30, 45, cz + 32); sun.target.position.set(cx, 0, cz);
  Object.assign(sun.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 140 });
  sun.shadow.camera.updateProjectionMatrix();
  fillL.position.set(cx + 20, 12, cz + 30); fillL.target.position.set(cx, 0, cz);
}

/* ---------- utilitários ---------- */
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
export const M = (o) => new THREE.MeshStandardMaterial(o);
function add(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (shadow) { m.castShadow = true; m.receiveShadow = true; }
  parent.add(m); return m;
}
const box = (w, h, d, mat, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
const cyl = (rt, rb, h, mat, x, y, z, p, s = 28, open = false) => add(new THREE.CylinderGeometry(rt, rb, h, s, 1, open), mat, x, y, z, p);
const UP = new THREE.Vector3(0, 1, 0);
function rod(a, b, r, mat, p = scene, s = 12) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = add(new THREE.CylinderGeometry(r, r, L, s), mat, 0, 0, 0, p);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
}

/* ---------- materiais ---------- */
const oreTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5a3426'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2600; i++) { const v = rnd(i); g.fillStyle = v < .33 ? '#3e2219' : v < .66 ? '#734534' : '#8a5844'; g.fillRect(rnd(i + 9) * w, rnd(i + 19) * h, 1 + rnd(i + 3) * 3, 1 + rnd(i + 4) * 3); }
}, [4, 4]);
const concTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#b9bdbf'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { g.fillStyle = rnd(i) < .5 ? 'rgba(90,95,100,.10)' : 'rgba(255,255,255,.12)'; g.fillRect(rnd(i + 2) * w, rnd(i + 5) * h, 2, 2); }
  g.strokeStyle = 'rgba(80,85,90,.25)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
}, [12, 3]);
export const mat = {
  hullRed: M({ color: '#7d2a22', roughness: .6 }),
  hull: M({ color: '#22303d', roughness: .45, metalness: .2 }),
  deck: M({ color: '#6f7b84', roughness: .7 }),
  holdIn: M({ color: '#56626c', roughness: .85, side: THREE.DoubleSide }),
  coam: M({ color: '#c9d1d6', roughness: .5 }),
  cover: M({ color: '#8b1f1f', roughness: .5 }),
  white: M({ color: '#f1f3f4', roughness: .45 }),
  glass: M({ color: '#1b2a36', roughness: .15, metalness: .5 }),
  funnel: M({ color: '#2b2f33', roughness: .5 }),
  ore: M({ color: '#ffffff', map: oreTex, roughness: .95 }),
  oreWet: M({ color: '#4a2a1e', roughness: .55 }),
  conc: M({ color: '#ffffff', map: concTex, roughness: .9 }),
  yellow: M({ color: '#f2b705', roughness: .45, metalness: .3 }),
  navy: M({ color: '#00335A', roughness: .45, metalness: .2 }),
  steel: M({ color: '#a9b4bc', roughness: .3, metalness: .8 }),
  steelD: M({ color: '#5f6a72', roughness: .4, metalness: .7 }),
  rubber: M({ color: '#1a1a1a', roughness: .9 }),
  belt: M({ color: '#262a2e', roughness: .8 }),
  hill: M({ color: '#6f8f6a', roughness: 1, flatShading: true }),
  hill2: M({ color: '#8aa58a', roughness: 1, flatShading: true }),
};

/* ============================================================
   MAR
   ============================================================ */
const SEA_N = 120;
const seaGeo = new THREE.PlaneGeometry(520, 520, SEA_N, SEA_N); seaGeo.rotateX(-Math.PI / 2);
export const sea = add(seaGeo, M({ color: '#1b7a82', roughness: .22, metalness: .1, envMapIntensity: 1.2 }), 0, 0, 0, scene, false);
sea.receiveShadow = true; sea.renderOrder = 2;
const seaBase = seaGeo.attributes.position.array.slice();
export function waves(t, amp, sx = 0) {
  const p = seaGeo.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const x = seaBase[i] + sx, z = seaBase[i + 2], d = Math.hypot(seaBase[i], z);
    const k = amp * Math.min(1, 0.25 + d / 60);
    p[i + 1] = k * (0.55 * Math.sin(x * 0.11 + t * 1.3) + 0.35 * Math.sin(z * 0.17 - t * 1.05 + x * 0.04) + 0.18 * Math.sin((x + z) * 0.31 + t * 2.1));
  }
  seaGeo.attributes.position.needsUpdate = true; seaGeo.computeVertexNormals();
}
export const waveY = (x, z, t, amp) => amp * Math.min(1, 0.25 + Math.hypot(x, z) / 60) * (0.55 * Math.sin(x * 0.11 + t * 1.3) + 0.35 * Math.sin(z * 0.17 - t * 1.05 + x * 0.04));

// costa ao fundo
export const COAST = new THREE.Group(); scene.add(COAST);
[[-120, -150, 60, 16, 'hill'], [-40, -175, 80, 22, 'hill2'], [60, -160, 70, 14, 'hill'], [150, -185, 90, 26, 'hill2'], [-200, -190, 70, 20, 'hill2']].forEach(([x, z, r, h, m], i) => {
  const g = new THREE.ConeGeometry(r, h, 9, 1); const c = add(g, mat[m], x, h / 2 - 1, z, COAST, false); c.scale.z = 0.35; c.rotation.y = i;
});

/* ============================================================
   NAVIO GRANELEIRO
   ============================================================ */
export const SHIP = new THREE.Group(); scene.add(SHIP);     // posição / calado
export const HULL = new THREE.Group(); SHIP.add(HULL);      // balanço (roll) e arfagem
const L2 = 22, B2 = 3.6;
export const HOLDS = [-11, -5.5, 0, 5.5, 11];
const HX = 2.2, HZ = 2.5;           // meia-abertura do porão
const K0 = -2.2, Y1 = 0.5, Y2 = 0.2, YD = 2.0;   // fundo do porão elevado para a carga ficar visível   // quilha, fundo do porão, linha d'água pintada, convés
function planShape(holes) {
  const s = new THREE.Shape();
  s.moveTo(-L2 + 1.2, -B2); s.lineTo(14, -B2); s.quadraticCurveTo(19.5, -B2, L2, 0); s.quadraticCurveTo(19.5, B2, 14, B2);
  s.lineTo(-L2 + 1.2, B2); s.quadraticCurveTo(-L2, B2, -L2, B2 - 1.2); s.lineTo(-L2, -B2 + 1.2); s.quadraticCurveTo(-L2, -B2, -L2 + 1.2, -B2);
  if (holes) HOLDS.forEach(hx => { const h = new THREE.Path(); h.moveTo(hx - HX, -HZ); h.lineTo(hx - HX, HZ); h.lineTo(hx + HX, HZ); h.lineTo(hx + HX, -HZ); h.lineTo(hx - HX, -HZ); s.holes.push(h); });
  return s;
}
function hullPart(y0, y1, holes, mats) {
  const g = new THREE.ExtrudeGeometry(planShape(holes), { depth: y1 - y0, bevelEnabled: false, curveSegments: 18 });
  g.rotateX(-Math.PI / 2); const m = add(g, mats, 0, y0, 0, HULL); return m;
}
hullPart(K0, Y2, false, [mat.hullRed, mat.hullRed]);
hullPart(Y2, Y1, false, [mat.hull, mat.hull]);
hullPart(Y1, YD, true, [mat.deck, mat.hull]);
// máscara de profundidade no convés: impede que o plano do mar apareça dentro dos porões
{ const g = new THREE.ShapeGeometry(planShape(false)); g.rotateX(-Math.PI / 2); const mk = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false })); mk.position.y = YD - 0.02; mk.renderOrder = 1; HULL.add(mk); }
// faixa branca no costado (linha de borda)
// revestimento interno dos porões
HOLDS.forEach(hx => {
  const g = new THREE.Group(); g.position.set(hx, 0, 0); HULL.add(g);
  const hh = YD - Y1, ym = (YD + Y1) / 2, e = 0.02;
  add(new THREE.PlaneGeometry(2 * HX, 2 * HZ).rotateX(-Math.PI / 2), mat.holdIn, 0, Y1 + e, 0, g);
  add(new THREE.PlaneGeometry(2 * HX, hh), mat.holdIn, 0, ym, -HZ + e, g);
  add(new THREE.PlaneGeometry(2 * HX, hh), mat.holdIn, 0, ym, HZ - e, g);
  add(new THREE.PlaneGeometry(2 * HZ, hh).rotateY(Math.PI / 2), mat.holdIn, -HX + e, ym, 0, g);
  add(new THREE.PlaneGeometry(2 * HZ, hh).rotateY(Math.PI / 2), mat.holdIn, HX - e, ym, 0, g);
  // braçola
  const ch = 0.5, t = 0.14;
  box(2 * HX + 2 * t, ch, t, mat.coam, 0, YD + ch / 2, -HZ - t / 2, g); box(2 * HX + 2 * t, ch, t, mat.coam, 0, YD + ch / 2, HZ + t / 2, g);
  box(t, ch, 2 * HZ, mat.coam, -HX - t / 2, YD + ch / 2, 0, g); box(t, ch, 2 * HZ, mat.coam, HX + t / 2, YD + ch / 2, 0, g);
});
// tampas de escotilha (fechadas no mar)
export const COVERS = HOLDS.map(hx => { const c = box(2 * HX + 0.5, 0.32, 2 * HZ + 0.5, mat.cover, hx, YD + 0.66, 0, HULL); for (let k = -1; k <= 1; k += 2) box(0.06, 0.1, 2 * HZ + 0.5, mat.coam, k * 0.9, 0.2, 0, c); c.visible = false; return c; });
// carga: pilhas cônicas nos porões
const pileMat = M({ color: '#7a4532', roughness: 0.95, side: THREE.DoubleSide });
export const PILES = HOLDS.map(hx => { const c = add(new THREE.ConeGeometry(1, 1, 40, 1), pileMat, hx, Y1, 0, HULL); c.geometry.translate(0, 0.5, 0); c.scale.set(0.001, 0.001, 0.001); c.castShadow = false; c.receiveShadow = false; return c; });
// superestrutura (popa)
const SX = -18.2;
box(4.6, 1.2, 6.6, mat.white, SX, YD + 0.6, 0, HULL);
box(4.0, 4.6, 6.0, mat.white, SX - 0.3, YD + 3.5, 0, HULL);
box(3.0, 1.1, 7.6, mat.white, SX + 0.2, YD + 6.35, 0, HULL);
box(0.05, 0.5, 7.0, mat.glass, SX + 1.73, YD + 6.4, 0, HULL);
for (let k = 0; k < 3; k++) box(0.04, 0.32, 5.2, mat.glass, SX + 1.72, YD + 2.2 + k * 1.2, 0, HULL);
box(2.6, 0.12, 3.0, mat.white, SX + 0.2, YD + 6.95, 0, HULL);
rod([SX + 0.2, YD + 7, 0], [SX + 0.2, YD + 9, 0], 0.06, mat.white, HULL);
const fun = box(1.6, 2.6, 2.0, mat.funnel, SX - 2.0, YD + 6.6, 0, HULL);
// castelo de proa
box(3.4, 0.7, 5.4, mat.deck, 17.2, YD + 0.35, 0, HULL);
rod([18.5, YD + 0.7, 0], [18.5, YD + 3.6, 0], 0.08, mat.white, HULL);
// âncoras / detalhes de costado: marcas de calado
export const shipAnchors = {
  side: new THREE.Vector3(6, 0.8, B2 + 0.05), engine: new THREE.Vector3(-18, 0.6, B2 + 0.05),
  hold3: new THREE.Vector3(0, YD + 0.6, 0), bridge: new THREE.Vector3(SX + 0.2, YD + 7.0, 0),
};
Object.values(shipAnchors).forEach(v => { v.isLocal = true; });

// espuma da esteira
const foamMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, depthWrite: false });
export const FOAM = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 10).rotateX(-Math.PI / 2), foamMat, 140); FOAM.frustumCulled = false; scene.add(FOAM);

/* ============================================================
   PORTO: píer sobre o mar (referência: Terminal de Ubu), correia e carregador de navios
   ============================================================ */
export const PORT = new THREE.Group(); scene.add(PORT);
const PY = 2.6, PZ0 = -B2 - 0.8, PZ1 = -17, PX0 = -150, PX1 = 52;
const pierM = M({ color: '#c69a86', map: concTex, roughness: .92 });
const orange = M({ color: '#c4542a', roughness: .55, metalness: .25 });
const orangeD = M({ color: '#9c3f1f', roughness: .6, metalness: .25 });
const rail = M({ color: '#f2b705', roughness: .5, metalness: .2 });
box(PX1 - PX0, 0.8, PZ0 - PZ1, pierM, (PX0 + PX1) / 2, PY - 0.4, (PZ0 + PZ1) / 2, PORT);
for (let x = PX0 + 4; x <= PX1 - 2; x += 6) [PZ0 - 0.8, (PZ0 + PZ1) / 2, PZ1 + 0.8].forEach(z => cyl(0.38, 0.38, 8, mat.conc, x, PY - 4.6, z, PORT, 12));
for (let x = PX0 + 10; x <= PX1 - 4; x += 4) box(PX0 < x ? 0.12 : 0.12, 0.12, 0.12, rail, x, PY + 0.6, PZ1 + 0.3, PORT);
box(PX1 - PX0, 0.08, 0.08, rail, (PX0 + PX1) / 2, PY + 1.1, PZ1 + 0.3, PORT);
for (let x = -40; x <= 44; x += 6) { const f = cyl(0.42, 0.42, 1.6, mat.rubber, x, PY - 1.0, PZ0 + 0.25, PORT, 16); f.rotation.z = Math.PI / 2; f.rotation.y = Math.PI / 2; }
for (let x = -36; x <= 40; x += 12) cyl(0.25, 0.3, 0.5, mat.steelD, x, PY + 0.25, PZ0 - 0.6, PORT, 14);
// trilhos do carregador
const RZ0 = -6.6, RZ1 = -15.6;
[RZ0, RZ1].forEach(z => box(PX1 - PX0 - 20, 0.12, 0.25, mat.steelD, (PX0 + PX1) / 2 + 10, PY + 0.06, z, PORT));
// correia transportadora no eixo do píer
export const PIERBELT = { y: PY + 1.42, z: -11.1 };
box(PX1 - PX0, 0.28, 1.5, mat.steelD, (PX0 + PX1) / 2, PY + 1.15, PIERBELT.z, PORT);
box(PX1 - PX0, 0.08, 1.15, mat.belt, (PX0 + PX1) / 2, PY + 1.33, PIERBELT.z, PORT);
for (let x = PX0 + 2; x <= PX1; x += 3) { rod([x, PY, PIERBELT.z - 0.7], [x, PY + 1.05, PIERBELT.z - 0.7], 0.06, mat.steelD, PORT); rod([x, PY, PIERBELT.z + 0.7], [x, PY + 1.05, PIERBELT.z + 0.7], 0.06, mat.steelD, PORT); }
box(PX1 - PX0, 0.06, 1.0, M({ color: '#7d8a92', roughness: .7 }), (PX0 + PX1) / 2, PY + 0.85, PIERBELT.z + 1.5, PORT);
// casa de controle no píer
box(4, 2.6, 3.4, mat.white, -30, PY + 1.3, -14.4, PORT); box(4.4, 0.3, 3.8, M({ color: '#d8cdb6', roughness: .8 }), -30, PY + 2.75, -14.4, PORT);
// costa, praia e quebra-mar
box(160, 2, 400, M({ color: '#d9c9a3', roughness: 1 }), -235, 0.6, -40, PORT);
box(140, 6, 400, M({ color: '#5f8a5a', roughness: 1, flatShading: true }), -260, 3, -40, PORT);
for (let i = 0; i < 46; i++) { const x = -140 + i * 2.6, z = 48 + Math.sin(i * 0.3) * 3; const r = add(new THREE.DodecahedronGeometry(1.6 + rnd(i) * 0.8, 0), M({ color: '#6f6a66', roughness: 1, flatShading: true }), x, 0.2, z, PORT); r.rotation.set(rnd(i + 1) * 3, rnd(i + 2) * 3, 0); r.scale.y = 0.7; }

// torre de amostragem do embarque (a correia do píer atravessa a torre)
export const TOWER = new THREE.Group(); TOWER.position.set(-48, PY, PIERBELT.z); PORT.add(TOWER);
{ const tw = M({ color: '#e9edf0', roughness: .6 }), tn = M({ color: '#00335A', roughness: .5 });
  [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([x, z]) => box(0.4, 7.2, 0.4, mat.steelD, x, 3.6, z, TOWER));
  box(4.6, 4.6, 4.6, tw, 0, 7.6, 0, TOWER); box(4.7, 0.7, 4.7, tn, 0, 9.6, 0, TOWER); box(4.8, 0.25, 4.8, tn, 0, 10.05, 0, TOWER);
  box(4.3, 2.4, 0.06, tw, 0, 2.6, 2.05, TOWER);
  for (let k = 0; k < 3; k++) box(0.9, 0.5, 0.05, mat.glass, -1.3 + k * 1.3, 8.0, 2.32, TOWER);
  rod([2.2, 0, 2.2], [2.2, 5.4, 2.2], 0.05, rail, TOWER); rod([2.2, 0, 1.6], [2.2, 5.4, 1.6], 0.05, rail, TOWER);
  for (let y = 0.4; y < 5.4; y += 0.45) rod([2.2, y, 1.6], [2.2, y, 2.2], 0.035, rail, TOWER);
  box(1.0, 1.4, 1.0, mat.white, 0, 0.7, 3.4, TOWER); }
export const towerAnchors = { top: new THREE.Vector3(-2.3, 8.5, 2.3), cut: new THREE.Vector3(0, 2.0, 2.1), box: new THREE.Vector3(0, 1.0, 3.9) };

// carregador de navios (shiploader) em treliça laranja, sobre trilhos no píer
export const LOADER = new THREE.Group(); PORT.add(LOADER);
const LH = PY + 8.6;
[[-3, RZ0], [3, RZ0], [-3, RZ1], [3, RZ1]].forEach(([x, z]) => { box(0.7, LH - PY, 0.7, orange, x, (PY + LH) / 2, z, LOADER); box(1.6, 0.7, 1.0, mat.navy, x, PY + 0.35, z, LOADER); });
[RZ0, RZ1].forEach(z => { box(7.4, 0.8, 0.8, orange, 0, LH, z, LOADER); rod([-3, PY + 1, z], [3, LH - 0.5, z], 0.1, orange, LOADER); rod([3, PY + 1, z], [-3, LH - 0.5, z], 0.1, orange, LOADER); });
[-3, 3].forEach(x => { box(0.8, 0.8, RZ0 - RZ1 + 0.8, orange, x, LH, (RZ0 + RZ1) / 2, LOADER); rod([x, PY + 1.5, RZ0], [x, LH - 0.5, RZ1], 0.1, orange, LOADER); });
box(7.4, 0.3, RZ0 - RZ1 + 1.6, orangeD, 0, LH + 0.5, (RZ0 + RZ1) / 2, LOADER);
box(4.2, 2.2, 3.6, M({ color: '#e9e4da', roughness: .6 }), -1.2, LH + 1.75, -13.6, LOADER);       // casa de máquinas
box(0.06, 0.06, RZ0 - RZ1 + 1.6, rail, 3.6, LH + 1.6, (RZ0 + RZ1) / 2, LOADER);
// transportador inclinado (tripper) da correia do píer até a lança
const TR0 = new THREE.Vector3(-16, PIERBELT.y, PIERBELT.z), TR1 = new THREE.Vector3(-1.2, LH + 1.2, PIERBELT.z);
{ const d = TR1.clone().sub(TR0), L = d.length(), g = new THREE.Group(); g.position.copy(TR0).add(TR1).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize()); LOADER.add(g);
  box(L, 0.18, 0.18, orange, 0, -0.5, -0.7, g); box(L, 0.18, 0.18, orange, 0, -0.5, 0.7, g); box(L, 0.18, 0.18, orange, 0, 0.6, -0.7, g); box(L, 0.18, 0.18, orange, 0, 0.6, 0.7, g);
  box(L, 0.06, 1.0, mat.belt, 0, -0.3, 0, g);
  for (let u = -L / 2; u < L / 2; u += 1.6) { [-0.7, 0.7].forEach(z => { rod([u, -0.5, z], [u + 0.8, 0.6, z], 0.05, orange, g); rod([u + 0.8, 0.6, z], [u + 1.6, -0.5, z], 0.05, orange, g); }); }
  rod([-L / 2 + 2, -0.5, 0], [-L / 2 + 2, -(TR0.y - PY) * 0.15 - 1.5, 0], 0.12, orange, g); }
rod([-9, PY, PIERBELT.z], [-9, (TR0.y + TR1.y) / 2 - 0.9, PIERBELT.z], 0.16, orange, LOADER);
// lança treliçada sobre o navio
export const BOOM = new THREE.Group(); BOOM.position.set(0, 11.8, -8); LOADER.add(BOOM);
const BZ0 = -5.6, BZ1 = 9.0, BL = BZ1 - BZ0, BW = 0.85, BH = 1.7;
[[-BW, 0], [BW, 0], [-BW, BH], [BW, BH]].forEach(([x, y]) => box(0.2, 0.2, BL, orange, x, y, (BZ0 + BZ1) / 2, BOOM));
box(1.2, 0.06, BL - 0.6, mat.belt, 0, 0.5, (BZ0 + BZ1) / 2, BOOM);
box(0.5, 0.05, BL, M({ color: '#7d8a92' }), BW + 0.45, 0.02, (BZ0 + BZ1) / 2, BOOM);
box(0.05, 0.05, BL, rail, BW + 0.7, 0.9, (BZ0 + BZ1) / 2, BOOM);
for (let z = BZ0; z < BZ1 - 0.1; z += 1.45) { [-BW, BW].forEach(x => { rod([x, 0, z], [x, BH, z], 0.05, orange, BOOM); rod([x, 0, z], [x, BH, z + 1.45], 0.05, orange, BOOM); }); box(2 * BW, 0.12, 0.12, orange, 0, BH, z, BOOM); box(2 * BW, 0.12, 0.12, orange, 0, 0, z, BOOM); }
// mastro e tirantes (estai) da lança
rod([0, BH, -3.8], [0, 6.0, -2.4], 0.16, orange, BOOM);
rod([-0.6, 6.0, -2.4], [-BW, BH, BZ1 - 0.4], 0.07, mat.steelD, BOOM); rod([0.6, 6.0, -2.4], [BW, BH, BZ1 - 0.4], 0.07, mat.steelD, BOOM);
rod([0, 6.0, -2.4], [0, BH, BZ0], 0.08, mat.steelD, BOOM);
box(2.0, 1.4, 1.8, orangeD, 0, BH + 0.7, BZ0 + 0.9, BOOM);   // contrapeso
// cabine do operador
box(1.4, 1.2, 1.4, M({ color: '#e9e4da', roughness: .6 }), BW + 1.1, -0.8, 5.0, BOOM); box(0.05, 0.6, 1.2, mat.glass, BW + 1.82, -0.7, 5.0, BOOM);
// bica telescópica
export const CHUTE = new THREE.Group(); CHUTE.position.set(0, -0.3, 8.0); BOOM.add(CHUTE);
box(1.6, 1.0, 1.6, orangeD, 0, 0.1, 0, CHUTE);
cyl(0.55, 0.42, 1.4, orange, 0, -0.7, 0, CHUTE);
export const CHUTE2 = cyl(0.4, 0.4, 1, mat.steelD, 0, 0, 0, CHUTE); // escala em Y dá o comprimento
export const loaderAnchors = { boom: new THREE.Vector3(0, 1.4, 6), chute: new THREE.Vector3(0, -1.5, 0) };

// minério na correia da lança e fluxo caindo da bica
const oreBit = new THREE.DodecahedronGeometry(0.11, 0);
export const BELTORE = new THREE.InstancedMesh(oreBit, mat.ore, 260); BELTORE.frustumCulled = false; scene.add(BELTORE);
export const STREAM = new THREE.InstancedMesh(oreBit, mat.ore, 260); STREAM.frustumCulled = false; scene.add(STREAM);
export const QBELT = new THREE.InstancedMesh(oreBit, mat.ore, 300); QBELT.frustumCulled = false; scene.add(QBELT);
const dust = new THREE.MeshBasicMaterial({ color: '#9a6a52', transparent: true, opacity: 0.18, depthWrite: false });
export const DUST = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), dust, 40); DUST.frustumCulled = false; scene.add(DUST);

/* ============================================================
   LABORATÓRIO (grupo deslocado)
   ============================================================ */
export const LABX = 400;
export const LAB = new THREE.Group(); LAB.position.set(LABX, 0, 0); scene.add(LAB);
const labFloor = M({ color: '#d7dde2', roughness: .6 });
box(14, 0.1, 10, labFloor, 0, -0.05, 0, LAB);
const wallM = M({ color: '#eef2f5', roughness: .9 });
box(14, 4, 0.12, wallM, 0, 2, -0.75, LAB);
box(0.12, 4, 10, wallM, -3.4, 2, 4.2, LAB);
// logo da Samarco na parede (textura do SVG)
export const logoMat = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false });
const logoImg = new Image(); logoImg.src = './logo-azul.svg';
export const logoReady = new Promise(r => { logoImg.onload = () => { const c = document.createElement('canvas'); c.width = 1200; c.height = 262; c.getContext('2d').drawImage(logoImg, 0, 0, 1200, 262); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; logoMat.map = t; logoMat.needsUpdate = true; r(); }; logoImg.onerror = r; });
add(new THREE.PlaneGeometry(1.1, 0.24), logoMat, -1.0, 1.72, -0.68, LAB, false);
// painel "Laboratório" (faixa azul com texto)
const signTex = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#00335A'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFC000'; g.fillRect(0, h - 10, w, 10); g.fillStyle = '#fff'; g.font = '600 56px Inter, Segoe UI, Arial'; g.textBaseline = 'middle'; g.fillText('LABORATÓRIO · ENSAIO DE TML', 40, h / 2 - 4); });
add(new THREE.PlaneGeometry(1.6, 0.2), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false }), 0.5, 1.72, -0.68, LAB, false);
// bancada
const benchTop = M({ color: '#f4f6f7', roughness: .35 });
box(6.4, 0.05, 1.1, benchTop, 0.2, 0.925, -0.18, LAB);
box(6.3, 0.85, 1.0, M({ color: '#00335A', roughness: .5 }), 0.2, 0.45, -0.18, LAB);
for (let x = -2.7; x <= 3.2; x += 0.75) box(0.01, 0.7, 0.01, mat.steel, x, 0.48, 0.33, LAB);
const BY = 0.95;   // topo da bancada

// --- aparato Proctor-Fagerberg (modificado) ---
export const PF = new THREE.Group(); PF.position.set(0, BY, 0); LAB.add(PF);
const RM = 0.05, HM = 0.2, HC = 0.06;       // raio e altura do cilindro (ilustrativos)
box(0.2, 0.02, 0.2, mat.steelD, 0, 0.01, 0, PF);                       // base
const cutM = M({ color: '#b7c2ca', roughness: .28, metalness: .85, side: THREE.DoubleSide });
const cutIn = M({ color: '#7c8a94', roughness: .5, metalness: .6, side: THREE.DoubleSide });
// cilindro em corte (abertura de 90° voltada para a câmera)
const TH0 = Math.PI * 0.25;   // abertura do corte voltada para +Z (câmera)
function cutCyl(r, h, y, m) { const g = new THREE.CylinderGeometry(r, r, h, 48, 1, true, TH0, Math.PI * 1.5); return add(g, m, 0, y, 0, PF); }
cutCyl(RM + 0.008, HM, 0.02 + HM / 2, cutM); cutCyl(RM, HM, 0.02 + HM / 2, cutIn);
// faces do corte
[TH0, TH0 + Math.PI * 1.5].forEach(a => { const p = add(new THREE.PlaneGeometry(0.008, HM), cutM, Math.sin(a) * (RM + 0.004), 0.02 + HM / 2, Math.cos(a) * (RM + 0.004), PF); p.rotation.y = a + Math.PI / 2; });
// colar (extensão removível)
export const COLLAR = new THREE.Group(); PF.add(COLLAR);
const cg = new THREE.CylinderGeometry(RM + 0.008, RM + 0.008, HC, 48, 1, true, TH0, Math.PI * 1.5); add(cg, M({ color: '#d9a400', roughness: .35, metalness: .6, side: THREE.DoubleSide }), 0, 0.02 + HM + HC / 2, 0, COLLAR);
// orelhas / grampos
[-1, 1].forEach(k => { box(0.03, 0.03, 0.02, mat.steelD, k * (RM + 0.02), 0.04, -0.03, PF); rod([k * (RM + 0.02), 0.02, -0.03], [k * (RM + 0.02), 0.2, -0.03], 0.004, mat.steel, PF); });
// camadas compactadas (cada uma um cilindro em corte de minério)
const layerTex = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#5a3426'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = rnd(i + 7); g.fillStyle = v < .4 ? '#3d2219' : v < .8 ? '#6e4232' : '#8d5b47'; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, h - 3, w, 3); });
export const LAYERS = [];
for (let i = 0; i < 5; i++) {
  const g = new THREE.CylinderGeometry(RM - 0.002, RM - 0.002, 1, 48, 1, false, TH0, Math.PI * 1.5); g.translate(0, 0.5, 0);
  const m = add(g, [M({ map: layerTex, roughness: .9 }), M({ color: '#4c2b20', roughness: .7 }), M({ color: '#4c2b20', roughness: .7 })], 0, 0.02, 0, PF);
  // faces de corte da camada
  const fc = new THREE.Group(); m.add(fc);
  [TH0, TH0 + Math.PI * 1.5].forEach(a => { const p = add(new THREE.PlaneGeometry(RM, 1), M({ map: layerTex, roughness: .9, side: THREE.DoubleSide }), Math.sin(a) * RM / 2, 0.5, Math.cos(a) * RM / 2, fc); p.rotation.y = a + Math.PI / 2; });
  m.visible = false; LAYERS.push(m);
}
// material solto (antes de compactar)
export const LOOSE = add(new THREE.CylinderGeometry(RM - 0.003, RM - 0.003, 1, 48, 1, false, TH0, Math.PI * 1.5).translate(0, 0.5, 0), [M({ color: '#7a4a37', roughness: 1 }), M({ color: '#6a3f2f', roughness: 1 }), M({ color: '#6a3f2f', roughness: 1 })], 0, 0, 0, PF);
LOOSE.visible = false;
// tubo-guia e martelo
export const TUBE = new THREE.Group(); PF.add(TUBE);
const tubeM = M({ color: '#cfe8f5', roughness: .05, metalness: 0, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
const TL = 0.36, TR = 0.019;
cyl(TR, TR, TL, tubeM, 0, TL / 2, 0, TUBE, 32, true);
cyl(TR + 0.003, TR + 0.003, 0.012, mat.steelD, 0, TL, 0, TUBE, 32, true);
cyl(TR + 0.003, TR + 0.003, 0.012, mat.steelD, 0, 0.006, 0, TUBE, 32, true);
export const HAMMER = new THREE.Group(); TUBE.add(HAMMER);
cyl(TR - 0.003, TR - 0.003, 0.05, M({ color: '#c58f00', roughness: .3, metalness: .8 }), 0, 0.025, 0, HAMMER, 28);
rod([0, 0.05, 0], [0, TL + 0.06, 0], 0.004, mat.steel, HAMMER);
cyl(0.012, 0.012, 0.03, mat.navy, 0, TL + 0.075, 0, HAMMER, 18);
export const pfAnchors = { mould: new THREE.Vector3(-RM - 0.01, 0.1, 0.02), collar: new THREE.Vector3(RM + 0.01, 0.02 + HM + HC * 0.6, 0), tube: new THREE.Vector3(TR, TL * 0.8, 0), hammer: new THREE.Vector3(-TR, 0.03, 0) };
export const PFDIM = { RM, HM, HC, TL, BY };

// alíquotas (8 bandejas) e picnômetro
export const TRAYS = [], TRAYHEAP = [];
const trayM = M({ color: '#c7cdd2', roughness: .3, metalness: .7 });
for (let i = 0; i < 8; i++) {
  const g = new THREE.Group(); g.position.set(-1.62 + (i % 4) * 0.25, BY, i < 4 ? -0.22 : 0.04); LAB.add(g);
  box(0.21, 0.02, 0.16, trayM, 0, 0.01, 0, g);
  [[0, .03, -0.08, 0.21, 0.04, 0.008], [0, .03, 0.08, 0.21, 0.04, 0.008], [-0.105, .03, 0, 0.008, 0.04, 0.16], [0.105, .03, 0, 0.008, 0.04, 0.16]].forEach(([x, y, z, w, h, d]) => box(w, h, d, trayM, x, y, z, g));
  const hm = M({ color: '#8a5a46', roughness: .95 });
  const heap = add(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hm, 0, 0.02, 0, g); heap.scale.set(0.08, 0.035, 0.058);
  TRAYS.push(g); TRAYHEAP.push(hm);
}
export const PYC = new THREE.Group(); PYC.position.set(-1.25, BY, -0.56); LAB.add(PYC);
{ const gl = M({ color: '#d8eef7', roughness: .05, transparent: true, opacity: .45, depthWrite: false, side: THREE.DoubleSide });
  add(new THREE.SphereGeometry(0.06, 24, 16), gl, 0, 0.06, 0, PYC); cyl(0.014, 0.014, 0.09, gl, 0, 0.15, 0, PYC, 16, true); cyl(0.018, 0.018, 0.02, mat.white, 0, 0.2, 0, PYC, 16);
  add(new THREE.SphereGeometry(0.045, 20, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), M({ color: '#4a2a1e', roughness: .8 }), 0, 0.055, 0, PYC); }
// balança
export const SCALE = new THREE.Group(); SCALE.position.set(0.55, BY, 0.0); LAB.add(SCALE);
box(0.3, 0.06, 0.32, mat.white, 0, 0.03, 0, SCALE); cyl(0.11, 0.11, 0.012, mat.steel, 0, 0.066, -0.02, SCALE, 32);
box(0.24, 0.05, 0.04, mat.glass, 0, 0.035, 0.15, SCALE);
export const scaleDisp = box(0.12, 0.022, 0.005, new THREE.MeshBasicMaterial({ color: '#0d2a20', toneMapped: false }), 0, 0.04, 0.172, SCALE);
// estufa
export const OVEN = new THREE.Group(); OVEN.position.set(1.25, BY, -0.15); LAB.add(OVEN);
box(0.62, 0.56, 0.5, mat.white, 0, 0.28, 0, OVEN);
box(0.44, 0.36, 0.02, mat.steelD, -0.04, 0.3, 0.255, OVEN);
export const ovenWin = box(0.3, 0.22, 0.01, new THREE.MeshStandardMaterial({ color: '#2a1a12', emissive: '#ff7a1a', emissiveIntensity: 0 }), -0.04, 0.3, 0.268, OVEN);
box(0.1, 0.4, 0.01, mat.glass, 0.24, 0.3, 0.256, OVEN);
box(0.02, 0.2, 0.03, mat.steel, 0.16, 0.3, 0.28, OVEN);
export const labAnchors = { pyc: new THREE.Vector3(-1.25, BY + 0.21, -0.56), tray0: new THREE.Vector3(-1.62, BY + 0.05, -0.22), trays: new THREE.Vector3(-1.25, BY + 0.06, 0.04), scale: new THREE.Vector3(0.55, BY + 0.05, 0.12), oven: new THREE.Vector3(1.2, BY + 0.5, 0.12) };

const YB = 3.4, YZ = -6, SMPX = -14, STX = 24, STY = 7.6, STZ = 11;
export const YARDP = { YB, YZ, SMPX, STX, STY, STZ };
/* ============================================================
   PÁTIO DE ESTOCAGEM (grupo deslocado): filtragem, correia, amostrador automático, empilhadeira, pilhas
   ============================================================ */
export const YX = -600;
export const YARD = new THREE.Group(); YARD.position.set(YX, 0, 0); scene.add(YARD); YARD.visible = false;
{
  const ground = M({ color: '#a18f7a', roughness: 1 }), padM = M({ color: '#7d5a48', roughness: 1 });
  box(420, 0.4, 300, ground, 0, -0.2, 0, YARD);
  box(130, 0.05, 30, padM, -5, 0.02, 11, YARD); box(130, 0.05, 30, padM, -5, 0.02, 40, YARD);
  [[-150, -120, 90, 26, 'hill'], [-40, -140, 110, 32, 'hill2'], [90, -125, 90, 22, 'hill'], [200, -150, 120, 30, 'hill2'], [-260, -100, 90, 24, 'hill2']].forEach(([x, z, r, h, m], i) => { const c = add(new THREE.ConeGeometry(r, h, 9, 1), mat[m], x, h / 2 - 1, z, YARD, false); c.scale.z = 0.4; c.rotation.y = i; });
  // prédio da filtragem
  const wall = M({ color: '#e4e8eb', roughness: .7 }), navyM = M({ color: '#00335A', roughness: .5 });
  box(22, 14, 16, wall, -46, 7, -10, YARD); box(23, 0.8, 17, navyM, -46, 14.4, -10, YARD);
  for (let k = 0; k < 5; k++) box(2.6, 1.6, 0.06, mat.glass, -54 + k * 4, 10.5, -1.96, YARD);
  box(5, 6, 0.06, M({ color: '#9aa5ad', roughness: .6 }), -40, 3, -1.96, YARD);
  const ft = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#00335A'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFC000'; g.fillRect(0, h - 12, w, 12); g.fillStyle = '#fff'; g.font = '700 92px Inter, Segoe UI, Arial'; g.textBaseline = 'middle'; g.fillText('FILTRAGEM', 40, h / 2 - 4); });
  add(new THREE.PlaneGeometry(10, 1.56), new THREE.MeshBasicMaterial({ map: ft, toneMapped: false }), -50, 13.2, -1.9, YARD, false);
  [-62, -66].forEach((x, i) => { cyl(3, 3, 9, wall, x - 4, 4.5, -18 + i * 7, YARD, 28); });
  // correia da filtragem até a empilhadeira
  box(60, 0.3, 1.6, mat.steelD, -5, YB - 0.2, YZ, YARD); box(60, 0.08, 1.2, mat.belt, -5, YB, YZ, YARD);
  for (let x = -34; x <= 24; x += 4) { rod([x, 0, YZ - 0.75], [x, YB - 0.3, YZ - 0.75], 0.08, mat.steelD, YARD); rod([x, 0, YZ + 0.75], [x, YB - 0.3, YZ + 0.75], 0.08, mat.steelD, YARD); }
  box(60, 0.06, 0.9, M({ color: '#7d8a92', roughness: .7 }), -5, YB - 0.4, YZ + 1.4, YARD);
  // amostrador automático na correia (cross-belt)
  const smp = new THREE.Group(); smp.position.set(SMPX, 0, YZ); YARD.add(smp);
  box(2.6, 2.0, 3.4, navyM, 0, YB + 1.9, 0, smp); box(2.7, 0.2, 3.5, M({ color: '#FFC000', roughness: .5 }), 0, YB + 2.95, 0, smp);
  [[-1.2, -1.6], [1.2, -1.6], [-1.2, 1.6], [1.2, 1.6]].forEach(([x, z]) => box(0.16, YB + 0.9, 0.16, navyM, x, (YB + 0.9) / 2, z, smp));
  rod([0, YB + 0.9, 1.6], [0.6, 1.6, 3.2], 0.16, mat.steel, smp);
  box(1.4, 1.8, 1.4, mat.white, 0.6, 0.9, 3.6, smp); box(1.45, 0.12, 1.45, navyM, 0.6, 1.86, 3.6, smp);
  // empilhadeira
  const orange = M({ color: '#c4542a', roughness: .55, metalness: .25 }), orangeD = M({ color: '#9c3f1f', roughness: .6, metalness: .25 });
  box(4, 1.2, 4, navyM, STX, 0.6, YZ + 1.5, YARD); box(1.4, 9, 1.4, orange, STX, 5.4, YZ + 1.5, YARD);
  box(3, 2, 2.6, M({ color: '#e9e4da', roughness: .6 }), STX - 1.8, 8.2, YZ + 0.2, YARD);
  { const A = new THREE.Vector3(STX, 9.6, YZ + 1.5), B = new THREE.Vector3(STX, STY, STZ), d = B.clone().sub(A), L = d.length(), g = new THREE.Group();
    g.position.copy(A).add(B).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize()); YARD.add(g);
    [[-0.6, -0.4], [0.6, -0.4], [-0.6, 0.6], [0.6, 0.6]].forEach(([x, y]) => box(0.16, 0.16, L, orange, x, y, 0, g));
    box(1.0, 0.06, L, mat.belt, 0, 0.0, 0, g);
    for (let u = -L / 2; u < L / 2; u += 1.5) [-0.6, 0.6].forEach(x => rod([x, -0.4, u], [x, 0.6, u + 0.75], 0.05, orange, g));
    box(1.6, 1.0, 1.2, orangeD, 0, 0.1, -L / 2 - 0.8, g); }
  rod([STX, YB, YZ], [STX, 9.4, YZ + 1.2], 0.12, orange, YARD);
}
// pilhas alongadas de pellet feed (prisma triangular com pontas cônicas)
function stockpile(x0, x1, z, h, r) {
  const g = new THREE.Group(); g.position.set((x0 + x1) / 2, 0, z); YARD.add(g); const L = x1 - x0;
  const sh = new THREE.Shape(); sh.moveTo(-r, 0); sh.lineTo(0, h); sh.lineTo(r, 0); sh.lineTo(-r, 0);
  const pg = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: false }); pg.translate(0, 0, -L / 2); pg.rotateY(Math.PI / 2);
  add(pg, mat.ore, 0, 0, 0, g);
  [-1, 1].forEach(k => { const c = add(new THREE.ConeGeometry(r, h, 24, 1, false, k < 0 ? Math.PI : 0, Math.PI), mat.ore, k * L / 2, h / 2, 0, g); });
  return g;
}
export const SCUT = box(0.5, 0.7, 0.45, M({ color: '#FFC000', roughness: .4, metalness: .3 }), SMPX, YB + 0.55, YZ - 1.7, YARD);
export const YPILES = [stockpile(-58, -18, 11, 6.5, 9), stockpile(-6, 22, 11, 6, 8.5), stockpile(-60, -22, 40, 6.5, 9), stockpile(-14, 26, 40, 6.5, 9)];
export const yardAnchors = { bldg: new THREE.Vector3(-46, 12, -2), belt: new THREE.Vector3(-26, YB, YZ), sampler: new THREE.Vector3(SMPX - 1.3, YB + 2.4, YZ + 1.7), box: new THREE.Vector3(SMPX + 0.6, 1.4, YZ + 4.3), stacker: new THREE.Vector3(STX, 9, YZ + 1.5), pileA: new THREE.Vector3(-38, 5.5, 11), pileB: new THREE.Vector3(8, 5.0, 11), pileC: new THREE.Vector3(-41, 5.5, 40), pileD: new THREE.Vector3(6, 5.5, 40) };

/* ---------- projeção ---------- */
const _v = new THREE.Vector3();
export function proj(v, obj) {
  _v.copy(v); if (obj) { obj.updateMatrixWorld(); _v.applyMatrix4(obj.matrixWorld); }
  _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * Hh];
}
