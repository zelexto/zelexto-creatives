const puppeteer=require('puppeteer-core');const path=require('path');const fs=require('fs');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE='file://'+path.join(__dirname,'posters-fun.html');
const jobs=process.argv[2]?JSON.parse(process.argv[2]):[
  ['ex','noir'],['transfer','analog'],['scoreboard','smash'],['menu','noir'],['match','neon'],['breaking','hearth'],['tierlist','noir']
];
const OUT=path.join(__dirname,'out-fun');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none']});
for(const [concept,cafe] of jobs){const p=await b.newPage();await p.setViewport({width:1080,height:1350,deviceScaleFactor:2});
await p.goto(`${BASE}?concept=${concept}&cafe=${cafe}`,{waitUntil:'networkidle0',timeout:60000});
await p.evaluateHandle('document.fonts.ready');await new Promise(r=>setTimeout(r,700));
const el=await p.$('.stage');await el.screenshot({path:path.join(OUT,`${concept}-${cafe}.png`)});console.log(concept,cafe);await p.close();}
await b.close();console.log('DONE');})().catch(e=>{console.error(e);process.exit(1);});
