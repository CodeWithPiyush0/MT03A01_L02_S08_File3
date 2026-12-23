const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('C:/Users/ASUS/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(__dirname,'../..'), out=path.join(__dirname,'r8/qa');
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
 const context=await browser.newContext({viewport:{width:1333,height:750},deviceScaleFactor:1});
 const errors=[],failed=[],pages=[];
 context.on('page',p=>{p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))failed.push([r.status(),r.url()]);});});
 const url='http://127.0.0.1:'+server.address().port+'/index.html?slide=';
 const records=await Promise.all([7,8,9,11].map(async i=>{
  const p=await context.newPage();pages.push(p);
  await p.goto(url+i,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>document.querySelector('.r8-rohan.r8-fwd:not(.r8-gone)'),null,{timeout:15000});
  const result=await p.evaluate(()=>({classes:document.querySelector('.r8-rohan').className,
    parts:[...document.querySelectorAll('.r8-rohan image')].map(e=>e.getAttribute('href'))}));
  if(result.parts.length!==7||new Set(result.parts).size!==6)errors.push('Incomplete rig on slide '+i);
  await p.screenshot({path:path.join(out,'p'+(i-6)+'-post.png')});
  await p.waitForFunction(()=>document.querySelector('.r8-rohan.r8-flip:not(.r8-gone)'),null,{timeout:10000});
  await p.screenshot({path:path.join(out,'p'+(i-6)+'-leave.png')});
  return {slide:i,...result};
 }));
 const p=pages[0];await p.setViewportSize({width:1600,height:1000});
 const poses=await p.evaluate(()=>{
  document.querySelectorAll('audio,video').forEach(e=>e.pause());
  const overlay=document.createElement('div');overlay.id='art-review';
  overlay.style.cssText='position:fixed;inset:0;z-index:2147483647;width:1600px;height:1000px;background:#F1F5F9;display:grid;grid-template-columns:repeat(4,400px);grid-template-rows:repeat(2,500px);';
  document.body.appendChild(overlay);
  const style=document.createElement('style');style.textContent='#art-review .r8-rohan .r8-arF,#art-review .r8-rohan .r8-ppr{transition:none!important;}';overlay.appendChild(style);
  const defs=[
   ['Standing',[],{}],
   ['Posting slip',['r8-fwd'],{}],
   ['Wave / happy',['r8-up','r8-happy'],{}],
   ['Oops',['r8-fwd','r8-oops'],{}],
   ['Wet slip',['r8-fwd','r8-wet','r8-oops'],{}],
   ['Walking left',['r8-walk','r8-flip'],{}],
   ['Receipt / cheer',['r8-rcpt','r8-happy','r8-up'],{}],
   ['Running',['r8-run'],{}]
  ];
  return defs.map(([name,classes])=>{
   const cell=document.createElement('div');cell.style.cssText='position:relative;overflow:hidden;border:1px solid #DCE5EF;';
   overlay.appendChild(cell);
   const title=document.createElement('b');title.textContent=name;title.style.cssText='position:absolute;left:24px;top:22px;font:600 22px Arial;color:#203A56;';cell.appendChild(title);
   const r=R8.rohan(cell,1.15);r.reset({paper:true});r.place(85,75);r.on('r8-gone',false);classes.forEach(c=>r.on(c));
   return {name,images:r.el.querySelectorAll('image').length};
  });
 });
 await p.waitForTimeout(500);
 await p.evaluate(()=>document.querySelectorAll('#art-review *').forEach(e=>e.getAnimations().forEach(a=>{a.pause();a.currentTime=100;})));
 await p.screenshot({path:path.join(__dirname,'r8/rohan-poses.png')});
 const report={errors,failed,records,poses};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({errors,failed,pages:records.map(r=>r.slide),poses:poses.length}));
 await context.close();await browser.close();server.close();
 if(errors.length||failed.length)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exit(1);});
