import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   Filtro Espelho — cena 3D dedicada (unidades em metros)
   X: eixo do filtro (esq → dir) | Y: altura | Z: frente (+)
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
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

export const scene = new THREE.Scene();
scene.background = new THREE.Color('#E6ECF1');
scene.fog = new THREE.Fog('#E6ECF1', 70, 170);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.34;

export const camera = new THREE.PerspectiveCamera(32, W / Hh, 0.2, 300);
camera.position.set(-6, 7.5, 12); camera.lookAt(0, 5.3, 0);

scene.add(new THREE.HemisphereLight('#ffffff', '#9aa6ae', 0.42));
const sun = new THREE.DirectionalLight('#fff6e8', 3.6);
sun.position.set(-14, 24, 16); sun.castShadow = true;
sun.shadow.mapSize.set(HQ ? 4096 : 3072, HQ ? 4096 : 3072);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 1, far: 90 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);
const fill = new THREE.DirectionalLight('#dfeaff', 0.55); fill.position.set(12, 8, 14); scene.add(fill);

/* ---------- utilitários ---------- */
export const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
export const M = (o) => new THREE.MeshStandardMaterial(o);
let ROOT = scene;
function add(geo, mat, x = 0, y = 0, z = 0, parent = ROOT, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  if (shadow) { m.castShadow = true; m.receiveShadow = true; }
  parent.add(m); return m;
}
const box = (w, h, d, mat, x, y, z, p) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
const UP = new THREE.Vector3(0, 1, 0);
function rod(a, b, r, mat, seg = 18, p = ROOT) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = add(new THREE.CylinderGeometry(r, r, L, seg), mat, 0, 0, 0, p);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
}
function pipe(pts, r, mat, flanges = true) {
  for (let i = 0; i < pts.length - 1; i++) rod(pts[i], pts[i + 1], r, mat, 20);
  for (let i = 1; i < pts.length - 1; i++) add(new THREE.SphereGeometry(r * 1.02, 20, 14), mat, ...pts[i]);
  if (flanges) for (let i = 0; i < pts.length - 1; i++) {
    const A = new THREE.Vector3(...pts[i]), B = new THREE.Vector3(...pts[i + 1]); if (A.distanceTo(B) < 1.4) continue;
    const f = add(new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.06, 20), mat); f.position.copy(A.clone().lerp(B, 0.5)); f.quaternion.setFromUnitVectors(UP, B.clone().sub(A).normalize());
  }
}
export function texLabel(text, bg = '#00335A', fg = '#ffffff', w = 1024, h = 256) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let fs = Math.round(h * 0.52); do { g.font = `800 ${fs}px Inter, Arial`; fs -= 4; } while (g.measureText(text).width > w * 0.88); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}

/* ---------- texturas ---------- */
const texGrate = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#7e8c96'; g.fillRect(0, 0, w, h); g.fillStyle = '#b7c2ca';
  for (let i = 0; i < 64; i += 8) g.fillRect(i, 0, 3, h); for (let j = 0; j < 64; j += 16) g.fillRect(0, j, w, 2);
}, [80, 14]);
const texConcrete = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#cfd6db'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? 255 : 90},${rnd(i) > .5 ? 255 : 100},${rnd(i) > .5 ? 255 : 110},${0.05 * rnd(i + 3)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); }
  g.strokeStyle = 'rgba(90,100,110,.18)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
}, [30, 30]);
const texCloth = canvasTex(128, 128, (g, w, h) => {   // trama da tela filtrante
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 4) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 2); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.06 * rnd(i)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); }
}, [3, 3]);

/* ---------- materiais ---------- */
export const mat = {
  steel: M({ color: '#a7b4bd', metalness: .55, roughness: .42 }),
  steelD: M({ color: '#66747f', metalness: .55, roughness: .5 }),
  struct: M({ color: '#8496a3', metalness: .45, roughness: .5 }),
  grate: M({ color: '#ffffff', map: texGrate, metalness: .4, roughness: .65 }),
  concrete: M({ color: '#ffffff', map: texConcrete, roughness: .95 }),
  yellow: M({ color: '#F2B705', metalness: .2, roughness: .45 }),
  motor: M({ color: '#1C62A0', metalness: .35, roughness: .38 }),
  navy: M({ color: '#00335A', metalness: .3, roughness: .45 }),
  tank: M({ color: '#bcc7cf', metalness: .5, roughness: .32, side: THREE.DoubleSide }),
  pulp: M({ color: '#4a3529', roughness: .22, metalness: .05 }),
  pulpP: M({ color: '#8A6B58', metalness: .2, roughness: .45 }),
  dil: M({ color: '#8B4FC9', metalness: .25, roughness: .35 }),
  vac: M({ color: '#7A8A96', metalness: .45, roughness: .4 }),
  belt: M({ color: '#262d33', roughness: .85 }),
  beltFrame: M({ color: '#1A5E99', metalness: .35, roughness: .45 }),
  cake: M({ color: '#5e463a', roughness: .95 }),
  water: M({ color: '#bfe9ff', transparent: true, opacity: .38, depthWrite: false, roughness: .1, side: THREE.DoubleSide, emissive: '#3a9ad8', emissiveIntensity: .25 }),
  drop: M({ color: '#7fd0ff', emissive: '#1d6fae', emissiveIntensity: .4, roughness: .15 }),
  halo: M({ color: '#FFC000', emissive: '#FFB000', emissiveIntensity: 1.1, roughness: .4, transparent: true }),
  holo: M({ color: '#7fe6ff', emissive: '#28c8f0', emissiveIntensity: .8, transparent: true, opacity: .0, depthWrite: false, roughness: .2 }),
};
export const screenMat = () => M({ color: '#0E1E2A', emissive: '#18c25a', emissiveIntensity: .75, roughness: .3 });

