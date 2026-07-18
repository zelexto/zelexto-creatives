const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'file://' + path.join(__dirname, 'poster3.html');
const SITES = ['noir','linen','smash','bloom','analog','garden','hearth','solene','neon'];
const OUT = path.join(__dirname, 'out-posters');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless:'new',
    args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none'],
  });
  for (const cafe of SITES) {
    const page = await browser.newPage();
    await page.setViewport({ width:1080, height:1350, deviceScaleFactor:2 });
    await page.goto(`${BASE}?cafe=${cafe}`, { waitUntil:'networkidle0', timeout:60000 });
    await page.evaluateHandle('document.fonts.ready');
    await new Promise(r => setTimeout(r, 700));
    const el = await page.$('.stage');
    await el.screenshot({ path: path.join(OUT, `${cafe}-poster.png`) });
    console.log('poster', cafe);
    await page.close();
  }
  await browser.close();
  console.log('POSTERS DONE');
})().catch(e => { console.error(e); process.exit(1); });
