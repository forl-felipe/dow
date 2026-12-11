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
scene.fog = new THREE.Fog('#E6ECF1', 38, 95);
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
export const L1 = 4.0, BELT_Y = 1.25, BZ = 0.0;
export const anchors = {};
const ground = add(new THREE.PlaneGeometry(240, 240), mat.concrete, 0, 0, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;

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
export const BELT = { x0: -3.4, x1: 11.5 };
(function () {
  const { x0, x1 } = BELT, L = x1 - x0, cx = (x0 + x1) / 2;
  box(L, 0.07, 1.0, mat.belt, cx, BELT_Y, BZ);
  [-0.58, 0.58].forEach(dz => box(L, 0.26, 0.08, mat.beltFrame, cx, BELT_Y - 0.12, BZ + dz));
  for (let x = x0 + 0.6; x < x1; x += 2.4) [-0.58, 0.58].forEach(dz => box(0.1, BELT_Y - 0.25, 0.1, mat.beltFrame, x, (BELT_Y - 0.25) / 2, BZ + dz));
  for (let x = x0 + 0.3; x < x1; x += 0.8) rod([x, BELT_Y - 0.09, BZ - 0.55], [x, BELT_Y - 0.09, BZ + 0.55], 0.055, mat.steel, 10);
  [x0, x1].forEach(x => rod([x, BELT_Y - 0.05, BZ - 0.55], [x, BELT_Y - 0.05, BZ + 0.55], 0.19, mat.steelD, 20));
  // guias laterais (saias) na zona de carregamento
  [-0.47, 0.47].forEach(dz => box(3.2, 0.32, 0.04, mat.steelD, -0.2, BELT_Y + 0.2, BZ + dz));
})();
// balança integradora: quadro amarelo com células de carga + rolos pesadores + indicador
export const SCALE_X = 4.8;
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

// alimentação de polpa (fundo) + linha de diluição (roxa)
export const FEED = [[2.0, YC + 2.5, -4.6], [2.0, YC + 2.5, -1.35], [2.0, YC - 0.1, -1.35]];
pipe(FEED, 0.13, mat.pulpP);
export const DILP = [[6.6, YC + 2.5, -2.9], [2.14, YC + 2.5, -2.9]];
pipe(DILP, 0.07, mat.dil, false);
box(0.22, 0.22, 0.22, mat.dil, 4.2, YC + 2.5, -2.9); rod([4.2, YC + 2.62, -2.9], [4.2, YC + 2.86, -2.9], 0.02, mat.steelD); add(new THREE.TorusGeometry(0.13, 0.02, 8, 20), mat.yellow, 4.2, YC + 2.88, -2.9).rotation.x = Math.PI / 2;
anchors.feed = [2.0, YC + 2.5, -2.2];
anchors.dil = [4.2, YC + 2.5, -2.9];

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
export const MOIST_X = 7.6;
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

/* ---------- partículas: torta caindo dos discos e torta na correia ---------- */
const cakeGeo = new THREE.DodecahedronGeometry(0.07, 0);
export const FALL = new THREE.InstancedMesh(cakeGeo, mat.cake, 360); FALL.castShadow = true; scene.add(FALL);
export const BELTCAKE = new THREE.InstancedMesh(cakeGeo, mat.cake, 3200); BELTCAKE.castShadow = true; BELTCAKE.receiveShadow = true; scene.add(BELTCAKE);

/* ---------- projeção para o HUD ---------- */
export function proj(p) { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh]; }
export { THREE };