/* ============================================================
   Geometria geral: piso térreo, mezanino (y = L1), correia
   ============================================================ */
// três andares: filtros (y = L1) · correia (y = 0) · bombas de vácuo (y = LB)
export const L1 = 4.0, BELT_Y = 1.25, BZ = 0.0, LB = -4.4;
export const anchors = {};
const ground = add(new THREE.PlaneGeometry(240, 240), mat.concrete, 0, LB, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
// laje do andar da correia (y = 0) + vigas, pilares até o andar das bombas
{
  const SZ0 = -4.4, SZ1 = 7.0, sz = (SZ0 + SZ1) / 2;
  box(48, 0.24, SZ1 - SZ0, mat.concrete, 0, -0.12, sz);
  box(48.1, 0.3, 0.12, mat.yellow, 0, -0.08, SZ1 + 0.03);
  for (let x = -24; x <= 24; x += 6) {
    box(0.3, 0.5, SZ1 - SZ0, mat.struct, x, -0.49, sz);
    [-4.0, 4.0, 6.7].forEach(z => box(0.4, -LB - 0.24, 0.4, mat.struct, x, (LB - 0.24) / 2, z));
  }
  [-4.0, 4.0, 6.7].forEach(z => box(48, 0.45, 0.26, mat.struct, 0, -0.47, z));
  // guarda-corpo frontal do andar da correia
  for (let x = -24; x <= 24; x += 1.5) rod([x, 0, SZ1 - 0.1], [x, 1.1, SZ1 - 0.1], 0.035, mat.yellow, 8);
  rod([-24, 1.1, SZ1 - 0.1], [24, 1.1, SZ1 - 0.1], 0.04, mat.yellow, 10); rod([-24, 0.55, SZ1 - 0.1], [24, 0.55, SZ1 - 0.1], 0.03, mat.yellow, 8);
  const lamp = new THREE.PointLight('#fff4e0', 28, 22, 1.6); lamp.position.set(3.5, LB + 3.4, 3.0); scene.add(lamp);
  const lamp2 = new THREE.PointLight('#fff4e0', 14, 20, 1.6); lamp2.position.set(-6, LB + 3.4, 2.0); scene.add(lamp2);
}

// mezanino em grade
const MX0 = -24, MX1 = 24, MZ0 = -4.0, MZ1 = 4.0;
box(MX1 - MX0, 0.1, MZ1 - MZ0, mat.grate, 0, L1 + 0.05, 0);
box(MX1 - MX0 + 0.1, 0.16, 0.1, mat.yellow, 0, L1 + 0.08, MZ1 + 0.02);
[MZ0, MZ1].forEach(z => box(MX1 - MX0, 0.45, 0.24, mat.struct, 0, L1 - 0.22, z));
for (let x = -24; x <= 24; x += 6) {
  box(0.24, 0.45, MZ1 - MZ0, mat.struct, x, L1 - 0.22, 0);
  [MZ0, MZ1].forEach(z => { box(0.4, L1, 0.06, mat.struct, x, L1 / 2, z - 0.17); box(0.4, L1, 0.06, mat.struct, x, L1 / 2, z + 0.17); box(0.06, L1, 0.34, mat.struct, x, L1 / 2, z); box(0.66, 0.06, 0.66, mat.steelD, x, 0.04, z); });
}
// guarda-corpo do fundo
for (let x = MX0; x <= MX1; x += 1.5) rod([x, L1 + 0.1, MZ0 + 0.05], [x, L1 + 1.2, MZ0 + 0.05], 0.035, mat.yellow, 8);
rod([MX0, L1 + 1.2, MZ0 + 0.05], [MX1, L1 + 1.2, MZ0 + 0.05], 0.04, mat.yellow, 10);
rod([MX0, L1 + 0.65, MZ0 + 0.05], [MX1, L1 + 0.65, MZ0 + 0.05], 0.03, mat.yellow, 8);

/* ---------- correia + balança (térreo) ---------- */
export const BELT = { x0: -0.8, x1: 6.6 };
(function () {
  const { x0, x1 } = BELT, L = x1 - x0, cx = (x0 + x1) / 2;
  box(L, 0.07, 1.0, mat.belt, cx, BELT_Y, BZ);
  [-0.58, 0.58].forEach(dz => box(L, 0.26, 0.08, mat.beltFrame, cx, BELT_Y - 0.12, BZ + dz));
  for (let x = x0 + 0.6; x < x1; x += 2.4) [-0.58, 0.58].forEach(dz => box(0.1, BELT_Y - 0.25, 0.1, mat.beltFrame, x, (BELT_Y - 0.25) / 2, BZ + dz));
  for (let x = x0 + 0.3; x < x1; x += 0.8) rod([x, BELT_Y - 0.09, BZ - 0.55], [x, BELT_Y - 0.09, BZ + 0.55], 0.055, mat.steel, 10);
  [x0, x1].forEach(x => rod([x, BELT_Y - 0.05, BZ - 0.55], [x, BELT_Y - 0.05, BZ + 0.55], 0.19, mat.steelD, 20));
  // guias laterais (saias) na zona de carregamento
  [-0.47, 0.47].forEach(dz => box(2.4, 0.32, 0.04, mat.steelD, 0.6, BELT_Y + 0.2, BZ + dz));
})();
// balança integradora: quadro amarelo com células de carga + rolos pesadores + indicador
export const SCALE_X = 3.8;
(function () {
  const x = SCALE_X;
  box(2.2, 0.12, 1.5, mat.yellow, x, BELT_Y - 0.32, BZ);
  [-0.95, 0.95].forEach(dx => [-0.62, 0.62].forEach(dz => {
    box(0.16, 0.22, 0.16, mat.steelD, x + dx, BELT_Y - 0.5, BZ + dz);                       // célula de carga
    box(0.14, BELT_Y - 0.62, 0.14, mat.yellow, x + dx, (BELT_Y - 0.62) / 2, BZ + dz);
  }));
  [-0.4, 0.4].forEach(dx => rod([x + dx, BELT_Y - 0.09, BZ - 0.6], [x + dx, BELT_Y - 0.09, BZ + 0.6], 0.065, mat.yellow, 12));
  box(0.3, 0.2, 0.12, mat.steelD, x + 1.15, BELT_Y - 0.3, BZ + 0.75);                     // caixa de junção
  // indicador em pedestal
  box(0.1, 2.3, 0.1, mat.steelD, x + 1.3, 1.15, BZ + 1.35);
  box(0.9, 0.56, 0.16, mat.navy, x + 1.3, 2.45, BZ + 1.35);
  add(new THREE.PlaneGeometry(0.74, 0.36), M({ map: texLabel('t/h', '#0E1E2A', '#3DDC84', 512, 256), emissive: '#0a2a14', roughness: .3 }), x + 1.3, 2.45, BZ + 1.44, ROOT, false);
  anchors.scale = [x, BELT_Y - 0.25, BZ + 0.75];
  anchors.scaleDisp = [x + 1.3, 2.45, BZ + 1.45];
})();

/* ============================================================
   Filtro a disco — construtor (usado no espelho e nos demais)
   ============================================================ */
export const NDISC = 12, NSEC = 20, R_DISC = 1.55, R_HUB = 0.34;
const secGeo = (() => {
  const a = Math.PI * 2 / NSEC / 2 - 0.012, sh = new THREE.Shape();
  sh.moveTo(R_HUB * Math.cos(-a), R_HUB * Math.sin(-a)); sh.absarc(0, 0, R_DISC, -a, a, false); sh.absarc(0, 0, R_HUB, a, -a, true);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: false, curveSegments: 6 });
  g.rotateY(-Math.PI / 2); g.translate(0.045, 0, 0); return g;
})();
export const DISC_X = Array.from({ length: NDISC }, (_, k) => -2.2 + k * 0.4);
export const YC = L1 + 1.95, R_TANK = 1.75, LEN = 5.2;

