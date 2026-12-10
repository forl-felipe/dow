// uso: node png.js saida.png [escala]
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2]||'filtragem.png',s=+(process.argv[3]||1);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:s});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'../filtragem.html')+'?render=1');await p.evaluate(()=>window.ready);
await p.waitForTimeout(200);await p.screenshot({path:out});console.log(errs.join('\n')||'ok');await b.close();})();
