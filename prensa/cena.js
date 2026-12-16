import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   Filtro prensa MATEC — cena 3D
   X = eixo do filtro (cabeceira fixa −, cilindro +) | Y = altura | Z = frente (+, saídas de filtrado) / fundo (−)
   Unidades em metros (proporções ilustrativas)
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
scene.background = new THREE.Color('#dde6ec');
scene.fog = new THREE.Fog('#dde6ec', 60, 150);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

export const camera = new THREE.PerspectiveCamera(32, W / Hh, 0.05, 400);

scene.add(new THREE.HemisphereLight('#ffffff', '#7d8f9b', 0.6));
const sun = new THREE.DirectionalLight('#fff3e2', 3.0);
sun.castShadow = true;
sun.shadow.mapSize.set(HQ ? 4096 : 3072, HQ ? 4096 : 3072);
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03;
sun.position.set(-14, 30, 22); sun.target.position.set(1, 2, 1);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 });
scene.add(sun); scene.add(sun.target);
const fillL = new THREE.DirectionalLight('#dfeaff', 0.6); fillL.position.set(20, 10, 25); scene.add(fillL);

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
const cyl = (rt, rb, h, mat, x, y, z, p, s = 28) => add(new THREE.CylinderGeometry(rt, rb, h, s), mat, x, y, z, p);
const UP = new THREE.Vector3(0, 1, 0);
function rod(a, b, r, mat, p = scene, s = 16) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = add(new THREE.CylinderGeometry(r, r, L, s), mat, 0, 0, 0, p);
  m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
}
function pipe(pts, r, mat) {
  for (let i = 0; i < pts.length - 1; i++) rod(pts[i], pts[i + 1], r, mat, scene, 20);
  for (let i = 1; i < pts.length - 1; i++) add(new THREE.SphereGeometry(r * 1.02, 20, 14), mat, ...pts[i]);
}
function texLabel(text, bg = '#00335A', fg = '#ffffff', w = 1024, h = 256) {
  return canvasTex(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#FFC000'; g.fillRect(0, h - 14, w, 14); g.fillStyle = fg; let fs = Math.round(h * 0.5); do { g.font = `800 ${fs}px Inter, Arial`; fs -= 4; } while (g.measureText(text).width > w * 0.88); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2); });
}

/* ---------- texturas ---------- */
const texGrate = canvasTex(64, 64, (g, w, h) => {
  g.fillStyle = '#7e8c96'; g.fillRect(0, 0, w, h); g.fillStyle = '#b7c2ca';
  for (let i = 0; i < 64; i += 8) g.fillRect(i, 0, 3, h); for (let j = 0; j < 64; j += 16) g.fillRect(0, j, w, 2);
}, [40, 4]);
const texConcrete = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#cfd6db'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${rnd(i) > .5 ? 255 : 90},${rnd(i) > .5 ? 255 : 100},${rnd(i) > .5 ? 255 : 110},${0.05 * rnd(i + 3)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); }
  g.strokeStyle = 'rgba(90,100,110,.18)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
}, [20, 20]);
const texCloth = canvasTex(128, 128, (g, w, h) => {   // trama do tecido filtrante
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 4) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(i, 0, 2, h); g.fillRect(0, i, w, 2); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(0,0,0,${0.07 * rnd(i)})`; g.fillRect(rnd(i + 1) * w, rnd(i + 2) * h, 2, 2); }
}, [2, 2]);
export const texBelt = canvasTex(64, 256, (g, w, h) => {
  g.fillStyle = '#2b2f33'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < h; j += 32) { g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, j, w, 4); }
}, [1, 10]);
const texClad = canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#d3dbe1'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 16) { g.fillStyle = 'rgba(70,90,105,.16)'; g.fillRect(i, 0, 3, h); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(i + 4, 0, 2, h); } }, [18, 3]);

/* ---------- materiais ---------- */
export const mat = {
  steel: M({ color: '#a7b4bd', metalness: .55, roughness: .42 }),
  steelD: M({ color: '#5d6b75', metalness: .55, roughness: .5 }),
  struct: M({ color: '#8a7466', metalness: .35, roughness: .62 }),        // estrutura com poeira de minério
  frame: M({ color: '#33495a', metalness: .45, roughness: .45 }),         // quadro do filtro
  grate: M({ color: '#ffffff', map: texGrate, metalness: .4, roughness: .65 }),
  concrete: M({ color: '#ffffff', map: texConcrete, roughness: .95 }),
  yellow: M({ color: '#F2B705', metalness: .2, roughness: .45 }),
  pump: M({ color: '#1C62A0', metalness: .35, roughness: .38 }),
  pipe: M({ color: '#c9b48a', metalness: .2, roughness: .55 }),           // tubos de filtrado (bege)
  feed: M({ color: '#d0661e', metalness: .3, roughness: .45 }),           // linha de alimentação
  chrome: M({ color: '#e6ebef', metalness: .95, roughness: .12 }),
  plate: M({ color: '#6c737a', metalness: .1, roughness: .7 }),
  cake: M({ color: '#6b3d2c', roughness: .95 }),
  belt: M({ color: '#ffffff', map: texBelt, roughness: .85 }),
  clad: M({ color: '#ffffff', map: texClad, roughness: .8, metalness: .1 }),
  water: new THREE.MeshStandardMaterial({ color: '#7cc8ee', emissive: '#3aa0d8', emissiveIntensity: .35, roughness: .1, transparent: true, opacity: .85 }),
  slurry: M({ color: '#7a4a37', roughness: .6 }),
};

/* ============================================================
   geometria do filtro
   ============================================================ */
export const NP = 100;                       // 100 placas (PU: "100 placas com tecido novo")
export const PT = 0.058, PP = 0.064;         // espessura e passo da placa fechada
export const YC = 5.75, PS = 1.8;            // centro e lado da placa
export const XH = -4.55;                     // face da cabeceira fixa
export const X0 = XH + 0.12 + PP / 2;        // placa 0 (lado da cabeceira)
export const XF0 = X0 + (NP - 1) * PP + 0.12; // face da cabeceira móvel com o filtro fechado
export const STROKE = 2.4;                   // curso de abertura
export const BELT = { y: 1.05, z: 0, x0: -8.5, x1: 13 };
export const DECK = 4.05;

// piso
const fl = box(60, 0.2, 40, mat.concrete, 2, -0.1, 0); fl.castShadow = false;

// prédio: parede de fundo, colunas e cobertura
{
  const wb = box(44, 13, 0.14, mat.clad, 2, 6.5, -7.2); wb.castShadow = false;
  const ws = box(0.14, 13, 14, mat.clad, -19.8, 6.5, -0.2); ws.castShadow = false;
  const glass = M({ color: '#bfe0f2', emissive: '#9fd0ee', emissiveIntensity: .35, roughness: .15, metalness: .2 });
  for (let x = -16; x <= 20; x += 6) { const g = box(4.6, 1.4, 0.05, glass, x, 9.6, -7.1); g.castShadow = false; }
  [-18, -10, -2, 6, 14, 22].forEach(x => { box(0.45, 13, 0.45, mat.struct, x, 6.5, -6.7); });
  const rf = box(44, 0.18, 14.6, M({ color: '#b9c4cc', roughness: .7, metalness: .3 }), 2, 13.2, 0); rf.castShadow = false;
  for (let x = -18; x <= 22; x += 8) { const tr = box(0.22, 1.2, 14.4, mat.struct, x, 12.5, 0); tr.castShadow = false; }
}

// plataforma do filtro (piso de grade com abertura sob as placas)
export const FILTER = new THREE.Group(); scene.add(FILTER);
{
  const PX0 = -9.2, PX1 = 10.6;
  [[-3.4, -1.25], [1.25, 3.6]].forEach(([z0, z1]) => { const g = box(PX1 - PX0, 0.08, z1 - z0, mat.grate, (PX0 + PX1) / 2, DECK, (z0 + z1) / 2); g.castShadow = false; });
  [[-9.6, -1.25], [7.6, 10.6]].forEach(([x0, x1]) => { const g = box(x1 - x0, 0.08, 2.5, mat.grate, (x0 + x1) / 2, DECK, 0); g.castShadow = false; });
  // vigas da plataforma
  [-3.4, -1.25, 1.25, 3.6].forEach(z => box(PX1 - PX0, 0.3, 0.18, mat.struct, (PX0 + PX1) / 2, DECK - 0.2, z));
  // pilares
  [-9, -3, 3, 9].forEach(x => [-3.3, 3.5].forEach(z => box(0.32, DECK, 0.32, mat.struct, x, DECK / 2, z)));
  // guarda-corpo amarelo (fundo e laterais)
  const rail = (a, b) => { rod(a, b, 0.03, mat.yellow); };
  rail([PX0, DECK + 1.1, -3.35], [PX1, DECK + 1.1, -3.35]); rail([PX0, DECK + 0.55, -3.35], [PX1, DECK + 0.55, -3.35]);
  for (let x = PX0; x <= PX1 + 0.01; x += 1.65) rod([x, DECK, -3.35], [x, DECK + 1.1, -3.35], 0.03, mat.yellow);
  [PX0, PX1].forEach(x => { rail([x, DECK + 1.1, -3.35], [x, DECK + 1.1, 3.55]); rail([x, DECK + 0.55, -3.35], [x, DECK + 0.55, 3.55]); for (let z = -3.35; z <= 3.56; z += 1.15) rod([x, DECK, z], [x, DECK + 1.1, z], 0.03, mat.yellow); });
  rail([PX0, DECK + 1.1, 3.55], [-6.2, DECK + 1.1, 3.55]); rail([8.6, DECK + 1.1, 3.55], [PX1, DECK + 1.1, 3.55]);
  // escada
  for (let i = 0; i < 14; i++) box(1.0, 0.05, 0.32, mat.grate, 11.4, 0.3 + i * 0.27, 3.3 - i * 0.24);
  rod([10.9, 0.3, 3.4], [10.9, DECK, 0.0], 0.04, mat.struct); rod([11.9, 0.3, 3.4], [11.9, DECK, 0.0], 0.04, mat.struct);
}

// quadro do filtro: cabeceira fixa, vigas laterais, cabeceira do cilindro, pés
const XC = XF0 + STROKE + 0.9;   // cabeceira do cilindro
{
  box(0.42, 2.5, 2.7, mat.frame, XH - 0.21, YC + 0.05, 0);                    // cabeceira fixa
  box(0.5, 2.3, 2.3, mat.frame, XC + 0.25, YC + 0.05, 0);                      // cabeceira do cilindro
  [-1.12, 1.12].forEach(z => {
    box(XC - XH + 0.6, 0.32, 0.2, mat.frame, (XH + XC) / 2, YC + PS / 2 + 0.18, z);   // vigas laterais (as placas apoiam aqui)
    box(0.36, YC - DECK + 1.2, 0.36, mat.frame, XH - 0.2, (DECK + YC + 1.2) / 2, z * 1.12);
    box(0.36, YC - DECK + 1.2, 0.36, mat.frame, XC + 0.25, (DECK + YC + 1.2) / 2, z * 1.12);
  });
  // placa de identificação
  const lab = add(new THREE.PlaneGeometry(1.7, 0.42), new THREE.MeshBasicMaterial({ map: texLabel('FILTRO PRENSA MATEC'), toneMapped: false }), XH - 0.2, YC + 0.95, 1.36, scene, false);
}
// cilindro hidráulico
export const CYL = { x0: XC, y: YC, rod: null };
{
  rod([XC + 0.5, YC, 0], [XC + 3.0, YC, 0], 0.34, mat.yellow, scene, 28);
  rod([XC + 2.9, YC, 0], [XC + 3.1, YC, 0], 0.4, mat.frame, scene, 28);
  rod([XC + 0.5, YC, 0], [XC + 0.62, YC, 0], 0.42, mat.frame, scene, 28);
  // unidade hidráulica
  box(1.3, 0.9, 1.0, mat.pump, XC + 1.6, DECK + 0.45, -2.3); box(1.3, 0.12, 1.0, mat.steelD, XC + 1.6, DECK + 0.96, -2.3);
  pipe([[XC + 1.2, DECK + 1.0, -2.0], [XC + 1.2, YC - 0.2, -2.0], [XC + 1.2, YC - 0.2, -0.3]], 0.035, mat.steelD);
}
export const ROD = rod([0, 0, 0], [1, 0, 0], 0.12, mat.chrome, scene, 20);   // haste (reposicionada por quadro)
export const FOLLOW = box(0.34, 2.2, 2.2, mat.frame, XF0 + 0.17, YC, 0);     // cabeceira móvel
// alças da cabeceira móvel sobre as vigas
[-1.12, 1.12].forEach(z => box(0.3, 0.14, 0.34, mat.steelD, 0, PS / 2 + 0.06, z, FOLLOW));

/* ---------- placas, tecidos, saídas de filtrado (instanciados) ---------- */
export const PLATES = new THREE.InstancedMesh(new THREE.BoxGeometry(PT, PS, PS), mat.plate, NP);
export const CLOTH = new THREE.InstancedMesh(new THREE.BoxGeometry(PT + 0.005, PS + 0.03, PS - 0.3), M({ color: '#ffffff', map: texCloth, roughness: .95 }), NP);
export const EARS = new THREE.InstancedMesh(new THREE.BoxGeometry(PT * 0.9, 0.12, 2.55), mat.steelD, NP);
// saída de filtrado: cotovelo bege na frente (z+) de cada placa
const outGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.34, 10); outGeo.rotateX(Math.PI / 2); outGeo.translate(0, 0, 0.17);
export const OUTS = new THREE.InstancedMesh(outGeo, mat.pipe, NP);
const tapGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.18, 10); tapGeo.translate(0, -0.09, 0);
export const TAPS = new THREE.InstancedMesh(tapGeo, mat.pipe, NP);
[PLATES, CLOTH, EARS, OUTS, TAPS].forEach(m => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
CLOTH.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NP * 3).fill(1), 3);
export const OUTY = YC - PS / 2 + 0.16, OUTZ = PS / 2 + 0.34;   // ponto de saída (relativo à placa)

// calha de filtrado
export const TROUGH = { y: DECK + 0.25, z: OUTZ + 0.12 };
{
  const tr = box(XF0 - XH + 0.6, 0.06, 0.34, mat.steelD, (XH + XF0) / 2, TROUGH.y - 0.16, TROUGH.z);
  box(XF0 - XH + 0.6, 0.26, 0.04, mat.steelD, (XH + XF0) / 2, TROUGH.y - 0.05, TROUGH.z + 0.17);
  box(XF0 - XH + 0.6, 0.26, 0.04, mat.steelD, (XH + XF0) / 2, TROUGH.y - 0.05, TROUGH.z - 0.17);
  [XH + 0.4, XF0 - 0.4].forEach(x => box(0.12, TROUGH.y - DECK, 0.12, mat.steelD, x, (TROUGH.y + DECK) / 2 - 0.1, TROUGH.z));
  pipe([[XH - 0.1, TROUGH.y - 0.18, TROUGH.z], [XH - 0.8, TROUGH.y - 0.18, TROUGH.z], [XH - 0.8, 0.6, TROUGH.z], [XH - 0.8, 0.6, 5.5]], 0.09, mat.pipe);
}
export const WATERLINE = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 0.26), mat.water); WATERLINE.position.set((XH + XF0) / 2, TROUGH.y - 0.11, TROUGH.z); scene.add(WATERLINE);

/* ---------- alimentação: tanque, bomba, linha ---------- */
export const FEEDPATH = [[-13.2, 1.0, -2.6], [-10.6, 1.0, -2.6], [-10.6, 1.0, 0], [-10.6, YC, 0], [XH - 0.42, YC, 0]];
export let AGIT;
{
  const tank = cyl(1.6, 1.6, 3.2, M({ color: '#bcc7cf', metalness: .5, roughness: .32 }), -15.2, 1.6, -2.6);
  cyl(1.62, 1.62, 0.1, mat.steelD, -15.2, 3.2, -2.6);
  const sl = cyl(1.55, 1.55, 0.05, mat.slurry, -15.2, 3.12, -2.6);
  box(0.6, 0.5, 0.6, mat.pump, -15.2, 3.5, -2.6);
  AGIT = new THREE.Group(); AGIT.position.set(-15.2, 3.2, -2.6); scene.add(AGIT);
  rod([0, 0, 0], [0, -2.6, 0], 0.05, mat.steel, AGIT); box(1.4, 0.06, 0.25, mat.steel, 0, -2.4, 0, AGIT);
  const lb = add(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: texLabel('POLPA · ULTRAFINOS'), toneMapped: false }), -15.2, 2.1, -0.98, scene, false);
  // bomba de alimentação
  box(1.4, 0.7, 0.9, mat.pump, -12.2, 0.55, -2.6); cyl(0.42, 0.42, 0.6, mat.pump, -11.2, 0.9, -2.6); box(1.8, 0.2, 1.1, mat.steelD, -11.8, 0.1, -2.6);
  pipe(FEEDPATH, 0.13, mat.feed);
  pipe([[-13.6, 1.0, -2.6], [-13.6, 1.0, -2.6]], 0.13, mat.feed);
}

/* ---------- correia transportadora sob o filtro ---------- */
{
  const L = BELT.x1 - BELT.x0, cx = (BELT.x0 + BELT.x1) / 2;
  box(L, 0.08, 1.6, mat.belt, cx, BELT.y - 0.04, BELT.z);
  [-0.92, 0.92].forEach(z => box(L, 0.36, 0.1, mat.steelD, cx, BELT.y - 0.12, BELT.z + z));
  // guias laterais (saias) sob o filtro
  [-0.86, 0.86].forEach(z => box(XF0 + STROKE - XH + 1, 0.55, 0.05, mat.steel, (XH + XF0 + STROKE) / 2, BELT.y + 0.27, z));
  for (let x = BELT.x0 + 0.6; x < BELT.x1; x += 2.2) { [-0.75, 0.75].forEach(z => box(0.1, BELT.y - 0.25, 0.1, mat.steelD, x, (BELT.y - 0.25) / 2, z)); }
  [BELT.x0, BELT.x1].forEach(x => rod([x, BELT.y - 0.2, -0.85], [x, BELT.y - 0.2, 0.85], 0.2, mat.steelD));
}
export const beltMat = mat.belt;

/* ---------- tortas (uma por câmara) e pedaços na correia ---------- */
export const CAKES = new THREE.InstancedMesh(new THREE.BoxGeometry(PP - PT + 0.012, PS - 0.2, PS - 0.2), mat.cake, NP);
CAKES.castShadow = true; CAKES.frustumCulled = false; scene.add(CAKES);
CAKES.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(NP * 3).fill(1), 3);

/* ---------- partículas ---------- */
export const DRIPS = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 8, 6), mat.water, 600); DRIPS.frustumCulled = false; scene.add(DRIPS);
export const SPRAY = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: '#d9f1ff', emissive: '#9fd8f6', emissiveIntensity: .5, transparent: true, opacity: .7 }), 500); SPRAY.frustumCulled = false; scene.add(SPRAY);
export const FEEDP = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 10, 8), mat.slurry, 90); FEEDP.frustumCulled = false; scene.add(FEEDP);

/* ---------- área de manutenção (pilhas de placas e lavagem) ---------- */
export const STACKS = {
  out: [[-7.4, 6.6], [-4.6, 6.6], [-7.4, 9.2], [-4.6, 9.2]],      // placas retiradas
  neu: [[3.4, 6.6], [6.2, 6.6], [3.4, 9.2], [6.2, 9.2]],          // placas com tecido novo
  wash: [-1.0, 7.6],                                              // posto de lavagem
};
export const MAINT = new THREE.Group(); scene.add(MAINT);
{
  [...STACKS.out, ...STACKS.neu].forEach(([x, z]) => { box(2.0, 0.12, 2.0, M({ color: '#8b6b4a', roughness: .9 }), x, 0.06, z, MAINT); });
  // posto de lavagem: cavalete
  const [wx, wz] = STACKS.wash;
  box(0.12, 1.2, 0.12, mat.steelD, wx - 0.9, 0.6, wz - 0.4, MAINT); box(0.12, 1.2, 0.12, mat.steelD, wx + 0.9, 0.6, wz - 0.4, MAINT);
  box(1.9, 0.1, 0.12, mat.steelD, wx, 1.2, wz - 0.4, MAINT);
  box(2.6, 0.04, 2.2, new THREE.MeshStandardMaterial({ color: '#8a5a44', roughness: .3, metalness: .1, transparent: true, opacity: .55 }), wx, 0.03, wz + 0.4, MAINT);
  // lança de água
  rod([wx + 1.6, 1.0, wz + 1.9], [wx + 0.6, 1.25, wz + 1.0], 0.025, mat.steelD, MAINT);
}
export const LANCE = { p: new THREE.Vector3(STACKS.wash[0] + 0.6, 1.25, STACKS.wash[1] + 1.0) };

/* ---------- âncoras para etiquetas ---------- */
export const A = {
  plates: new THREE.Vector3(-1.2, YC + PS / 2 + 0.05, 0),
  cloth: new THREE.Vector3(1.0, YC, 1.0),
  cyl: new THREE.Vector3(XC + 1.8, YC + 0.35, 0),
  head: new THREE.Vector3(XH - 0.2, YC + 1.25, 0),
  pump: new THREE.Vector3(-12.2, 0.95, -2.6),
  tank: new THREE.Vector3(-15.2, 3.4, -2.6),
  feed: new THREE.Vector3(-10.6, 3.2, 0),
  outs: new THREE.Vector3(-0.5, OUTY - 0.1, OUTZ),
  trough: new THREE.Vector3(1.8, TROUGH.y - 0.1, TROUGH.z + 0.2),
  belt: new THREE.Vector3(9.5, BELT.y + 0.1, 0.4),
  gap: new THREE.Vector3(0, YC - 0.4, 0.9),
  out: new THREE.Vector3(-6.0, 1.6, 7.9),
  neu: new THREE.Vector3(4.8, 1.6, 7.9),
  wash: new THREE.Vector3(STACKS.wash[0], 1.4, STACKS.wash[1]),
};

/* ---------- logo (para placa na parede) ---------- */
const logoImg = new Image(); logoImg.src = './logo-azul.svg';
const logoMat = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false });
export const logoReady = new Promise(r => { logoImg.onload = () => { const c = document.createElement('canvas'); c.width = 1200; c.height = 262; c.getContext('2d').drawImage(logoImg, 0, 0, 1200, 262); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; logoMat.map = t; logoMat.needsUpdate = true; r(); }; logoImg.onerror = r; });
add(new THREE.PlaneGeometry(4.4, 0.96), logoMat, -12, 10.4, -7.05, scene, false);
add(new THREE.PlaneGeometry(6, 0.75), new THREE.MeshBasicMaterial({ map: texLabel('FILTRAGEM · FILTRO PRENSA'), toneMapped: false }), 4, 10.6, -7.05, scene, false);

const _v = new THREE.Vector3();
export function proj(v, obj) {
  _v.copy(v); if (obj) { obj.updateMatrixWorld(); _v.applyMatrix4(obj.matrixWorld); }
  _v.project(camera); return [(_v.x + 1) / 2 * W, (1 - _v.y) / 2 * Hh];
}