export function buildFilter(cx, opts = {}) {
  const g = new THREE.Group(); g.position.set(cx, 0, 0); scene.add(g);
  const prev = ROOT; ROOT = g;
  const yc = YC, R = R_TANK;
  const mats = { tank: mat.tank.clone(), steel: mat.steel.clone(), steelD: mat.steelD.clone(), motor: mat.motor.clone(), pulp: mat.pulp.clone(), navy: mat.navy.clone(), vac: mat.vac.clone() };
  // tanque
  const tg = new THREE.CylinderGeometry(R, R, LEN, 56, 1, true, Math.PI, Math.PI); tg.rotateZ(Math.PI / 2);
  add(tg, mats.tank, 0, yc, 0);
  [-LEN / 2, LEN / 2].forEach(x => { const cg = new THREE.CircleGeometry(R, 44, Math.PI, Math.PI); cg.rotateY(Math.PI / 2); add(cg, mats.tank, x, yc, 0); });
  [-R, R].forEach(z => box(LEN + 0.12, 0.12, 0.12, mats.steelD, 0, yc, z));
  for (let k = -2; k <= 2; k++) { const rg = new THREE.TorusGeometry(R + 0.02, 0.035, 8, 40, Math.PI); rg.rotateY(Math.PI / 2); rg.rotateX(Math.PI); add(rg, mats.steelD, k * 1.2, yc, 0); }
  // pés
  [-1.7, 1.7].forEach(x => box(0.32, yc - R - L1 + 0.4, 2.3, mats.steelD, x, L1 + (yc - R - L1 + 0.4) / 2, 0));
  // polpa (superfície) — nível animado
  const pulp = box(LEN - 0.04, 0.02, 2 * R - 0.12, mats.pulp, 0, yc - 0.35, 0); pulp.castShadow = false;
  // eixo
  rod([-LEN / 2 - 0.4, yc, 0], [LEN / 2 + 0.4, yc, 0], 0.14, mats.steel, 16);
  // discos: setores instanciados (cor por setor = torta / tela)
  const secMat = M({ color: '#ffffff', map: texCloth, roughness: .85, metalness: 0, transparent: !!opts.fadeable });
  const inst = new THREE.InstancedMesh(secGeo, secMat, NDISC * NSEC); inst.castShadow = true; inst.receiveShadow = true;
  inst.position.set(0, yc, 0); g.add(inst);
  for (let i = 0; i < NDISC * NSEC; i++) inst.setColorAt(i, new THREE.Color('#555'));
  DISC_X.forEach(x => { const hb = add(new THREE.CylinderGeometry(R_HUB + 0.02, R_HUB + 0.02, 0.16, 24), mats.steelD, x, yc, 0); hb.rotation.z = Math.PI / 2; });
  // acionamento (lado −x)
  box(0.6, 1.0, 1.0, mats.steelD, -LEN / 2 - 0.62, yc - 0.1, 0);
  const mo = add(new THREE.CylinderGeometry(0.34, 0.34, 0.95, 26), mats.motor, -LEN / 2 - 0.62, yc - 0.15, 1.0); mo.rotation.x = Math.PI / 2;
  for (let k = 0; k < 6; k++) { const f = add(new THREE.CylinderGeometry(0.37, 0.37, 0.03, 26), mats.motor, -LEN / 2 - 0.62, yc - 0.15, 0.66 + k * 0.12); f.rotation.x = Math.PI / 2; }
  // cabeçote de vácuo (lado +x) + tubulação
  const vh = add(new THREE.CylinderGeometry(0.5, 0.5, 0.52, 32), mats.steel, LEN / 2 + 0.48, yc, 0); vh.rotation.z = Math.PI / 2;
  const vf = add(new THREE.CylinderGeometry(0.6, 0.6, 0.08, 32), mats.steelD, LEN / 2 + 0.24, yc, 0); vf.rotation.z = Math.PI / 2;
  rod([LEN / 2 + 0.75, yc, 0], [LEN / 2 + 1.1, yc, 0], 0.16, mats.vac, 16); rod([LEN / 2 + 1.1, yc, 0], [LEN / 2 + 1.1, L1 + 0.1, 0], 0.16, mats.vac, 16);
  add(new THREE.SphereGeometry(0.165, 16, 12), mats.vac, LEN / 2 + 1.1, yc, 0);
  // tremonha de descarga + chute até a correia (apenas o espelho tem correia logo abaixo)
  const hg = new THREE.CylinderGeometry(1.4, 0.42, 1.0, 4, 1, true); hg.rotateY(Math.PI / 4);
  add(hg, mats.tank, 0, L1 - 0.1, 0);
  box(0.62, L1 - 0.6 - (BELT_Y + 0.7), 0.62, mats.steel, 0, (L1 - 0.6 + BELT_Y + 0.7) / 2, 0);
  box(0.8, 0.12, 0.8, mats.steelD, 0, BELT_Y + 0.7, 0);
  // placa
  if (opts.plate) add(new THREE.PlaneGeometry(2.1, 0.52), M({ map: texLabel(opts.plate), roughness: .5, transparent: !!opts.fadeable }), 0, yc - 0.8, R + 0.012, g, false);
  ROOT = prev;
  return { g, inst, pulp, cx, mats, secMat, cloth: 0.2, rot: 0 };
}

