const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('C:/Users/ASUS/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(__dirname,'../..'), out=path.join(__dirname,'r7/qa');
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.ogg':'audio/ogg','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404).end();return;}res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');res.end(b);});
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});
 const p=await browser.newPage({viewport:{width:1333,height:750}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/output/rohan-motion-demo/index.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.motionReady,null,{timeout:15000});
 const demo=path.join(root,'output/rohan-motion-demo');
 for(const [action,ms]of [['walk',900],['post',900],['wave',900],['run',900]]){
  await p.evaluate(a=>window.setMotion(a),action);await p.waitForTimeout(ms);
  await p.screenshot({path:path.join(demo,action+'.png')});
 }
 await p.evaluate(()=>window.setMotion('sequence'));
 const video=await p.evaluate(async()=>{
  const stream=document.getElementById('view').captureStream(0);
  const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1400000});
  const chunks=[];recorder.ondataavailable=e=>chunks.push(e.data);
  const done=new Promise(resolve=>recorder.onstop=resolve);
  recorder.start();const track=stream.getVideoTracks()[0];const timer=setInterval(()=>{window.renderMotion(performance.now());track.requestFrame();},33);await new Promise(r=>setTimeout(r,9800));clearInterval(timer);recorder.stop();await done;stream.getTracks().forEach(t=>t.stop());
  const blob=new Blob(chunks,{type:'video/webm'});const reader=new FileReader();
  const data=await new Promise(resolve=>{reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob)});
  return data.split(',')[1];
 });
 fs.writeFileSync(path.join(demo,'movement-preview.webm'),Buffer.from(video,'base64'));
 fs.writeFileSync(path.join(demo,'check.json'),JSON.stringify({errors,actions:['walk','post','wave','run'],recordedSeconds:9.8},null,2));
 const videoBytes=fs.statSync(path.join(demo,'movement-preview.webm')).size;if(videoBytes<10000)throw new Error('Empty video capture'); console.log(JSON.stringify({errors,videoBytes}));
 await browser.close();server.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exit(1);});
