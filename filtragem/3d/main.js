import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   Área de Filtragem — modelo 3D (unidades em metros)
   X: comprimento do prédio (esq → dir) | Y: altura | Z: frente (+) / fundo (−)
   ============================================================ */
const W = 1920, Hh = 1080;
const ANIM = new URLSearchParams(location.search).has('anim');
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(ANIM ? 1 : Math.min(2, window.devicePixelRatio || 1));
renderer.setSize(W, Hh, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#E6ECF1');
scene.fog = new THREE.Fog('#E6ECF1', 70, 140);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;

const camera = new THREE.PerspectiveCamera(30, W / Hh, 0.5, 400);
camera.position.set(-1.2, 12.2, 50);
camera.lookAt(3.4, 8.1, 0);

// luzes
scene.add(new THREE.HemisphereLight('#ffffff', '#9aa6ae', 0.38));
const sun = new THREE.DirectionalLight('#fff6e8', 3.8);
sun.position.set(-30, 30, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(ANIM ? 3072 : 4096, ANIM ? 3072 : 4096);
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 140 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.camera.updateProjectionMatrix();
scene.add(sun);

/* ---------- utilitários ---------- */
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function canvasTex(w, h, draw, rep) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
const M = (o) => new THREE.MeshStandardMaterial(o);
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
function beam(a, b, w, h, mat, p = ROOT) { // viga retangular entre dois pontos
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const m = add(new THREE.BoxGeometry(w, h, L), mat, 0, 0, 0, p);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.lookAt(B); return m;
}
function pipe(pts, r, mat, flanges = true) {
  for (let i = 0; i < pts.length - 1; i++) rod(pts[i], pts[i + 1], r, mat, 20);
  for (let i = 1; i < pts.length - 1; i++) add(new THREE.SphereGeometry(r * 1.02, 20, 14), mat, ...pts[i]);
  if (flanges) for (let i = 0; i < pts.length - 1; i++) {
    const A = new THREE.Vector3(...pts[i]), B = new THREE.Vector3(...pts[i + 1]); if (A.distanceTo(B) < 1.6) continue;
    const mid = A.clone().lerp(B, 0.5), d = B.clone().sub(A).normalize();
    const f = add(new THREE.CylinderGeometry(r * 1.45, r * 1.45, 0.07, 20), mat, 0, 0, 0);
    f.position.copy(mid); f.quaternion.setFromUnitVectors(UP, d);
  }
}

/* ---------- texturas ---------- */
const texGrate = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#7e8c96'; g.fillRect(0, 0, w, h); g.fillStyle = '#b7c2ca';
  for (let i = 0; i < 64; i += 8) { g.fillRect(i, 0, 3, h); } for (let j = 0; j < 64; j += 16) g.fillRect(0, j, w, 2);
}, [90, 26]);
const texConcrete = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#cfd6db'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? 255 : 90},${rnd(i) > .5 ? 255 : 100},${rnd(i) > .5 ? 255 : 110},${0.05 * rnd(i + 3)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); }
  g.strokeStyle = 'rgba(90,100,110,.18)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
}, [24, 24]);
const texLouver = canvasTex(128, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2a8f57'); gr.addColorStop(.5, '#3bb071'); gr.addColorStop(1, '#2a8f57');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(10,60,30,.55)'; g.fillRect(0, y + 10, w, 5); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(0, y, w, 2); }
  g.fillStyle = 'rgba(10,60,30,.5)'; [0, 63, 126].forEach(x => g.fillRect(x, 0, 4, h));
}, [2, 3]);
const texDisc = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5d473b'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4000; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? 140 : 40},${rnd(i) > .5 ? 105 : 30},${rnd(i) > .5 ? 85 : 25},.35)`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); }
  g.strokeStyle = 'rgba(25,18,14,.75)'; g.lineWidth = 3;
  for (let a = 0; a < 20; a++) { const t = a / 20 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(t) * 30, 128 + Math.sin(t) * 30); g.lineTo(128 + Math.cos(t) * 126, 128 + Math.sin(t) * 126); g.stroke(); }
  g.beginPath(); g.arc(128, 128, 30, 0, 7); g.fillStyle = '#7b8a95'; g.fill();
});
function texLabel(text, bg = '#00335A', fg = '#ffffff') {
  return canvasTex(1024, 256, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let fs = 132; do { g.font = `800 ${fs}px Inter, Arial`; fs -= 4; } while (g.measureText(text).width > w * 0.9); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + 4); });
}

/* ---------- materiais ---------- */
const mat = {
  steel: M({ color: '#a7b4bd', metalness: .55, roughness: .42 }),
  steelD: M({ color: '#66747f', metalness: .55, roughness: .5 }),
  struct: M({ color: '#8496a3', metalness: .45, roughness: .5 }),
  grate: M({ color: '#ffffff', map: texGrate, metalness: .4, roughness: .65 }),
  concrete: M({ color: '#ffffff', map: texConcrete, roughness: .95 }),
  yellow: M({ color: '#F2B705', metalness: .2, roughness: .45 }),
  motor: M({ color: '#1C62A0', metalness: .35, roughness: .38 }),
  navy: M({ color: '#00335A', metalness: .3, roughness: .45 }),
  tank: M({ color: '#bcc7cf', metalness: .5, roughness: .32, side: THREE.DoubleSide }),
  pulp: M({ color: '#5a4338', roughness: .35, metalness: .05 }),
  cake: M({ color: '#5e463a', roughness: .95 }),
  disc: M({ color: '#ffffff', map: texDisc, roughness: .9 }),
  discSide: M({ color: '#3b2d26', roughness: .9 }),
  towerG: M({ color: '#ffffff', map: texLouver, roughness: .55 }),
  towerD: M({ color: '#1d6e42', roughness: .5 }),
  belt: M({ color: '#262d33', roughness: .85 }),
  beltFrame: M({ color: '#1A5E99', metalness: .35, roughness: .45 }),
  screen: M({ color: '#0E1E2A', emissive: '#103018', roughness: .3 }),
  hot: M({ color: '#D42A2F', metalness: .25, roughness: .35 }),
  cold: M({ color: '#1F78C8', metalness: .25, roughness: .35 }),
  dil: M({ color: '#8B4FC9', metalness: .25, roughness: .35 }),
  pulpP: M({ color: '#8A6B58', metalness: .2, roughness: .45 }),
  vac: M({ color: '#7A8A96', metalness: .45, roughness: .4 }),
  spray: M({ color: '#9ad8f7', transparent: true, opacity: .32, depthWrite: false, roughness: .2, side: THREE.DoubleSide }),
  drop: M({ color: '#3aa6e0', emissive: '#0c4a70', roughness: .2 }),
  steam: M({ color: '#ffffff', transparent: true, opacity: .45, depthWrite: false, roughness: 1 }),
};