/* ---------- filtro espelho (Filtro 9) ---------- */
export const F = buildFilter(0, { plate: 'FILTRO 9' });
anchors.f9 = [0, YC - 0.8, R_TANK];
anchors.f9top = [0, YC + 1.7, 0];

// sprays de lavagem das telas (barriletes acima dos discos)
export const WASH = { cones: [], drops: [] };
(function () {
  const hy = YC + 1.95;
  [-0.95, 0.95].forEach(z => pipe([[-2.55, hy, z], [2.55, hy, z]], 0.06, mat.steel, false));
  rod([-2.55, hy, -0.95], [-2.55, hy, 0.95], 0.06, mat.steel, 12);
  pipe([[2.55, hy, 0.95], [3.4, hy, 0.95], [3.4, L1 + 0.1, 0.95]], 0.07, mat.steel, false);
  for (let k = 0; k < NDISC - 1; k++) {
    const x = (DISC_X[k] + DISC_X[k + 1]) / 2;
    [-0.95, 0.95].forEach(z => {
      rod([x, hy, z], [x, hy - 0.18, z], 0.02, mat.steelD, 8);
      const c = add(new THREE.ConeGeometry(0.2, 1.0, 16, 1, true), mat.water, x, hy - 0.72, z * 0.85, ROOT, false); c.rotation.x = z > 0 ? -0.25 : 0.25; c.visible = false; WASH.cones.push(c);
      for (let d = 0; d < 10; d++) { const m = add(new THREE.SphereGeometry(0.018 + rnd(k * 31 + d) * 0.015, 6, 5), mat.drop, x, hy, z, ROOT, false); m.visible = false; WASH.drops.push({ m, x, z, ph: rnd(k * 17 + d + (z > 0 ? 50 : 0)), a: rnd(k * 7 + d) * 6.28 }); }
    });
  }
  anchors.wash = [0.2, YC + 1.95, 0.95];
})();

// instrumentos no tanque: temperatura (TT) e densidade (DT) da polpa
function instFace(x, y, z, col, lab) {
  const h = add(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 28), col, x, y, z); h.rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(0.12, 28), screenMat(), x, y, z + 0.085, ROOT, false);
  add(new THREE.PlaneGeometry(0.34, 0.13), M({ map: texLabel(lab, '#FFC000', '#00335A', 512, 192), roughness: .5 }), x, y + 0.28, z - 0.08, ROOT, false);
  return [x, y, z + 0.08];
}
{
  const ty = YC - 0.34, tz = Math.sqrt(R_TANK * R_TANK - 0.34 * 0.34);
  rod([-0.9, ty, tz - 0.05], [-0.9, ty, tz + 0.2], 0.035, mat.steelD, 12); rod([0.9, ty, tz - 0.05], [0.9, ty, tz + 0.2], 0.035, mat.steelD, 12);
  anchors.tt = instFace(-0.9, ty, tz + 0.28, M({ color: '#e9eef2', metalness: .3, roughness: .35 }), 'TT');
  anchors.dt = instFace(0.9, ty, tz + 0.28, M({ color: '#1C62A0', metalness: .3, roughness: .35 }), 'DT');
}

