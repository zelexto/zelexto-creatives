const puppeteer=require('puppeteer-core');const path=require('path');const fs=require('fs');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE='file://'+path.join(__dirname,'carousel-info2.html');
const OUT=path.join(__dirname,'out-info2');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none']});
for(let n=1;n<=8;n++){const p=await b.newPage();await p.setViewport({width:1080,height:1350,deviceScaleFactor:2});
await p.goto(`${BASE}?slide=${n}`,{waitUntil:'networkidle0',timeout:60000});
await p.evaluateHandle('document.fonts.ready');await new Promise(r=>setTimeout(r,500));
const el=await p.$('.stage');await el.screenshot({path:path.join(OUT,`slide-${n}.png`)});console.log('slide',n);await p.close();}
await b.close();console.log('DONE');})().catch(e=>{console.error(e);process.exit(1);});
