// cena do filtro espelho + bomba de vácuo dedicada (somente para a figura)
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = '/home/user/dow/filtragem', out = process.argv[2], dpr = +(process.argv[3] || 1), CAMS = JSON.parse(process.argv[4]);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: dpr });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log(m.text()); });
  await p.goto(`http://localhost:${srv.address().port}/espelho/index.html?anim${dpr > 1 ? '&hq' : ''}`); await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
  await p.evaluate(async () => {
    renderAt(32); document.getElementById('ov').style.display = 'none';
    const C = await import('/espelho/cena.js'); const { THREE, scene, mat, L1, M, texLabel } = C;
    const add = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
    const rod = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A); const o = add(new THREE.CylinderGeometry(r, r, d.length(), 20), m, 0, 0, 0); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
    const path = (pts, r, m) => { for (let i = 0; i < pts.length - 1; i++) rod(pts[i], pts[i + 1], r, m); pts.slice(1, -1).forEach(q => add(new THREE.SphereGeometry(r * 1.03, 16, 12), m, ...q)); };
    const X = 3.7, PZ = 5.8, red = M({ color: '#C8102E', metalness: .35, roughness: .4 });
    // tubulação de vácuo: do cabeçote do filtro, atravessa o piso e desce até a bomba
    path([[X, L1 + 0.1, 0], [X, 2.7, 0], [X, 2.7, PZ], [X, 1.45, PZ]], 0.16, mat.vac);
    // bomba de vácuo (anel líquido) + motor sobre base
    add(new THREE.BoxGeometry(3.4, 0.22, 1.5), mat.steelD, X + 0.55, 0.11, PZ);
    const bd = add(new THREE.CylinderGeometry(0.6, 0.6, 1.2, 36), red, X, 0.85, PZ); bd.rotation.z = Math.PI / 2;
    [-0.62, 0.62].forEach(dx => { const c = add(new THREE.CylinderGeometry(0.66, 0.66, 0.1, 36), red, X + dx, 0.85, PZ); c.rotation.z = Math.PI / 2; });
    add(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 20), mat.steelD, X, 1.47, PZ);
    rod([X + 0.68, 0.85, PZ], [X + 1.15, 0.85, PZ], 0.12, mat.steel);
    const mo = add(new THREE.CylinderGeometry(0.45, 0.45, 1.0, 30), mat.motor, X + 1.7, 0.75, PZ); mo.rotation.z = Math.PI / 2;
    for (let k = 0; k < 7; k++) { const f = add(new THREE.CylinderGeometry(0.48, 0.48, 0.04, 30), mat.motor, X + 1.3 + k * 0.13, 0.75, PZ); f.rotation.z = Math.PI / 2; }
    add(new THREE.BoxGeometry(0.5, 0.5, 0.9), mat.motor, X + 1.7, 0.35, PZ);
    // descarga para o separador
    path([[X - 0.3, 1.4, PZ + 0.25], [X - 0.3, 1.8, PZ + 0.25], [X - 1.5, 1.8, PZ + 0.25], [X - 1.5, 1.55, PZ + 0.25]], 0.09, mat.steel);
    add(new THREE.CylinderGeometry(0.38, 0.38, 1.3, 26), mat.tank, X - 1.5, 0.87, PZ + 0.25);
    // placa da bomba
    const pl = add(new THREE.PlaneGeometry(1.15, 0.29), M({ map: texLabel('BOMBA DE VÁCUO'), roughness: .5 }), X, 0.85, PZ + 0.62); pl.castShadow = false;
    // transmissor de pressão de vácuo (PT) na linha
    const pz = PZ, py = 2.15;
    rod([X, py, pz + 0.15], [X, py, pz + 0.35], 0.04, mat.steelD);
    const g = add(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 28), mat.steel, X, py, pz + 0.42); g.rotation.x = Math.PI / 2;
    const fc = add(new THREE.CircleGeometry(0.16, 28), M({ color: '#ffffff', emissive: '#22c55e', emissiveIntensity: .5 }), X, py, pz + 0.485);
    const tg = add(new THREE.PlaneGeometry(0.36, 0.15), M({ map: texLabel('PT', '#FFC000', '#00335A', 256, 108) }), X, py + 0.32, pz + 0.42); tg.castShadow = false;
    window.__C = C;
  });
  for (const [i, c] of CAMS.entries()) {
    const pts = await p.evaluate(c => { const { camera, renderer, scene, proj } = window.__C; camera.position.set(...c.p); camera.lookAt(...c.t); if (c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); } camera.updateMatrixWorld(); renderer.render(scene, camera);
      return { pump: proj([3.7, 1.6, 5.8]), pt: proj([3.7, 2.15, 6.2]), dt: proj([0.9, 5.4, 1.75]) }; }, c);
    await p.screenshot({ path: path.join(out, `b-${i}.png`) }); console.log(i, JSON.stringify(pts));
  }
  await b.close(); srv.close();
});