// alimentação de polpa: DS lá em cima → mangote → saída (carretel rígido) sobre o tanque
export const DS = { x: 2.8, y: YC + 4.0, z: -3.1 };
mat.hot = M({ color: '#E4572E', metalness: .35, roughness: .38 });
mat.hose = M({ color: '#23272b', metalness: .05, roughness: .78 });
{
  const { x, y, z } = DS;
  box(1.5, 1.2, 1.2, mat.tank, x, y, z); box(1.6, 0.08, 1.3, mat.steelD, x, y + 0.62, z);
  add(new THREE.CylinderGeometry(0.2, 0.14, 0.3, 20), mat.tank, x, y - 0.74, z);
  add(new THREE.PlaneGeometry(0.9, 0.42), M({ map: texLabel('DS', '#FFC000', '#00335A', 512, 240), roughness: .5 }), x, y + 0.05, z + 0.61, ROOT, false);
  [[-0.65, -0.5], [0.65, -0.5], [-0.65, 0.5], [0.65, 0.5]].forEach(([dx, dz]) => box(0.12, y - 0.6 - (L1 + 0.1), 0.12, mat.struct, x + dx, (y - 0.6 + L1 + 0.1) / 2, z + dz));
  box(1.45, 0.1, 1.1, mat.struct, x, y - 0.65, z);
  pipe([[-23.6, y + 0.95, z], [x, y + 0.95, z], [x, y + 0.6, z]], 0.12, mat.pulpP, false);
}
const HOSE = new THREE.CatmullRomCurve3([[DS.x, DS.y - 0.88, DS.z], [DS.x, DS.y - 1.8, DS.z], [2.4, YC + 2.2, -2.5], [2.0, YC + 1.65, -1.6], [2.0, YC + 1.4, -1.35]].map(p => new THREE.Vector3(...p)));
add(new THREE.TubeGeometry(HOSE, 64, 0.13, 16, false), mat.hose);
const SPOOL = [[2.0, YC + 1.4, -1.35], [2.0, YC - 0.1, -1.35]];
pipe(SPOOL, 0.13, mat.steel, false);
add(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20), mat.steelD, 2.0, YC + 1.4, -1.35);
export const FEED = [[-6, DS.y + 0.95, DS.z], [DS.x, DS.y + 0.95, DS.z], [DS.x, DS.y - 0.4, DS.z], ...HOSE.getPoints(24).slice(1).map(v => v.toArray()), SPOOL[1]];
anchors.ds = [DS.x - 0.75, DS.y, DS.z + 0.6];
anchors.hose = HOSE.getPoint(0.45).toArray();
anchors.inj = [2.0, YC + 1.0, -1.35];
anchors.feed = anchors.hose;