/* ============================================================
   Geometria geral
   ============================================================ */
const L1 = 5.0, L2 = 10.0;               // 1º andar e cobertura
const COLX = [-12, -4, 4, 12], ZF = 3.5, ZB = -3.5;
const FX = [-8, 0, 8], FZ = 0.3;         // filtros
const BELT_Y = 1.25;
const TOWER = { x: -8, z: -1.5 };
const anchors = {};                      // pontos 3D para os rótulos
const A = { discs: [], steam: [] };       // partes animadas
const gToday = new THREE.Group(), gProp = new THREE.Group(); scene.add(gToday, gProp);

// piso externo
const ground = add(new THREE.PlaneGeometry(220, 220), mat.concrete, 0, 0, 0); ground.rotation.x = -Math.PI / 2; ground.castShadow = false;
// base de concreto do prédio
box(26.4, 0.25, 8.6, M({ color: '#c3cbd1', roughness: .9 }), 0, 0.12, 0);

/* ---------- estrutura metálica ---------- */
function hcol(x, z, h) { // pilar em perfil H
  box(0.42, h, 0.06, mat.struct, x, h / 2, z - 0.18); box(0.42, h, 0.06, mat.struct, x, h / 2, z + 0.18); box(0.06, h, 0.36, mat.struct, x, h / 2, z);
  box(0.7, 0.06, 0.7, mat.steelD, x, 0.27, z);
}
COLX.forEach(x => [ZF, ZB, 0].forEach(z => { if (z === 0 && (x === -4 || x === 4)) return; hcol(x, z, L2 + 0.05); }));
[L1, L2].forEach(y => {
  [ZF, ZB].forEach(z => box(24.4, 0.5, 0.26, mat.struct, 0, y - 0.25, z));
  COLX.forEach(x => box(0.26, 0.5, 7.2, mat.struct, x, y - 0.25, 0));
  // piso em grade
  const fl = box(24.6, 0.1, 7.4, mat.grate, 0, y + 0.05, 0);
  box(24.7, 0.16, 0.1, mat.yellow, 0, y + 0.08, ZF + 0.72); // rodapé frontal
});
// contraventamentos (fundo e laterais)
[[-12, -4], [4, 12]].forEach(([a, b]) => { beam([a, 0.4, ZB], [b, L1 - 0.5, ZB], 0.14, 0.14, mat.struct); beam([b, 0.4, ZB], [a, L1 - 0.5, ZB], 0.14, 0.14, mat.struct); });
[[-4, 4]].forEach(([a, b]) => { beam([a, L1 + 0.2, ZB], [b, L2 - 0.5, ZB], 0.14, 0.14, mat.struct); beam([b, L1 + 0.2, ZB], [a, L2 - 0.5, ZB], 0.14, 0.14, mat.struct); });
[12].forEach(x => { beam([x, 0.4, ZB], [x, L1 - 0.5, ZF], 0.14, 0.14, mat.struct); beam([x, L1 + .2, ZB], [x, L2 - 0.5, ZF], 0.14, 0.14, mat.struct); });

// guarda-corpos
function railing(pts, y) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 1.5));
    for (let k = 0; k <= n; k++) { const u = k / n; rod([ax + (bx - ax) * u, y, az + (bz - az) * u], [ax + (bx - ax) * u, y + 1.1, az + (bz - az) * u], 0.035, mat.yellow, 8); }
    rod([ax, y + 1.1, az], [bx, y + 1.1, bz], 0.04, mat.yellow, 10); rod([ax, y + 0.55, az], [bx, y + 0.55, bz], 0.03, mat.yellow, 8);
  }
}
railing([[-11.0, ZF + 0.7], [12.3, ZF + 0.7], [12.3, ZB - 0.7], [-12.3, ZB - 0.7]], L1 + 0.1);
railing([[-11.0, ZF + 0.7], [12.3, ZF + 0.7], [12.3, ZB - 0.7], [-12.3, ZB - 0.7]], L2 + 0.1);

/* ---------- escadas (lateral esquerda, em dois lances por andar) ---------- */
function stair(x, y0, z0, y1, z1, w = 1.1) {
  const n = Math.round((y1 - y0) / 0.2);
  for (let i = 0; i < n; i++) { const u = (i + .5) / n; box(w, 0.05, 0.3, mat.grate, x, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u); }
  [-w / 2, w / 2].forEach(dx => {
    beam([x + dx, y0, z0], [x + dx, y1, z1], 0.06, 0.28, mat.struct);
    rod([x + dx, y0 + 1.0, z0], [x + dx, y1 + 1.0, z1], 0.035, mat.yellow, 8);
    for (let k = 0; k <= 4; k++) { const u = k / 4; rod([x + dx, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u], [x + dx, y0 + (y1 - y0) * u + 1.0, z0 + (z1 - z0) * u], 0.03, mat.yellow, 8); }
  });
}
function landing(x, y, z, w, d) { box(w, 0.1, d, mat.grate, x, y, z); [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([dx, dz]) => box(0.12, y, 0.12, mat.struct, x + dx, y / 2, z + dz)); }
const SX1 = -13.0, SX2 = -14.25;
stair(SX1, 0.25, 3.6, 2.5, 0.0); landing(-13.62, 2.5, -0.55, 2.5, 1.1);
stair(SX2, 2.5, 0.0, L1, -3.3); landing(-13.0, L1, -3.75, 1.4, 1.3);
stair(SX1, L1, -3.3, 7.5, 0.0); landing(-13.62, 7.5, 0.55, 2.5, 1.1);
stair(SX2, 7.5, 0.0, L2, 3.3); landing(-13.0, L2, 3.75, 1.4, 1.3);

