const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BASE = 'https://zelexto.github.io/';
const SITES = ['noir','linen','smash','bloom','analog','garden','hearth','solene','neon'];
const ROOT = path.join(__dirname, 'shots');

async function autoScroll(page){
  await page.evaluate(async () => {
    await new Promise(resolve => {
      let total = 0; const step = 400;
      const timer = setInterval(() => {
        window.scrollBy(0, step); total += step;
        if (total >= document.body.scrollHeight + 1000) { clearInterval(timer); resolve(); }
      }, 120);
    });
  });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 900));
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless:'new',
    args:['--no-sandbox','--hide-scrollbars','--force-color-profile=srgb'],
  });

  for (const site of SITES) {
    const dir = path.join(ROOT, site);
    fs.mkdirSync(dir, { recursive: true });
    const url = `${BASE}cafe-${site}/`;
    try {
      // desktop
      const d = await browser.newPage();
      await d.setViewport({ width:1440, height:900, deviceScaleFactor:2 });
      await d.goto(url, { waitUntil:'networkidle2', timeout:90000 });
      await new Promise(r => setTimeout(r, 1500));
      await d.screenshot({ path: path.join(dir,'desktop-hero.png') });
      await autoScroll(d);
      await d.screenshot({ path: path.join(dir,'desktop-full.png'), fullPage:true });
      await d.close();

      // mobile
      const m = await browser.newPage();
      await m.setViewport({ width:390, height:844, deviceScaleFactor:3, isMobile:true, hasTouch:true });
      await m.goto(url, { waitUntil:'networkidle2', timeout:90000 });
      await new Promise(r => setTimeout(r, 1500));
      await m.screenshot({ path: path.join(dir,'mobile-hero.png') });
      await autoScroll(m);
      await m.screenshot({ path: path.join(dir,'mobile-full.png'), fullPage:true });
      await m.close();

      console.log('OK', site);
    } catch(e) {
      console.error('FAIL', site, e.message);
    }
  }
  await browser.close();
  console.log('ALL DONE');
})().catch(e => { console.error(e); process.exit(1); });
