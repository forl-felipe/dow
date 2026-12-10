// uso: node render.js saida.png [escala]  — serve a pasta e fotografa o modelo 3D
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});});
srv.listen(0,async()=>{const port=srv.address().port;const out=process.argv[2]||'filtragem-3d.png',s=+(process.argv[3]||1);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:s});const errs=[];
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{errs.push(m.type()+': '+m.text().slice(0,300))});
await p.goto(`http://localhost:${port}/3d/index.html`);await p.waitForFunction(()=>window.__ready,null,{timeout:300000});
await p.waitForTimeout(300);await p.screenshot({path:out});console.log(errs.join('\n')||'ok');await b.close();srv.close();});