/* ---------- correia transportadora (térreo) ---------- */
(function () {
  const x0 = -14.6, x1 = 16.5, L = x1 - x0, cx = (x0 + x1) / 2;
  box(L, 0.07, 1.0, mat.belt, cx, BELT_Y, FZ);
  [-0.58, 0.58].forEach(dz => box(L, 0.28, 0.08, mat.beltFrame, cx, BELT_Y - 0.12, FZ + dz));
  for (let x = x0 + 0.5; x < x1; x += 2.6) [-0.58, 0.58].forEach(dz => box(0.1, BELT_Y - 0.25, 0.1, mat.beltFrame, x, (BELT_Y - 0.25) / 2 + 0.25, FZ + dz));
  for (let x = x0 + 0.3; x < x1; x += 0.9) { const r = rod([x, BELT_Y - 0.1, FZ - 0.55], [x, BELT_Y - 0.1, FZ + 0.55], 0.06, mat.steel, 10); }
  [x0, x1].forEach(x => rod([x, BELT_Y - 0.06, FZ - 0.55], [x, BELT_Y - 0.06, FZ + 0.55], 0.2, mat.steelD, 20));
  // material filtrado sobre a correia (aumenta a cada filtro)
  const geo = new THREE.DodecahedronGeometry(0.075, 0), inst = new THREE.InstancedMesh(geo, mat.cake, 5200); inst.castShadow = true; inst.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(); let n = 0;
  FX.forEach((fx, i) => { for (let x = fx - 0.3; x < x1 - 0.2; x += 0.055) for (let k = 0; k < 3; k++) { if (n >= 5200) break; const id = n * 7.31;
    p.set(x + rnd(id) * .05, BELT_Y + 0.06 + i * 0.035 + rnd(id + 1) * 0.06, FZ + (rnd(id + 2) - .5) * 0.62 * (1 - 0.25 * rnd(id + 5)));
    q.setFromEuler(new THREE.Euler(rnd(id + 3) * 6, rnd(id + 4) * 6, 0)); s.setScalar(0.7 + rnd(id + 6) * 0.6); m4.compose(p, q, s); inst.setMatrixAt(n++, m4); } });
  inst.count = n; scene.add(inst);
  A.belt = { inst, x0: FX[0] - 0.3, x1: x1 - 0.2, n };
  anchors.belt = [12.5, BELT_Y + 0.1, FZ + 0.5];
})();

/* ---------- filtros a disco (1º andar) ---------- */
function filtro(cx, i) {
  const g = new THREE.Group(); g.position.set(cx, 0, FZ); scene.add(g);
  const yc = L1 + 1.95, R = 1.55, len = 4.9;
  // tanque (bacia semicilíndrica)
  const tg = new THREE.CylinderGeometry(R, R, len, 48, 1, true, Math.PI, Math.PI); tg.rotateZ(Math.PI / 2);
  add(tg, mat.tank, 0, yc, 0, g);
  [-len / 2, len / 2].forEach(x => { const cg = new THREE.CircleGeometry(R, 40, Math.PI, Math.PI); cg.rotateY(Math.PI / 2); add(cg, mat.tank, x, yc, 0, g); });
  [-R, R].forEach(z => box(len + 0.1, 0.12, 0.12, mat.steelD, 0, yc, z, g));
  box(len, 0.02, 2 * R - 0.1, mat.pulp, 0, yc - 0.25, 0, g);  // nível de polpa
  // pés
  [-1.6, 1.6].forEach(x => box(0.3, yc - R - L1 + 0.4, 2.2, mat.steelD, x, L1 + (yc - R - L1 + 0.4) / 2, 0, g));
  // eixo + discos
  rod([-len / 2 - 0.3, yc, 0], [len / 2 + 0.3, yc, 0], 0.13, mat.steel, 16, g);
  const dg = new THREE.CylinderGeometry(1.36, 1.36, 0.13, 56); dg.rotateZ(Math.PI / 2);
  const dgr = new THREE.Group(); dgr.position.set(0, yc + 0.05, 0); g.add(dgr); A.discs.push(dgr);
  for (let k = 0; k < 11; k++) { const x = -1.95 + k * 0.39; add(dg, [mat.discSide, mat.disc, mat.disc], x, 0, 0, dgr); }
  // acionamento
  box(0.55, 0.9, 0.9, mat.steelD, -len / 2 - 0.55, yc - 0.1, 0, g);
  const mo = add(new THREE.CylinderGeometry(0.33, 0.33, 0.9, 24), mat.motor, -len / 2 - 0.55, yc - 0.15, 0.95, g); mo.rotation.x = Math.PI / 2;
  for (let k = 0; k < 6; k++) { const f = add(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 24), mat.motor, -len / 2 - 0.55, yc - 0.15, 0.62 + k * 0.12, g); f.rotation.x = Math.PI / 2; }
  // cabeçote de válvula (vácuo)
  const vh = add(new THREE.CylinderGeometry(0.48, 0.48, 0.5, 32), mat.steel, len / 2 + 0.45, yc, 0, g); vh.rotation.z = Math.PI / 2;
  const vf = add(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 32), mat.steelD, len / 2 + 0.22, yc, 0, g); vf.rotation.z = Math.PI / 2;
  // tremonha de descarga + chute até a correia
  const hg = new THREE.CylinderGeometry(1.25, 0.45, 0.9, 4, 1, true); hg.rotateY(Math.PI / 4);
  add(hg, mat.tank, 0, L1 - 0.1, 0, g);
  box(0.62, L1 - 0.55 - (BELT_Y + 0.75), 0.62, mat.steel, 0, (L1 - 0.55 + BELT_Y + 0.75) / 2, 0, g);
  box(0.8, 0.12, 0.8, mat.steelD, 0, BELT_Y + 0.75, 0, g);
  // placa de identificação no tanque
  const pl = add(new THREE.PlaneGeometry(2.0, 0.5), M({ map: texLabel(`FILTRO ${8 + i}`), roughness: .5 }), 0, yc - 0.75, R + 0.01, g, false);
  anchors['f' + i] = [cx, yc - 0.75, FZ + R];
  anchors['spray' + i] = [cx + 1.6, yc + 1.5, FZ];
}
FX.forEach(filtro);

