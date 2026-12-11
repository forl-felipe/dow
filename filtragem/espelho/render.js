// Filtro Espelho
const BR = process.env.BR || '5M';
// uso: node render-anim.js snap 5,12,30 [pasta]   → PNGs nos instantes indicados
//      node render-anim.js video saida.mp4 [fps] [t0] [t1]
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn } = require('child_process');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
srv.listen(0, async () => {
  const port = srv.address().port, mode = process.argv[2];
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: process.env.HQ ? 2 : 1 });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (!/GPU stall|ReadPixels/.test(m.text())) console.log(m.type(), m.text().slice(0, 300)); });
  await p.goto(`http://localhost:${port}/espelho/index.html?anim${process.env.HQ ? '&hq' : ''}`); await p.waitForFunction(() => window.__ready, null, { timeout: 300000 });
  if (mode === 'snap') {
    const dir = process.argv[4] || '.';
    for (const t of process.argv[3].split(',').map(Number)) { const t0 = Date.now(); await p.evaluate(t => renderAt(t), t); await p.screenshot({ path: path.join(dir, `snap-${t}.png`) }); console.log(t, Date.now() - t0, 'ms'); }
  } else {
    const out = process.argv[3], fps = +(process.argv[4] || 30), T0 = +(process.argv[5] || 0), T1 = +(process.argv[6] || await p.evaluate(() => window.TOTAL));
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-b:v', BR, '-minrate', BR, '-maxrate', BR, '-bufsize', BR, '-x264-params', 'nal-hrd=cbr:force-cfr=1:keyint=30:min-keyint=30:scenecut=0', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const n = Math.round((T1 - T0) * fps), st = Date.now();
    for (let f = 0; f < n; f++) {
      await p.evaluate(t => renderAt(t), T0 + f / fps); const buf = await p.screenshot({ type: 'png' });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 60 === 0) console.log(`${f}/${n}  ${((Date.now() - st) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('ok', out);
  }
  await b.close(); srv.close();
});
