const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('C:/Users/ASUS/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root = path.resolve(__dirname,'../..');
const out = path.join(__dirname,'qa');
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.ogg':'audio/ogg','.json':'application/json','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(p,(e,b)=>{if(e){res.writeHead(404).end();return;}res.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');res.end(b);});
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});
 const page=await browser.newPage({viewport:{width:1333,height:750},deviceScaleFactor:1});
 const errors=[],failed=[],requested=new Set();
 page.on('pageerror',e=>errors.push(e.message));
 page.on('response',r=>{if(r.status()>=400&&!r.url().endsWith('/favicon.ico'))failed.push([r.status(),r.url()]);if(r.url().includes('/assets/codex/'))requested.add(r.url().split('/').pop());});
 const url='http://127.0.0.1:'+server.address().port+'/index.html?slide=';
 await page.goto(url+'0',{waitUntil:'networkidle'});
 const start=Date.now();
 const checkpoints=[500,2800,4500,6000,7600,10500,18000,26000];
 const states=[];
 for(const ms of checkpoints){
  await page.waitForTimeout(Math.max(0,start+ms-Date.now()));
  const name='t1-'+String(ms).padStart(5,'0')+'.png';
  await page.screenshot({path:path.join(out,name)});
  states.push({ms,screenshot:name,state:await page.evaluate(()=>({
   pictures:[...document.querySelectorAll('[data-pic]')].map(e=>({name:e.dataset.pic,loaded:!!e.querySelector('img')?.naturalWidth})),
   broken:[...document.images].filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.getAttribute('src')),
   wheelBackground:document.querySelector('.tk-wheel svg')?getComputedStyle(document.querySelector('.tk-wheel svg')).backgroundImage:null
  }))});
 }
 for(const [i,n] of [[1,'t2'],[2,'t3']]){await page.goto(url+i,{waitUntil:'networkidle'});await page.waitForTimeout(1500);await page.screenshot({path:path.join(out,n+'.png')});}
 const report={errors,failed,requestedAssets:[...requested].sort(),states};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({errors,failed,requestedAssets:[...requested],screenshots:states.length+2}));
 await browser.close();server.close();
 if(errors.length||failed.length||requested.size!==7)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