/* ---------- caixa de alimentação ÚNICA (cobertura) — alimenta os 3 filtros ---------- */
const BOX = { x: 1.6, w: 7.0, h: 2.6, d: 3.0, z: 1.0, leg: 1.3 };
(function () {
  const { x, z } = BOX, yb = L2 + BOX.leg;
  [-3.3, 0, 3.3].forEach(dx => [-1.35, 1.35].forEach(dz => box(0.18, BOX.leg + 0.1, 0.18, mat.struct, x + dx, L2 + BOX.leg / 2, z + dz)));
  box(BOX.w, BOX.h, BOX.d, mat.tank, x, yb + BOX.h / 2, z);
  box(BOX.w + 0.16, 0.14, BOX.d + 0.16, mat.steelD, x, yb + BOX.h, z);
  box(BOX.w + 0.1, 0.12, BOX.d + 0.1, mat.steelD, x, yb + 0.06, z);
  for (let k = -3; k <= 3; k++) if (k) box(0.07, BOX.h - 0.2, 0.05, mat.steelD, x + k * 1.0, yb + BOX.h / 2, z + BOX.d / 2 + 0.03);
  const cg = new THREE.CylinderGeometry(0.75, 0.2, 0.7, 24); add(cg, mat.tank, x, yb - 0.35, z);   // bocal de saída
  add(new THREE.PlaneGeometry(4.6, 0.62), M({ map: texLabel('CAIXA DE ALIMENTAÇÃO'), roughness: .5 }), x, yb + BOX.h - 0.62, z + BOX.d / 2 + 0.07, scene, false);
  anchors.box = [x + 3.3, yb + BOX.h + 0.1, z];
  // polpa: caixa → barrilete de polpa → tanques dos 3 filtros
  const PY = L2 - 0.88, PZ = 1.0; A.PY = PY; A.PZ = PZ; A.yb = yb;
  rod([x, yb - 0.7, z], [x, PY + 0.12, PZ], 0.15, M({ color: '#1d2226', roughness: .7, metalness: .05 }), 24);   // mangote de saída da caixa
  [yb - 0.75, PY + 0.15].forEach(y => rod([x, y - 0.04, z], [x, y + 0.04, z], 0.19, mat.steelD, 24));
  anchors.boxHose = [x, L2 - 0.3, z + 0.15];
  pipe([[FX[0] + 2.15, PY, PZ], [FX[2] + 2.15, PY, PZ]], 0.12, mat.pulpP);
  FX.forEach(cx => { pipe([[cx + 2.15, PY, PZ], [cx + 2.15, L1 + 2.0, PZ]], 0.1, mat.pulpP, false);
    box(0.3, 0.24, 0.3, mat.pulpP, cx + 2.15, L1 + 3.35, PZ); rod([cx + 2.15, L1 + 3.47, PZ], [cx + 2.15, L1 + 3.75, PZ], 0.03, mat.steelD); rod([cx + 1.92, L1 + 3.75, PZ], [cx + 2.38, L1 + 3.75, PZ], 0.045, mat.steelD); });
  anchors.pulpH = [FX[2] + 2.15, PY - 0.6, PZ];
  // entrada de polpa na caixa (lado direito)
  pipe([[x + BOX.w / 2, yb + 1.9, z], [13.2, yb + 1.9, z], [13.2, yb + 1.9, -2.6]], 0.14, mat.pulpP);
  anchors.pulpIn = [9.5, yb + 1.9, z];
})();

/* ---------- torre de resfriamento (cobertura, ao fundo) ---------- */
(function () {
  const { x, z } = TOWER, y0 = L2 + 0.1;
  [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(([dx, dz]) => box(0.18, 0.5, 0.18, mat.struct, x + dx, y0 + 0.25, z + dz));
  box(3.5, 0.85, 3.5, mat.towerD, x, y0 + 0.5 + 0.42, z);                 // bacia de água fria
  const bg = new THREE.CylinderGeometry(1.95, 2.35, 4.6, 4, 1, false); bg.rotateY(Math.PI / 4);
  add(bg, [mat.towerG, mat.towerD, mat.towerD], x, y0 + 1.35 + 2.3, z);  // corpo com venezianas
  box(2.9, 0.22, 2.9, mat.towerD, x, y0 + 5.75, z);
  add(new THREE.CylinderGeometry(1.15, 1.25, 1.3, 40, 1, true), M({ color: '#2f9a5e', roughness: .5, side: THREE.DoubleSide }), x, y0 + 6.5, z);
  add(new THREE.CylinderGeometry(1.12, 1.12, 0.05, 40), M({ color: '#123b25', roughness: .8 }), x, y0 + 7.05, z);
  const fan = new THREE.Group(); fan.position.set(x, y0 + 7.1, z); scene.add(fan); A.fan = fan;
  for (let k = 0; k < 3; k++) { const b = box(2.1, 0.03, 0.22, mat.steelD, 0, 0, 0, fan); b.rotation.y = k * Math.PI / 3; }
  // vapor saindo do ventilador
  for (let k = 0; k < (ANIM ? 12 : 9); k++) { const m = add(new THREE.SphereGeometry(0.45 + rnd(k) * 0.5, 16, 12), ANIM ? mat.steam.clone() : mat.steam, x + (rnd(k + 1) - .5) * 1.4, y0 + 7.5 + k * 0.35, z + (rnd(k + 2) - .5) * 1.2, scene, false);
    A.steam.push({ m, x: x + (rnd(k + 1) - .5) * 1.4, z: z + (rnd(k + 2) - .5) * 1.2, y: y0 + 7.4, ph: k / 12, r: 0.45 + rnd(k) * 0.5 }); }
  anchors.tower = [x + 0.8, y0 + 6.9, z];
})();

/* ---------- bombas (térreo, frente) ---------- */
(function () {
  // bomba de vácuo
  const vx = -9.9, vz = 2.65;
  box(2.6, 0.18, 1.2, mat.steelD, vx, 0.34, vz);
  const mt = add(new THREE.CylinderGeometry(0.42, 0.42, 1.1, 28), mat.motor, vx - 0.75, 0.88, vz); mt.rotation.z = Math.PI / 2;
  for (let k = 0; k < 7; k++) { const f = add(new THREE.CylinderGeometry(0.46, 0.46, 0.03, 28), mat.motor, vx - 1.2 + k * 0.14, 0.88, vz); f.rotation.z = Math.PI / 2; }
  const pb = add(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 32), mat.steel, vx + 0.5, 1.03, vz); pb.rotation.z = Math.PI / 2;
  [-0.6, 0.6].forEach(d => { const f = add(new THREE.CylinderGeometry(0.7, 0.7, 0.08, 32), mat.steelD, vx + 0.5 + d, 1.03, vz); f.rotation.z = Math.PI / 2; });
  anchors.vacPump = [vx, 1.4, vz];
  // linha de vácuo: bomba → cabeçotes dos filtros
  const VY = L1 - 0.75, VZ = -1.35;
  pipe([[vx + 0.5, 1.6, vz], [vx + 0.5, VY, vz], [vx + 0.5, VY, VZ], [FX[2] + 2.9, VY, VZ]], 0.14, mat.vac);
  FX.forEach(cx => pipe([[cx + 2.9, VY, VZ], [cx + 2.9, VY, FZ], [cx + 2.9, L1 + 1.95, FZ]], 0.12, mat.vac, false));
  // bomba elétrica (centrífuga) — água quente
  const ex = -6.9, ez = 2.75;
  box(1.9, 0.16, 0.9, mat.steelD, ex, 0.33, ez);
  const m2 = add(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 24), mat.motor, ex - 0.45, 0.72, ez); m2.rotation.z = Math.PI / 2;
  for (let k = 0; k < 5; k++) { const f = add(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 24), mat.motor, ex - 0.75 + k * 0.14, 0.72, ez); f.rotation.z = Math.PI / 2; }
  const vo = add(new THREE.CylinderGeometry(0.4, 0.4, 0.32, 32), mat.hot, ex + 0.35, 0.75, ez); vo.rotation.x = Math.PI / 2;
  rod([ex + 0.75, 0.62, ez], [ex + 1.4, 0.62, ez], 0.12, mat.steelD);   // sucção
  anchors.hotPump = [ex, 1.15, ez];
  // água aquecida na bomba de vácuo (+10 a 15 °C) → sucção da bomba elétrica
  A.VH = [[vx + 1.15, 1.03, vz], [vx + 1.6, 1.03, vz], [vx + 1.6, 0.62, vz], [vx + 1.6, 0.62, 3.45], [ex + 1.7, 0.62, 3.45], [ex + 1.7, 0.62, ez], [ex + 1.4, 0.62, ez]];
  pipe(A.VH, 0.12, mat.hot, false);
  anchors.vh = [ex - 1.2, 0.62, 3.45];
  // água de reposição (complementação) antes da alimentação da bomba de vácuo
  ROOT = gToday;
  A.MK = [[-10.4, 0.35, 5.4], [-10.4, 1.95, 5.4], [-10.4, 1.95, 3.05]];
  pipe(A.MK, 0.09, M({ color: '#1FA7B8', metalness: .25, roughness: .35 }), false);
  box(0.24, 0.24, 0.24, M({ color: '#1FA7B8', metalness: .25, roughness: .35 }), -10.4, 1.95, 4.4);
  anchors.mk = [-10.4, 1.4, 5.4];
  ROOT = scene;
})();