// bomba de vácuo dedicada (anel líquido) logo abaixo do filtro + separador
export const PX = 3.7, PZ = 1.6;
export const VACP = [[LEN / 2 + 1.1, L1 + 0.1, 0], [PX, 3.25, 0], [PX, 3.25, PZ], [PX, LB + 1.45, PZ]];
pipe(VACP, 0.16, mat.vac, false);
function buildPump(X, Z, main) {
  const PG = new THREE.Group(); PG.position.y = LB; scene.add(PG); ROOT = PG;   // andar das bombas
  const red = M({ color: '#C8102E', metalness: .35, roughness: .4 });
  box(3.4, 0.22, 1.5, mat.steelD, X + 0.55, 0.11, Z);
  const bd = add(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 36), red, X, 0.85, Z); bd.rotation.z = Math.PI / 2;
  [-0.62, 0.62].forEach(dx => { const c = add(new THREE.CylinderGeometry(0.66, 0.66, 0.1, 36), red, X + dx, 0.85, Z); c.rotation.z = Math.PI / 2; });
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20), mat.steelD, X, 1.47, Z);
  rod([X + 0.68, 0.85, Z], [X + 1.15, 0.85, Z], 0.12, mat.steel);
  const mo = add(new THREE.CylinderGeometry(0.45, 0.45, 1.0, 30), mat.motor, X + 1.7, 0.75, Z); mo.rotation.z = Math.PI / 2;
  for (let k = 0; k < 7; k++) { const f = add(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 30), mat.motor, X + 1.3 + k * 0.13, 0.75, Z); f.rotation.z = Math.PI / 2; }
  box(0.5, 0.5, 0.9, mat.motor, X + 1.7, 0.35, Z);
  pipe([[X - 0.3, 1.4, Z + 0.25], [X - 0.3, 1.8, Z + 0.25], [X - 1.5, 1.8, Z + 0.25], [X - 1.5, 1.55, Z + 0.25]], 0.09, mat.steel, false);
  add(new THREE.CylinderGeometry(0.38, 0.38, 1.3, 26), mat.tank, X - 1.5, 0.87, Z + 0.25);
  if (main) add(new THREE.PlaneGeometry(1.15, 0.29), M({ map: texLabel('BOMBA DE VÁCUO'), roughness: .5 }), X, 0.85, Z + 0.62, ROOT, false);
  ROOT = scene;
}
buildPump(PX, PZ, true);
anchors.pump = [PX, LB + 1.25, PZ + 0.5];
anchors.sep = [PX - 1.5, LB + 1.2, PZ + 0.63];
anchors.vacp = [PX, -0.35, PZ];
// demais filtros (hoje): vácuo interligado num coletor comum, com bombas compartilhadas
export const HDY = LB + 2.9, HDZ = -1.6, OCX = [-16, -8, 8, 16];
OCX.forEach(cx => pipe([[cx + LEN / 2 + 1.1, L1 + 0.1, 0], [cx + LEN / 2 + 1.1, 3.25, 0], [cx + LEN / 2 + 1.1, 3.25, HDZ], [cx + LEN / 2 + 1.1, HDY, HDZ]], 0.16, mat.vac, false));
pipe([[-16 + LEN / 2 + 1.1, HDY, HDZ], [16 + LEN / 2 + 1.1, HDY, HDZ]], 0.2, mat.vac, false);
[-8.6, 12.6].forEach(x => { buildPump(x, HDZ, false); pipe([[x, HDY, HDZ], [x, LB + 1.45, HDZ]], 0.16, mat.vac, false); });
anchors.hdr = [-4.3, HDY, HDZ]; anchors.opump = [-8.6, LB + 1.3, HDZ + 0.6]; anchors.opump2 = [12.6, LB + 1.3, HDZ + 0.6];
// interligação do Filtro 9 com o coletor: fechada (válvula vermelha)
pipe([[PX, HDY, PZ], [PX, HDY, HDZ]], 0.13, mat.vac, false);
{
  const vz = 0.0, red = M({ color: '#D23C3C', metalness: .3, roughness: .4 });
  box(0.36, 0.36, 0.4, red, PX, HDY, vz);
  rod([PX, HDY + 0.18, vz], [PX, HDY + 0.48, vz], 0.03, mat.steel, 8);
  add(new THREE.TorusGeometry(0.2, 0.03, 8, 22), red, PX, HDY + 0.5, vz).rotation.x = Math.PI / 2;
  anchors.xvac = [PX, HDY, vz + 0.2];
}
// luzes do andar das bombas
[-12, 12].forEach(x => { const l = new THREE.PointLight('#fff4e0', 22, 22, 1.6); l.position.set(x, LB + 3.4, 1.5); scene.add(l); });
// medidores na tubulação: transmissor (corpo + mostrador + etiqueta), voltado para +z
function gauge(x, y, z, lab, side = 'z') {
  const d = side === 'z' ? [0, 0, 1] : [1, 0, 0];
  rod([x, y, z], [x + d[0] * 0.3, y, z + d[2] * 0.3], 0.04, mat.steelD, 10);
  const g = add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 28), mat.steel, x + d[0] * 0.37, y, z + d[2] * 0.37);
  if (side === 'z') g.rotation.x = Math.PI / 2; else g.rotation.z = Math.PI / 2;
  const fc = add(new THREE.CircleGeometry(0.16, 28), M({ color: '#ffffff', emissive: '#22c55e', emissiveIntensity: .5 }), x + d[0] * 0.44, y, z + d[2] * 0.44, ROOT, false);
  if (side !== 'z') fc.rotation.y = Math.PI / 2;
  const tg = add(new THREE.PlaneGeometry(0.36, 0.15), M({ map: texLabel(lab, '#FFC000', '#00335A', 256, 108) }), x + d[0] * 0.37, y + 0.32, z + d[2] * 0.37, ROOT, false);
  if (side !== 'z') tg.rotation.y = Math.PI / 2;
  return [x + d[0] * 0.44, y, z + d[2] * 0.44];
}
anchors.ptv = gauge(PX, LB + 2.15, PZ + 0.05, 'PT');
{
  // medidor de vazão (FT) na linha de vácuo do Filtro 9
  const fy = LB + 3.55, R0 = 0.21;
  add(new THREE.CylinderGeometry(R0, R0, 0.46, 24), mat.navy, PX, fy, PZ);
  [-0.25, 0.25].forEach(dy => add(new THREE.CylinderGeometry(R0 + 0.06, R0 + 0.06, 0.05, 24), mat.steelD, PX, fy + dy, PZ));
  box(0.24, 0.22, 0.16, mat.steel, PX, fy, PZ + 0.3);
  add(new THREE.PlaneGeometry(0.17, 0.11), M({ color: '#0E1E2A', emissive: '#18c25a', emissiveIntensity: .7 }), PX, fy, PZ + 0.385, ROOT, false);
  add(new THREE.PlaneGeometry(0.36, 0.15), M({ map: texLabel('FT', '#FFC000', '#00335A', 256, 108) }), PX, fy + 0.31, PZ + 0.33, ROOT, false);
  anchors.ftv = [PX, fy, PZ + 0.39];
}

