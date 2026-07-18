const puppeteer=require('puppeteer-core');const path=require('path');const fs=require('fs');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE='file://'+path.join(__dirname,'carousel-info3.html');
const OUT=path.join(__dirname,'out-info3');fs.mkdirSync(OUT,{recursive:true});
const only=process.argv[2]; // e.g. "1" or empty
const themes=['canvas','dark'];
(async()=>{const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none']});
for(const t of themes){for(let n=1;n<=8;n++){ if(only && String(n)!==only) continue;
  const p=await b.newPage();await p.setViewport({width:1080,height:1350,deviceScaleFactor:2});
  await p.goto(`${BASE}?slide=${n}&theme=${t}`,{waitUntil:'networkidle0',timeout:60000});
  await p.evaluateHandle('document.fonts.ready');await new Promise(r=>setTimeout(r,450));
  const el=await p.$('.stage');await el.screenshot({path:path.join(OUT,`${t}-${n}.png`)});console.log(t,n);await p.close();}}
await b.close();console.log('DONE');})().catch(e=>{console.error(e);process.exit(1);});
