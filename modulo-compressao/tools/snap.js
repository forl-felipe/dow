// uso: node snap.js <saida_dir> t1 t2 ...
const {chromium}=require('playwright');const path=require('path');
(async()=>{const out=process.argv[2];const ts=process.argv.slice(3).map(Number);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+path.resolve(__dirname,'../animacao.html')+'?render=1');await p.evaluate(()=>window.ready);
for(const t of ts){await p.evaluate(t=>renderAt(t),t);await p.screenshot({path:`${out}/t${String(t).padStart(5,'0')}.png`});}
console.log(errs.join('\n')||'ok');await b.close();})();