// água aquecida da bomba: separador → sobe até o mezanino → diluição (mangote) ou spray
export const RX = 5.4, RZ = -1.35, HY = YC + 1.0, SPY = YC + 1.95;
export const HOT0 = [[PX - 1.5, LB + 1.52, PZ + 0.25], [PX - 1.5, 3.3, PZ + 0.25], [PX - 1.5, 3.3, RZ], [RX, 3.3, RZ], [RX, HY, RZ]];
export const HOTA = [[RX, HY, RZ], [2.0, HY, RZ], [2.0, YC - 0.1, RZ]];
export const HOTB = [[RX, HY, RZ], [RX, SPY, RZ], [RX, SPY, 0.95], [3.4, SPY, 0.95], [2.55, SPY, 0.95]];
pipe(HOT0, 0.085, mat.hot, false); pipe(HOTA.slice(0, 2), 0.085, mat.hot, false); pipe(HOTB.slice(0, 4), 0.085, mat.hot, false);
add(new THREE.SphereGeometry(0.11, 16, 12), mat.hot, 2.0, HY, RZ);
{
  // válvula de controle (diluição) com atuador
  const vx = 4.1;
  box(0.3, 0.26, 0.26, mat.steelD, vx, HY, RZ);
  rod([vx, HY + 0.13, RZ], [vx, HY + 0.42, RZ], 0.03, mat.steel, 10);
  const act = add(new THREE.SphereGeometry(0.24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat.yellow, vx, HY + 0.42, RZ);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 24), mat.yellow, vx, HY + 0.42, RZ);
  add(new THREE.PlaneGeometry(0.4, 0.15), M({ map: texLabel('FV', '#FFC000', '#00335A', 256, 108) }), vx, HY + 0.85, RZ, ROOT, false);
  anchors.fv = [vx, HY + 0.3, RZ];
  // válvula de bloqueio do ramal do spray
  const by = SPY, bz = -0.2;
  box(0.24, 0.24, 0.3, mat.steelD, RX, by, bz);
  rod([RX, by + 0.12, bz], [RX, by + 0.3, bz], 0.025, mat.steel, 8);
  add(new THREE.TorusGeometry(0.13, 0.02, 8, 20), mat.yellow, RX, by + 0.32, bz).rotation.x = Math.PI / 2;
  anchors.xv = [RX, by, bz];
  anchors.riser = [RX, L1 + 1.4, RZ];
  anchors.spray = [3.0, SPY, 0.95];
}

// destaque "filtro espelho": moldura luminosa no piso + placa elevada
export const HALO = new THREE.Group(); scene.add(HALO);
(function () {
  const y = L1 + 0.13, x0 = -3.9, x1 = 4.4, z0 = -2.5, z1 = 2.5, t = 0.07;
  [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]].forEach(([a, b, c, d]) => {
    const w = Math.abs(c - a) || t, dd = Math.abs(d - b) || t; const m = box(w + t, 0.03, dd + t, mat.halo, (a + c) / 2, y, (b + d) / 2, HALO); m.castShadow = false;
  });
  rod([-1.6, L1 + 0.1, -2.0], [-1.6, YC + 2.9, -2.0], 0.05, mat.steelD, 10, HALO); rod([1.6, L1 + 0.1, -2.0], [1.6, YC + 2.9, -2.0], 0.05, mat.steelD, 10, HALO);
  const pl = add(new THREE.PlaneGeometry(3.6, 0.72), M({ map: texLabel('FILTRO ESPELHO', '#FFC000', '#00335A'), roughness: .5, emissive: '#3a2a00', transparent: true }), 0, YC + 2.95, -1.98, HALO, false);
  box(3.7, 0.8, 0.06, M({ color: '#00335A', metalness: .3, roughness: .45, transparent: true }), 0, YC + 2.95, -2.03, HALO);
  anchors.sign = [0, YC + 3.35, -2.0];
})();

// sensor de umidade (futuro) sobre a correia — holográfico
export const MOIST = new THREE.Group(); scene.add(MOIST);
export const MOIST_X = 5.9;
(function () {
  const x = MOIST_X, hm = mat.holo;
  [-0.85, 0.85].forEach(dz => add(new THREE.BoxGeometry(0.09, 1.55, 0.09), hm, x, BELT_Y + 0.78, BZ + dz, MOIST, false));
  add(new THREE.BoxGeometry(0.09, 0.09, 1.8), hm, x, BELT_Y + 1.55, BZ, MOIST, false);
  add(new THREE.BoxGeometry(0.42, 0.34, 0.42), hm, x, BELT_Y + 1.33, BZ, MOIST, false);
  add(new THREE.CylinderGeometry(0.12, 0.15, 0.16, 20), hm, x, BELT_Y + 1.1, BZ, MOIST, false);
  const beam = add(new THREE.ConeGeometry(0.42, 0.95, 24, 1, true), M({ color: '#7fe6ff', emissive: '#28c8f0', emissiveIntensity: .6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }), x, BELT_Y + 0.56, BZ, MOIST, false);
  MOIST.userData.beam = beam;
  const eg = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.46, 0.38, 0.46)); const ln = new THREE.LineSegments(eg, new THREE.LineDashedMaterial({ color: '#0aa5d6', dashSize: 0.05, gapSize: 0.035, transparent: true, opacity: 0 }));
  ln.computeLineDistances(); ln.position.set(x, BELT_Y + 1.33, BZ); MOIST.add(ln); MOIST.userData.line = ln;
  anchors.moist = [x, BELT_Y + 1.5, BZ + 0.25];
})();

