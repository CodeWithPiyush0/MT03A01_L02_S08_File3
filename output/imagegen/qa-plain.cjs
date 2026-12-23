const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('C:/Users/ASUS/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(__dirname,'../..'), out=path.join(__dirname,'r7/qa-plain');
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
 const errors=[]; const results=[];
 const context=await browser.newContext({viewport:{width:1333,height:750}});
 const url='http://127.0.0.1:'+server.address().port+'/index.html?slide=';
 await Promise.all([3,4,5,6].map(async i=>{
  const p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url+i,{waitUntil:'networkidle'});await p.waitForTimeout(2200);
  const bg=await p.locator('#stage').evaluate(e=>getComputedStyle(e).backgroundImage);
  if(!bg.includes('bg_godown.webp'))errors.push('Missing backdrop on '+i);
  results.push({slide:i,background:bg});
  if(i===5){await p.screenshot({path:path.join(out,'g3.png')});await p.setViewportSize({width:1800,height:750});await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'g3-wide.png')});}
  await p.close();
 }));
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({errors,results},null,2));
 console.log(JSON.stringify({errors,checkedSlides:results.map(r=>r.slide)}));
 await context.close();await browser.close();server.close();if(errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
