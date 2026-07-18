const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'file://' + path.join(__dirname, 'carousel.html');
const ALL = ['noir','linen','smash','bloom','analog','garden','hearth','solene','neon'];
const SITES = process.argv[2] ? [process.argv[2]] : ALL;
const OUT = path.join(__dirname, 'out-carousels');
fs.mkdirSync(OUT, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless:'new',
    args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none'],
  });
  for (const cafe of SITES) {
    fs.mkdirSync(path.join(OUT, cafe), { recursive: true });
    for (let s=1; s<=5; s++) {
      const page = await browser.newPage();
      await page.setViewport({ width:1080, height:1350, deviceScaleFactor:2 });
      await page.goto(`${BASE}?cafe=${cafe}&slide=${s}`, { waitUntil:'networkidle0', timeout:60000 });
      await page.evaluateHandle('document.fonts.ready');
      await new Promise(r => setTimeout(r, 500));
      const el = await page.$('.stage');
      await el.screenshot({ path: path.join(OUT, cafe, `${cafe}-carousel-${s}.png`) });
      await page.close();
    }
    console.log('carousel', cafe);
  }
  await browser.close();
  console.log('CAROUSELS DONE');
})().catch(e => { console.error(e); process.exit(1); });
