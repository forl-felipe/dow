const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = '/home/user/dow/filtragem', out = process.argv[2];
const clips = JSON.parse(process.argv[3]); // [{name,t0,tc}]
const types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(`http://localhost:${srv.address().port}/3d/index.html?anim`); await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
  await p.evaluate(() => { document.getElementById('ov').style.display = 'none'; });
  for (const c of clips) {
    const d = path.join(out, c.name); fs.mkdirSync(d, { recursive: true });
    const n = Math.round(c.dur * c.fps);
    for (let i = 0; i < n; i++) { await p.evaluate(([t, tc]) => { renderCam(t, tc); document.getElementById('ov').style.display = 'none'; }, [c.t0 + i / c.fps, c.tc]); await p.screenshot({ path: path.join(d, `f${String(i).padStart(3, '0')}.png`) }); }
    console.log(c.name, n);
  }
  await b.close(); srv.close();
});