/* ---------- circuito de água quente (vermelho) ---------- */
const RX = -4.0, RZ = 2.8, HY = L1 + 3.85, TY = 15.4;
// recalque principal: bomba elétrica → sobe → entra no topo da torre
pipe([[-6.55, 1.1, 2.75], [-6.55, L1 - 1.1, 2.75], [RX, L1 - 1.1, RZ], [RX, L2 + 0.45, RZ]], 0.15, mat.hot);
ROOT = gToday;   // HOJE: circuito fechado — retorno ao topo da torre
pipe([[RX, L2 + 0.45, RZ], [RX, TY, RZ], [TOWER.x, TY, RZ], [TOWER.x, TY, TOWER.z + 1.42]], 0.15, mat.hot);
add(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 24), mat.steelD, TOWER.x, TY, TOWER.z + 1.45).rotation.x = Math.PI / 2;
ROOT = gProp;    // PROPOSTA: caixa d'água → topo da torre; sobra → espessador
const MKM = M({ color: '#1FA7B8', metalness: .25, roughness: .35 });
{
  const cx = -17.4, cz = -2.4, r = 1.5, h = 3.6;
  add(new THREE.CylinderGeometry(r + 0.2, r + 0.2, 0.25, 40), M({ color: '#c3cbd1', roughness: .9 }), cx, 0.12, cz);
  add(new THREE.CylinderGeometry(r, r, h, 48), M({ color: '#d6dfe6', metalness: .45, roughness: .35 }), cx, 0.25 + h / 2, cz);
  add(new THREE.CylinderGeometry(r + 0.04, r + 0.04, 0.12, 48), mat.steelD, cx, 0.25 + h, cz);
  add(new THREE.ConeGeometry(r + 0.04, 0.5, 48), M({ color: '#c3ced6', metalness: .45, roughness: .35 }), cx, 0.25 + h + 0.31, cz);
  [1.0, 2.0, 3.0].forEach(y => add(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.05, 48), mat.steelD, cx, 0.25 + y, cz));
  const lb = add(new THREE.PlaneGeometry(2.1, 0.5), M({ map: texLabel("CAIXA D'ÁGUA"), roughness: .5 }), cx + r * 0.5 + 0.01, 2.5, cz + r * 0.866 + 0.01, ROOT, false); lb.rotation.y = Math.PI / 6;
  A.SUP = [[cx + r - 0.05, 0.9, cz], [-15.4, 0.9, cz], [-15.4, TY, cz], [-15.4, TY, TOWER.z], [TOWER.x - 1.45, TY, TOWER.z]];
  pipe(A.SUP, 0.13, MKM);
  box(0.3, 0.3, 0.3, MKM, -15.4, 2.2, cz);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24), mat.steelD, TOWER.x - 1.47, TY, TOWER.z).rotation.z = Math.PI / 2;
  anchors.cxAgua = [cx, 0.25 + h + 0.2, cz];
  anchors.supTop = [-12.5, TY, TOWER.z];
  anchors.supRiser = [-15.4, 7.5, cz];
}
A.ESP = [[RX, L1 - 1.1, RZ], [6.2, L1 - 1.1, RZ], [6.2, L1 - 1.1, 6.4], [6.2, 0.7, 6.4], [6.2, 0.7, 9.2]];
pipe(A.ESP, 0.13, mat.hot);
box(0.3, 0.3, 0.3, mat.hot, 2.0, L1 - 1.1, RZ); rod([2.0, L1 - 0.95, RZ], [2.0, L1 - 0.65, RZ], 0.025, mat.steelD); add(new THREE.TorusGeometry(0.16, 0.025, 8, 24), mat.yellow, 2.0, L1 - 0.63, RZ).rotation.x = Math.PI / 2;
{ const c = add(new THREE.ConeGeometry(0.3, 0.6, 24), mat.hot, 6.2, 0.7, 9.5); c.rotation.x = Math.PI / 2;
  box(0.1, 2.4, 0.1, mat.steelD, 7.9, 1.2, 8.6); box(2.6, 0.62, 0.08, mat.navy, 7.9, 2.5, 8.65);
  add(new THREE.PlaneGeometry(2.45, 0.5), M({ map: texLabel('↓ ESPESSADOR'), roughness: .5 }), 7.9, 2.5, 8.7, ROOT, false); }
