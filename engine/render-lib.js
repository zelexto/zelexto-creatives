const puppeteer = require('puppeteer-core');
const path = require('path'); const fs = require('fs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'file://' + path.join(__dirname, 'posters-lib.html');
const ALL = ['noir','linen','smash','bloom','analog','garden','hearth','solene','neon'];
const LAYOUTS = ['split','fullbleed','center','cover'];
const sites = process.argv[2] ? process.argv[2].split(',') : ALL;
const OUT = path.join(__dirname, 'out-lib'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await puppeteer.launch({ executablePath:CHROME, headless:'new', args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none'] });
  for (const cafe of sites) for (const L of LAYOUTS) {
    const p = await b.newPage();
    await p.setViewport({ width:1080, height:1350, deviceScaleFactor:2 });
    await p.goto(`${BASE}?cafe=${cafe}&layout=${L}`, { waitUntil:'networkidle0', timeout:60000 });
    await p.evaluateHandle('document.fonts.ready'); await new Promise(r=>setTimeout(r,650));
    const el = await p.$('.stage'); await el.screenshot({ path: path.join(OUT, `${cafe}-${L}.png`) });
    console.log(cafe, L); await p.close();
  }
  await b.close(); console.log('DONE');
})().catch(e=>{console.error(e);process.exit(1);});
