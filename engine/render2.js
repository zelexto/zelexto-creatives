const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'file://' + path.join(__dirname, 'poster2.html');

const JOBS = [
  { theme:'canvas',   layout:'left',   ratio:'45', out:'themeB-canvas-1080x1350.png' },
  { theme:'gradient', layout:'center', ratio:'45', out:'themeC-gradient-1080x1350.png' },
  { theme:'canvas',   layout:'left',   ratio:'11', out:'themeB-canvas-1080x1080.png' },
];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless:'new',
    args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb','--font-render-hinting=none'],
  });
  for (const j of JOBS) {
    const page = await browser.newPage();
    const h = j.ratio === '11' ? 1080 : 1350;
    await page.setViewport({ width:1080, height:h, deviceScaleFactor:2 });
    const url = `${BASE}?theme=${j.theme}&layout=${j.layout}&ratio=${j.ratio}`;
    await page.goto(url, { waitUntil:'networkidle0', timeout:60000 });
    await page.evaluateHandle('document.fonts.ready');
    await new Promise(r => setTimeout(r, 700));
    const el = await page.$('.stage');
    await el.screenshot({ path: path.join(__dirname, j.out) });
    console.log('rendered', j.out);
    await page.close();
  }
  await browser.close();
  console.log('all done');
})().catch(e => { console.error(e); process.exit(1); });