anchors.esp = [6.2, 0.7, 8.4];
anchors.espTap = [6.0, L1 - 1.1, RZ];
ROOT = scene;
// ===== PROPOSTA: derivação → barrilete → sprays (aspersão) sobre os 3 filtros =====
ROOT = gProp;
pipe([[RX, HY, RZ], [RX, HY, FZ]], 0.1, mat.hot, false);
pipe([[FX[0] - 2.2, HY, FZ], [FX[2] + 1.95, HY, FZ]], 0.09, mat.hot);
box(0.3, 0.3, 0.3, mat.hot, RX, HY, 1.6); rod([RX, HY, 1.75], [RX, HY, 2.05], 0.025, mat.steelD); add(new THREE.TorusGeometry(0.16, 0.025, 8, 24), mat.yellow, RX, HY, 2.07);
A.sprays = [];
FX.forEach((cx, i) => {
  const sp = { cones: [], drops: [] }; A.sprays.push(sp);
  for (let k = 0; k < 9; k++) {
    const x = cx - 1.75 + k * 0.44;
    rod([x, HY, FZ], [x, HY - 0.3, FZ], 0.025, mat.hot, 8);
    add(new THREE.ConeGeometry(0.05, 0.1, 12), mat.steelD, x, HY - 0.34, FZ);
    [-0.45, 0, 0.45].forEach(dz => { const c = add(new THREE.ConeGeometry(0.34, 0.62, 20, 1, true), mat.spray, x, HY - 0.7, FZ + dz * 0.6, ROOT, false); c.rotation.x = dz * 0.6; sp.cones.push(c); });
    for (let d = 0; d < 26; d++) { const id = cx * 100 + k * 30 + d, t = rnd(id), a = rnd(id + 1) * 6.28, r = t * 0.42;
      const m = add(new THREE.SphereGeometry(0.022 + rnd(id + 2) * 0.02, 8, 6), mat.drop, x + Math.cos(a) * r * .7, HY - 0.4 - t * 0.66, FZ + Math.sin(a) * r, ROOT, false);
      sp.drops.push({ m, x, a, ph: t }); }
  }
  anchors['spray' + i] = [cx + 0.6, HY - 0.55, FZ + 0.25];
});
// instrumentos
const screenMat = () => M({ color: '#0E1E2A', emissive: '#18c25a', emissiveIntensity: .7, roughness: .3 });
function instFace(x, y, z, col, lab) {  // transmissor com visor voltado para a frente (+z)
  const h = add(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 28), col, x, y, z); h.rotation.x = Math.PI / 2;
  add(new THREE.CircleGeometry(0.12, 28), screenMat(), x, y, z + 0.085, ROOT, false);
  add(new THREE.PlaneGeometry(0.34, 0.13), M({ map: texLabel(lab, '#FFC000', '#00335A'), roughness: .5 }), x, y + 0.28, z - 0.08, ROOT, false);
  return [x, y, z + 0.08];
}
// Filtro 9 (filtro espelho): temperatura (TT) e densidade (DT) da polpa no tanque
A.g9 = new THREE.Group(); scene.add(A.g9); ROOT = A.g9;
{
  const cx = FX[1], yc = L1 + 1.95, R = 1.55, ty = yc - 0.32, tz = FZ + Math.sqrt(R * R - 0.32 * 0.32);
  rod([cx - 0.9, ty, tz - 0.05], [cx - 0.9, ty, tz + 0.2], 0.035, mat.steelD, 12);
  rod([cx + 0.9, ty, tz - 0.05], [cx + 0.9, ty, tz + 0.2], 0.035, mat.steelD, 12);
  anchors.tt9 = instFace(cx - 0.9, ty, tz + 0.28, M({ color: '#e9eef2', metalness: .3, roughness: .35 }), 'TT');
  anchors.dt9 = instFace(cx + 0.9, ty, tz + 0.28, M({ color: '#1C62A0', metalness: .3, roughness: .35 }), 'DT');
}
ROOT = scene;
anchors.hotRiser = [-6.55, 2.9, 2.75];
anchors.toTower = [TOWER.x + 1.6, TY, RZ];
anchors.header = [FX[0] + 1.1, HY, FZ];

/* ---------- água quente → mangote que sai debaixo da caixa (hoje e proposta) ---------- */
const DIL = [[RX, L2 + 0.45, RZ], [BOX.x, L2 + 0.45, RZ], [BOX.x, L2 + 0.45, BOX.z + 0.12]];
pipe(DIL, 0.065, mat.dil, false);
box(0.24, 0.24, 0.24, mat.dil, -2.6, L2 + 0.45, RZ);
anchors.dil = [BOX.x, L2 + 0.45, BOX.z + 0.12];
// PROPOSTA: medidor de vazão na linha de água quente do mangote da caixa
ROOT = gProp;
{
  const y = L2 + 0.45, z = RZ;
  rod([0.0, y, z], [0.6, y, z], 0.12, M({ color: '#1C62A0', metalness: .35, roughness: .38 }), 24);
  [0.0, 0.6].forEach(x => rod([x - 0.03, y, z], [x + 0.03, y, z], 0.16, mat.steelD, 24));
  rod([0.3, y + 0.1, z], [0.3, y + 0.34, z], 0.035, mat.steelD, 12);
  anchors.ftM = instFace(0.3, y + 0.48, z, M({ color: '#e9eef2', metalness: .3, roughness: .35 }), 'FT');
}
ROOT = scene;
gToday.visible = false;

