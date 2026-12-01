// Renderiza animacao.html quadro a quadro em MP4 (H.264, compatível com PowerPoint)
// uso: node render.js saida.mp4 [fps] [inicio] [fim]
const {chromium}=require('playwright');const path=require('path');const {spawn}=require('child_process');
(async()=>{const out=process.argv[2]||'modulo-compressao.mp4',fps=+(process.argv[3]||30);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+path.resolve(__dirname,'../animacao.html')+'?render=1');await p.evaluate(()=>window.ready);
const T0=+(process.argv[4]||0),T1=+(process.argv[5]||await p.evaluate(()=>window.TOTAL));
const ff=spawn('ffmpeg',['-y','-v','error','-f','image2pipe','-framerate',String(fps),'-i','-','-c:v','libx264','-preset','slow','-tune','animation','-b:v','5M','-minrate','5M','-maxrate','5M','-bufsize','5M','-x264-params','nal-hrd=cbr:force-cfr=1:keyint=30:min-keyint=30:scenecut=0','-pix_fmt','yuv420p','-profile:v','high','-level','4.1','-movflags','+faststart',out],{stdio:['pipe','inherit','inherit']});
const n=Math.round((T1-T0)*fps);
for(let f=0;f<n;f++){await p.evaluate(t=>renderAt(t),T0+f/fps);const buf=await p.screenshot({type:'png'});
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%150===0)console.log(`${f}/${n}`);}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('ok',out);})();
