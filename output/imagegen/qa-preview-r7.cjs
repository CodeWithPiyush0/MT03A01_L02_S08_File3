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
 const errors=[],failed=[],states=[];
 const context=await browser.newContext({viewport:{width:1333,height:750},deviceScaleFactor:1});
 context.on('page',p=>{
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))failed.push([r.status(),r.url()]);});
 });
 const url='http://127.0.0.1:'+server.address().port+'/index.html?slide=';
 const read=()=>({
  bodyClasses:document.body.className,
  background:getComputedStyle(document.getElementById('stage')).backgroundImage,
  images:[...document.querySelectorAll('[data-pic] img')].map(e=>({src:e.getAttribute('src'),loaded:e.complete&&e.naturalWidth>0})),
  bleed:[...document.querySelectorAll('#stageBleed>i')].map(e=>({class:e.className,bg:getComputedStyle(e).backgroundImage,color:getComputedStyle(e).backgroundColor})),
 });
 const save=async(p,name)=>{await p.screenshot({path:path.join(out,name+'.png')});states.push({name,state:await p.evaluate(read)});};
 // The five pages are independent read-only previews.
 await Promise.all([3,4,5,6].map(async i=>{
  const p=await context.newPage();
  await p.goto(url+i,{waitUntil:'networkidle'});
  await p.waitForTimeout(7000);
  await save(p,'g'+(i-2));
  const state=states.find(s=>s.name==='g'+(i-2)).state;
  if(!state.background.includes('bg_godown.webp'))errors.push('Backdrop absent on slide'+i);
  await p.close();
 }));
 const p=await context.newPage();
 await p.goto(url+'0',{waitUntil:'networkidle'});
 await p.waitForTimeout(2400); await save(p,'t1-entry');
 await p.waitForTimeout(1200); await save(p,'t1-door');
 await p.waitForTimeout(7000); await save(p,'t1-inside');
 await p.setViewportSize({width:1800,height:750});
 await p.goto(url+'5',{waitUntil:'networkidle'});await p.waitForTimeout(4500);await save(p,'g3-wide');
 await p.setViewportSize({width:1100,height:1000});
 await p.goto(url+'6',{waitUntil:'networkidle'});await p.waitForTimeout(4500);await save(p,'g4-tall');
 const report={errors,failed,states};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({errors,failed,screenshots:states.map(s=>s.name)}));
 await context.close();await browser.close();server.close();
 if(errors.length||failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
