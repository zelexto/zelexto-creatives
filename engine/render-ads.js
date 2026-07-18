const puppeteer=require('puppeteer-core');const path=require('path');const fs=require('fs');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE='file://'+path.join(__dirname,'ads.html');
const ADS=['instagram-isnt','google-search','before-after','portfolio','launch-offer','only-5','free-consult','free-audit','speed','premium-price','link-in-bio','send-menu','2013','open','football-mvp','football-score','apple-minimal','rainy','fear','aspiration'];
const only=process.argv[2];
const OUT=path.join(__dirname,'out-ads');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none']});
for(const ad of ADS){ if(only && ad!==only) continue;
  const p=await b.newPage();await p.setViewport({width:1080,height:1350,deviceScaleFactor:2});
  await p.goto(`${BASE}?ad=${ad}`,{waitUntil:'networkidle0',timeout:60000});
  await p.evaluateHandle('document.fonts.ready');await new Promise(r=>setTimeout(r,550));
  const el=await p.$('.stage');await el.screenshot({path:path.join(OUT,`${ad}.png`)});console.log(ad);await p.close();}
await b.close();console.log('DONE');})().catch(e=>{console.error(e);process.exit(1);});
