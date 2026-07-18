const puppeteer = require('puppeteer-core');
const path = require('path');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE='file://'+path.join(__dirname,'posters-lib.html');
const ALL=['noir','linen','smash','bloom','analog','garden','hearth','solene','neon'];
(async()=>{const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none']});
for(const cafe of ALL){const p=await b.newPage();await p.setViewport({width:1080,height:1350,deviceScaleFactor:2});
await p.goto(`${BASE}?cafe=${cafe}&layout=fullbleed`,{waitUntil:'networkidle0',timeout:60000});
await p.evaluateHandle('document.fonts.ready');await new Promise(r=>setTimeout(r,650));
const el=await p.$('.stage');await el.screenshot({path:path.join(__dirname,'out-lib',`${cafe}-fullbleed.png`)});console.log('fb',cafe);await p.close();}
await b.close();console.log('DONE');})().catch(e=>{console.error(e);process.exit(1);});
