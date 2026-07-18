const puppeteer = require('puppeteer-core');
const path = require('path'); const fs = require('fs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'file://' + path.join(__dirname, 'poster-impact.html');
const ALL = ['noir','linen','smash','bloom','analog','garden','hearth','solene','neon'];
const SITES = process.argv[2] ? [process.argv[2]] : ALL;
const OUT = path.join(__dirname, 'out-impact'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath:CHROME, headless:'new', args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none'] });
  for (const cafe of SITES) {
    const p = await b.newPage();
    await p.setViewport({ width:1080, height:1350, deviceScaleFactor:2 });
    await p.goto(`${BASE}?cafe=${cafe}`, { waitUntil:'networkidle0', timeout:60000 });
    await p.evaluateHandle('document.fonts.ready'); await new Promise(r=>setTimeout(r,700));
    const el = await p.$('.stage'); await el.screenshot({ path: path.join(OUT, `${cafe}-poster-impact.png`) });
    console.log('impact', cafe); await p.close();
  }
  await b.close(); console.log('DONE');
})().catch(e=>{console.error(e);process.exit(1);});