/* ---------- demais filtros (replicação) ---------- */
export const OTHERS = [
  buildFilter(-8, { plate: 'FILTRO 8', fadeable: true }),
  buildFilter(8, { plate: 'FILTRO 10', fadeable: true }),
  buildFilter(-16, { fadeable: true }),
  buildFilter(16, { fadeable: true }),
];
OTHERS.forEach(o => {
  o.fadeMats = []; o.g.traverse(m => { if (m.isMesh) { if (!o.fadeMats.includes(m.material)) { m.material = m.material.clone ? m.material : m.material; } } });
  const set = new Set(); o.g.traverse(m => { if (m.isMesh && !Array.isArray(m.material)) { if (!set.has(m.material)) { m.material = m.material.clone(); set.add(m.material); } } });
  o.fadeMats = [...set]; o.g.visible = false; o.cloth = 0.35;
});
anchors.f8 = [-8, YC + 1.7, 0]; anchors.f10 = [8, YC + 1.7, 0];
anchors.o2 = [-16, YC + 1.7, 0]; anchors.o3 = [16, YC + 1.7, 0];

/* ---------- prédio: parede do fundo, laterais e cobertura (corte frontal aberto) ---------- */
export const ROOF = 13.2;
{
  const texClad = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#d3dbe1'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 16) { g.fillStyle = 'rgba(70,90,105,.16)'; g.fillRect(i, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i + 4, 0, 2, h); } }, [24, 4]);
  const clad = M({ color: '#ffffff', map: texClad, roughness: .8, metalness: .1 });
  const WZ = -4.7, H0 = LB, H1 = ROOF;
  const wb = box(48.6, H1 - H0, 0.12, clad, 0, (H0 + H1) / 2, WZ); wb.castShadow = false;
  [-24.3, 24.3].forEach(x => { const w = box(0.12, H1 - H0, 11.9, clad, x, (H0 + H1) / 2, WZ + 5.95); w.castShadow = false; });
  // faixa de janelas no andar dos filtros
  const glass = M({ color: '#bfe0f2', emissive: '#9fd0ee', emissiveIntensity: .35, roughness: .15, metalness: .2 });
  for (let x = -21; x <= 21; x += 6) { const g = box(4.6, 1.3, 0.05, glass, x, L1 + 6.9, WZ + 0.08); g.castShadow = false; }
  // cobertura: treliças + telhado (não projeta sombra para manter a luz do sol)
  const rf = box(48.6, 0.16, 12.2, M({ color: '#b9c4cc', roughness: .7, metalness: .3 }), 0, H1 + 0.4, WZ + 6.0); rf.castShadow = false;
  for (let x = -24; x <= 24; x += 6) {
    const a = rod([x, H1 - 0.6, WZ], [x, H1 - 0.6, 7.2], 0.07, mat.struct, 8), b2 = rod([x, H1 + 0.3, WZ], [x, H1 + 0.3, 7.2], 0.07, mat.struct, 8);
    a.castShadow = b2.castShadow = false;
    for (let z = WZ; z < 7.2; z += 1.48) { const d = rod([x, H1 - 0.6, z], [x, H1 + 0.3, z + 0.74], 0.04, mat.struct, 6); const e = rod([x, H1 + 0.3, z + 0.74], [x, H1 - 0.6, Math.min(7.2, z + 1.48)], 0.04, mat.struct, 6); d.castShadow = e.castShadow = false; }
    { const c = box(0.36, H1 - L1, 0.36, mat.struct, x, (L1 + H1) / 2, -4.0); c.castShadow = false; }
  }
  anchors.roof = [0, H1, 0];
}
// correias dos demais filtros (cada filtro descarrega na sua correia)
export const OBELT = OCX.map(cx => ({ x0: cx - 0.8, x1: cx + 6.6 }));
OBELT.forEach(({ x0, x1 }) => {
  const L = x1 - x0, cx = (x0 + x1) / 2;
  box(L, 0.07, 1.0, mat.belt, cx, BELT_Y, BZ);
  [-0.58, 0.58].forEach(dz => box(L, 0.26, 0.08, mat.beltFrame, cx, BELT_Y - 0.12, BZ + dz));
  for (let x = x0 + 0.6; x < x1; x += 2.4) [-0.58, 0.58].forEach(dz => box(0.1, BELT_Y - 0.25, 0.1, mat.beltFrame, x, (BELT_Y - 0.25) / 2, BZ + dz));
  [x0, x1].forEach(x => rod([x, BELT_Y - 0.05, BZ - 0.55], [x, BELT_Y - 0.05, BZ + 0.55], 0.19, mat.steelD, 20));
});
anchors.lvF = [-15.4, L1 + 0.15, 3.6]; anchors.lvC = [-15.4, 0.05, 6.4]; anchors.lvB = [-15.4, LB + 0.05, 5.6];

/* ---------- partículas: torta caindo dos discos e torta na correia ---------- */
const cakeGeo = new THREE.DodecahedronGeometry(0.07, 0);
export const FALL = new THREE.InstancedMesh(cakeGeo, mat.cake, 360); FALL.castShadow = true; scene.add(FALL);
export const BELTCAKE = new THREE.InstancedMesh(cakeGeo, mat.cake, 2400); BELTCAKE.castShadow = true; BELTCAKE.receiveShadow = true; scene.add(BELTCAKE);
export const OCAKE = new THREE.InstancedMesh(cakeGeo, mat.cake, 4 * 1400); OCAKE.castShadow = true; OCAKE.receiveShadow = true; scene.add(OCAKE);

/* ---------- projeção para o HUD ---------- */
export function proj(p) { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh]; }
export { THREE };