/* ---------- balanças ---------- */
[-3.2, 3.2].forEach((x, i) => {
  box(1.2, 0.3, 1.36, mat.yellow, x, BELT_Y - 0.32, FZ);
  [-0.5, 0.5].forEach(dx => box(0.14, BELT_Y - 0.45, 0.14, mat.yellow, x + dx, (BELT_Y - 0.45) / 2 + 0.25, FZ + 0.62));
  box(0.1, 2.0, 0.1, mat.steelD, x + 0.9, 1.25, FZ + 1.25);
  box(0.62, 0.42, 0.14, mat.navy, x + 0.9, 2.3, FZ + 1.25);
  add(new THREE.PlaneGeometry(0.5, 0.28), M({ map: texLabel('t/h', '#0E1E2A', '#3DDC84'), emissive: '#0a2a14', roughness: .3 }), x + 0.9, 2.3, FZ + 1.33, scene, false);
  anchors['scale' + i] = [x, BELT_Y - 0.2, FZ + 0.7];
});

/* ---------- água fria (azul) — sai por baixo da torre → bomba de vácuo ---------- */
const COLD = [[TOWER.x + 0.9, L2 + 0.6, TOWER.z + 0.6], [TOWER.x + 0.9, L2 + 0.36, TOWER.z + 0.6], [TOWER.x + 0.9, L2 + 0.36, 3.05], [-11.4, L2 + 0.36, 3.05], [-11.4, 1.95, 3.05], [-9.2, 1.95, 3.05], [-9.2, 1.35, 3.05]];
pipe(COLD, 0.13, mat.cold);
box(0.3, 0.3, 0.3, mat.cold, -11.4, 3.2, 3.05);
anchors.coldOut = [-10.2, L2 + 0.36, 3.05];
anchors.cold = [-11.4, 3.6, 3.05];
// HOJE: over da linha de água fria — um ponto acima da alimentação da bomba de vácuo → caixa
ROOT = gToday;
{
  const oy = L1 + 1.45, bx = -10.15, bz = 2.85;
  pipe([[-11.4, oy, 3.05], [bx, oy, 3.05], [bx, L1 + 1.12, 3.05]], 0.1, mat.cold, false);
  box(0.26, 0.26, 0.26, mat.cold, -11.4, oy, 3.05);
  box(1.1, 0.95, 0.9, M({ color: '#c9d4dc', metalness: .4, roughness: .4 }), bx, L1 + 0.1 + 0.47, bz);
  box(1.16, 0.06, 0.96, mat.steelD, bx, L1 + 1.07, bz);
  add(new THREE.PlaneGeometry(1.0, 0.3), M({ map: texLabel('CAIXA'), roughness: .5 }), bx, L1 + 0.62, bz + 0.46, ROOT, false);
  anchors.over = [bx, L1 + 1.1, bz];
}
ROOT = scene;


/* ============================================================
   Render + rótulos 2D
   ============================================================ */

