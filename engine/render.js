const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FILE = 'file://' + path.join(__dirname, 'poster.html');
const OUT = path.join(__dirname, 'zelexto-cafe-ad-1080x1350.png');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--hide-scrollbars', '--force-color-profile=srgb', '--font-render-hinting=none'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 2 });
  await page.goto(FILE, { waitUntil: 'networkidle0', timeout: 60000 });
  // ensure webfonts are ready
  await page.evaluateHandle('document.fonts.ready');
  await new Promise(r => setTimeout(r, 800));
  const el = await page.$('.stage');
  await el.screenshot({ path: OUT });
  console.log('rendered:', OUT);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
