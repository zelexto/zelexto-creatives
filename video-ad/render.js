// Render ad.html → PNG/JPG frames with headless Chrome, deterministic per-frame.
// usage: node render.js stills 1.2 4.5 ...   → out/stills/t-<sec>.jpg
//        node render.js frames [fps]          → frames/%05d.jpg
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const URL = 'file://' + path.join(__dirname, 'ad.html');
const [, , mode = 'stills', ...rest] = process.argv;

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new',
    args: ['--allow-file-access-from-files', '--disable-web-security', '--font-render-hinting=none', '--force-color-profile=srgb'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await page.evaluate(() => window.ready);
  await page.evaluate(() => new Promise(r => setTimeout(r, 300)));

  if (mode === 'stills') {
    const dir = path.join(__dirname, 'out', 'stills'); fs.mkdirSync(dir, { recursive: true });
    for (const s of rest) {
      await page.evaluate(t => window.render(t), +s);
      await page.screenshot({ path: path.join(dir, `t-${(+s).toFixed(2)}.jpg`), type: 'jpeg', quality: 85 });
    }
  } else {
    const fps = +(rest[0] || 30), END = await page.evaluate(() => 30.0);
    const dir = path.join(__dirname, 'frames'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir);
    const N = Math.round(END * fps); const t0 = Date.now();
    for (let f = 0; f < N; f++) {
      await page.evaluate(t => window.render(t), f / fps);
      await page.screenshot({ path: path.join(dir, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 94 });
      if (f % 120 === 0) console.log(`frame ${f}/${N}  ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