const ov = document.getElementById('ov'), NSs = 'http://www.w3.org/2000/svg';
function sel(tag, a, p) { const e = document.createElementNS(NSs, tag); for (const k in a) e.setAttribute(k, a[k]); (p || ov).appendChild(e); return e; }
function proj(p) { const v = new THREE.Vector3(...p).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * Hh]; }
const C = { azul: '#00335A', amarelo: '#FFC000', quente: '#D42A2F', fria: '#1F78C8', roxo: '#8B4FC9' };
function pill(anchor, dx, dy, text, bg, fg = '#fff', fs = 19) {
  const [ax, ay] = proj(anchor), g = sel('g', {});
  const t = sel('text', { 'font-size': fs, 'font-weight': 700, fill: fg }, g); t.textContent = text;
  const w = t.getComputedTextLength() + 36, h = 40, bx = ax + dx - (dx < 0 ? w : 0), by = ay + dy;
  const lx = dx < 0 ? bx + w : bx;
  g.insertBefore(sel('line', { x1: ax, y1: ay, x2: dx === 0 ? ax : lx, y2: by, stroke: bg, 'stroke-width': 2.5 }, g), t);
  g.insertBefore(sel('circle', { cx: ax, cy: ay, r: 6, fill: C.amarelo, stroke: bg, 'stroke-width': 2.5 }, g), t);
  const rx = dx === 0 ? ax - w / 2 : bx;
  g.insertBefore(sel('rect', { x: rx, y: by - h / 2, width: w, height: h, rx: h / 2, fill: bg, style: 'filter:drop-shadow(0 3px 4px rgba(0,38,67,.3))' }, g), t);
  t.setAttribute('x', rx + 18); t.setAttribute('y', by + 7);
}
function legend() {
  let x = 640; const y = 1046;
  sel('rect', { x: 600, y: 1018, width: 1300, height: 56, rx: 28, fill: '#FFFFFF', opacity: .9 });
  [['Água quente', C.quente], ['Água fria', C.fria], ['Mangote da caixa', C.roxo], ["Caixa d'água", '#1FA7B8'], ['Polpa', '#8A6B58'], ['Vácuo', '#7A8A96']].forEach(([t, c]) => {
    sel('line', { x1: x, y1: y, x2: x + 36, y2: y, stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round' });
    const tt = sel('text', { x: x + 48, y: y + 6, 'font-size': 18, 'font-weight': 600, fill: '#003B6C' }); tt.textContent = t; x += 48 + tt.getComputedTextLength() + 34;
  });
  sel('image', { href: '../logo-azul.svg', x: 1720, y: 1029, width: 150, height: 33 });
}
if (!ANIM) document.fonts.ready.then(() => {
  renderer.render(scene, camera);
  pill(anchors.tower, 60, -95, 'Torre de resfriamento', C.azul);
  pill(anchors.cxAgua, 30, -80, "Caixa d'água", '#1FA7B8');
  pill(anchors.supTop, 40, -70, "Água da caixa d'água → topo da torre", '#1FA7B8', '#fff', 17);
  pill(anchors.coldOut, -40, -60, 'Água fria sai por baixo da torre', C.fria);
  pill(anchors.dil, 170, 25, 'Água quente → mangote abaixo da caixa', C.roxo, '#fff', 17);
  pill(anchors.ftM, 380, -60, 'Medidor de vazão da água (mangote)', C.amarelo, C.azul, 17);
  pill(anchors.scale0, 30, 72, 'Balança (antes do Filtro 9)', C.amarelo, C.azul, 17);
  pill(anchors.scale1, 40, 50, 'Balança (após o Filtro 9)', C.amarelo, C.azul, 17);
  pill(anchors.belt, -60, -75, 'Correia (material filtrado)', C.azul, '#fff', 17);
  pill(anchors.cold, 30, -10, 'Água fria → bomba de vácuo', C.fria);
  pill(anchors.box, 200, -90, 'Caixa de alimentação única (Filtros 8, 9 e 10)', C.azul, '#fff', 18);
  pill(anchors.pulpIn, 60, -60, 'Entrada de polpa', '#8A6B58', '#fff', 17);
  pill(anchors.pulpH, 150, 0, 'Polpa → 3 filtros', '#8A6B58', '#fff', 17);
  pill(anchors.header, -80, 60, 'Água quente → sprays (aspersão) dos 3 filtros', C.quente, '#fff', 17);
  pill(anchors.hotRiser, 130, -10, 'Água aquecida (novo fluxo)', C.quente, '#fff', 17);
  pill(anchors.esp, -40, 70, 'Sobra → espessador (não volta à torre)', C.quente, '#fff', 17);
  pill(anchors.vacPump, -40, 40, 'Bomba de vácuo (+10 a 15 °C)', C.azul);
  pill(anchors.hotPump, -60, 120, 'Bomba elétrica (recalque)', C.azul);
  // detalhe ampliado do Filtro 9 (instrumentação)
  const IX = 1352, IY = 600, IW = 540, IH = 380;
  const cam2 = new THREE.PerspectiveCamera(30, IW / IH, 0.3, 200);
  cam2.position.set(-2.1, 8.3, 9.2); cam2.lookAt(-0.75, 7.25, 1.4); cam2.updateMatrixWorld();
  renderer.setScissorTest(true); renderer.setViewport(IX, Hh - IY - IH, IW, IH); renderer.setScissor(IX, Hh - IY - IH, IW, IH);
  renderer.render(scene, cam2);
  renderer.setScissorTest(false); renderer.setViewport(0, 0, W, Hh);
  const p2 = (p) => { const v = new THREE.Vector3(...p).project(cam2); return [IX + (v.x + 1) / 2 * IW, IY + (1 - v.y) / 2 * IH]; };
  const [fx9, fy9] = proj([1.2, L1 + 0.9, FZ + 1.2]);
  sel('line', { x1: fx9, y1: fy9, x2: IX, y2: IY + IH * 0.62, stroke: C.amarelo, 'stroke-width': 3, 'stroke-dasharray': '8 6' });
  sel('circle', { cx: fx9, cy: fy9, r: 7, fill: C.amarelo, stroke: C.azul, 'stroke-width': 2.5 });
  sel('rect', { x: IX - 2, y: IY - 2, width: IW + 4, height: IH + 4, rx: 10, fill: 'none', stroke: C.azul, 'stroke-width': 5, style: 'filter:drop-shadow(0 4px 8px rgba(0,38,67,.35))' });
  sel('rect', { x: IX, y: IY - 44, width: 380, height: 44, rx: 8, fill: C.azul });
  const tt = sel('text', { x: IX + 16, y: IY - 15, 'font-size': 19, 'font-weight': 700, fill: '#fff' }); tt.textContent = 'Detalhe – Filtro 9 (filtro espelho)';
  function tag2(p, dx, dy, text) {
    const [ax, ay] = p2(p), g = sel('g', {});
    const t = sel('text', { 'font-size': 15, 'font-weight': 700, fill: C.azul }, g); t.textContent = text;
    const w = t.getComputedTextLength() + 24, bx = dx < 0 ? ax + dx - w : ax + dx, by = ay + dy;
    g.insertBefore(sel('line', { x1: ax, y1: ay, x2: dx < 0 ? bx + w : bx, y2: by, stroke: C.azul, 'stroke-width': 2 }, g), t);
    g.insertBefore(sel('circle', { cx: ax, cy: ay, r: 5, fill: C.amarelo, stroke: C.azul, 'stroke-width': 2 }, g), t);
    g.insertBefore(sel('rect', { x: bx, y: by - 15, width: w, height: 30, rx: 15, fill: C.amarelo, stroke: C.azul, 'stroke-width': 1.5 }, g), t);
    t.setAttribute('x', bx + 12); t.setAttribute('y', by + 5);
  }
  tag2(anchors.spray1, -40, -90, 'Sprays de água quente (aspersão)');
  tag2(anchors.tt9, -30, 70, 'Medidor de temperatura da polpa');
  tag2(anchors.dt9, -20, 112, 'Medidor de densidade da polpa');
  legend();
  // selo PROPOSTA (canto superior direito)
  { const g = sel('g', {}); sel('rect', { x: 1090, y: 36, width: 794, height: 92, rx: 14, fill: '#00335A', style: 'filter:drop-shadow(0 4px 6px rgba(0,38,67,.3))' }, g);
    sel('rect', { x: 1112, y: 60, width: 158, height: 44, rx: 22, fill: C.amarelo }, g);
    const a = sel('text', { x: 1191, y: 90, 'font-size': 21, 'font-weight': 800, fill: C.azul, 'text-anchor': 'middle', 'letter-spacing': 2 }, g); a.textContent = 'PROPOSTA';
    const b = sel('text', { x: 1290, y: 76, 'font-size': 20, 'font-weight': 700, fill: '#fff' }, g); b.textContent = 'Circuito aberto: mangote da caixa + aspersão';
    const c = sel('text', { x: 1290, y: 106, 'font-size': 18, fill: '#CFE3F1' }, g); c.textContent = "Caixa d'água → torre → bomba de vácuo · sobra → espessador"; }
  window.__ready = true;
});

export { THREE, scene, camera, renderer, anchors, A, gToday, gProp, mat, FX, FZ, L1, L2, HY, RX, RZ, TY, TOWER, BOX, COLD, DIL, W, Hh, proj, sel, ov, C };
if (ANIM) import(new URLSearchParams(location.search).get('v') === 'espelho' ? './anim-espelho.js' : './anim.js');
