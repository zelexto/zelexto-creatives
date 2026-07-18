const puppeteer=require('puppeteer-core');const path=require('path');const fs=require('fs');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE='file://'+path.join(__dirname,'posters-fun.html');
const CAFES=['noir','linen','smash','bloom','analog','garden','hearth','solene','neon'];
const CAFE_CONCEPTS=['ex','transfer','breaking','match'];   // personalized per café (uses screenshot/name)
const CAMPAIGN=['menu','scoreboard','tierlist'];             // brand campaign, theme variants
const THEMES=['dark','canvas','gradient'];
const OUT=path.join(__dirname,'out-funall');fs.mkdirSync(OUT,{recursive:true});

const jobs=[];
for(const cafe of CAFES) for(const concept of CAFE_CONCEPTS) jobs.push({concept,cafe,name:`${cafe}-fun-${concept}`});
for(const concept of CAMPAIGN) for(const theme of THEMES) jobs.push({concept,cafe:'noir',theme,name:`campaign-${concept}-${theme}`});

(async()=>{const b=await puppeteer.launch({executablePath:CHROME,headless:'new',args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none']});
for(const j of jobs){const p=await b.newPage();await p.setViewport({width:1080,height:1350,deviceScaleFactor:2});
let url=`${BASE}?concept=${j.concept}&cafe=${j.cafe}`; if(j.theme) url+=`&theme=${j.theme}`;
await p.goto(url,{waitUntil:'networkidle0',timeout:60000});
await p.evaluateHandle('document.fonts.ready');await new Promise(r=>setTimeout(r,600));
const el=await p.$('.stage');await el.screenshot({path:path.join(OUT,`${j.name}.png`)});console.log(j.name);await p.close();}
await b.close();console.log('DONE');})().catch(e=>{console.error(e);process.exit(1);});
